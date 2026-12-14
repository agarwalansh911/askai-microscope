# OpenFlexure site update · Phases 1 through 7

This extension mounts inside the existing Vue app at http://192.168.0.23:5000/. The installer registers clean page paths in the existing FastAPI static handler and updates the original index and versioned assets. It leaves the camera service, Orin AI configuration and standalone ThinkScope page untouched.

## Offline access

See OFFLINE.md for the Jetson installer, original-address browser setup and the offline feature list.

## Navigation

The main pages are /, /library, /study, /scope and /create. The previous index.html address still works. Refreshing a teacher page requires unlocking again. Students opens Library. Teachers opens the PIN gate for the original instrument tools. Scroll up to bring back the header. Menu → Settings contains display preferences.

## Install on the configured Orin NX

The first installation changes the server routes. Once the installer reports that clean URLs need a restart, restart the OpenFlexure server when the stage and camera are idle. Run the same installer again to verify all links. The installer never restarts the device during acquisition.

Finish any running hardware actions first. From the askai checkout run

    bash /home/nvidia/askai/api/bench/deploy.sh

Extract the archive into /home/nvidia/askai/api. Instrument Sans and its license are included. The script uses the existing SSH key and sudo input file configured for this microscope. It requires Python 3 with bcrypt on the Jetson. It checks for the expected OpenFlexure viewer modules before changing the index. On the first installation choose a new 6–12 digit teacher PIN twice in the terminal. Use a unique PIN. To rotate it run python3 configure.py and deploy again. After the served asset checks pass, hard refresh the original site with Ctrl+Shift+R.

The PIN is a convenience gate for the Live screen. Its bcrypt hash is served to the browser. It does not secure the native UI, the HTTP connection or the underlying API. Restrict device access independently before giving students network access. Original tools remain accessible via native navigation. No teacher credentials are included in this archive.

## First use

- Home opens on an illustrated microscope and a small green virus. Scroll or choose Explore optics to reveal a clear glass slide. Choose Library to work with saved specimens. This interaction never moves the physical stage. Keep scrolling for the motorised stage, Live, Library and report features. The stage is a hand-painted-style illustration. The glass moves in from the left. Mouse input uses a following ring with a centre dot. Low power and reduced motion restore the system cursor.
- In Library choose Import photo for a JPEG, PNG or WebP. Import from scope lists captures and completed scans. For a large scan choose the stitched JPEG if available. The offline Deep Zoom importer caps each scan at 6,000 tiles and 200 MiB. Storage limits depend on the browser.
- Photos, scan tiles, labels and notes stay in IndexedDB for this browser profile and site. Keep original files elsewhere. Clearing site data removes local copies. For cold starts with the microscope off, use the classroom gateway or the offline desktop app. Local slides do not automatically travel between machines.
- Viewer offers pan, a navigator, relative display zoom, comparison, notes, pins and measurement. Select Measure and tap two points. Without calibration the scale is in original pixels. Use Edit to enter a measured micrometres-per-pixel value for this particular image. Zoom presets are relative to fit, independent of the objective.
- Menu → Settings → Demo mode → Scope → Start simulation exercises the controls without issuing motion commands. A locally imported photo can stand in for the feed. Simulated gallery saves leave the library unchanged. The original Vue app may continue its own background requests.
- Unlock Scope with the teacher PIN. Use the puck for XY and the focus gear for Z. Hold to continue in either direction. Full travel and arrow keys request 200 steps per jog, up to eight jogs per second. Hold Shift before pressing an arrow or dragging for a maximum of 20 steps. Move the control slightly for smaller steps. Returning to the centre requests a stop. Actual displacement depends on timing and motor speed. Release, blur and leaving Live request a stop. Check mechanical clearance before moving or using one-click autofocus. If the connection fails, check the device directly.
- Capture can retain the image in the microscope gallery and copy it to the local library, or request a browser download. The local copy depends on storage availability. The Live session locks after five minutes without input or when hidden.

## Rollback and verification

