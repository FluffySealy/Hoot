# Native beta package

From this folder, after a verified build in `../`:

```sh
npm ci --ignore-scripts --no-audit --no-fund
node prepare.mjs /path/to/hoot-local-beta-dist owner-local
npx --no-install cap add android
npx --no-install cap sync android
node configure-platforms.mjs owner-local
node seal-native.mjs android/app/src/main/assets/public
cd android
./gradlew assembleRelease
```

Use `ci-fixture` instead of `owner-local` exclusively for the fixture build; fixture ID is `com.hoot.localbeta.fixture`, new developer test ID is `com.hoot.developerbeta` (legacy `com.hoot.localbeta` remains separate). The SDK is pinned by Capacitor 9.2.1 (API 37.0; build tools 37.0.0, JDK 21). Approved artwork may be shared in test builds, but never include the personal cloud save, credentials or signing material. Debug fixture is intentionally not a release; developer packages require the same securely backed-up signing certificate across upgrades. Use Android's package installer for approved signed updates; never uninstall the old app merely to update. Preserve the package ID and localhost HTTPS WebView origin. The native OS share sheet exports versioned backup files outside the app's private storage; the restore control accepts the same local-only JSON envelope. Native Android and iOS builds need real handset verification of backup/export and update migration.
