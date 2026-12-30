# Hoot changelog
Human-readable product changes, decisions and verification. Code commits are the exact implementation history. Date and version refer to the applicable release; a planned item is not shipped. Keep private saves, API keys, signing credentials and conversations out of this file.

## 2026-12-30 — M4.5 beta and delivery architecture
- Local-first standalone PWA and Capacitor Android/iOS project: same renderer, simulation, and action reducer, independent IndexedDB save, no account or ChatGPT needed for core gameplay. Versioned backup export/restore; a fresh local game does not replace the cloud home.
- Signed Android owner beta 0.4.5-beta.2, package com.hoot.localbeta and versionCode 40502; built from 8f389e81bdda6d7cd9de1f8e6cf7b4ed6dfeded7, verified v2/v3 Android signature and bundle checksums. Private APK delivered; physical handset upgrade/backup test remains pending. GitHub version notice is available in the beta branch.
- Standard public GitHub Actions web/Android fixture build passes. GitHub Pages stable source has a versioned checksum manifest; live gameplay and existing data unchanged. CI uses placeholder-only assets and no signing secrets. Unsigned owner packaging shell is separately verified, never a distributable APK.
- iOS project generation works; unsigned simulator CI added. Native signed iOS device distribution deferred: Safari installable PWA preferred for now.
- PWA beta.3: exact offline HTML supplied as verified JSON payload (static hosts can legitimately wrap the online HTML), scope-specific caches, validate whole candidate before activation, fail closed on modified payload. Public artwork/game approved for account-free PWA, no personal state or credentials included; local save is kept on each device. Physical Safari offline test remains pending.
- Backup and restore tested with prior-save fixture and an adventure settling once after restart, journal/inventory/XP preserved. Corrupt and cloud backups rejected. Stable app identity and increasing build numbers required; avoid uninstalling to update.

## 2026-12-30 — M4 core released
- 8 permanent adventures, real-time checkpoint rewards, practice and recall, areas unlocked by progressive XP; 2027 seasonal routes and loot.
- 141 obtainable designs including 12 fruits, 12 toys, 7 wardrobe slots, 5 outfit presets, spare-only duplicate exchange, favourite counters, editable illustrated journal postcards.
- Original owl atlas remains intact. Varied stroke responses, plushies hold/snuggle/toss, nighttime cuddling, synchronized sleeping plushie sprites; no fabricated preference or reward events.
- Deterministic year-long balance simulations verified; collectible art catalogue continues phased drops, individual art/animation and human device playtests not all complete.

## 2026-12-29/30 — M0–M3 foundations
- Private integration lab isolated from real owner save; opt-in, idempotent conversation milestone receipts, undo and clear reward history. No transcript storage or automatic fake XP.
- First playable cottage, original sprite and weather scene, bag/collection/journal, starter possessions and 5-minute Garden Gate. Protected cloud data, one authoritative backend, authenticated paired Pages devices.
- Cloudflare-backed owner cloud save, code-only GitHub Pages frontend, production release gate and independent private owner Site. Weather key confined to backend.
- Initial 2D design and pacing, later unlocks meaningful; British cottage-core with detailed pixel art and Bristol-inspired areas.

## Next (not yet implemented)
M5 daily quests/login reward rituals, reward receipt popup, feather particles, haptics, richer menu/adventure UI, garden/furniture/friends and scrapbook expansion. M6 unlocked visual weather/season settings. M7 optional Helio Strap integration, opt-in coarse-location weather, travel badges and unlocked city scene library. See DECISIONS.md.

## 2026-12-30 — architecture review and documentation
- Added top-level ARCHITECTURE.md, DECISIONS.md and CHANGELOG.md; corrected the outdated integration-lab root README and identified legacy prototypes.
- Public PWA beta.3 deployed and confirmed anonymous launch, fresh local state and “Offline shell: ready on this device.” Physical Safari remains to be tested.
- Both web builds use the canonical simulation and fail on source divergence; parity guard and cache/backup tests pass. Planned next refactor is shared action module and explicit renderer adapters, without a new save schema.

