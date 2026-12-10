"""Regression checks for bounded slide coverage, focus decisions and mosaic geometry."""

import json
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import Mock

import cv2
import numpy as np
from PIL import Image

from openflexure_microscope_server.histo_stitch import Mosaic, Registration, overlap_landmarks, read_fields
from openflexure_microscope_server.scan_planners import SnakeFrontierPlanner


class HistoCoverageTests(unittest.TestCase):
    def test_specimen_snake_finds_both_edges_and_leaves_distant_glass(self):
        plan = SnakeFrontierPlanner(
            (100, 50), dict(dx=10, dy=10, max_grid_radius=12, follow_specimen=True)
        )
        specimen = {(x, y) for x in range(-2, 4) for y in range(-2, 3)}
        thin_edge = (4, 0)
        while not plan.scan_complete:
            xy, _ = plan.get_next_location_and_z_estimate()
            cell = plan.grid_index(xy)
            coverage = 30 if cell in specimen else 12 if cell == thin_edge else 0
            plan.set_field_coverage(coverage)
            plan.mark_location_visited((*xy, 100), coverage > 0, coverage > 0)

        cells = [plan.grid_index(xy) for xy in plan.path_history]
        self.assertEqual(cells[:6], [(x, 0) for x in (0, 1, 2, 3, 4, -1)])
        self.assertEqual(set(plan.grid_index(p[:2]) for p in plan.imaged_locations),
                         specimen | {thin_edge})
        self.assertLess(max(i for i, (_, y) in enumerate(cells) if y > 0),
                        min(i for i, (_, y) in enumerate(cells) if y < 0))
        self.assertEqual(len(cells), len(set(cells)))
        self.assertLess(len(cells), 125)

    def test_centre_stops_below_15_and_lower_scan_crosses_one_blank_row(self):
        plan = SnakeFrontierPlanner(
            (0, 0), dict(dx=10, dy=10, max_grid_radius=8, follow_specimen=True)
        )
        tissue = {(0, 0): 40, (1, 0): 15, (2, 0): 12, (3, 0): 40,
                  (-1, 0): 12, (-2, 0): 40, (-3, 2): 35, (-4, 3): 35, (-4, 4): 35}
        while not plan.scan_complete:
            xy, _ = plan.get_next_location_and_z_estimate()
            coverage = tissue.get(plan.grid_index(xy), 0)
            plan.set_field_coverage(coverage)
            plan.mark_location_visited((*xy, 100), coverage > 0, coverage > 0)
        self.assertEqual({plan.grid_index(p[:2]) for p in plan.imaged_locations},
                         tissue.keys() - {(3, 0), (-2, 0)})
        self.assertEqual(len(plan.path_history), len(set(plan.path_history)))

    def test_row_entry_uses_the_verified_cross_row_focus_slope(self):
        plan = SnakeFrontierPlanner(
            (0, 0), dict(dx=10, dy=10, max_grid_radius=3, follow_specimen=True,
                         focus_span=1200)
        )
        entered_lower_row = False
        while not plan.scan_complete:
            xy, estimate = plan.get_next_location_and_z_estimate()
            gx, gy = plan.grid_index(xy)
            if gy == 2:
                self.assertEqual(estimate, 2600)
                entered_lower_row = True
                break
            plan.set_field_coverage(80, True)
            plan.mark_location_visited((*xy, 4000 - gy*700), True, True)
        self.assertTrue(entered_lower_row)

    def test_upper_pass_starts_at_verified_centre_focus_after_long_jump(self):
        plan = SnakeFrontierPlanner(
            (0, 0), dict(dx=10, dy=10, max_grid_radius=5, follow_specimen=True)
        )
        entered_upper = False
        while not plan.scan_complete:
            xy, estimate = plan.get_next_location_and_z_estimate()
            gx, gy = plan.grid_index(xy)
            if gy < 0:
                self.assertEqual(estimate, 4100)
                entered_upper = True
                break
            tissue = abs(gx) <= 2 and gy <= 2
            plan.set_field_coverage(80 if tissue else 0, tissue)
            plan.mark_location_visited((*xy, 4100 if gy == 0 else 900), tissue, tissue)
        self.assertTrue(entered_upper)

    def test_center_uses_remaining_safe_travel_with_no_duplicate_grid_cells(self):
        plan = SnakeFrontierPlanner(
            (11372, 1576),
            dict(across=(1746, 84), down=(37, -1748), max_dist=12000, follow_specimen=True),
        )
        walked = []
        while not plan.scan_complete:
            xy, _ = plan.get_next_location_and_z_estimate()
            gx, gy = plan.grid_index(xy)
            tissue = gy == 0
            walked.append((gx, gy, xy))
            plan.set_field_coverage(98 if tissue else 0, tissue)
            plan.mark_location_visited((*xy, 50), tissue, tissue)
        centre = {gx: xy for gx, gy, xy in walked if gy == 0}
        self.assertEqual(centre[7][0], 23372)
        self.assertEqual(centre[-7][0], -628)
        self.assertIn("right and left", plan.completion_reason)
        self.assertEqual(len(walked), len({(x, y) for x, y, _ in walked}))

    def test_two_glass_fields_redirect_to_unvisited_tissue_boundary(self):
        plan = SnakeFrontierPlanner((0, 0), dict(dx=10, dy=10, max_grid_radius=3))
        for xy, tissue in [((0, 0), True), ((10, 0), False), ((20, 0), False)]:
            self.assertEqual(plan.get_next_location_and_z_estimate()[0], xy)
            # Saved background frames still count as blank.
            plan.mark_location_visited((*xy, 100), imaged=True, focused=tissue)
        x, y = plan.get_next_location_and_z_estimate()[0]
        self.assertEqual(x, 0)
        self.assertEqual(abs(y), 10)
        self.assertNotIn((x, y), plan.path_history)
        while not plan.scan_complete:
            xy, _ = plan.get_next_location_and_z_estimate()
            plan.mark_location_visited((*xy, 100), False, False)
        self.assertEqual(len(plan.path_history), 49)
        self.assertEqual(len(set(plan.path_history)), 49)

    def test_disconnected_tissue_and_skewed_grid(self):
        start = (115, -290)
        settings = dict(
            dx=3, dy=4, across=(2, 8), down=(-7, 1), max_dist=30, max_grid_radius=3
        )
        plan = SnakeFrontierPlanner(start, settings)
        self.assertEqual(plan.get_next_location_and_z_estimate(), (start, None))
        with self.assertRaisesRegex(RuntimeError, "Wrong scan location"):
            plan.mark_location_visited((0, 0, 4), False, False)
        cells = []
        while not plan.scan_complete:
            xy, _ = plan.get_next_location_and_z_estimate()
            cell = plan.grid_index(xy)
            cells.append(cell)
            tissue = cell in {(2, 2), (-2, -2)}
            plan.mark_location_visited((*xy, 53), tissue, tissue)
        expected = {
            (x, y)
            for x in range(-3, 4)
            for y in range(-3, 4)
            if max(abs(2 * x - 7 * y), abs(8 * x + y)) <= 30
        }
        self.assertEqual(set(cells), expected)
        self.assertEqual(len(cells), len(expected))
        self.assertLess(cells.index((2, 2)), cells.index((-2, -2)))
        self.assertEqual(len(plan.imaged_locations), 2)

    def test_full_travel_ignores_glass_and_reaches_every_motor_bounded_field(self):
        plan = SnakeFrontierPlanner((0, 0), dict(dx=10, dy=10, max_grid_radius=0,
                                                 across=(10, 2), down=(-2, 10), max_dist=80))
        while not plan.scan_complete:
            xy, _ = plan.get_next_location_and_z_estimate()
            plan.mark_location_visited((*xy, 0), False, False)
        expected = {(10*x-2*y, 2*x+10*y) for x in range(-12, 13) for y in range(-12, 13)
                    if max(abs(10*x-2*y), abs(2*x+10*y)) <= 80}
        self.assertGreater(len(expected), 25)
        self.assertEqual(set(plan.path_history), expected)
        self.assertEqual(len(plan.path_history), len(expected))

    def test_all_glass_and_single_field(self):
        for dist, count in [(0, 1), (18, 35)]:
            plan = SnakeFrontierPlanner(
                (7, 42), dict(dx=-5, dy=8, max_dist=dist, max_grid_radius=3)
            )
            while not plan.scan_complete:
                xy, z = plan.get_next_location_and_z_estimate()
                self.assertIsNone(z)
                plan.mark_location_visited((*xy, 100), False, False)
            self.assertEqual(len(plan.path_history), count)
            self.assertEqual(plan.imaged_locations, [])


