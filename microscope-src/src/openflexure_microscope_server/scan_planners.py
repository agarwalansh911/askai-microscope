"""Functionality for planning scan routes.

A scan route can be planned by a ScanPlanner. There is a base class ``ScanPlanner``,
and then a child class that is still generic called RectGridPlanner that helps planning
anything where the movements are on a regtangular grid. RectGridPlanner has two usable
child classes:

* SmartSpiral - For spiralling around a samples but adjusting when background is
    detected
* RegularGridPlanner - For Raster and Snake scanning.
"""

# Future annotations needed for typhinting same class in __eq__ method. Other option
# would be to import Union and use a string.
from __future__ import annotations

import enum
import logging
from copy import copy
from typing import Any, Literal, Optional, TypeAlias

import numpy as np

LOGGER = logging.getLogger(__name__)

XYPos: TypeAlias = tuple[int, int]
XYZPos: TypeAlias = tuple[int, int, int]
XYPosList: TypeAlias = list[XYPos]
XYZPosList: TypeAlias = list[XYZPos]


class DistanceMetric(enum.Enum):
    """An enum for selecting distance metrics for grids.

    Grid distance metrics are:

    * Chebyshev (``CHEBYSHEV``) which is the larger of the number of x or y moves
        in the grid.
    * Manhattan (``MANHATTAN``) which is the number of moves between the two points
        following the grid. Or
    * Euclidean (``EUCLIDEAN``) which is the length of the direct route.
    """

    CHEBYSHEV = enum.auto()
    MANHATTAN = enum.auto()
    EUCLIDEAN = enum.auto()


def enforce_xy_tuple(value: XYPos) -> XYPos:
    """Check input is a tuple and is of length 2.

    If possible it will coerce the value to a tuple.

    :raises ValueError: if the input cannot be coerced to a tuple of length 2.
    """
    if not isinstance(value, (list, tuple)):
        raise TypeError("2 value tuple expected")
    if not len(value) == 2:
        raise ValueError("2 value tuple expected")
    if isinstance(value, list):
        return tuple(value)
    return value


def enforce_xyz_tuple(value: XYZPos) -> XYZPos:
    """Check input is a tuple and is of length 3.

    If possible it will coerce the value to a tuple.

    :raises ValueError: if the input cannot be coerced to a tuple of length 3.
    """
    if not isinstance(value, (list, tuple)):
        raise TypeError("3 value tuple expected")
    if not len(value) == 3:
        raise ValueError("3 value tuple expected")
    if isinstance(value, list):
        return tuple(value)
    return value


# Disable PLW1641, this warns against hash not being set when equals is. But the
# class shouldn't be hashable.
class FutureScanLocation:  # noqa PLW1641
    """Data for information on future locations to scan.

    This object is only used for internal calculation and data storage it shouldn't
    be an input or output of public methods.
    """

    def __init__(self, xy_pos: XYPos, **kwargs: Any) -> None:
        """Initialise FutureScanLocation with an xy position.

        :param xy_pos: The (x, y) position to scan.
        :param kwargs: Any other information about the location. This will be passed
            through to the VisitedScanLocation object.
        """
        self._xy_pos = enforce_xy_tuple(xy_pos)
        self.planner_data = copy(kwargs)

    @property
    def xy_tuple(self) -> XYPos:
        """The xy position tuple."""
        return self._xy_pos

    def __eq__(self, other: Any) -> bool:
        """Check for equality, only checks the xy position.

        Will check against tuple or other FutureScanLocation object.
        """
        if isinstance(other, FutureScanLocation):
            return self._xy_pos == other.xy_tuple
        if isinstance(other, tuple) and len(other) == 2:
            return self._xy_pos[:2] == other
        return NotImplemented


# Disable PLW1641, this warns against hash not being set when equals is. But the
# class shouldn't be hashable.
class VisitedScanLocation:  # noqa PLW1641
    """Data for information on locations already visited during a scan.

    This object is only used for internal calculation and data storage it shouldn't
    be an input or output of public methods.
    """

    def __init__(
        self, xyz_pos: XYZPos, imaged: bool, focused: bool, **kwargs: Any
    ) -> None:
        """Initialise VisitedScanLocation with an xyz-position, and whether imaged/focused.

        :param xyz_pos: The (x, y, z) position visited.
        :param imaged: True if an image was taken, False if not (due to background
            detect)
        :param focused: True if autofocus completed successfully
        :param kwargs: Any other information about the location. This should be passed
            through to from the FutureScanLocation object that requested the location
            to be scanned.
        """
        self._xyz_pos = enforce_xyz_tuple(xyz_pos)
        self.imaged = imaged
        self.focused = focused
        self.planner_data = copy(kwargs)

    @property
    def xyz_tuple(self) -> XYZPos:
        """The xyz position tuple."""
        return self._xyz_pos

    @property
    def xy_tuple(self) -> XYPos:
        """The xy position tuple."""
        return self._xyz_pos[:2]

    def __eq__(self, other: Any) -> bool:
        """Check for equality, only checks the xyz-position or xy-position if z isn't available.

        Will check xyz-position against 3-value tuples and other VisitedScanLocation
        objects.

        Will check xy-position against 2-value tuples and FutureScanLocation objects.
        """
        if isinstance(other, VisitedScanLocation):
            return self._xyz_pos == other.xyz_tuple
        if isinstance(other, FutureScanLocation):
            return self._xyz_pos[:2] == other.xy_tuple
        if isinstance(other, tuple):
            if len(other) == 2:
                return self._xyz_pos[:2] == other
            if len(other) == 3:
                return self._xyz_pos == other
        return NotImplemented