## 2026-12-30 — shared reducer and platform boundary refactor (source)
- Extracted canonical game actions into a shared storage-independent module; cloud-only reward actions live at the cloud boundary. Both local and cloud use shared action IDs and identical normal actions.
- Renderer is now copied byte-for-byte to cloud Pages, public PWA and Capacitor; explicit platform adapters select persistence, auth, assets, weather, backups and native update capability. Build-time JavaScript function extraction and source string rewriting removed. Existing IndexedDB names, cloud pairing, storage origin and save schema unchanged.
- Added Android and Apple installation and backup guides. M5 planned: ambient hugs only with favourite or currently equipped/assigned plushie; other plushies still available for manual play.
- Added optional keyless Bristol weather for standalone PWA/native: public fixed-city read-only endpoint, server-only provider key, short caching, stale last-known local reading and offline fallback. No save access or location tracking. Tests confirm no private-route exposure and no request while offline.

## 2026-12-30 — beta.4 release
- Worker and stable GitHub Pages deployments succeeded; protected cloud save verified unchanged. Standalone PWA beta.4 published and verified that a waiting update activated after closing old clients, with its local save retained, offline shell ready, and live Bristol weather from OpenWeather.
- Android beta.4 signed APK delivered, same package and signing certificate as beta.2, higher versionCode 40504. Verified native bundle app bytes and signature. Physical handset upgrade remains pending. GitHub update notice records actual release SHA. The notice alone is now excluded from automatic CI because it is metadata, not executable game code.

### Device acceptance — 30 December 2026
- Owner confirmed the beta.2 → beta.4 signed Android APK installed as an in-place update and retained existing game progress. First real Android save-continuity acceptance gate passed; native export/restore and Safari Home Screen/airplane-mode testing are separate pending checks.

## 2026-12-30 — M5.1 cottage soundtrack (beta source)
- Added original CC0 soft piano loop, "Reaching Mid-dream" by rosko vair. Creator and license credited in the bundled notice and Settings. Locally bundled ~779 KB MP3 with crossfaded loop; no streaming or copyrighted film music.
- Shared renderer loads the soundtrack only following a permitted interaction, loops while visible, pauses when hidden, independent mute/volume persists locally. Local PWA includes the music, notice and controller in the versioned, verified offline shell; Pages and native use the same controller. No gameplay state/schema or XP change.
- Tests verify gesture gating, continuous loop, mute/resume, saved preference, asset presence and offline cache. Release publication pending; existing beta.4 remains stable until M5 beta is built and verified.

### Standalone web beta 0.5.0-beta.1 — 30 December 2026
- Published public PWA at the existing install URL, built from beta source 9b517996b18191ef9845db804af5f7c74932a574. The live manifest, music asset, controller, app, SW, offline shell and notice matched their release SHA-256 values after edge propagation. 51 core tests passed (one optional browser test skipped) and all 12 local/cache tests passed. Managed preview timed out, so actual device audio playback remains to be checked. No cloud save, schema, credentials or native signing changed. Signed Android beta.4 remains current; do not publish a replacement signed APK until the same signing identity is available.

## 2026-12-30 — M5.2 daily rituals and reward celebrations (beta source)
- New Quests tab: three optional daily activities (pets, play and completed adventure), progress bars, and a claimable welcome gift. Three quest objectives independently grant modest XP once; daily gift awards an apple and XP. Days reset at London midnight, no reset of lifetime rewards and no missed-day penalty.
- Reward celebration displays real earned XP, adventure finds and actual practice points, completed quests, login gift and new achievement badges. Persistent receipt IDs prevent duplication across repeat requests, reload, dismissal and concurrent tabs. Completed adventure/recall receipts distinguish full and partial finds. Old saves do not receive retroactive rewards.
- Shared pure game code and local/cloud adapters retain v1 save compatibility; generated worker source updated but not deployed. 58 core/DOM/release tests passed (one optional Playwright browser test skipped); 13 local/cloud-independent tests passed, including replay, DST rollover, rollback, concurrent claims, export/restart and acknowledgement.

### Standalone web beta 0.5.0-beta.2 — 30 December 2026
- Published the M5.2 PWA from de78539782a7944a976a311823242d38be21a240 at the existing install URL, same save database and cache scope. Live release manifest, action and simulation files, renderer, styling, shell, soundtrack and SW all matched the recorded SHA-256. Synthetic DOM test exercised Quests, login gift, badge and acknowledgement through the real renderer and shared server reducer. Managed visual preview unavailable; real-phone verification remains pending. Production cloud and Android beta.4 unchanged. Native release awaits verification of original signing identity; no incompatible update issued.

