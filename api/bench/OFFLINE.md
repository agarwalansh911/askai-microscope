# ThinkScope classroom access

The microscope is the computer at 192.168.0.23. A normal web request to that IP cannot reach a powered-off Raspberry Pi. The Jetson provides an independent copy of the app, including the microscope artwork, fonts and slide viewer. It only sends live requests to the configured microscope. No internet access is required for local study.

## One-time setup on the Jetson

Extract the archive into /home/nvidia/askai/api so the files are under bench. Leave any existing teacher.json in place. Run as the Jetson user.

    bash /home/nvidia/askai/api/bench/install-offline.sh

This installs the thinkscope-gateway systemd service on port 5080, enables it at boot and prints two URLs. No Pi deployment or microscope restart is needed for this service. Use a stable DHCP reservation for the Jetson. Keep it on the trusted 192.168.0.x classroom network. Use the service only on this LAN and do not forward this port to the internet. It provides access to the underlying OpenFlexure API on the same LAN. The teacher PIN is a UI gate.

## Choose how to open it

- **Classroom site** is the first URL the installer prints. Bookmark it and use it whether the Pi is on or off. This requires no client configuration. The browser treats this as a separate site. Previously saved slides at the original address will not automatically appear here.
- **Original address** preserves the original browser storage. In the browser or operating system network settings, choose Automatic proxy configuration URL and paste the printed URL ending in /thinkscope.pac. On managed networks, have the administrator merge the rule with existing proxy settings instead of replacing them. The supplied file uses the Jetson only for HTTP requests to 192.168.0.23:5000 and sends all other traffic directly. Keep the Jetson address stable. Open http://192.168.0.23:5000/ in that browser profile and confirm that refreshing with the Pi off shows ThinkScope. Without this configuration, the original link still goes directly to the Pi.
- **Desktop** can launch its installed offline bundle when both machines are unavailable. The desktop client has its own storage. Use Reconnect to microscope in its menu when the device returns.

## Classroom use

While connected, import any required microscope captures or scans into Library on the browser and address you will use offline. Only slides saved in that profile are available when the Pi is off. Local photo import, viewing, notes, calibrated measurements and Study work independently. AI drafting and server exports require their own backend. Camera, stage, autofocus, live capture and scans require the microscope. A power loss can interrupt a scan. Check the microscope before starting another one.

The header checks the stage while the page is visible. An offline notice appears once per outage per tab. Open Scope or Teachers to see the inactive controls. After reconnection, open the live workspace from Scope and unlock it normally. This avoids an automatic reload while you are editing notes.

## Maintenance

    systemctl status thinkscope-gateway.service
    journalctl -u thinkscope-gateway.service -n 30
    bash /home/nvidia/askai/api/bench/install-offline.sh --remove

Restore any previous browser proxy settings before uninstalling. Removing the service leaves browser data untouched.

## Phone startup

Use the Classroom site on the same Wi-Fi as the Jetson. Home, Library, Study, Scope, Scan, Viewer and Settings open on phones without waiting for the original instrument interface. Create and the original tools still load that interface. The badge reads the stage position and retries one failed read. Tap Offline and then Check connection to retry manually. If the phone cannot load the site at all, check the printed classroom address and confirm the phone has local network access on the same LAN.

For direct access on the powered microscope at http://192.168.0.23:5000/ run bash /home/nvidia/askai/api/bench/deploy.sh on the Jetson. If the installer reports mobile routing pending, wait until all microscope operations finish, restart the OpenFlexure server and rerun the command. The script verifies both desktop and mobile routes. The gateway installation does not require that restart.