class ScanPlanner:
    """A base class for a scan planner.

    This should never be used directly for a scan, it should be subclassed.

    Each subclass should implement at least the methods with NotImplementedError
    set:

    * ``_parse()`` - to parse the planner_settings dictionary, saving values to class
        variables
    * ``_initial_location_list()`` - Sets the list of locations for the scan to follow

    For a simple scan pattern this should be sufficient. For more complex ones that
    dynamically adjust the path it is suggested to override ``mark_location_visited()``
    calling ``super().mark_location_visited()`` at the start of the method so that all
    locations are adjusted.

    When subclassing be sure to use ``enforce_xy_tuple`` and ``enforce_xyz_tuple`` on
    any user data before running.
    """

    def __init__(
        self, initial_position: XYPos, planner_settings: Optional[dict] = None
    ) -> None:
        """Set up lists for the path planning, and scan history."""
        self._initial_position = enforce_xy_tuple(initial_position)
        self._parse(planner_settings)

        self._remaining_locations: list[FutureScanLocation] = (
            self._initial_location_list()
        )
        self._path_history: list[VisitedScanLocation] = []

    @property
    def scan_complete(self) -> bool:
        """Return True if there are no locations left to scan."""
        return not self._remaining_locations

    @property
    def completion_reason(self) -> str:
        """A human readable explanation of why the scan has (or hasn't) finished.

        The base implementation only distinguishes "still going" from "ran out of
        planned locations". Subclasses that can stop for more than one reason (for
        example, hitting a range limit vs. running out of sample to follow) should
        override this to give a more specific explanation, as this is used for
        end-of-scan logging.
        """
        if not self.scan_complete:
            raise RuntimeError(
                "Attempted to check scan completion reason before scan completed."
            )
        # If the scan planner knows the scan is complete then all sites are visited.
        return "Scan completed: every planned location was visited."

    @property
    def remaining_locations(self) -> XYPosList:
        """Property to access a copy of the remaining_locations."""
        return [loc.xy_tuple for loc in self._remaining_locations]

    @property
    def imaged_locations(self) -> XYZPosList:
        """Property to access a copy of the imaged_locations."""
        return [loc.xyz_tuple for loc in self._path_history if loc.imaged]

    @property
    def focused_locations(self) -> list[VisitedScanLocation]:
        """Property to access a copy of the focused_locations."""
        return [loc for loc in self._path_history if loc.focused]

    @property
    def focused_locations_xyz(self) -> XYZPosList:
        """Property to access a copy of the focused_locations."""
        return [loc.xyz_tuple for loc in self._path_history if loc.focused]

    @property
    def path_history(self) -> XYPosList:
        """Property to access a copy of the path_history."""
        return [loc.xy_tuple for loc in self._path_history]

    def _parse(self, planner_settings: Optional[dict] = None) -> None:
        """Parse any settings sent to this planner and store them if needed."""
        raise NotImplementedError("Did you call the ScanPlanner base class?")

    def _initial_location_list(self) -> list[FutureScanLocation]:
        """Set the initial list of locations for this scan planner.

        This is called on initialisation.

        For a simple grid scan/snake scan this would be all locations to move to.

        :return: A list of FutureScanLocation objects with all planned locations.
        """
        raise NotImplementedError("Did you call the ScanPlanner base class?")

    def position_visited(self, position: XYPos | FutureScanLocation) -> bool:
        """Return True if input scan position has been visited before."""
        # Ensure tuple for correct matching!
        return position in self._path_history

    def get_visited_location(
        self, position: XYPos | XYZPos | FutureScanLocation
    ) -> VisitedScanLocation:
        """Return the scan location from the history that matches the input position."""
        # Ignoring type as self._path_history has type List[VisitedScanLocation], and
        # VisitedScanLocation implements __eq__ for XYPos & XYZPos & FutureScanLocation
        # however this is not statically detectable by MyPy
        index = self._path_history.index(position)  # type: ignore[arg-type]
        return self._path_history[index]

    def position_planned(self, position: XYPos | FutureScanLocation) -> bool:
        """Return True if input scan position position is planned."""
        # Ensure tuple for correct matching!
        return position in self._remaining_locations

    def get_next_location_and_z_estimate(self) -> tuple[XYPos, Optional[int]]:
        """Return the next location to scan and its estimated z-position.

        Note z-position may be None! This indicates that the current z, position
        should be used.
        """
        if self.scan_complete:
            raise RuntimeError("Can't get next position, scan is complete")

        next_location = self._remaining_locations[0].xy_tuple

        # Each scanner defines its own method of choosing a representative nearby site
        closest_pos = self.select_nearby_focus_site(next_location)
        z = None if closest_pos is None else closest_pos[2]

        return next_location, z

    def select_nearby_focus_site(self, next_location: XYPos) -> Optional[XYZPos]:
        """Return the focused site near xy_pos according to the tiebreak."""
        raise NotImplementedError("Did you call the ScanPlanner base class?")

    def mark_location_visited(
        self, xyz_pos: XYZPos, imaged: bool, focused: bool
    ) -> None:
        """Mark the location as visited.

        :param xyz_pos: the x_y_z position
        :param imaged: true if an image was taken, false if not (due to background detect)
        :param focused: true if autofocus completed successfully
        """
        # ensure is tuple!
        xyz_pos = enforce_xyz_tuple(xyz_pos)

        # Remove the expected position from the remaining locations list
        # and check it's correct
        expected_pos = self._remaining_locations[0]
        if xyz_pos[:2] != expected_pos.xy_tuple:
            raise RuntimeError("Wrong scan location visited!")
        self._remaining_locations.pop(0)

        # Append xy position for path_history
        self._path_history.append(
            VisitedScanLocation(
                xyz_pos=xyz_pos,
                imaged=imaged,
                focused=focused,
                **expected_pos.planner_data,
            )
        )

    def _grid_to_future_locations(
        self,
        grid: list[list[XYPos]],
    ) -> list[FutureScanLocation]:
        """Flatten a 2D grid of coordinates into flat list of FutureScanLocation objects.

        :param grid: A 2D nested list of XY coordinates

        :return: A flattened list of FutureScanLocations
        """
        # Loop over each location in each line to flatten grid into single list.
        return [FutureScanLocation(location) for line in grid for location in line]


