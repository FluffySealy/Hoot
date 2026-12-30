# Install Hoot on iPhone or iPad

The current Apple beta (0.5.0-beta.10 at the time of this review) is an account-free, installable **Safari web app (PWA)**. It does not need an Apple Developer subscription, a ChatGPT login, TestFlight, or an App Store download. There is no signed native iOS IPA yet.

## Install
1. On your iPhone or iPad, open [Hoot Offline Home](https://hoot-offline-home.humanelatch6.chatgpt.site/) in **Safari** while connected to the internet.
2. Open Safari's Share menu (you may need the Page Menu first).
3. Tap **Add to Home Screen**. If it is hidden, tap Edit Actions or View More. Enable **Open as Web App** if available, then tap Add.
4. Launch Hoot from its new Home Screen icon (rather than a normal/new Safari tab). A fresh game uses its own local save and starts at Level 1.
5. In Menu → Hoot → Settings, wait until it says **Offline shell: ready on this device**. Close and reopen the installed web app in airplane mode to check that it works. Live Bristol weather in newer versions is optional; cached/unknown weather never stops the game. Actual Safari device installation/offline testing is still a beta gate.

Official instructions: [iPhone](https://support.apple.com/en-gb/guide/iphone/iphea86e5236/ios) · [iPad](https://support.apple.com/en-gb/guide/ipad/ipad8f1f7a29/ipados).

## Updates and saves
- When connected, the PWA checks for a new service worker. It verifies the full game shell before making an update available.
- If it says an update is ready, close all Hoot web-app windows and reopen. Don't delete the Home Screen app or clear Safari website data to force an update.
- The installed web app and Safari browser tab can have separate storage, depending on iOS/iPadOS. Keep playing from the same Home Screen icon.
- Browser/OS storage may be cleared (e.g. manual deletion or storage pressure); do not treat local-only save data as a guaranteed permanent backup.

### Move a save from Android, desktop or another Apple device
1. In the source standalone game, open Menu → Hoot → Settings → Export local backup.
2. Keep the exported JSON in Files, iCloud Drive, or another location outside the game. Verify that it exists.
3. In the destination installed Hoot, open Settings → Preview & restore, select the JSON, review the progress preview, and confirm. If you already have a local game there, export it first; restore replaces it, rather than merging games.
4. Verify XP, inventory and journal. The cloud Home save is independent and is not currently importable here.

## If anything goes wrong
Use the exact public URL in Safari, not the authenticated GitHub Pages cloud Home. If the cache is not ready, reconnect, reopen the app and check Settings again. If Safari offers only a bookmark, check the current iOS/iPadOS Home Screen web-app options. Report the Hoot version, OS version and what the Settings status says rather than repeatedly deleting the app. If the game is still playable, export your save before troubleshooting.

A future native iOS build can reuse the same game core and backup format, but will need signed distribution. TestFlight is not required for this web-app beta.

The Settings export timestamp confirms an export was requested, not that you kept the file. Verify the JSON exists outside Hoot. On a desktop browser, Menu → Hoot → Settings → Desk companion opens a small window or switches the same tab to compact view; it uses the same browser save. Full view restores the normal layout. This is not a native operating-system widget.