## 2026-12-30 — M5.3 touch, plushie and adventure refinements (beta source)
- Tiny crisp-edged drift feathers trail a genuine stroke, with throttled optional haptic pulses and no extra XP/action; reduced motion stops animations. Web vibration supported where available and native adapter has official pinned haptics plugin, with no new user data.
- Spontaneous cuddles now only choose a favourite or actively equipped companion, and assigned/favourite bedtime companion during sleep. Manual play of other plushies is still supported without hugging. Shelf plushies continue their sleeping visuals.
- Today card surfaces daily quest progress/gift and quick actions. Adventure destination postcard and tactile green start button make departure feel more special, preserving all existing expedition mechanics.
- Core/DOM tests cover gesture pulse, web fallback and real favourite/bedtime rules; native dependency installed and fixture shell prepared with bundled plugin. Native physical haptics and actual live handset visuals remain device checks.

### Standalone web beta 0.5.0-beta.3 — 30 December 2026
- Published from 38e3931818d87277cd121fc7468cc991918efdf4 at the same public PWA URL, retaining offline caches and saves. Live manifest/renderer, platform adapter, motion, simulation, CSS and shell integrity verified. 61 core/DOM/release tests and 13 local tests passed; one optional browser test skipped. Native fixture shell generated from pinned dependencies with haptics bridge included; native compile/device haptics awaiting CI/device verification. No new Android APK or stable cloud deployment. Remaining M5 acceptance: richer rotating quest/history and reward details, custom furniture/garden/friends, yearly scrapbook, desktop/widget refinement and additional art drops.

## 2026-12-30 — M5.4 rotating daily rituals and fuller rewards (beta source)
- Welcome gift arrives automatically on first foreground visit, deduplicated on London calendar; not passive reads or migration. Seven-day gift calendar and bounded actual recent reward history; prior days do not disappear from lifetime count.
- Daily plan rotates between feasible pet, toy/plush play, fruit snack, adventure and unlocked outdoor-scene tasks. Keep an existing day's M5.2/3 plan and progress across update. Group available/in-progress/completed with contextual actions; no penalty or paid activity.
- Celebration displays real item rarity/quantity, awarded XP, practice, badges and new level/location (without fake bonus XP), with animated original owl atlas and accessible reduced-motion behavior. Real level growth captured atomically with normal saves. Historical saves never receive migration-only growth rewards.
- 64 core/DOM/release and 15 local/cache tests passed, including old in-progress plans, foreground-vs-passive login, DST/rollback, quest eligibility, transactional duplicate claims, growth, backup restore and real controller. Optional managed browser smoke test skipped.

### Standalone web beta 0.5.0-beta.4 — 30 December 2026
- Published M5.4 from 240d2b91ddebb443b9900050f433bc990d5fcb88 at the existing public beta URL, with the same independent save identity. Automated core and local tests pass; real handset visual verification pending. The owner clarified that Hoot remains in developer testing until M7 and current beta saves need not be treated as production data.
- A new side-by-side Android developer package identity is planned; the installed legacy test remains safe. No replacement APK is represented as delivered until its actual signature and contents are verified.

### Android developer beta 0.5.0-beta.5 — 30 December 2026
- Delivered verified signed developer APK with music, rotating quests, automatic gifts, celebration, feathers, native haptics and intentional plushie rule. Package `com.hoot.developerbeta`, versionCode 50005, exact source 4e7244d7801afba70f58d26e7612c8ac6bfd97fb. GitHub web and Android CI passed; compiled unsigned same-commit shell was checked against the CI artifact digest, sealed with verified game assets, zipaligned, signed and verified v2/v3. All 32 native manifest files validated; no release credential or personal save included. APK SHA256 805812a354b90e46ea67af844e45d55a8e8af2d8d5c445a22b9dece1c2455b66. Owner-private delivery and separate developer update notice; legacy test package unchanged. Physical test of new package still pending.

### M5.4 authenticated GitHub Pages — 30 December 2026
- Paired reviewed cloud Worker and Pages workflow run 52737650758 succeeded from main 674cc64a9f41c9f57362eead078d87933d788b46. Live Pages version 0.5.0-beta.4 (release manifest and reviewed frontend/music file hashes verified), existing D1 binding preserved and owner save status unchanged. Marker-based release gate is documented in ADR-017.