class RectGridPlanner(ScanPlanner):
    """Base class for planners that operate on a rectangular grid."""

    _dx: int = 0
    _dy: int = 0

    def _parse(self, planner_settings: Optional[dict] = None) -> None:
        expected_keys = ["dx", "dy"]
        invalid_msg = "RectGridPlanner requires planner_settings with keys: "
        if not planner_settings or not all(
            k in planner_settings for k in expected_keys
        ):
            raise KeyError(invalid_msg + ",".join(expected_keys))

        self._dx = int(planner_settings["dx"])
        self._dy = int(planner_settings["dy"])

    def _adjacent_positions(self, xy_pos: XYPos) -> XYPosList:
        return [
            (xy_pos[0] - self._dx, xy_pos[1]),
            (xy_pos[0] + self._dx, xy_pos[1]),
            (xy_pos[0], xy_pos[1] - self._dy),
            (xy_pos[0], xy_pos[1] + self._dy),
        ]

    def moves_between(
        self,
        starting_pos: XYPos | np.ndarray | FutureScanLocation | VisitedScanLocation,
        ending_pos: XYPos | np.ndarray | FutureScanLocation | VisitedScanLocation,
        metric: DistanceMetric,
    ) -> float:
        """Return displacement in grid-move units as a numpy array [dx_moves, dy_moves].

        :param starting_pos: the position to measure from
        :param ending_pos: the position to measure to
        :param metric: How the distance is calculated. See `DistanceMetric`
        """
        if isinstance(starting_pos, (FutureScanLocation, VisitedScanLocation)):
            starting_pos = starting_pos.xy_tuple
        if isinstance(ending_pos, (FutureScanLocation, VisitedScanLocation)):
            ending_pos = ending_pos.xy_tuple

        move_size = np.array([self._dx, self._dy], dtype="float64")

        starting_pos = np.array(starting_pos, dtype="float64")
        ending_pos = np.array(ending_pos, dtype="float64")

        displacement = (ending_pos - starting_pos) / move_size
        if metric == DistanceMetric.CHEBYSHEV:
            return float(np.max(np.abs(displacement)))
        if metric == DistanceMetric.MANHATTAN:
            return float(np.sum(np.abs(displacement)))
        return float(np.linalg.norm(displacement))

    def _intermediate_position(self, xy_pos1: XYPos, xy_pos2: XYPos) -> XYPos:
        """Return an (x,y) position halfway between two input positions."""
        x = (xy_pos1[0] + xy_pos2[0]) // 2
        y = (xy_pos1[1] + xy_pos2[1]) // 2
        return (x, y)

    def select_nearby_focus_site(self, next_position: XYPos) -> Optional[XYZPos]:
        """Return a focused site near the given position to estimate Z for the next move.

        Looks for all previously focused locations that are within the scan
        step size (self._dx, self._dy) of ``next_position``. Among these nearby focused
        sites, it returns the most recently imaged one.

        This is suitable for raster or snake scans, where the scan may move along a row
        or column and then jump to a new row/column. If no nearby focused sites exist,
        returns None.

        :param next_position: The XY position where the next image will be taken.
        :return: The XYZ tuple of the closest and most recent focused site, or None if
                no focused locations exist.
        """
        focused_locations = self.focused_locations
        if not focused_locations:
            return None

        def sort_key(pos: VisitedScanLocation) -> float:
            return self.moves_between(next_position, pos, DistanceMetric.MANHATTAN)

        # Sort by the total number of dx and dy moves between sites, then by most
        # recent. Using reverse=True puts the most recent, nearest at the end
        nearby_focus_locations = sorted(focused_locations, key=sort_key, reverse=True)

        # Pick the most recent nearby site
        return nearby_focus_locations[-1].xyz_tuple


