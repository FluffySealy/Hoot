# Hoot — current architecture
Last reviewed 30 December 2026, M5 developer beta.12. Hoot is **one game, two save modes, several delivery targets**. All new game features should originate in the same reviewed GitHub source. No user save, conversation data, API key, signing key or credentials belong in the public repository.

## The versions you can actually use

| Version | What it is | Where the save lives | Account / updates |
|---|---|---|---|
| **Cloud home (original)** | Private Hoot ChatGPT Site (legacy interface) and optional conversation-reward integration | One private Cloudflare D1 save | Authorized owner only; same D1 as Pages; ChatGPT rewards opt-in |
| **Cloud home (GitHub Pages)** | [Current reviewed web frontend, beta.12](https://fluffysealy.github.io/Hoot/) | **Same** private D1 record as original cloud home | Pair device once; tested approved Pages build, backend separately released |
| **Standalone web/PWA** | [Hoot Offline Home](https://hoot-offline-home.humanelatch6.chatgpt.site/) on iPhone, Android, desktop; latest beta.12 | IndexedDB on that browser/installed PWA, independent of cloud | No account; public artwork, offline after shell ready; new web releases cached atomically |
| **Standalone Android app** | Signed Capacitor developer APK beta.12 (separate test package; legacy beta.4 remains installable) | Independent IndexedDB in installed app's WebView origin | No account; check version notice; install new signed APK over old; backup on device change |
| **Apple native app** | Capacitor Xcode project + unsigned simulator CI | Would use local app storage (same save format) | Not yet signed/installed; Safari PWA selected for now. TestFlight later if desired |

The first two are not competing games: opening either shows the same cloud progress. The last three are the standalone game packaged differently. They intentionally do not inherit the owner's D1 save or conversation history. Use an exported local backup to move a standalone save between devices; cloud↔local migration/optional sync is future work. A normal same-ID/same-signature native upgrade should keep local data in place; actual device upgrade testing is still required.

## How new code flows

```mermaid
flowchart TD
  G["GitHub / Hoot (single reviewed source)"] --> T["Tests + versioned checksum manifests"]
  T --> W["Stable Pages web build"]
  T --> C["Cloudflare Worker (approved separate deployment)"]
  T --> P["Standalone PWA build (approved game assets)"]
  T --> N["Capacitor native bundle"]
  W --> C
  H["Private original Home + opt-in reward adapter"] --> C
  C --> D[("One owner D1 save")]
  P -. "optional fixed-city weather" .-> C
  N -. "optional fixed-city weather" .-> C
  P --> L[("Browser local save")]
  N --> M[("App local save")]
  G --> R["GitHub release notice"]
  R -. "explicit version check" .-> N
```

- Pages and Worker: manual approved releases from main. Worker is the only active writer for the real owner save. The old source database stays frozen; never make it a second writer.
- Beta branch and GitHub Actions: common game tests, public-shell integrity/backup tests, Android fixture APK and unsigned packaging shell, iOS simulator compile. CI jobs use generated placeholder original-room/character assets; new reviewed game prop atlases are included from source and no owner real save, API token or signing key. Public artwork is authorized for actual standalone releases (separate asset pack).
- PWA: generated build deployed to the separate public Site; the versioned offline shell is verified before cache activation. Host wrappers around the online page are not trusted as offline HTML. No server-side game database and no account. Offline-first: optional live city-level Bristol weather is fetched via the fixed public Worker weather endpoint; no user identity, save data, location or API key. Last-known weather is cached separately for offline use.
- Android: same build inputs; native app bundles the game. Use stable package ID, signing key, WebView origin, ascending versionCode. App checks GitHub release metadata; APK code upgrades use the OS installer, not remote executable JavaScript. Only announce verified released files.
- Apple: same bundle through Capacitor. No Apple Developer enrollment until needed.

## Repo map (what to edit)
| Path | Purpose |
|---|---|
| `pages-next/core/client/simulation.mjs` | Canonical game domain: state, inventory, progression, adventure and reward rules. |
| `pages-next/core/client/actions.mjs` | One canonical game action reducer, no storage or cloud identity; injectable clock/RNG and explicitly supplied cloud-only extension. |
| `pages-next/core/worker/index.mjs` | Cloud persistence integration and cloud-only reward actions. |
| `pages-next/frontend-reviewed/` | Shared mobile renderer, scene, motion, style and HTML shell template. Identical app.mjs bytes for Pages, PWA and native. |
| `pages-next/public/` | Authenticated cloud platform adapter, pairing and saved device credential. |
| `pages-next/worker/` | Production authentication gateway, D1 schema, deterministic generated Worker bundle. **Do not edit generated bundle manually.** |
| `pages-next/site/` | Original Site bridge/freeze migration implementation and reference. No gameplay save should be revived here. |
| `pages-next/beta-local/` | Explicit local platform adapter, PWA builder, native platform adapter, release validation and portability tests. |
| `.github/workflows/` | Stable web, Worker and beta CI release workflows. |
| `home/`, root `worker.mjs`, `schema.sql`, `test.mjs` | Early home and integration lab prototypes. Historical and synthetic tests; **not production build targets**. |
| `CHANGELOG.md`, `DECISIONS.md` | Durable project record. Update as part of every significant change. |

The original Site has a separately synchronized source checkout because it runs inside the private hosting platform (MCP and authorized cloud bridge). It is a deployment copy/adapter, not the primary feature branch. Its cloud-related code intentionally differs at the boundary; its matching pure simulation and scene/motion sources must stay in parity. Public PWA hosted source is a generated deployment copy, not an independent game development repository. The approved art may be publicly served; actual saves and keys never ship.

## Review: what is good, what needs simplifying
**Keep:** two deliberate save modes, one D1 writer, secure pairing, a tested local store, signed native releases, a distinct test/production boundary. This is not five independent codebases. Do not combine public/local and private/cloud save databases just to simplify hosting.

**Simplification review (before big M5 changes):**
1. **Single physical domain source.** The simulation is currently byte-identical in core, reviewed frontend and private Site. Treat core as canonical; stop editing copies manually. Generate or import it at build time and add a parity gate.
2. **Shared action module — implemented in source.** Both local and Worker import canonical actions.mjs. Only the cloud adapter injects conversation-related actions, and tests cover default denial, deterministic random/clock use and idempotency. No behavior or save-schema change.
3. **One renderer, explicit adapters — implemented in source.** Cloud, PWA and native now use byte-identical renderer files and explicitly selected platform modules. Common HTML template with validated presentation/CSP slots. Original private Site has a separate entry and slight styling differences; it remains an authorized bridge. Unifying that private view is a later careful task, not a reason to disturb real data.
4. **Simplify release configuration.** Central version file, target/audience manifest, generated output in ignored directories, explicit asset pack. Keep CI debug fixture distinct from owner APK; use automated tests and release gates. Attach commit/checksum, changelog, backup compatibility. Never store signed private keys or real save backups in GitHub.
5. **Clear legacy and operation boundaries.** Keep historical lab/home tests for reference, but mark them clearly; later archive under `legacy/` if no external references depend on paths. No need for duplicated web production deployments beyond the cloud bridge and standalone app.

Do this in small verified steps after the current beta install/upgrade test. Preserve the stable user save, do not perform destructive database or repo changes, and check the old save formats against any migration. Shared module parity, explicit adapters and contract tests now exist in source. Next: complete Safari/backup handset checks, consolidate release version config, then build M5 on these shared boundaries. Android in-place upgrade retention has been verified by the owner.

## Current verification & open gates
- Reviewed M5 beta.12 Pages and standalone PWA release manifests and changed client assets verified live. Real cloud progress accessed read-only; no owner save mutation or migration by this release.
- Standalone PWA preview checked in Chrome: compact cottage rendered, accessible Bag/Menu/Full view controls, full view restored, new little window opened, offline shell ready, local backup export feedback shown. Automated cache navigation, preview validation and multi-tab save/backup tests passed. Physical Safari install/airplane-mode and save transfer remain pending.
- Legacy beta.2 → beta.4 Android upgrade retained progress in the owner's actual handset test. The independent developer identity has a stable backed-up test certificate; new developer APK upgrades should retain local progress, but physical current APK upgrade and native share/restore/haptics remain separate tests.
- iOS simulator compilation succeeded for beta.9, beta.10 and beta.11; beta.12 simulator is queued; this is not a signed IPA, actual device install, or App Store release. Safari PWA remains the Apple beta.
- M5 core developer scope complete: daily quests/login gifts/reward receipts, gesture feathers/haptics/companion behaviour, soundtrack/effects, expanded items, home studio/gardening, visitors and yearly scrapbook, compact browser companion and backup UX. Native OS widgets and production signing/distribution remain separate gates. Continue testing through M7; do not begin M6 without owner direction.

### M5 home studio
The shared simulation defines eligible room slots, reusable furniture and seed designs. `homeDecor` is optional version-1 save state containing retained unlocked design IDs, per-slot furniture IDs, and independent pot planting/watering timestamps. Both adapters transact explicit placement, planting and watering actions through the same reducer. Stage and bloom ETA are derived, not saved by rendering or passive timers. Existing saves load without new state; no migration XP. Actual level growth receipts list newly available designs. One reviewed, checksum-verified static atlas is bundled by the web, offline PWA and native builds. The renderer positions the transparent sprites above the original scene, behind the owl, and updates the open Home menu without interrupting interaction. No additional backend, analytics or data collection.

### M5 wildlife and yearly scrapbook
The pure simulation exports the wildlife catalogue, deterministic eligible-destination daylight visitor selector, greeting reducer, and yearly scrapbook derivation. Optional `wildlifeFriends` fields retain real game greeting days and first/last encounter times/areas with strict validation; no real user location, network requests or XP farming. A greeting generates an idempotent first/3/7-day fictional memory and genuine collection badges. The scrapbook groups retained game entries by London calendar year/month, never includes or reconstructs real chat content, and leaves private conversation reward history separate. Two static SHA-256-verified atlases contain paired wildlife reactions and twelve illustrated destination postcards; the renderer, shared save adapter and offline shell are identical across supported targets.

### M5 compact companion and portability
The shared renderer accepts only a presentation query parameter `?view=mini` on the current origin. Desk companion is available on the two browser versions via Settings; a user-initiated small popup opens the same save mode with no credentials or fragments in its URL, and if blocked the current tab switches to the compact layout. Full view is always accessible; Bag/Menu remain usable. Browser sizing and window stacking are browser/OS decisions, not native always-on-top widget functionality. No second save, duplicated rewards or new backend is created; game actions still use the original transactional adapter and BroadcastChannel. Native continues to use its regular full view. Local export requests the latest state from its local adapter; the device-only timestamp records an export request, not verified file retention. Import validates the existing version-1 backup, shows level/lifetime XP/possessions/journal count and creation date before explicit replacement, and notifies other local tabs. Cloud and local files remain distinct. No save-schema change.


### M5.11 wardrobe frame rig and illustrated interface
The original 57 occupied Hoot cells remain unchanged. The shared animation clock emits frame row/column; authored per-cell landmarks for head, eyes, torso, neck, shoulders and feet position reusable independent seven-slot garment layers. The original atlas is reused in clipped foreground overlays on specific frames so wings, notebook, cup and book overlap worn clothing. Each boot has an individual attachment, and detailed/seasonal art uses visible bounds. A shape-specific directional fit and the existing whole-body transform keep garments aligned through hop, tilt, flight, gestures and sleep. This is a reusable 2D rig, not a new sprite for each possible outfit or a complete 3D cloth simulation. Original baked glasses stay unchanged. There are no new saved wardrobe fields.
Three reviewed hash-verified atlases contain 40 original illustrations, including six detailed wizard hats, two potted houseplants and interface/route/quest/skill/interest icons. The new plants are existing furniture-slot designs (Level 6 fiddle-leaf fig, Level 8 monstera), placed in unlocked indoor areas by the same canonical reducer. Existing saved items, furniture, quest awards, route odds and skill practice outcomes remain unchanged. The Home studio UI groups room, furnishing, growing and neighbour sections; skill selection updates its description and full-practice detail in place. GitHub Pages is the first release target; independent native and standalone packaging may run in parallel.

### M5.12 wearable-specific material fitting
Separate worn cardigan textures (rounded front and seam-shifted side) preserve inventory artwork; the two side views share a mirrored texture. Per-frame measured toe region centres/soles and conditional lower-edge cutout conceal the bare toes behind boots, with directional boot art. Brims pivot at contact, neck/pin placement is narrower, and a leather strap spans the measured shoulder and bag handle. A transparent conditional patch replaces local original spectacle pixels only while alternate eyewear is worn; pupil and lid appearance remain derived from the original. Neither full-sprite replacements nor combined outfit sprites are stored. Use the same frame rig in all targets and exact hashes in the release manifest. The revised fits were visually compared via composites of the actual original frames, actual renderer synthetic-controller outfit equip/unequip and the isolated browser game load; browser file chooser could not load the synthetic outfit fixture, so physical device fitting feedback remains required.
