RideTracker phone app
=====================
The full guide is README.md at the top of the package. This is the short version for putting the app online.

These files are the phone app: index.html, sw.js, manifest.json, icon.svg (+ base.html, the base station radio check).
They must be on an https:// address (web Bluetooth only works on https). Free and easy: GitHub Pages.

PUT IT ONLINE (once, about 10 minutes)
 1. Make a free account at github.com (or log in).
 2. Top right "+" -> New repository. Name it: ridetracker (Public). Create.
 3. On the new repository page click "uploading an existing file", drag in all the files in this folder -> Commit changes.
 4. Settings -> Pages -> Source: "Deploy from a branch", Branch: main, folder: / (root) -> Save.
 5. Wait a minute. The app is at: https://YOUR-GITHUB-NAME.github.io/ridetracker/

ON THE PHONE
 Android: open that address in Chrome. Menu (3 dots) -> "Add to Home screen" so it opens like an app.
 iPhone: install the free "Bluefy - Web BLE Browser" app and open the address in it.
 Switch the unit on, tap Connect, pick MX-xxxx (or your unit's name). Next time it reconnects by itself.

UPDATING THE APP LATER
 Upload the new files over the old ones (step 3). If index.html changed, also bump the APP cache name in sw.js
 (e.g. rt-app-v100 -> rt-app-v101) so phones fetch the new version.

RACE MODE (base station)
 Tap Connect and pick the base station (RT-Base-xxxx). The whole app becomes race control
 (Practice | Race | History). "Leave race mode" (top left) goes back to normal.
 Each rider's unit needs Settings > Live timing turned on.

BASE STATION RADIO CHECK
 https://<your pages site>/base.html - tap Connect to base, pick RT-Base-xxxx.
 Shows every bike the base hears, messages received/lost, signal strength and a coverage map.