class SmartSpiral(RectGridPlanner):
    """A scan planner that spirals outward from the centre, prioritising short moves.

    This planner spirals out from the centre, but prioritises short moves over rigidly
    sticking to minimising radius from the centre of the scan.

    Each time and image is taken the four neighbouring images are added
    to the list of positions to image (unless they are already listed or
    tried). However, if a location is not imaged due no sample being detected,
    then neighbouring positions are not imaged.

    The next image taken is the fewest scan sites (moves in dx and dy) from the current
    site, with ties broken by minimising the moves away from the start of the scan.
    Final tiebreak is the distance to each site, in motor steps rather than multiple of
    dx and dy.
    """

    # The maximum distance for the scan to run in any direction.
    # Any future moves which would move beyond this distance are not appended.
    _max_dist: int = 0

    # Set to True the first time a candidate position is rejected for being
    # beyond _max_dist. Used to distinguish "ran out of range" from "ran out
    # of sample" when reporting why the scan finished.
    _reached_max_dist: bool = False

    def _is_primary_location(
        self, location: FutureScanLocation | VisitedScanLocation
    ) -> bool:
        """Return True if input is a primary location not a secondary (intermediate) location."""
        return location.planner_data["primary"]

    @property
    def secondary_locations(self) -> XYZPosList:
        """A list of all secondary (intermediate) locations."""
        return [
            loc.xyz_tuple
            for loc in self._path_history
            if not self._is_primary_location(loc)
        ]

    @property
    def completion_reason(self) -> str:
        """Explain why the spiral scan finished.

        A spiral scan stops adding new locations once every remaining edge of
        the spiral has either found background (nothing left to follow) or
        would move beyond ``max_dist``. This distinguishes those two cases:
        if any candidate location was ever rejected for being out of range,
        the range limit is reported as (at least part of) the reason;
        otherwise the scan concluded naturally because it was surrounded by
        background on all sides.
        """
        if not self.scan_complete:
            raise RuntimeError(
                "Attempted to check scan completion reason before scan completed."
            )
        if self._reached_max_dist:
            return (
                "Scan stopped because it reached the maximum allowed range of motion."
            )
        return "Scan completed: the scanned area was fully surrounded by background."

    def _parse(self, planner_settings: Optional[dict] = None) -> None:
        super()._parse(planner_settings)

        if not planner_settings or "max_dist" not in planner_settings:
            raise KeyError("SmartSpiral requires max_dist")

        self._max_dist = int(planner_settings["max_dist"])

    def _initial_location_list(self) -> list[FutureScanLocation]:
        """Set the initial list of locations for this scan planner.

        This is called on initialisation.

        For smart spiral this is just the first point
        """
        return [FutureScanLocation(self._initial_position, primary=True)]

    def mark_location_visited(
        self, xyz_pos: XYZPos, imaged: bool = True, focused: bool = True
    ) -> None:
        """Mark the location as visited.

        :param xyz_pos: the x_y_z position
        :param imaged: true if an image was taken, false if not (due to background detect)
        :param focused: true if autofocus completed successfully
        """
        # First call the base class to update the positions
        super().mark_location_visited(xyz_pos, imaged, focused)

        xy_pos = enforce_xy_tuple(xyz_pos[:2])
        if self._is_primary_location(self._path_history[-1]):
            if imaged:
                self._add_surrounding_positions(xy_pos)
            else:
                self._add_intermediate_positions(xy_pos)
            # Don't re-sort after imaging a secondary location or it can cause scan
            # direction to reverse, breaking the spiral.
            self._re_sort_remaining_locations(xy_pos)

    def _add_surrounding_positions(self, xy_pos: XYPos) -> None:
        """Add the 4 surrounding positions to the list of remaining locations to visit.

        This adds the surrounding positions (with 4 point connectivity) to the
        remaining locations list if they are not:

        * too far away
        * already planned
        * already visited

        If the already visited position was not imaged then an intermediate location is
        added. See also self._add_intermediate_positions() for adding intermediate
        locations after visiting a location that was not imaged.
        """
        new_positions = self._adjacent_positions(xy_pos)

        for new_pos in new_positions:
            # Skip position if already planned
            if self.position_planned(new_pos):
                continue
            if self.position_visited(new_pos):
                # Get the VisitedScanLocation object if already visited
                visited = self.get_visited_location(new_pos)
                if visited.imaged:
                    # If this adjacent position was imaged successfully already then skip.
                    continue
                # If it wasn't imaged add an intermediate location between the
                # last imaged position and this one.
                i_pos = self._intermediate_position(xy_pos, new_pos)
                # Set primary=False surrounding images are not added once imaged.
                i_loc = FutureScanLocation(i_pos, primary=False)
                # Append instantly without checking max_distance as this is between
                # imaged points.
                self._remaining_locations.append(i_loc)
                continue

            dist = distance_between(new_pos, self._initial_position)
            if dist > self._max_dist:
                LOGGER.debug("Rejected moving to %s as it is out of range", new_pos)
                self._reached_max_dist = True
                continue
            new_loc = FutureScanLocation(new_pos, primary=True)
            self._remaining_locations.append(new_loc)

    def _add_intermediate_positions(self, xy_pos: XYPos) -> None:
        """Add intermediate points after locating a background location.

        This is called after an image is recorded that was background. Intermediate
        locations are added between any adjacent locations that were successfully
        imaged due to being labelled as containing sample.

        Note that in the case that an imaged location has an adjacent background image
        then adding the intermediate image will be handled by
        _add_surrounding_positions().
        """
        surrounding_positions = self._adjacent_positions(xy_pos)

        for surr_pos in surrounding_positions:
            if self.position_visited(surr_pos):
                # Get the VisitedScanLocation object if already visited
                visited = self.get_visited_location(surr_pos)
                if not visited.imaged:
                    # If it wasn't imaged then skip this position
                    continue
                # If surrounding location was imaged add an intermediate location
                # between the most recent position and this imaged position.
                i_pos = self._intermediate_position(xy_pos, surr_pos)
                # Set primary=False surrounding images are not added once imaged.
                i_loc = FutureScanLocation(i_pos, primary=False)
                # Append instantly without checking max_distance as this is between
                # imaged points.
                self._remaining_locations.append(i_loc)

    def _re_sort_remaining_locations(self, current_pos: XYPos) -> None:
        """Sort the remaining positions based on the current location."""

        # Defined rather than use a lambda for readability
        def sort_key(pos: FutureScanLocation) -> tuple[bool, float, float, float]:
            return (
                self._is_primary_location(pos),  # False sorts low
                self.moves_between(current_pos, pos, DistanceMetric.CHEBYSHEV),
                self.moves_between(
                    self._initial_position, pos, DistanceMetric.CHEBYSHEV
                ),
                distance_between(current_pos, pos),
            )

        self._remaining_locations.sort(key=sort_key)

    def select_nearby_focus_site(self, xy_pos: XYPos) -> Optional[XYZPos]:
        """Return the xyz position of the nearby site with the lowest z position.

        Lowest position is best, as starting too high causes smart stacking to
        autofocus and restart. Starting too low just requires extra movements in +z.
        Nearby is defined as within 1.1 times the larger of the x and y scan offsets.

        If no focused sites are within this range, use the height of the nearest
        focused site.

        Returns None if no focused locations are present
        """
        # save to variable rather than search for focussed sites each time.
        focused_locations = self.focused_locations_xyz
        if not focused_locations:
            return None

        # must be float64 to deal with large coordinates
        current_pos = np.array(xy_pos, dtype="float64")
        focused_arr = np.array(focused_locations, dtype="float64")

        # Find focused sites within dx and dy
        dx_ok = np.abs(focused_arr[:, 0] - current_pos[0]) <= self._dx
        dy_ok = np.abs(focused_arr[:, 1] - current_pos[1]) <= self._dy
        nearby_indices = np.where(dx_ok & dy_ok)[0]

        # If no neighbouring sites were focused, choose the closest
        if len(nearby_indices) == 0:
            deltas = focused_arr[:, :2] - current_pos
            dists = np.linalg.norm(deltas, axis=1)
            min_dist = np.min(dists)
            nearby_indices = np.where(dists == min_dist)[0]

        nearby_sites = focused_arr[nearby_indices]

        # Choose the lowest z
        min_z = np.min(nearby_sites[:, 2])

        # Among those with min z, choose the most recent
        chosen_site = nearby_sites[nearby_sites[:, 2] == min_z][-1]

        return (
            int(chosen_site[0]),
            int(chosen_site[1]),
            int(chosen_site[2]),
        )


