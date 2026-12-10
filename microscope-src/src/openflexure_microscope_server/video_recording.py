"""Record an existing MJPEG stream without opening another camera instance."""

import math
import shutil
import signal
import subprocess
import tempfile
import time
from collections.abc import Callable
from pathlib import Path
from typing import Optional

MIN_FREE_BYTES = 256 * 1024 * 1024
"""Never record when the filesystem has less free space than this."""

LORES_STREAM = "http://127.0.0.1:5000/api/v3/camera/lores_mjpeg_stream"
MAIN_STREAM = "http://127.0.0.1:5000/api/v3/camera/mjpeg_stream"


def stream_url(source: str) -> str:
    """Return the local MJPEG URL for a named video source."""
    if source == "lores":
        return LORES_STREAM
    if source == "main":
        return MAIN_STREAM
    raise ValueError(f"Unknown video source {source!r}")


def check_ffmpeg() -> str:
    """Return the FFmpeg path or raise a helpful error."""
    ffmpeg = shutil.which("ffmpeg")
    if ffmpeg is None:
        raise RuntimeError("FFmpeg is missing. Install it with: sudo apt install ffmpeg")
    return ffmpeg


def _check_space(directory: Path) -> None:
    """Leave storage available for microscope settings and scan metadata."""
    if shutil.disk_usage(directory).free < MIN_FREE_BYTES:
        raise RuntimeError("Recording requires at least 256 MiB of free disk space.")


def _stop_process(process: subprocess.Popen) -> None:
    """Reap a recording process, escalating if graceful termination stalls."""
    if process.poll() is None:
        process.terminate()
        try:
            process.wait(timeout=3)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()


def _ffmpeg_command(
    binary: str, url: str, destination: Path, limit_seconds: float
) -> list[str]:
    """Build the command that copies MJPEG frames into a Matroska file.

    ``-t`` is placed after the input so it is an output option: FFmpeg stops
    writing after the requested number of seconds instead of truncating on
    the first frame with a wall-clock timestamp.
    """
    return [
        binary,
        "-hide_banner",
        "-loglevel", "error",
        "-nostdin",
        "-n",
        "-rw_timeout", "5000000",
        "-use_wallclock_as_timestamps", "1",
        "-f", "mpjpeg",
        "-i", url,
        "-t", str(limit_seconds),
        "-map", "0:v:0",
        "-an",
        "-c:v", "copy",
        "-avoid_negative_ts", "make_zero",
        "-f", "matroska",
        str(destination),
    ]


def _probe_duration(path: Path) -> float:
    """Return the duration in seconds, raising if the file is unreadable."""
    ffprobe = shutil.which("ffprobe")
    if ffprobe is None:
        raise RuntimeError("ffprobe is missing. Install it with: sudo apt install ffmpeg")
    completed = subprocess.run(
        [
            ffprobe,
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture_output=True,
        text=True,
        check=False,
        timeout=60,
    )
    try:
        duration = float(completed.stdout.strip())
    except ValueError as error:
        raise RuntimeError(
            f"The video could not be read back: {completed.stderr[-500:]}"
        ) from error
    if completed.returncode != 0 or not math.isfinite(duration) or duration <= 0:
        raise RuntimeError(f"The video is empty or damaged: {completed.stderr[-500:]}")
    return duration


def _publish(partial: Path, destination: Path, returncode: int, errors) -> None:
    """Publish a finished clip, or raise with the encoder's error output."""
    if returncode != 0:
        errors.seek(0, 2)
        errors.seek(max(0, errors.tell() - 4096))
        detail = errors.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"FFmpeg exited with {returncode}: {detail}")
    if not partial.exists() or partial.stat().st_size == 0:
        raise RuntimeError("FFmpeg did not produce a non-empty video.")
    _probe_duration(partial)
    partial.replace(destination)


def record_mjpeg_clip(
    url: str,
    destination: Path,
    seconds: float,
    check_cancelled: Callable[[], None],
) -> None:
    """Record a fixed-length clip and return once it is safely on disk."""
    if not math.isfinite(seconds) or not 1 <= seconds <= 300:
        raise ValueError("Clip duration must be between 1 and 300 seconds.")
    destination.parent.mkdir(parents=True, exist_ok=True)
    partial = destination.with_suffix(".partial.mkv")
    if destination.exists() or partial.exists():
        raise FileExistsError(f"Refusing to overwrite {destination} or {partial}")
    _check_space(destination.parent)
    check_cancelled()
    binary = check_ffmpeg()

    command = _ffmpeg_command(binary, url, partial, seconds)
    with tempfile.TemporaryFile() as errors:
        process = subprocess.Popen(
            command, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=errors
        )
        deadline = time.monotonic() + seconds + 15
        try:
            while True:
                check_cancelled()
                if time.monotonic() > deadline:
                    raise TimeoutError("Recording exceeded its duration plus 15 seconds.")
                _check_space(destination.parent)
                returncode = process.poll()
                if returncode is not None:
                    break
                time.sleep(0.2)
            _publish(partial, destination, returncode, errors)
        finally:
            # Cancellation may inherit from BaseException, so always clean up.
            _stop_process(process)
            partial.unlink(missing_ok=True)


