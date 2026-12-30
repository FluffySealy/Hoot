# M4.5 — personal local-first beta (developer preview)

This is a **separate**, account-free build of the reviewed Hoot game, not the authenticated Pages application. It shares the simulation, renderer, and validated action reducer: the build copies those directly from the current source, never private state. It cannot contact the real Hoot backend; local actions run in one transactional IndexedDB store with a distinct name, and the document's CSP disallows network connections. Optional future ChatGPT and cloud sync are independent; the current ChatGPT switch is disabled and labelled unavailable.

## Run the private owner test

From `pages-next/`, give the builder an approved directory containing the exact private artwork, and an isolated output path:

```sh
node beta-local/build.mjs --asset-dir /path/to/approved/owner/art --out /path/to/hoot-local-beta-dist --private-owner-test
HOOT_BETA_TEST_DIR=/path/to/hoot-local-beta-dist node --test beta-local/test.mjs
```

Serve the output over localhost (for development) or a separate HTTPS origin (for installation). Do not serve this on the production paired application's path. An initial visit caches all approved shell assets and can then restart with the server unavailable. A device's local save persists in browser IndexedDB; export local backups through Menu → Hoot → Settings. Restore only a versioned local beta backup, explicitly replacing the local save. Neither cloud saves nor chat-reward records can be imported. No real user save or API key belongs in the build.

### Packaging gates

This private developer preview uses approved personal artwork only. Do **not** make its assets, zip, or deployment public, or distribute to friends. A shareable beta needs a confirmed rights-cleared artwork pack, separate installation/origin, a fresh install/upgrade/restore review and Android/iOS handset tests. The user may opt to keep the exact original artwork for their personal build.

Build the native Capacitor wrapper with the same generated output as `webDir` on an Android SDK/Gradle-capable machine (iOS requires a suitable Xcode/macOS signing/distribution environment). No permanent production origin should be embedded in the configuration. Use an account-free first launch and a native file/SQLite or appropriate persistent storage adapter in a later native proof if WebView storage cannot meet backup and migration expectations. Native package signing and any wider distribution remain separate decisions. The current development environment has Java but no Android SDK, Gradle, adb or Xcode: no APK/IPA has been produced or signed.

### Validation

The local game tests cover isolated fresh installs, local pet XP, action replay, restart during a real-time adventure, concurrent settlement, backup/restore and rejecting damaged/cloud saves. The browser preview was opened at a separate /beta/ scope, launched at Level 1 with zero XP, petted once, started a Garden Gate trip, reloaded and kept the trip. After stopping the preview server, the cached app restarted and retained the running adventure; a scrapbook note was saved offline and survived another reload. The app did not use the live owner's save. Real Android/iOS install and native shell testing remain open.

## Shared release pipeline

See [release policy](release/README.md). The Pages artifact, standalone PWA and native projects use the same common game source. Every built shell gets a versioned checksum manifest. The CI workflow generates a fixture-only PWA and Android debug proof, with a distinct package identity (no owner artwork or save, no signing secrets). The full private owner package uses private input assets and a separately maintained signing key. Normal updates must keep the same installation identity and WebView storage origin. Explicit export/restore is the escape hatch for reinstall or device change.

**Updated artwork decision:** Hoot's approved original art is permitted in the public standalone PWA (no sign-in). Build with `HOOT_PUBLIC_ART_APPROVED=yes node beta-local/build.mjs --asset-dir <approved-art> --out <isolated>/hoot-local-beta-dist --approved-public-art`. This is an explicit game-content release gate, not permission to publish personal data or credentials. The cloud home remains separately protected. Use CHANGELOG.md and DECISIONS.md at repo root for the durable project record.

**Shared renderer refactor:** the Pages, local PWA and native targets copy the exact same renderer. The canonical actions module is imported explicitly; only cloud injects conversation actions. Local platform may optionally fetch fixed public Bristol weather through the backend, never save data or credentials; fallback remains offline. Native export and update capability are injected by native platform, not rewritten into renderer.