## 2026-12-30 — M5.5 user-selected soundscape (beta source)
- Integrated eleven provided cues: eating, normal/milestone level-up, adventure complete, reward, achievement, location unlock, item pickup, UI save, request strokes and happy hoot. Distinct named cues, normalized levels, gentle music ducking, independent SFX toggle/volume, no simultaneous fanfare cacophony.
- Royalty-free source listing credits and Pixabay terms retained. Actual game audio sprite only in game asset bundle; raw supplied files remain private and public repo CI uses silence. PWA verifies/caches the entire bank; Pages fetches only its exact reviewed digest from the existing game asset host; no streaming needed for native/PWA.
- Actual successful actions trigger cues, receipts dedupe sound presentation, idle request hoot is foreground-only and nonpunitive. 70 core/DOM/release and 16 local/cache tests passed; one optional browser test skipped. Source MP3 decoded to verify every cue and no clipping. Real handset playback remains a test.

### Standalone web beta 0.5.0-beta.6 — 30 December 2026
- Published user-selected soundscape from e8ea13771a212e6db08e8dcbb2e6b579c28041eb at the existing account-free PWA origin. Live manifest, integrated sound bank, cue table, controller, music, shell and service worker all matched SHA-256. The bank is 281,643 bytes, SHA256 b3bfc5fb7fa9a49c58e23c6a580f98962a273a6dfddc5798a459fd62a8a2b61b; the reviewed Pages asset fetch was independently tested against the live game. The developer native bundle is prepared, awaiting same-commit compiled CI shell and signature verification.

### M5.5 audio release on all targets — 30 December 2026
- Paired reviewed Worker/Pages deployment run 52739391216 succeeded from main 734a0e7da62e70db111c7cd1ce6b7eb3ff318c9a. GitHub Pages version 0.5.0-beta.6 and live bank/renderer/cues/credits verified; existing owner cloud status unchanged. Web, Android and unsigned iOS simulator CI run 52738932407 all passed.
- Signed Android developer beta 0.5.0-beta.6 delivered, package `com.hoot.developerbeta`, versionCode 50006, source e8ea13771a212e6db08e8dcbb2e6b579c28041eb. Exact CI unsigned shell artifact digest verified; sealed 36 bundle files, including actual eleven-cue sound bank. APK SHA256 77e0f0e7e966b9e7a40215d940b940c750c3df843fddc0344c11ce2d4e4bb96c, same developer certificate as beta.5, signatures v2/v3 verified. Update notice records actual delivered release. Real handset audio and in-place update remain test gates; no original real save modified.
- Next user feedback: refresh flatter late-M4 wearable/toy sprites to the detailed style of Firefly and Harvest Moon seasonal art, preserving all catalogue IDs and the original Hoot sprite.

### Standalone web and developer beta 0.5.0-beta.7 — M4 artwork quality pass (30 December 2026)
- Replaced the flat late-M4 prop illustrations with 71 detailed original designs in five lossless transparent 4×4 atlases: 48 wearables across six material palettes, 11 individually illustrated toys, and 12 fruits. Textured wool, leather, embroidery, brass and wooden details now match the warmer seasonal collection.
- Applied the same artwork to the bag, collection, item detail, wardrobe, reward receipts, drag, trip unpacking and toy animation, with tight alpha-bound crops and revised wearable anchors. Original Hoot, seasonal and plush sprites are unchanged; eyewear overlays the original owl's baked glasses.
- All illustrations are static original game files included in the same public source release and offline caches. Exact SHA-256 verified during both web builds; tests check every catalog ID and cache integrity. No changes to item IDs, stats, save schema or unlock progression.
- Local verification: 73 core/DOM/release tests and 17 offline-platform/cache tests passed; optional real-browser check skipped. Physical device visual test remains to be confirmed.
- Standalone web beta.7 deployed from exact source e631c42633986ccda3a696225a221a932822a9e7, build aaf7cbb3adce5cc38332f37f07776275d8cba23237d9897e97f3c46218745823. Reviewed Worker and Pages run 52741083631 succeeded, Pages version beta.7 build 90314b722547b4eb199b0dea8cafd4903672633451a7d317a36feb52d2683cd2. Actual five art sheets, renderer and SFX bank hashes verified live on both sites.
- Signed Android developer beta.7 delivered, package `com.hoot.developerbeta`, versionCode 50007; Android CI run 52740796968 succeeded and exact unsigned artifact digest verified. 42 native bundle files checksum-verified, v2/v3 APK signatures verified under the unchanged developer certificate. SHA256 e7433d36ccdaa4ad516cfa62233edede191692a1dd7743c523136bc9a8a6a45a (13,348,280 bytes). Update notice reflects delivered APK. iOS simulator CI still pending at time of delivery; install via account-free Safari PWA remains available.