class SnakeFrontierPlanner(ScanPlanner):
    """Inspect each field once, prioritising the tissue boundary after two blanks."""

    def _parse(self, planner_settings: Optional[dict] = None) -> None:
        if not planner_settings:
            raise ValueError("Missing Histo Scan grid settings")
        across = planner_settings.get("across") or (planner_settings["dx"], 0)
        down = planner_settings.get("down") or (0, planner_settings["dy"])
        self._across = enforce_xy_tuple(across)
        self._down = enforce_xy_tuple(down)
        self._inverse = np.linalg.inv([self._across, self._down])
        self._max_dist = int(planner_settings.get("max_dist", 45000))
        # Project the motor-travel rectangle onto both calibrated grid axes.
        # The existing motor-space check clips rotated corners during traversal.
        travel_radius = int(np.ceil(self._max_dist * np.abs(self._inverse).sum(axis=0).max()))
        tile_cap = int(planner_settings.get("max_grid_radius", 0))
        self._radius = min(tile_cap, travel_radius) if tile_cap else travel_radius
        self._focus_deadband = int(planner_settings.get("focus_deadband", 30))
        self._focus_samples: list[XYZPos] = []
        self._centre_focus: dict[int, int] = {}
        self._verified_row_focus: dict[XYPos, int] = {}
        self._focus_span = int(planner_settings.get("focus_span", 1000))
        self._previous_cell: Optional[XYPos] = None
        self._last_z: Optional[int] = None
        self._visited_cells: set[XYPos] = set()
        self._tissue_frontier: set[XYPos] = set()
        self._consecutive_blanks = 0
        self._follow_specimen = bool(planner_settings.get("follow_specimen", False))
        self._field_coverage: Optional[float] = None
        self._detected_tissue: Optional[bool] = None
        self._centre_edge_points: dict[XYPos, XYPos] = {}
        self._unfocused_tissue_fields = 0
        self._field_has_tissue = False
        self._below_centre_threshold = False
        self._centre_limits: list[str] = []
        self._cells = self._specimen_cells() if self._follow_specimen else self._scan_cells()

    def set_field_coverage(self, coverage: float, is_tissue: Optional[bool] = None) -> None:
        """Record the measured tissue percentage for the current field."""
        self._field_coverage = coverage
        self._detected_tissue = is_tissue

    def _row_pass(self, x: int, y: int, direction: int, required_end: int,
                  blank_limit: int = 2):
        """Check through the expected tissue span and stop after two blank fields."""
        content = []
        blanks = 0
        while abs(x) <= self._radius and self._in_bounds(x, y):
            yield x, y
            if self._field_has_tissue:
                content.append(x)
                blanks = 0
            else:
                blanks += 1
                if blanks >= blank_limit and (x - required_end) * direction >= 0:
                    break
            x += direction
        return content

    def _centre_pass(self, start: int, direction: int):
        """Stop at the first field below 15% or at the configured travel boundary."""
        content = []
        x = start
        while abs(x) <= self._radius and self._in_bounds(x, 0):
            yield x, 0
            if self._below_centre_threshold:
                return content
            if self._field_has_tissue:
                content.append(x)
            x += direction
        # Use the remaining motor travel when it adds at least half a grid step.
        # Its stage coordinates are recorded exactly, even though the spacing
        # differs from that of the regular tiles.
        stride = max(map(abs, self._across))
        edge_index = self._max_dist / stride
        if abs(x) <= self._radius and abs(x) - 0.5 < edge_index < abs(x):
            edge = tuple(
                start_pos + round(direction * delta * edge_index)
                for start_pos, delta in zip(self._initial_position, self._across)
            )
            self._centre_edge_points[x, 0] = edge
            yield x, 0
            if self._below_centre_threshold:
                return content
            if self._field_has_tissue:
                content.append(x)
        if content:
            self._centre_limits.append("right" if direction > 0 else "left")
        return content

    def _specimen_cells(self):
        """Find the centre row's edges, then snake below and above it."""
        right = yield from self._centre_pass(0, 1)
        left = yield from self._centre_pass(-1, -1)
        centre = left + right
        if not centre:
            return

        for vertical in (1, -1):
            previous = centre
            # Finish the centre row on the left. Approach the upper pass
            # from the anchor side after the lower pass ends.
            direction = 1
            blank_rows = 0
            for distance in range(1, self._radius + 1):
                y = vertical * distance
                valid = [x for x in range(-self._radius, self._radius + 1)
                         if self._in_bounds(x, y)]
                if not valid:
                    break
                margin = 2 + 2 * blank_rows
                low = max(valid[0], min(previous) - margin)
                high = min(valid[-1], max(previous) + margin)
                if low > high:
                    break
                start, end = (low, high) if direction == 1 else (high, low)
                # If tissue reaches the near edge of the search window, first
                # extend outward before continuing to the far side of the row.
                yield start, y
                near = [start] if self._field_has_tissue else []
                if self._field_has_tissue:
                    near.extend((yield from self._row_pass(
                        start - direction, y, -direction, start - direction
                    )))
                far = yield from self._row_pass(start + direction, y, direction, end)
                tissue = near + far
                if tissue:
                    previous = tissue
                    blank_rows = 0
                else:
                    blank_rows += 1
                    if blank_rows == 2:
                        break
                direction = -direction

    def _scan_cells(self):
        radius = self._radius
        # Split the centre row so the scan can start on the user's current field.
        yield from ((x, 0) for x in range(radius + 1) if self._in_bounds(x, 0))
        for y in range(1, radius + 1):
            xs = range(-radius, radius + 1)
            for x in reversed(xs) if y % 2 else xs:
                if self._in_bounds(x, y):
                    yield x, y
        # Approach the remaining half-row from the nearer end of the lower sweep.
        xs = range(-radius, 0) if radius % 2 else range(-1, -radius - 1, -1)
        yield from ((x, 0) for x in xs if self._in_bounds(x, 0))
        for row in range(1, radius + 1):
            xs = range(-radius, radius + 1)
            for x in reversed(xs) if (row + radius) % 2 == 0 else xs:
                if self._in_bounds(x, -row):
                    yield x, -row

    def _in_bounds(self, x: int, y: int) -> bool:
        return all(abs(x * a + y * b) <= self._max_dist
                   for a, b in zip(self._across, self._down))

    def _steps(self, cell: XYPos) -> XYPos:
        if cell in self._centre_edge_points:
            return self._centre_edge_points[cell]
        x, y = cell
        return (self._initial_position[0] + x * self._across[0] + y * self._down[0],
                self._initial_position[1] + x * self._across[1] + y * self._down[1])

    def grid_index(self, xy_pos: XYPos) -> XYPos:
        grid = (np.array(xy_pos) - self._initial_position) @ self._inverse
        return int(round(grid[0])), int(round(grid[1]))

    def _initial_location_list(self) -> list[FutureScanLocation]:
        for cell in self._cells:
            if cell not in self._visited_cells:
                return [FutureScanLocation(self._steps(cell))]
        return []

    @property
    def completion_reason(self) -> str:
        if not self._follow_specimen:
            return super().completion_reason
        if not self.scan_complete:
            raise RuntimeError("Scan is still running")
        message = "Specimen sweep completed within the configured motor range."
        if self._centre_limits:
            sides = " and ".join(self._centre_limits)
            message += f" Centre row hit the configured limit on the {sides} before reaching the 15% tissue edge."
        if self._unfocused_tissue_fields:
            message += f" {self._unfocused_tissue_fields} tissue fields failed focus verification and were excluded."
        return message

    def _predict_z(self, cell: tuple[int, int]) -> Optional[int]:
        """Predict the focus height from a local plane through recent sites."""
        if not self._focus_samples:
            return None
        x, y = self._steps(cell)
        samples = np.asarray(self._focus_samples, dtype="float64")
        dist2 = (samples[:, 0] - x) ** 2 + (samples[:, 1] - y) ** 2
        order = np.argsort(dist2)
        nearest = samples[order[0]]
        local = samples[order[:6]]
        if len(local) >= 4:
            # Centre the coordinates so the least-squares fit stays well conditioned.
            mx, my = float(local[:, 0].mean()), float(local[:, 1].mean())
            design = np.c_[local[:, 0] - mx, local[:, 1] - my, np.ones(len(local))]
            coeffs, _, rank, _ = np.linalg.lstsq(design, local[:, 2], rcond=None)
            if rank == 3:
                prediction = float(
                    coeffs[0] * (x - mx) + coeffs[1] * (y - my) + coeffs[2]
                )
                residual = np.abs(design @ coeffs - local[:, 2])
                if np.median(residual) <= max(4 * self._focus_deadband, 100):
                    prediction = int(round(prediction))
                else:
                    prediction = int(round(np.median(local[:4, 2])))
                if self._last_z is not None:
                    prediction = int(
                        max(self._last_z - 200, min(self._last_z + 200, prediction))
                    )
                return prediction
        nearest_z = int(nearest[2])
        if self._last_z is not None:
            nearest_z = int(
                max(self._last_z - 200, min(self._last_z + 200, nearest_z))
            )
        return nearest_z

    def _row_entry_focus(self, cell: XYPos) -> Optional[int]:
        """Extrapolate the measured height trend at the start of a new row."""
        if not self._follow_specimen or self._previous_cell is None:
            return None
        x, y = cell
        previous_y = self._previous_cell[1]
        direction = y - previous_y
        if abs(direction) != 1:
            return None
        for column in (x, x - 1, x + 1):
            previous = self._verified_row_focus.get((column, previous_y))
            before = self._verified_row_focus.get((column, previous_y - direction))
            if previous is not None and before is not None:
                change = max(-self._focus_span, min(self._focus_span, previous - before))
                return previous + change
        return None

    def get_next_location_and_z_estimate(self) -> tuple[XYPos, Optional[int]]:
        """Return the next site, and a Z estimate only when the plane has moved."""
        if self.scan_complete:
            raise RuntimeError("Can't get next position, scan is complete")
        xy_pos = self._remaining_locations[0].xy_tuple
        cell = self.grid_index(xy_pos)
        # Re-enter the upper section at a nearby verified centre-row plane.
        # A local Z limit is appropriate within a pass, but not across an
        # entire specimen after the lower pass has changed focus height.
        entering_upper = (
            self._follow_specimen and cell[1] < 0
            and self._previous_cell is not None and self._previous_cell[1] >= 0
        )
        if entering_upper and self._centre_focus:
            nearest_column = min(self._centre_focus, key=lambda x: abs(x - cell[0]))
            z = self._centre_focus[nearest_column]
        else:
            z = self._row_entry_focus(cell)
            if z is None:
                z = self._predict_z(cell)
        if (
            z is not None
            and self._last_z is not None
            and abs(z - self._last_z) <= self._focus_deadband
        ):
            # Keep the Z motor stationary for this XY move.
            z = None
        return xy_pos, z

    def mark_location_visited(
        self, xyz_pos: XYZPos, imaged: bool = True, focused: bool = True
    ) -> None:
        """Consume exactly one field whether it was saved or classified as glass."""
        super().mark_location_visited(xyz_pos, imaged, focused)
        self._last_z = xyz_pos[2]
        cell = self.grid_index(xyz_pos[:2])
        self._visited_cells.add(cell)
        self._previous_cell = cell
        if focused:
            if self._follow_specimen:
                self._verified_row_focus[cell] = xyz_pos[2]
                if cell[1] == 0:
                    self._centre_focus[cell[0]] = xyz_pos[2]
            self._focus_samples.append(xyz_pos)
            del self._focus_samples[:-64]
        tissue = focused if self._detected_tissue is None else self._detected_tissue
        self._detected_tissue = None
        if tissue and not imaged:
            self._unfocused_tissue_fields += 1
        if self._follow_specimen:
            self._field_has_tissue = tissue
            self._below_centre_threshold = (
                not focused if self._field_coverage is None else self._field_coverage < 15
            )
            self._field_coverage = None
            self._remaining_locations = self._initial_location_list()
            return

        self._tissue_frontier.discard(cell)
        x, y = cell
        # Histo Scan reports a focus height for tissue only, even if glass is saved.
        if focused:
            self._consecutive_blanks = 0
            for neighbour in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if (
                    neighbour not in self._visited_cells
                    and max(map(abs, neighbour)) <= self._radius
                    and self._in_bounds(*neighbour)
                ):
                    self._tissue_frontier.add(neighbour)
        else:
            self._consecutive_blanks += 1

        if self._consecutive_blanks >= 2 and self._tissue_frontier:
            next_cell = min(
                self._tissue_frontier,
                key=lambda candidate: (
                    candidate[1] == y,
                    abs(candidate[0] - x) + abs(candidate[1] - y),
                    candidate,
                ),
            )
            self._remaining_locations = [FutureScanLocation(self._steps(next_cell))]
            self._consecutive_blanks = 0
            return

        # Resume the original sweep when there are no nearby tissue leads.
        self._remaining_locations = self._initial_location_list()


