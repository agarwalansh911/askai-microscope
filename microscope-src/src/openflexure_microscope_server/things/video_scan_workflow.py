"""Optional video for OpenFlexure v3.0.0-beta1 scan workflows.

Two recording modes are supported:

``continuous``
    One background recording for the whole scan, including stage movement and
    autofocus, stopped automatically when the scan planner has no positions left.

``per_position``
    A fixed-length clip after each successful autofocus, recorded with the stage
    held at the focused height.
"""

import json
import os
import shutil
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
from uuid import uuid4

from pydantic import BaseModel

import labthings_fastapi as lt

from openflexure_microscope_server.things.scan_workflows import (
    HistoScanSettingsModel,
    HistoScanWorkflow,
    RasterWorkflow,
    RegularGridSettingsModel,
    SnakeWorkflow,
    WorkflowStartError,
)
from openflexure_microscope_server.ui import (
    UI_ELEMENT_RESPONSE,
    Accordion,
    TextBlock,
    UIElementList,
    action_button_for,
    property_control_for,
)
from openflexure_microscope_server.video_recording import (
    MjpegRecorder,
    clip_listing,
    merge_clips,
    record_mjpeg_clip,
    stream_url,
)

# These are plain strings, not Literal types. The web interface sends a property
# value as form-encoded text; the server cannot validate that against a Literal
# and answers 422, which makes the dropdown appear stuck. Validation happens in
# ``check_before_start`` instead.
VIDEO_MODES = ("off", "continuous", "per_position")
VIDEO_SOURCES = ("lores", "main")


class VideoSettings(BaseModel):
    """Snapshot the video settings at the beginning of each scan."""

    video_mode: str
    video_seconds: float
    video_settle_seconds: float
    video_source: str
    video_stream_url: str


class VideoHistoScanSettings(HistoScanSettingsModel, VideoSettings):
    """Histo scan settings with a video snapshot."""


class VideoGridScanSettings(RegularGridSettingsModel, VideoSettings):
    """Rectangular scan settings with a video snapshot."""


class _StopRecorderWhenFinished:
    """Wrap a scan planner and finalise video when it reports completion."""

    def __init__(self, planner, finish) -> None:
        """Store the planner and the completion callback."""
        self._planner = planner
        self._finish = finish

    def __getattr__(self, name):
        """Delegate every other planner attribute and method."""
        return getattr(self._planner, name)

    def mark_location_visited(self, *args, **kwargs):
        """Mark a site as visited, finishing video after the last one."""
        result = self._planner.mark_location_visited(*args, **kwargs)
        if self._planner.scan_complete:
            self._finish()
        return result