### Developer beta 0.5.0-beta.8 — M5 Home Studio
- New Home menu: two cottage furnishing corners, one garden nook and pot, one greenhouse nook and pot. Nine reusable furnishings and four seed species unlock progressively from Levels 2–13. A furnishing moves rather than duplicates; put it away without losing it.
- Sixteen original illustrated, transparent furniture/growth cells in the same detailed cottage-core material style; scene overlays preserve the original room and owl art. Growing plants keep their pot anchored and update their seedlings/leaves/blossoms in the scene and open menu.
- Garden and greenhouse pots grow using elapsed time while closed/offline. Water once for up to 25% shorter growth, or simply wait. Bloom persists; explicit replant/empty confirmation; decorative strawberries do not generate inventory fruit. No XP, currency, rewards or penalties for rearranging, watering or merely viewing.
- Optional additive home layout fields in the existing save schema, shared reducer and strict validation. Actual level-crossing receipts list newly unlocked home designs; no invented retroactive reward. Local export/restore, concurrent transaction safety, paired Pages controller and offline atlas checksum tests passed.
- Local checks: 78 core/DOM/release + 19 local/cache tests passed; optional actual-browser test skipped. beta.7 iOS simulator CI was cancelled (not a compile failure); beta.8 CI will verify the next native build. Physical handset visual check remains outstanding. Friends/visitors, fuller yearly scrapbook and desktop/widget refinements remain M5 follow-up work.
- Standalone web beta.8 deployed from source 08c3d3bbe26c2e115142b12b7c519500ee451fed, build e5518879cb8a7df3f17f9b519b63f476084eb52bc12b875b2254c476a9174496. Reviewed Worker and Pages run 52744791253 succeeded, Pages build d13f205682b9465205b7426903ba857d20ffac03cccc6408925317fce8dbeef6. Actual new home atlas, sound bank, app/simulation hashes verified live on both sites; owner save read-only check unchanged.
- Signed Android beta.8 delivered, package `com.hoot.developerbeta`, versionCode 50008, CI 52744568032 web and Android succeeded. Exact unsigned shell digest checked, 43 bundle files verified, signatures v2/v3 and unchanged developer certificate verified. APK SHA256 ffd3cd9ff01bc5407acff07264c2626214486d4c8b96739ad830a409a8045446 (14,376,462 bytes). iOS simulator job still queued at delivery; iPhone offline web app live. No new save migration or owner save writes in this release.

### Developer beta 0.5.0-beta.9 — M5 wildlife friends and yearly illustrated scrapbook
- Six new fictional wildlife neighbours: Rowan the robin, Fern the field mouse, Moss the hedgehog, Hazel the squirrel, Ripple the frog and Marigold the butterfly. Unlocked progressively from Levels 5–12; they wander by eligible outdoor scenes during gentle deterministic daylight windows. Tap the original paired sprite poses to say hello. No XP/items or streak pressure; repeat greetings count at most once per visitor per London date. Friendship milestones on days 1, 3 and 7 make real game journal entries, with three actual achievement badges across the collection.
- The Home tab shows a wildlife roster and unlocked/visited friend progress; visitor interactions are validated in the same shared game reducer. Optional version-1 wildlife state, no account, external communications, real location tracking or background rewards. Pending badge receipts and local export/restore remain idempotent.
- Journal now has a year selector, recorded-memory totals, completed adventures, distinct explored places, new friends and early returns, month-grouped editable keepsake pages. Real conversation rewards remain private and separate from the game scrapbook, which is derived only from actually retained game entries.
- Twelve distinct rich pixel-art destination illustrations for all eight permanent and four seasonal places replace the old blocky postcard drawings in trip previews, away view and scrapbook. Night treatment is explicitly an imagined evening view. Visitor poses and all postcard illustrations have exact asset digests and offline caching.
- Local checks: 83 core/DOM/release and 21 offline/platform/cache tests passed; optional real-browser test skipped. Actual paired-controller harness exercised a wildlife greeting, badge and scrapbook; real phone visual test still pending. Beta.8 iOS simulator CI finished cancelled, not a compile result; iPhone PWA is independent of that optional native build.