class RegularGridPlanner(RectGridPlanner):
    """A scan planner that performs a snake or a raster scan.

    Direction cannot yet be set it always scans, right and down from a corner.

    This planner starts at the corner of the region to scan, snaking back and forth,
    starting moving right and down (assuming positive dx and dy.)
    """

    _x_count: int = 0
    _y_count: int = 0
    _style: Literal["snake", "raster"]

    def _parse(self, planner_settings: Optional[dict] = None) -> None:
        super()._parse(planner_settings)

        expected_keys = ["x_count", "y_count", "style"]
        invalid_msg = "RegularGrid requires planner_settings with keys: "
        if not planner_settings or not all(
            k in planner_settings for k in expected_keys
        ):
            raise KeyError(invalid_msg + ",".join(expected_keys))

        self._x_count = int(planner_settings["x_count"])
        self._y_count = int(planner_settings["y_count"])
        style = planner_settings["style"]
        if style not in ("snake", "raster"):
            raise ValueError(
                f"Unknown regular grid style {style}. Use snake or raster."
            )
        self._style = style

    def _initial_location_list(self) -> list[FutureScanLocation]:
        """Set the initial list of locations for this scan planner.

        This is called on initialisation.

        For snake scan, this is the full grid, and none will be added during scanning.
        """
        grid = create_rectangular_scan_path(
            starting_pos=self._initial_position,
            x_count=self._x_count,
            y_count=self._y_count,
            dx=self._dx,
            dy=self._dy,
            style=self._style,
        )

        return self._grid_to_future_locations(grid)


