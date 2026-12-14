# Design review • Phase 1

The reference puts the object in front of both the title and panel. The former dashboard gave the instrument and cards equal visual weight. The first screen now has a single reading path from title to instrument to library. This review compares the reference with the implemented layout and code. It is not a screenshot comparison from a running browser.

| File | Before | Current |
|---|---|---|
| src/app/main.tsx | Side rail, settings icon and avatar competed for attention. | Small wordmark, five centred parenthesised links, Scopey badge and menu. The mobile version moves navigation to a bottom pill. |
| src/styles/tokens.css | Moderate headings and mostly pale surfaces. | Display size clamps from 72px to 280px at 18vw. One colour anchors each route. |
| src/components/Headline.tsx | A sentence-sized greeting occupied the hero. | Oversized black lettering extends under the panel. The portable home uses individually drawn glyphs. |
| src/features/home/Home.tsx | Stacked summary cards occupied half the screen. | A single inset magenta field cuts through the title. The microscope sits above it. The left action and one tilted slide balance each other. Progress moves below the fold. |
| src/components/FrameScrubber.tsx | A small rotating concept model sat on a decorative dial. | The photo-based model takes centre stage, with a moving Tardi seat, direct dragging, arrow keys and exploded view. |
| src/components/Mascot.tsx and scripts/characters.cjs | No character interaction. | Seven custom vector characters, each with eight transparent WebP expressions. Cursor tilt, blink, short reactions, a sleep timer and a hint bubble are available. |
| src/components/EdgeTicker.tsx | No edge typography. | Vertical repeating biology phrases occupy both panel edges. Low power and reduced motion stop movement. |
| src/components/BlockWipe.tsx and src/styles/motion.css | Circular reveal and blur effects. | Destination colour travels upward for 450 ms and exits in 150 ms. The mascot rides the edge. Click skips, reduced motion fades. |
| src/styles/base.css | Outlined dashboard cards in a regular stack. | Rounded saturated field, black action pill, tilted paper slide, peel corner, petri dish and horizontal shelf. White on magenta has a computed contrast ratio of 4.85 to 1. |
| src/app/Preview.tsx | Generic destination placeholders. | Separate lemon, mint, night and orange route previews with distinct titles and characters. These are navigation targets only. |
| bench/assets/bench.js | A separate dashboard repeated the original rail. | An embedded home hands off to existing OpenFlexure tools. The earlier transition has been removed. |

## Still to check in a browser

Confirm the crop and mascot position at 360, 768, 1366 and 1920 px, the physical feel of dragging, keyboard focus after route changes and performance on the target 4 GB laptop. The full Control redesign remains in the hardware phase.