class HistoFocusTests(unittest.TestCase):
    def workflow(self):
        wf = Mock()
        wf._planner = None
        wf._previous_field = None
        wf._focus_after_transition = False
        wf._sharpness_reference = 0.8
        wf._capture_sharpness_reference = 0.8
        wf._cam.grab_as_array.return_value = np.zeros((240, 320, 3), dtype=np.uint8)
        wf._stage.get_xyz_position.return_value = (3, 4, 51)
        settings = SimpleNamespace(
            skip_background=False, capture_background=False, focus_check_enabled=True,
            always_autofocus=False,
            refocus_drop_ratio=0.88, autofocus_params=SimpleNamespace(dz=1200),
            capture_params=Mock(),
        )
        return wf, settings

    def test_soft_preview_is_refocused_and_saved(self):
        from openflexure_microscope_server.things.scan_workflows import HistoScanWorkflow

        wf, settings = self.workflow()
        wf._measure_sharpness.side_effect = [0.64, 0.65, 0.79, 0.78]
        result = HistoScanWorkflow.acquisition_routine(wf, settings, (3, 4, 50))
        self.assertEqual(result, (True, 51, 1))
        # A short sweep first, then the full range only because it stayed soft.
        self.assertEqual([c.kwargs["dz"] for c in wf._autofocus.fast_autofocus.call_args_list],
                         [400, 1200])
        wf._cam.capture_to_memory.assert_called_once()
        wf._cam.save_from_memory.assert_called_once()

    def test_sharp_preview_is_not_refocused(self):
        from openflexure_microscope_server.things.scan_workflows import HistoScanWorkflow

        wf, settings = self.workflow()
        wf._measure_sharpness.side_effect = [0.8, 0.78]
        self.assertEqual(HistoScanWorkflow.acquisition_routine(wf, settings, (3, 4, 50)),
                         (True, 50, 1))
        wf._autofocus.fast_autofocus.assert_not_called()
        wf._cam.capture_to_memory.assert_called_once()
        wf._cam.save_from_memory.assert_called_once()

    def test_long_move_uses_a_short_focus_first(self):
        from openflexure_microscope_server.things.scan_workflows import HistoScanWorkflow

        wf, settings = self.workflow()
        wf._focus_after_transition = True
        wf._measure_sharpness.side_effect = [0.8, 0.8, 0.8]
        self.assertEqual(HistoScanWorkflow.acquisition_routine(wf, settings, (3, 4, 50)),
                         (True, 51, 1))
        self.assertEqual([c.kwargs["dz"] for c in wf._autofocus.fast_autofocus.call_args_list],
                         [400])

    def test_remaining_blur_is_logged_but_still_saved(self):
        from openflexure_microscope_server.things.scan_workflows import HistoScanWorkflow

        wf, settings = self.workflow()
        wf._planner = Mock()
        wf._planner.grid_index.return_value = (0, 0)
        wf._measure_sharpness.side_effect = [0.6, 0.6, 0.6, 0.5]
        self.assertEqual(HistoScanWorkflow.acquisition_routine(wf, settings, (3, 4, 50)),
                         (True, 51, 1))
        wf._cam.capture_to_memory.assert_called_once()
        wf._cam.save_from_memory.assert_called_once()
        self.assertTrue(wf._log_tile.call_args.kwargs["focus_needs_review"])
        wf._planner.set_field_coverage.assert_called_once_with(100.0, True)

    def test_upper_row_focuses_first_tissue_even_with_high_sharpness(self):
        from openflexure_microscope_server.things.scan_workflows import HistoScanWorkflow

        wf, settings = self.workflow()
        settings.always_autofocus = False
        wf._previous_field = (2, 4)
        wf._planner = Mock()
        wf._planner.grid_index.side_effect = [(0, -1), (1, -1), (2, -1), (2, -2)]
        wf._background_detector.min_sample_coverage = 10
        wf._background_detector.get_sample_coverage.side_effect = [0, 65, 65, 75, 75, 75]
        wf._measure_sharpness.return_value = 0.8
        settings.skip_background = True
        settings.verify_background = False
        for expected in (0, 1, 1, 2):
            HistoScanWorkflow.acquisition_routine(wf, settings, (3, 4, 50))
            self.assertEqual(wf._autofocus.fast_autofocus.call_count, expected)
        self.assertEqual(wf._cam.save_from_memory.call_count, 3)