Run bash deploy.sh --remove and restart the OpenFlexure server when idle to remove the loader and restore the old redirect. The script preserves other index edits, keeps versioned assets, and backs up the old index outside the web root. The original interface is also available at http://192.168.0.23:5000/index.html?classic=1.

Use the following commands in the bench directory for the supplied compatibility bundle. The Python integration tests need the original askai checkout layout. They patch a temporary copy. The JavaScript tests use a simulated DOM and stubbed network. They perform no physical microscope actions.

    node bench.test.cjs
    node bench.test.cjs --reduced
    node phase.test.cjs
    python3 -B test.py

## Source

Home.tsx, and components/FieldHome.tsx under src control the landing page. src/features contains Library, Viewer and Live. src/lib contains the OpenFlexure adapter, simulated device, jog controller, PIN check, storage, tile importer and OpenSeadragon loader. assets/bench.css contains the responsive styling. OpenSeadragon 6.0.2 loads from the original site in canvas mode. The microscope turntable is a visual reconstruction.

The included assets/bench.js uses Preact compatibility and native IndexedDB with the same schema as the Dexie build. No npm install is needed to deploy. For a React 18, Zustand, Motion and Dexie build use npm install and npm run build with registry access. npm run compat rebuilds the portable version. The packaged tests target the portable bundle. Test actual rendering, touch gestures, real capture and stage behaviour on the connected unit before classroom use.

## Phase 4 · Scan

Open Slide scan in Live. Choose Histo, Snake, Raster or C-Chip. Unavailable workflows stay disabled. Start scan verifies the selected workflow and uses the saved microscope settings. Check those settings and slide clearance before starting.

A running scan opens its own monitor with camera and latest stitch. Leaving does not stop scanning. Use Cancel scan and check status before resuming work. Import completed images through Library. Demo mode uses a simulated 20-image counter.

## Phase 5 · Study

Open a real slide in Viewer, choose Pin, tap a structure, enter its name and save. Repeat for more structures. Choose Study → Label Lab to match tags by dragging or tapping. Spot It uses the same pin positions with a 20-second clock. Deep Zoom exercises use the stored preview. Flashcards work without a slide. Review again returns a missed card to the end of the queue. Progress within each exercise lasts until leaving that activity. The day streak is stored locally.

## Phase 6 · Reports and settings

Create displays the original AI editor directly below the main navigation at /create. Reports sent from other tools open there too. In the microscope toolbar, use Tools for analysis, scan, sharing and device actions. Settings stays beside Tools. The API generates an A4 PDF with student details, figures, observations, conclusions and signature lines. Offline mode has no AI editor.

Menu → Settings includes Demo mode, Low power, reduced motion, mascot intensity, browser-specific teacher PIN and English/Hindi navigation. Study content and device messages remain in English. Opening another microscope address changes sites in a browser. It does not transfer stored slides or change the controller's network configuration.

## Phase 7 · Desktop

The desktop folder contains Electron source and a prepared offline bundle. Install Node.js with npm on the target computer. From the desktop folder run

    npm install
    npm start

Run npm run package for an unpacked application on that computer's operating system and architecture. No Electron executable is included. The desktop app opens the original HTTP index. If the microscope is unreachable or the ThinkScope loader is missing, it serves the same bundled interface at that address in its private session. No extra website or listening port is created. Choose ThinkScope → Reconnect to microscope to retry or Open offline library to work locally. The desktop profile has its own IndexedDB storage. To open a different device, launch with THINKSCOPE_SITE set to that device's HTTP site origin. Only use a trusted microscope network.

After a web rebuild run python3 prepare-desktop.py to refresh the desktop files. These do not include the teacher PIN or its hash. The website installer only deploys the assets directory beside install.py. It never installs Electron on the Pi.

## Additional checks

    node bench.test.cjs --reduced --studio
    node studio.test.cjs
    node desktop/test.cjs
    node --check desktop/main.cjs

The tests simulate interaction and API responses. Test real movement, autofocus, workflow selection and preview streaming on the configured microscope.
