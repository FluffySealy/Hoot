# Install Hoot on Android

Hoot is currently a testing beta, not a Google Play release. It works without a ChatGPT account. Your local game is separate from the private cloud Home.

## Option A — Native application (APK)

1. Get the signed Android APK from the project owner or the original Hoot delivery. The current signed developer beta is 0.5.0-beta.10, package `com.hoot.developerbeta`. Legacy signed 0.4.5-beta.4 uses the separate package `com.hoot.localbeta`. Do not use public GitHub CI fixtures, unsigned packaging shells or random third-party APKs.
2. Download the file to your phone. Tap it in Downloads or your Files app and choose Install.
3. If Android asks whether the source (for example, Files or your browser) may install unknown apps, only allow the specific trusted source for this installation. Review the prompt, then return to the APK. Do not disable Play Protect or override a safety warning for an untrusted file.
4. Launch **Hoot Beta** from the app drawer. A fresh installation starts at Level 1 and saves automatically on that device. Live weather in newer builds is optional and does not require a ChatGPT account. An earlier beta.2 APK can be upgraded with beta.4: package ID and signing certificate match, versionCode 40504 is higher than 40502. The owner has successfully tested beta.2 → beta.4 on Android and confirmed progress was retained. Keep backups and test subsequent release upgrades as well.
5. In Menu → Hoot → Settings, check the version, try a short adventure, and use **Export local backup** to keep a backup outside the app.

Official Android instructions: [Download apps to your Android device](https://support.google.com/android/answer/9457058).

### Updating the APK
- Export a backup first, particularly before beta upgrades.
- Download a newer APK from the project owner. Open it and choose **Update**; do not uninstall the existing app. The same package ID, signing certificate and increasing version code are required for Android to retain app data.
- If Android refuses the update, stop and verify that the APK is an authentic compatible build. Do not uninstall or clear data as a troubleshooting shortcut.
- Check progress, inventory and journal. The **Check for update** control in Settings checks a GitHub version notice; it does not install code automatically.

## Option B — Install the web app (no APK)

Open [Hoot Offline Home](https://hoot-offline-home.humanelatch6.chatgpt.site/) in Chrome or another supported browser. Choose Install app or Add to Home screen from the browser menu, then open the icon. In Menu → Hoot → Settings, wait for **Offline shell: ready on this device**. Test once in airplane mode. Updates are fetched and validated when connected; close all open Hoot web-app windows and reopen when an update is ready. The APK and PWA use separate local saves.

## Backup and transfer your game

- Open Menu → Hoot → Settings → Export local backup. For the APK, save or share the JSON to a location **outside Hoot** (your Files/Documents folder, a personal cloud drive, or another device). Confirm you actually kept the file; dismissing the share sheet is not a backup.
- On the other device or a fresh local install, open Preview & restore, choose the exported JSON, review the progress preview, and confirm replacement. Export its current game first if you want to keep both histories.
- Use this to transfer between Android APK, Android PWA, iPhone/iPad PWA and desktop standalone. A cloud Hoot save is a separate mode and cannot currently be restored into the standalone game.
- In-place updates should preserve local data; clearing app/site storage or uninstalling can erase it. Keep recent exports.

If the app does not launch, include your Android version, Hoot version, exact error and whether it was a fresh install or an update when reporting it. Do not send private save contents unless requested for a specific troubleshooting task.

## Developer testing through M7 (30 December 2026)
The owner has chosen to treat releases through M7 as testing. The signed developer test package `com.hoot.developerbeta` installs next to the legacy `com.hoot.localbeta` app; the old installation does not need to be removed. Each package has its own local save. You can start fresh or use the existing Export/Restore backup format if you want your older progress. The new test identity and signing certificate will be preserved for future developer updates. Only a verified signed release and its separate update notice establish an installable version.

The Settings export timestamp confirms an export was requested, not that you kept the file. Verify the JSON exists outside Hoot. On a desktop browser, Menu → Hoot → Settings → Desk companion opens a small window or switches the same tab to compact view; it uses the same browser save. Full view restores the normal layout. This is not a native operating-system widget.
