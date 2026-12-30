# M4 illustrated item sprites
Five original game-only WebP atlases generated for Hoot's late milestone 4 visual refresh. Each has a 4×4 grid of 256px square cells, transparent padding and lossless RGBA encoding. Exact catalog mapping, visible alpha bounding boxes and SHA-256 checks live in `frontend-reviewed/item-art.mjs`. This is separate from the existing original Hoot and private/legacy art pipeline. Atlas cells may be displayed square in inventory or alpha-cropped at worn anchors. All 71 currently mapped item IDs are stable: 48 wearable variants, 11 toys, 12 fruit designs. Do not embed credentials, save data, or new third-party assets here.

## M5 Home Studio
`m5-home-studio.webp` adds sixteen original transparent RGBA cells: nine home furnishings, four mature flower/berry plants and three earlier growth stages. Bottom-aligned artwork preserves pot placement as it grows; the public source file is hash checked in both builds. See `homeArt` and the canonical `HOME_DESIGNS` catalogue for row-major mapping.

## M5 friends and adventure postcards
`m5-wildlife-friends.webp` has six original wildlife designs in two bottom-aligned poses each (twelve 256px cells). `m5-adventure-postcards.webp` has twelve 320×224 imaginary destination illustrations in route catalogue order, followed by Spring, Summer, Autumn and Winter. Both are lossless WebP in 4×4 grids; blank fourth row is intentionally unused. Exact hashes are in the reviewed art module; each is bundled and checked offline. Artwork is not a photograph, GPS record or live expedition camera.
