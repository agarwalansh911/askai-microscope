# ThinkScope • Specimen Pop • Phase 1

Open ThinkScope.html directly in a modern desktop browser for the portable preview. It embeds the artwork, offline Q&A, interface and microscope frames. No server, microphone, camera or network permission is needed. Settings are under + ( Menu ). Drag the microscope, try Explode, or focus the instrument and use arrow keys. Toggle reduced motion, low power and mascot behaviour from Settings.

## React source

Use Node 22.14 or newer with npm. Run from the thinkscope folder.

```sh
npm install
npm run dev
```

The postinstall step copies Anton, Bebas Neue, Figtree and JetBrains Mono plus their licences from Fontsource into public/fonts. The production app serves its own fonts. Run npm run lint, npm test and npm run build to check the React project. The build uses relative paths for deployment in a versioned folder.

The included single-file fallback was transpiled locally using TypeScript, Preact compatibility mode, a small hash router and store adapters. It uses custom SVG lettering for the home title and available system fonts. It does not reproduce Vite route splitting or include the four font files. Regenerate with npm run portable. The portable file embeds all images, so it is larger than the JS itself.

## Original site

The sibling bench directory contains the installer for the original Vue web app. It is pre-staged with the portable page. To stage a production React build instead, run npm run stage in this directory. Follow bench/README.md to deploy from the Jetson. The existing native app remains available through Menu → OpenFlexure tools. This redesign does not implement access control for the underlying native site's controls.

## Scope

The student home screen works offline in the portable file. Demo mode simulates the badge only. The slide artwork, daily selection, five-day streak, study progress and three-topic chat are examples. The two preview slides open as illustrations without calibrated measurements. Library persistence, viewer, hardware integration, study modes, reporting and Electron are later phases. No live device API calls are made by the new home. When embedded, selected links can transfer control to existing OpenFlexure tools.

## Assets and tests

Replace public/characters/<name>/<expression>.webp to swap character art. npm run art rebuilds the 56 original vector studies. The transparent microscope frames are pre-rendered from the photo-based approximation in scripts/render.cpp. The assembled and exploded views are illustrations, not calibrated models.

Run node tests/portable.cjs and node tests/portable.cjs --reduced for simulated DOM smoke tests. The fake canvas records drawing calls. Browser rendering, hardware interaction and frame-rate testing require a normal browser and the actual devices.