class MjpegRecorder:
    """Background recorder used for continuous video across a whole scan."""

    def __init__(self, url: str, destination: Path, max_seconds: float = 3 * 3600):
        """Prepare a recorder; call :meth:`start` to begin writing frames."""
        if not math.isfinite(max_seconds) or max_seconds < 1:
            raise ValueError("The maximum recording length must be positive.")
        self._url = url
        self.destination = destination
        self.partial = destination.with_suffix(".partial.mkv")
        self._max_seconds = max_seconds
        self._process: Optional[subprocess.Popen] = None
        self._errors = None
        self._started = 0.0
        self._reason = ""

    @property
    def running(self) -> bool:
        """Whether the encoder is still writing frames."""
        return self._process is not None and self._process.poll() is None

    @property
    def elapsed(self) -> float:
        """Seconds since recording began."""
        return time.monotonic() - self._started if self._started else 0.0

    def start(self) -> None:
        """Start encoding in the background."""
        if self._process is not None:
            raise RuntimeError("This recorder has already been started.")
        self.destination.parent.mkdir(parents=True, exist_ok=True)
        if self.destination.exists() or self.partial.exists():
            raise FileExistsError(f"Refusing to overwrite {self.destination}")
        _check_space(self.destination.parent)
        binary = check_ffmpeg()
        command = _ffmpeg_command(binary, self._url, self.partial, self._max_seconds)
        self._errors = tempfile.TemporaryFile()
        self._started = time.monotonic()
        self._process = subprocess.Popen(
            command,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=self._errors,
        )

    def abort(self, reason: str = "cancelled") -> Optional[Path]:
        """Stop a recording early, keeping the frames already written.

        A cancelled scan should still leave the video recorded up to that
        moment, so this stops FFmpeg gracefully instead of killing it. It
        returns ``None`` only when nothing usable was written to disk.
        """
        self._reason = reason
        return self._finish(required=False)

    def stop(self) -> Path:
        """Finish the recording and return the published file path.

        FFmpeg is asked to stop with SIGINT, which lets it write the Matroska
        trailer so the file is complete. The first ``-t`` value is only a safety
        limit, so FFmpeg would otherwise keep recording for hours.
        """
        return self._finish(required=True)  # type: ignore[return-value]

    def _finish(self, required: bool) -> Optional[Path]:
        """Stop FFmpeg and publish whatever can be played back."""
        if self._process is None:
            if required:
                raise RuntimeError("The recorder was never started.")
            self._close()
            self.partial.unlink(missing_ok=True)
            return None
        process = self._process
        try:
            if process.poll() is None:
                process.send_signal(signal.SIGINT)
            try:
                returncode = process.wait(timeout=15)
            except subprocess.TimeoutExpired:
                _stop_process(process)
                returncode = process.returncode
            detail = ""
            if self._errors is not None:
                self._errors.seek(0, 2)
                self._errors.seek(max(0, self._errors.tell() - 4096))
                detail = self._errors.read().decode("utf-8", errors="replace")
            # FFmpeg exits 0 or 255 when it is asked to stop, or the negative
            # signal number if the process was killed.
            if returncode not in (0, 255, -2, -15):
                if required:
                    raise RuntimeError(f"FFmpeg exited with {returncode}: {detail}")
                self.partial.unlink(missing_ok=True)
                return None
            if not self.partial.exists() or self.partial.stat().st_size == 0:
                if required:
                    raise RuntimeError("Continuous video recording produced no frames.")
                self.partial.unlink(missing_ok=True)
                return None
            try:
                _probe_duration(self.partial)
            except RuntimeError:
                # Only a file that can be read back is worth keeping.
                self.partial.unlink(missing_ok=True)
                if required:
                    raise
                return None
            self.partial.replace(self.destination)
            return self.destination
        finally:
            self._process = None
            self._close()

    def _close(self) -> None:
        """Close the temporary error log."""
        if self._errors is not None:
            self._errors.close()
            self._errors = None


def merge_clips(clips: list[Path], destination: Path, fps: int = 25) -> Path:
    """Join several MJPEG clips into one H.264 MP4, in the given order.

    The clips are re-encoded so that playback speed and timestamps are
    consistent even though each file has variable-rate arrival timestamps.
    """
    if not clips:
        raise ValueError("No clips were selected for merging.")
    missing = [str(clip) for clip in clips if not clip.is_file()]
    if missing:
        raise FileNotFoundError(f"Missing clips: {', '.join(missing)}")
    destination.parent.mkdir(parents=True, exist_ok=True)
    partial = destination.with_suffix(".partial.mp4")
    if destination.exists() or partial.exists():
        raise FileExistsError(f"Refusing to overwrite {destination}")
    _check_space(destination.parent)
    binary = check_ffmpeg()

    with tempfile.TemporaryDirectory() as directory:
        listing = Path(directory) / "clips.txt"
        lines = []
        for clip in clips:
            # The concat demuxer requires single quotes to be escaped.
            safe = str(clip.resolve()).replace("'", "'\\''")
            lines.append(f"file '{safe}'")
        listing.write_text("\n".join(lines) + "\n", encoding="utf-8")
        command = [
            binary,
            "-hide_banner",
            "-loglevel", "error",
            "-nostdin",
            "-n",
            "-f", "concat",
            "-safe", "0",
            "-i", str(listing),
            "-an",
            "-vf", f"fps={fps}",
            "-c:v", "libx264",
            "-preset", "veryfast",
            "-crf", "23",
            "-pix_fmt", "yuv420p",
            "-movflags", "+faststart",
            "-f", "mp4",
            str(partial),
        ]
        completed = subprocess.run(
            command, capture_output=True, text=True, check=False, timeout=3600
        )
        if completed.returncode != 0:
            partial.unlink(missing_ok=True)
            raise RuntimeError(f"Merging failed: {completed.stderr[-2000:]}")
        if not partial.exists() or partial.stat().st_size == 0:
            raise RuntimeError("Merging produced an empty file.")
        partial.replace(destination)
    return destination


def clip_listing(scan_directory: Path) -> list[Path]:
    """Return the finished clips in a scan's videos folder, in name order."""
    videos = scan_directory / "videos"
    if not videos.is_dir():
        return []
    return sorted(videos.glob("*.mkv"), key=lambda path: path.name)