class VideoScanMixin:
    """Add video recording and clip merging to an existing scan workflow."""

    video_mode: str = lt.setting(default="off")
    """When to record: ``off``, ``continuous`` for the whole scan, or
    ``per_position`` for a focused clip at each site."""

    video_seconds: float = lt.setting(default=5.0, ge=1.0, le=300.0)
    """Length of a focused clip, in seconds."""

    video_settle_seconds: float = lt.setting(default=0.5, ge=0.0, le=10.0)
    """Delay after autofocus before a focused clip starts."""

    video_source: str = lt.setting(default="lores")
    """Which MJPEG stream to record.

    ``lores`` is the 320x240 preview stream and is reliable during a scan.
    ``main`` is the preview stream at full capture resolution and is much heavier.
    """

    max_continuous_minutes: float = lt.setting(default=120.0, ge=1.0, le=600.0)
    """Safety limit for one continuous recording."""

    merge_source: str = lt.property(default="")
    """Scan to merge clips from. Empty means every scan."""

    _video_settings_model: type[VideoHistoScanSettings] | type[VideoGridScanSettings]
    _recorder: Optional[MjpegRecorder] = None

    # ------------------------------------------------------------------ helpers

    @property
    def _scans_root(self) -> Path:
        """The data folder holding all scan directories."""
        config = self._thing_server_interface.application_config
        if config is None:
            raise RuntimeError("The microscope server has no application config.")
        return Path(config["data_folder"]) / "smart_scan"

    def _scan_directory(self, settings: VideoSettings) -> Path:
        """Return the scan directory for the settings of the current scan."""
        return Path(settings.capture_params.images_dir.abs_data_path).parent

    def _videos_directory(self, settings: VideoSettings) -> Path:
        """Return the videos folder of the current scan, outside ``images/``."""
        return self._scan_directory(settings) / "videos"

    def _scans_with_clips(self) -> dict[str, int]:
        """Return a mapping of scan name to number of finished clips."""
        found = {}
        if not self._scans_root.is_dir():
            return found
        for entry in sorted(os.scandir(self._scans_root), key=lambda e: e.name):
            if entry.is_dir():
                count = len(clip_listing(Path(entry.path)))
                if count:
                    found[entry.name] = count
        return found

    def _write_metadata(self, destination: Path, **details) -> None:
        """Write a JSON sidecar describing how a clip was recorded."""
        payload = {
            "file": destination.name,
            "recorded_utc": datetime.now(timezone.utc).isoformat(),
            "codec": "mjpeg",
            "note": "Timestamps come from local stream arrival, not the camera clock.",
        }
        payload.update(details)
        destination.with_suffix(".json").write_text(
            json.dumps(payload, indent=2), encoding="utf-8"
        )

    def _abort_recorder(self, reason: str) -> None:
        """Stop a continuous recording early, keeping the frames it already wrote."""
        recorder = self._recorder
        if recorder is None:
            return
        self._recorder = None
        try:
            destination = recorder.abort(reason)
        except Exception as error:  # noqa: BLE001 - never mask the real failure
            self.logger.error(f"Interrupted video could not be saved: {error}")
            return
        if destination is None:
            self.logger.info(f"No usable frames to save ({reason}).")
            return
        try:
            self._write_metadata(
                destination,
                source=stream_url(self.video_source),
                mode="continuous",
                seconds=round(recorder.elapsed, 2),
                interrupted=reason,
            )
        except OSError as error:
            self.logger.error(f"Could not write video metadata: {error}")
        self.logger.info(f"Video saved up to the interruption ({reason}): {destination}")

    def __exit__(self, exc_type, exc_value, traceback):
        """Never leave an FFmpeg process behind when the server stops."""
        self._abort_recorder("the microscope server stopped")
        # The workflow base classes only define the async context manager
        # methods, so there is usually nothing to hand the shutdown to.
        parent = getattr(super(), "__exit__", None)
        return None if parent is None else parent(exc_type, exc_value, traceback)

    # ------------------------------------------------------------- scan hooks

    def check_before_start(self, scan_name: str) -> None:
        """Reject unknown modes and missing FFmpeg before a scan starts."""
        super().check_before_start(scan_name)
        if self.video_mode not in VIDEO_MODES:
            raise WorkflowStartError(
                f"Unknown video mode {self.video_mode!r}. "
                f"Choose one of {', '.join(VIDEO_MODES)}."
            )
        if self.video_source not in VIDEO_SOURCES:
            raise WorkflowStartError(
                f"Unknown video source {self.video_source!r}. "
                f"Choose one of {', '.join(VIDEO_SOURCES)}."
            )
        if self.video_mode != "off" and shutil.which("ffmpeg") is None:
            raise WorkflowStartError("Video requires FFmpeg: sudo apt install ffmpeg")

    def _build_scan_settings(
        self, base_kwargs: dict
    ) -> VideoHistoScanSettings | VideoGridScanSettings:
        """Extend the parent settings with a frozen copy of video options."""
        base = super()._build_scan_settings(base_kwargs)
        # Do not use model_dump: RelativeDataPath holds the saving Thing privately.
        fields = {name: getattr(base, name) for name in type(base).model_fields}
        return self._video_settings_model(
            **fields,
            video_mode=self.video_mode,
            video_seconds=self.video_seconds,
            video_settle_seconds=self.video_settle_seconds,
            video_source=self.video_source,
            video_stream_url=stream_url(self.video_source),
        )

    def pre_scan_routine(self, settings) -> None:
        """Run the parent's pre-scan autofocus, then start continuous video."""
        self._abort_recorder("a previous scan started")
        super().pre_scan_routine(settings)
        if settings.video_mode != "continuous":
            return
        destination = (
            self._videos_directory(settings)
            / (
                "continuous_"
                f"{datetime.now().strftime('%Y%m%d-%H%M%S')}_"
                f"{uuid4().hex[:6]}.mkv"
            )
        )
        self._recorder = MjpegRecorder(
            settings.video_stream_url,
            destination,
            max_seconds=self.max_continuous_minutes * 60,
        )
        self._recorder.start()
        self.logger.info(f"Continuous video started: {destination}")

    def new_scan_planner(self, settings, position):
        """Wrap the planner so continuous video stops when the scan ends."""
        planner = super().new_scan_planner(settings, position)
        if settings.video_mode != "continuous":
            return planner
        return _StopRecorderWhenFinished(planner, self._finish_continuous)

    def _finish_continuous(self) -> None:
        """Publish the continuous recording and write its metadata."""
        recorder = self._recorder
        if recorder is None:
            return
        self._recorder = None
        try:
            destination = recorder.stop()
        except Exception as error:
            self.logger.error(f"Continuous video failed: {error}")
            raise
        self._write_metadata(
            destination,
            source=stream_url(self.video_source),
            mode="continuous",
            seconds=round(recorder.elapsed, 2),
        )
        self.logger.info(f"Continuous video saved: {destination}")

    def acquisition_routine(self, settings, xyz_pos):
        """Run normal acquisition, then record a focused clip if requested."""
        try:
            result = super().acquisition_routine(settings, xyz_pos)
        except BaseException:
            # A cancelled or failed scan must not leave a long recording running.
            if settings.video_mode == "continuous":
                self._abort_recorder("the scan was interrupted")
            raise
        imaged, focus_height, _count = result
        if settings.video_mode != "per_position" or not imaged or focus_height is None:
            return result

        # A focus stack does not necessarily leave the stage at the sharpest plane.
        self._stage.move_absolute(z=focus_height)
        settle_until = time.monotonic() + settings.video_settle_seconds
        while time.monotonic() < settle_until:
            lt.raise_if_cancelled()
            time.sleep(min(0.05, max(0.0, settle_until - time.monotonic())))

        x, y, z = self._stage.get_xyz_position()
        destination = (
            self._videos_directory(settings)
            / f"clip_{x}_{y}_{z}_{uuid4().hex[:12]}.mkv"
        )
        self.logger.info(f"Recording {settings.video_seconds}s at ({x}, {y}, {z})")
        record_mjpeg_clip(
            settings.video_stream_url,
            destination,
            settings.video_seconds,
            lt.raise_if_cancelled,
        )
        self._write_metadata(
            destination,
            source=stream_url(settings.video_source),
            mode="per_position",
            seconds=settings.video_seconds,
            settle_seconds=settings.video_settle_seconds,
            position_steps={"x": x, "y": y, "z": z},
        )
        return result

    # ---------------------------------------------------------------- merging

    @lt.action
    def merge_videos(self) -> str:
        """Merge the clips of one scan, or of every scan, into a single MP4."""
        chosen = self.merge_source.strip()
        available = self._scans_with_clips()
        if chosen and chosen not in available:
            raise ValueError(f"{chosen!r} has no clips. Available: {list(available)}")
        names = [chosen] if chosen else list(available)
        clips = []
        for name in names:
            clips += clip_listing(self._scans_root / name)
        if not clips:
            raise ValueError("There are no finished clips to merge.")
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        if chosen:
            destination = self._scans_root / chosen / "videos" / f"merged_{stamp}.mp4"
        else:
            destination = self._scans_root / "merged_videos" / f"merged_{stamp}.mp4"
        self.logger.info(f"Merging {len(clips)} clips into {destination}")
        merge_clips(clips, destination)
        self.logger.info(f"Merged video saved: {destination}")
        return str(destination)

    # -------------------------------------------------------------------- UI

    @lt.endpoint("get", "settings_ui", responses=UI_ELEMENT_RESPONSE)
    def settings_ui(self) -> UIElementList:
        """Add video controls and the clip merge panel to the scan tab."""
        interface = super().settings_ui()
        counts = self._scans_with_clips()
        options = {"Every scan": ""}
        for name, count in counts.items():
            options[f"{name} ({count} clips)"] = name
        total = sum(counts.values())

        interface.root.append(
            Accordion(
                title="Video Recording",
                children=UIElementList(
                    [
                        TextBlock(
                            text=(
                                "<b>Continuous</b> records the whole scan, including "
                                "stage movement and autofocus. <b>Per position</b> records "
                                "a clip after each successful autofocus. Clips are saved "
                                "in each scan's <i>videos</i> folder, at the 320x240 "
                                "preview resolution."
                            )
                        ),
                        property_control_for(
                            self,
                            "video_mode",
                            label="Recording mode",
                            options={
                                "Off": "off",
                                "Continuous scan video": "continuous",
                                "Focused clip at each position": "per_position",
                            },
                        ),
                        property_control_for(
                            self, "video_seconds", label="Focused clip length (seconds)", step=1
                        ),
                        property_control_for(
                            self,
                            "video_settle_seconds",
                            label="Settle time before focused clip (seconds)",
                            step=0.1,
                        ),
                        property_control_for(
                            self,
                            "max_continuous_minutes",
                            label="Continuous recording safety limit (minutes)",
                            step=1,
                        ),
                    ]
                ),
            )
        )
        interface.root.append(
            Accordion(
                title="Merge Video Clips",
                children=UIElementList(
                    [
                        TextBlock(
                            text=(
                                f"{total} finished clips are available. Choose a scan "
                                "and press Merge to join its clips, in order, into one "
                                "MP4. Clips are played one after another."
                            )
                        ),
                        property_control_for(
                            self, "merge_source", label="Clips to merge", options=options
                        ),
                        action_button_for(
                            self,
                            "merge_videos",
                            submit_label="Merge Clips",
                            poll_interval=1,
                            can_terminate=False,
                            notify_on_success=True,
                            success_message="Clips merged into one MP4.",
                            modal_progress=True,
                            requires_confirmation=True,
                            confirmation_message=(
                                "Join the selected clips into a single MP4? "
                                "Each clip is re-encoded and may take a while."
                            ),
                        ),
                    ]
                ),
            )
        )
        return interface


class VideoHistoScanWorkflow(VideoScanMixin, HistoScanWorkflow):
    """Histo Scan with optional video."""

    display_name: str = lt.property(default="Histo Scan + Video", readonly=True)
    _video_settings_model = VideoHistoScanSettings


class VideoRasterWorkflow(VideoScanMixin, RasterWorkflow):
    """Raster Scan with optional video."""

    display_name: str = lt.property(default="Raster Scan + Video", readonly=True)
    _video_settings_model = VideoGridScanSettings


class VideoSnakeWorkflow(VideoScanMixin, SnakeWorkflow):
    """Snake Scan with optional video."""

    display_name: str = lt.property(default="Snake Scan + Video", readonly=True)
    _video_settings_model = VideoGridScanSettings