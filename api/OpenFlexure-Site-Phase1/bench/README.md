# Original OpenFlexure site • Phase 1

The update targets the existing index on 192.168.0.23 port 5000. It installs a versioned JavaScript and CSS extension with local WebP assets. It mounts Home directly under the existing Vue app container. There is no other HTML entry point, iframe, port, web service or background device controller.

## Deployment on the Orin NX

Use the configured Jetson account that already runs askai/install-embedded.sh. Wait for any scan to finish before refreshing the browser. The update needs existing SSH access and the existing sudo input file. No credentials are bundled.

From the existing checkout, run the following command.

    bash /home/nvidia/askai/api/bench/deploy.sh

When using the archive instead, extract it on the same Jetson, enter its bench directory and run bash deploy.sh. After the script verifies the served assets, refresh http://192.168.0.23:5000/index.html# with Ctrl+Shift+R. Use Menu → Return to OpenFlexure to see existing controls. Choose Home in the original rail to go back. Scope, saved gallery, Ask AI and report actions hand off to the original controls when enabled. The existing hardware requests and Orin model configuration are unchanged. The new menu does not provide device authentication or change the underlying site's permissions.

## Recovery

The installer backs up the index outside the web root. Use http://192.168.0.23:5000/index.html?classic=1 for the original interface without the extension. Run bash deploy.sh --remove in this directory to remove the loader. Other HTML changes and versioned assets remain intact.

## Verification

The installation tests use a copy of the original askai checkout. Run python3 -B test.py inside that checkout. Run node bench.test.cjs and node bench.test.cjs --reduced to exercise the supplied bundle in a simulated DOM. They check the original page mount, home, drawing, mascot behaviour and Gallery handoff. Check actual appearance and touch behaviour on a phone and desktop after deployment. No test moves hardware.

## Source

The bundled asset uses Preact compatibility, transpiled from React TSX because this workspace has no npm access. No npm step is required to install it. For a full React 18 build, use npm install and npm run build here with package registry access. The Vite library target writes assets/bench.js. The local compatibility build uses npm run compat. The web app consumes transparent WebP sprites directly. Tardi has eight expressions, Scopey has three and the remaining five characters each have a distinct pose. The study samples are botanical illustrations and the model is a visual reconstruction based on reference photos. Streaks are local to this browser.
