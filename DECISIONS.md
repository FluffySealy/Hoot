# Hoot decision log (ADR index)
Record why we chose each direction, its trade-offs, implementation state and what would make us revisit it. New decisions append numbered entries or supersede old entries explicitly. Never record personal conversations, live save values, tokens or keys. Record significant changes in CHANGELOG.md and link issue/commit when useful.

## ADR-001 — One shared game engine, local-first first launch (accepted)
2026-12-30 · M4.5. The game should work without ChatGPT, sign-in or a subscription. Share one reviewed simulation/rendering/action core across cloud web, PWA and Capacitor; adapter separates local and owner cloud. Optional ChatGPT and cloud sync are independent opt-ins, not gameplay dependencies. Trade-off: platform-specific storage/permissions must be tested; no silent merge of cloud and local saves.

## ADR-002 — Preserve one real owner cloud save (accepted)
Cloudflare D1 is the sole authoritative real owner store. Paired authenticated Pages and original private Site are clients, never anonymous writers; conversation rewards are opt-in, scoped and deduplicated. Keep sensitive data and backend keys off the public repo, web bundle and APK. Standalone save is independent; any migration from cloud is explicit and future work.

## ADR-003 — Recognizable approved owl and detailed pixel art (accepted)
Use the actual approved original sprite atlas and adapt movement instead of recreating the character. Japanese-inspired detailed pixel art, British cottage-core, plants and oval Bristol window. Progress unlocks garden, greenhouse, Troopers Hill. Original animated pose logic retained; do not claim a separate eye rig where none exists. Art can be public for the account-free standalone game, per the owner's explicit 2026-12-30 decision, without publishing save data or credentials. This supersedes the earlier owner-art-only distribution restriction for game assets; keep account-specific cloud resources protected.

## ADR-004 — Meaningful progression and gentle play (accepted)
Progressive XP curve, increasingly late unlocks, eight permanent routes, seasonal calendar, real-time checkpoint/return/recall and single settlement. No loss of possessions from absence. Toys and plushies provide expressive activities; pets sleep when Hoot sleeps, night cuddles and varied gesture animations. Favourites reflect intentional choices, never idle habits. No rewards for technical routine or invented memories.

## ADR-005 — Same GitHub project, stable and beta channels (accepted)
2026-12-30 · M4.5. All changes originate in one GitHub repo; GitHub Actions runs tests, builds the public Pages web client and local PWA/native targets from the same source SHA, and validates a manifest. Main stable web release gate remains explicit; beta branch for risky work. CI fixtures contain placeholder art and no real user data; artwork may be included in approved standalone release bundles. Native packages bundle executable JS; updates arrive as signed installer/store versions, never unknown remote code in a privileged WebView. Version notices are metadata only. Public art host is separate from private owner cloud.
 
## ADR-006 — Saves survive updates (accepted; real devices pending)
Maintain package/bundle ID, signing identity, local storage origin/database/format across upgrades; increasing native release numbers. Keep saves separate from replaceable assets. Normal Android in-place upgrade preserves app data; reinstall or clear data requires backup or future explicit sync. Versioned exported JSON is portable, validated before replacement; older save test includes unfinished trip, inventory, XP, journal. Never silently reset on failed migration. Backup outside app sandbox before uninstall. PWA verifies cache generation atomically before activation; old open clients retain old shell. Fix rollback by rolling forward compatible builds and testing migrations.

## ADR-007 — Apple free PWA first (accepted)
2026-12-30. iPhone/iPad Safari Add to Home Screen, offline cache after initial install, no ChatGPT sign-in for standalone public game. Same local backup format as Android. iOS simulator CI is a free compile proof, not a signed IPA; TestFlight/App Store are future options requiring Apple membership/signing. Do not enroll or pay automatically.

## ADR-008 — Roadmap additions (accepted, planned)
M5: spontaneous hugs/snuggles choose only a favourite plushie or the currently equipped/assigned companion (including the assigned bedtime companion when asleep); no random unequipped collection fallback. If neither is available, do not start that ambient hug; manual play with another plushie remains available. Daily quests, daily login reward without punishment for missed days, grouped reward receipts (adventure/quest/badge), Quests tab, tiny feather effects and optional haptics, more expressive adventure/start/menu UI, garden/furniture/friends and expanded scrapbook.
M6: unlockable visual climate/season overrides without changing actual reward season.
M7+: Helio Strap/Web Bluetooth/native companion optional and permissioned, current-location weather coarse/manual alternative, consent-based travel badges, globally unlockable cities independent from real visit, pick/reorder 5 active scenes cycling via arrows. No continuous GPS or raw health-data upload by default; verify actual wearable abilities and platforms.

## Working agreement
After each meaningful change: update changelog and relevant ADR with date/status, add clear test/build evidence and link exact release. Review previous decisions before changing architecture; supersede explicitly. For an unknown, mark pending rather than claim done. Keep the detailed private planning package separately.

## ADR-009 — Refactor in-place by boundaries, not a big rewrite (accepted technical recommendation)
2026-12-30 · M4.5 review. Canonical simulation is now checked for equality and used by both web builders. The active release targets and legacy labs are explicitly documented. Before M5, extract the pure action reducer and turn the renderer's marker replacements into explicit injected adapters; this reduces divergence without changing the live save or splitting the repo. Keep migration artifacts and active D1 identity intact. No destructive directory move or database migration as part of this review.

## ADR-010 — Shared action module and platform contract (implemented in source, 30 December)
M4.5: use core/client/actions.mjs for normal domain actions, with an injected clock/RNG and an explicitly supplied cloud-only extension for conversation reward controls. The same app.mjs is copied byte-for-byte to cloud Pages, PWA and native; each target chooses a platform module for transport, asset/weather handling, backup export, storage namespace and update capability. Native share and version notice use the native adapter. The shell template exposes only documented presentation/CSP slots. Preserve previous on-disk DB identifiers and save schema, independent cloud/local state, and app ID/signing key. No gameplay behavior changes or new chat opt-in.

## ADR-011 — Offline-first, not offline-only (accepted, implemented in source)
2026-12-30. Gameplay, local saves, adventures, backups and assets must work without connection. When online, standalone clients may fetch the same fixed Bristol weather as the owner cloud home through a public read-only Worker endpoint. The OpenWeather provider key stays in server binding only; no city query, credentials, save access or user-location input. Fixed cache key, edge cache and coalesced 15-minute provider refresh bound requests; cached last reading is labelled stale, expires after 24 hours, fallback offline weather is visual only and does not affect seasons/rewards. CORS allows only approved standalone origins, not an authentication mechanism. Location-specific weather is still M7 opt-in. No account needed.