def distance_between(
    current_pos: XYPos | np.ndarray | FutureScanLocation,
    next_pos: XYPos | np.ndarray | FutureScanLocation,
) -> float:
    """Calculate the distance between the two xy positions.

    This was previously called ``distance_to_site``
    """
    if isinstance(current_pos, FutureScanLocation):
        current_pos = current_pos.xy_tuple
    if isinstance(next_pos, FutureScanLocation):
        next_pos = next_pos.xy_tuple
    next_pos = np.array(next_pos, dtype="float64")
    current_pos = np.array(current_pos, dtype="float64")
    return float(np.linalg.norm(next_pos - current_pos))


def create_rectangular_scan_path(
    *,
    starting_pos: XYPos,
    x_count: int,
    y_count: int,
    dx: int,
    dy: int,
    style: Literal["snake", "raster"],
) -> list[list[XYPos]]:
    """Generate a 2D grid of (x, y) coordinates representing a rectangular scan path.

    The grid is generated from starting_pos, and expanded in the
    positive x and y directions using the provided step sizes. The scan order
    can be either raster (left-to-right for every row) or snake (alternating
    left-to-right and right-to-left per row).

    :param starting_pos: Starting (x, y) position for the scan grid.
    :param x_count: Number of points in the x-direction (columns).
    :param y_count: Number of points in the y-direction (rows).
    :param dx: Step size between points in the x-direction.
    :param dy: Step size between points in the y-direction.
    :param style: Scan pattern style. Either raster or snake.
    :return: Nested list of (x, y) coordinates arranged by row.
    """
    coords: list[list[XYPos]] = []

    # Populate grid with coordinates in a regular grid
    for y_index in range(y_count):  # rows
        row = [
            (starting_pos[0] + x_index * dx, starting_pos[1] + y_index * dy)
            for x_index in range(x_count)
        ]
        if style == "snake" and y_index % 2 == 1:
            row.reverse()
        coords.append(row)
    return coords