class HistoStitchTests(unittest.TestCase):
    def test_blurry_overlap_recovers_shift_from_distinct_patches(self):
        rng = np.random.default_rng(17)
        sample = rng.integers(20, 220, (96, 156), dtype=np.uint8)
        sample = cv2.resize(sample, (624, 384), interpolation=cv2.INTER_CUBIC)
        with TemporaryDirectory() as temp:
            a, b = Path(temp) / "a.jpg", Path(temp) / "b.jpg"
            cv2.imwrite(str(a), sample[:, :384])
            cv2.imwrite(str(b), cv2.GaussianBlur(sample[:, 112:496], (0, 0), 1.5))
            pair = overlap_landmarks(a, b, np.array([120, 0]), np.array([384, 384]))
            self.assertIsNotNone(pair)
            first, second = pair
            np.testing.assert_allclose(np.median(first - second, axis=0),
                                       [112, 0], atol=4)

    def test_large_backlash_blank_gap_and_partial_record(self):
        rng = np.random.default_rng(513)
        sample = rng.integers(30, 200, (400, 700), dtype=np.uint8)
        sample = cv2.GaussianBlur(sample, (3, 3), 0.65)
        with TemporaryDirectory() as tmp:
            folder = Path(tmp)
            fields = []
            for cell, actual in [(0, 0), (1, 44), (3, 280)]:
                # Stage expects 180 px. The first move only shifted the image by 44 px.
                x = cell * 180
                name = f"img_{x}_0_10.jpeg"
                image = Image.fromarray(sample[:, actual : actual + 400])
                exif = Image.Exif()
                meta = {
                    "camera_stage_mapping": {
                        "image_resolution": [400, 400],
                        "image_to_stage_displacement_matrix": [[0, 1], [1, 0]],
                    }
                }
                exif[34665] = {37510: json.dumps(meta).encode()}
                image.save(folder / name, exif=exif, quality=98)
                fields.append(
                    dict(
                        image_file=name,
                        x_step=x,
                        y_step=0,
                        gx=cell,
                        gy=0,
                        is_tissue=True,
                    )
                )
            plan = Registration(folder)
            log = folder / "scan_log.jsonl"
            log.write_bytes(
                b"".join(json.dumps(f).encode() + b"\n" for f in fields) + b'{"gx":'
            )
            with log.open("rb") as stream:
                for rec in read_fields(stream):
                    plan.add(rec)
                self.assertEqual(stream.read(), b'{"gx":')
            report = plan.solve()
            self.assertEqual(report["components"], 2)
            first, second, island = report["placements"]
            self.assertAlmostEqual(second["x"] - first["x"], 44, delta=1)
            self.assertAlmostEqual(island["x"], 540, delta=0.1)
            mosaic = Mosaic(folder, report, 1000)
            result = mosaic.block(0, 0, mosaic.width, mosaic.height)
            gap = int((mosaic.hi[1, 0] + mosaic.lo[2, 0]) / 2)
            self.assertTrue(np.all(result[150, gap] == 255))
            self.assertLess(result[150, 650].mean(), 220)


if __name__ == "__main__":
    unittest.main()
