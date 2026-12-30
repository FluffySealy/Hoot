# Hoot 🦉

A persistent, mobile-first digital owl companion. One game, two save modes.

| Open | What it does |
|---|---|
| [Cloud Hoot on GitHub Pages](https://fluffysealy.github.io/Hoot/) | Owner-authenticated shared cloud home and ChatGPT integration |
| [Hoot Offline Home](https://hoot-offline-home.humanelatch6.chatgpt.site/) | Account-free standalone game; install from Safari/browser, independent local save |

Android beta uses the same standalone game as a signed APK. Apple uses the Safari PWA initially; native iOS build work is separate from paid distribution.

## Installation guides
- [Android install and update guide](ANDROID-INSTALL.md)
- [Apple Safari install and backup guide](APPLE-INSTALL.md)

## Project documentation
- [ARCHITECTURE.md](ARCHITECTURE.md) — live versions, source map, save boundaries and simplification plan.
- [DECISIONS.md](DECISIONS.md) — durable architecture and product decisions.
- [CHANGELOG.md](CHANGELOG.md) — delivered features, build status and future scope.
- [Current implementation](pages-next/README.md) — technical release/verification history and tests.
- [Standalone beta and distribution](pages-next/beta-local/README.md).

Current feature source is under `pages-next/`. Root lab files and `home/` are historical synthetic prototypes, not the active deploy target. Run shared Node 24+ tests from `pages-next/`. GitHub Actions has separate gated stable Pages, Worker and beta CI workflows. The original private home uses the same real cloud save as Pages; the account-free local game never accesses that save. This public repo contains reviewed code, tests and release metadata, never user saves, conversation data, API or signing keys.
