// Hoot authenticated API – generated from reviewed code-only sources. No runtime secrets or assets.
const Sim=(()=>{
const SAVE_VERSION = 1;
const TIMEZONE = 'Europe/London';
const EXPANSION_ITEMS = {"pip-the-robin-wildflower":{"name":"Pip the Robin · Wildflower","kind":"plushie","rarity":"Epic","icon":"🐦","description":"Embroidered meadow flowers, red bib and tiny feet.","source":"Clifton Rooftops","interaction":"Hoot taps out a duet"},"pip-the-robin-stargazer":{"name":"Pip the Robin · Stargazer","kind":"plushie","rarity":"Legendary","icon":"🐦","description":"Midnight velvet with gold constellations, red bib and tiny feet.","source":"Avon Gorge","interaction":"Hoot taps out a duet"},"pip-the-robin-moonlit":{"name":"Pip the Robin · Moonlit","kind":"plushie","rarity":"Mythic","icon":"🐦","description":"Pearl pile with softly glowing seams, red bib and tiny feet.","source":"Beacon Woods","interaction":"Hoot taps out a duet"},"bramble-the-fox-original":{"name":"Bramble the Fox · Original","kind":"plushie","rarity":"Common","icon":"🦊","description":"Brushed cotton, oversized white tail tip.","source":"Orchard Lane","interaction":"Hoot hides behind the tail"},"bramble-the-fox-bedtime":{"name":"Bramble the Fox · Bedtime","kind":"plushie","rarity":"Uncommon","icon":"🦊","description":"Powder-blue sleep cap, oversized white tail tip.","source":"Orchard Lane","interaction":"Hoot hides behind the tail"},"bramble-the-fox-patchwork":{"name":"Bramble the Fox · Patchwork","kind":"plushie","rarity":"Rare","icon":"🦊","description":"Mismatched corduroy squares, oversized white tail tip.","source":"Orchard Lane","interaction":"Hoot hides behind the tail"},"bramble-the-fox-wildflower":{"name":"Bramble the Fox · Wildflower","kind":"plushie","rarity":"Epic","icon":"🦊","description":"Embroidered meadow flowers, oversized white tail tip.","source":"Avon Gorge","interaction":"Hoot hides behind the tail"},"bramble-the-fox-stargazer":{"name":"Bramble the Fox · Stargazer","kind":"plushie","rarity":"Legendary","icon":"🦊","description":"Midnight velvet with gold constellations, oversized white tail tip.","source":"Beacon Woods","interaction":"Hoot hides behind the tail"},"bramble-the-fox-moonlit":{"name":"Bramble the Fox · Moonlit","kind":"plushie","rarity":"Mythic","icon":"🦊","description":"Pearl pile with softly glowing seams, oversized white tail tip.","source":"Tidal Islands","interaction":"Hoot hides behind the tail"},"puddle-the-frog-original":{"name":"Puddle the Frog · Original","kind":"plushie","rarity":"Common","icon":"🐸","description":"Brushed cotton, long floppy legs.","source":"Reedbed Walk","interaction":"Hoot makes it leap"},"puddle-the-frog-bedtime":{"name":"Puddle the Frog · Bedtime","kind":"plushie","rarity":"Uncommon","icon":"🐸","description":"Powder-blue sleep cap, long floppy legs.","source":"Reedbed Walk","interaction":"Hoot makes it leap"},"puddle-the-frog-patchwork":{"name":"Puddle the Frog · Patchwork","kind":"plushie","rarity":"Rare","icon":"🐸","description":"Mismatched corduroy squares, long floppy legs.","source":"Reedbed Walk","interaction":"Hoot makes it leap"},"puddle-the-frog-wildflower":{"name":"Puddle the Frog · Wildflower","kind":"plushie","rarity":"Epic","icon":"🐸","description":"Embroidered meadow flowers, long floppy legs.","source":"Beacon Woods","interaction":"Hoot makes it leap"},"puddle-the-frog-stargazer":{"name":"Puddle the Frog · Stargazer","kind":"plushie","rarity":"Legendary","icon":"🐸","description":"Midnight velvet with gold constellations, long floppy legs.","source":"Tidal Islands","interaction":"Hoot makes it leap"},"puddle-the-frog-moonlit":{"name":"Puddle the Frog · Moonlit","kind":"plushie","rarity":"Mythic","icon":"🐸","description":"Pearl pile with softly glowing seams, long floppy legs.","source":"Cloud Observatory","interaction":"Hoot makes it leap"},"toast-the-pigeon-wildflower":{"name":"Toast the Pigeon · Wildflower","kind":"plushie","rarity":"Epic","icon":"🕊️","description":"Embroidered meadow flowers, iridescent neck patch.","source":"Tidal Islands","interaction":"Hoot copies its head bob"},"toast-the-pigeon-stargazer":{"name":"Toast the Pigeon · Stargazer","kind":"plushie","rarity":"Legendary","icon":"🕊️","description":"Midnight velvet with gold constellations, iridescent neck patch.","source":"Cloud Observatory","interaction":"Hoot copies its head bob"},"toast-the-pigeon-moonlit":{"name":"Toast the Pigeon · Moonlit","kind":"plushie","rarity":"Mythic","icon":"🕊️","description":"Pearl pile with softly glowing seams, iridescent neck patch.","source":"Beacon Woods","interaction":"Hoot copies its head bob"},"nell-the-otter-original":{"name":"Nell the Otter · Original","kind":"plushie","rarity":"Common","icon":"🦦","description":"Brushed cotton, little stone pocket.","source":"Avon Gorge","interaction":"Hoot checks the pocket"},"nell-the-otter-bedtime":{"name":"Nell the Otter · Bedtime","kind":"plushie","rarity":"Uncommon","icon":"🦦","description":"Powder-blue sleep cap, little stone pocket.","source":"Avon Gorge","interaction":"Hoot checks the pocket"},"nell-the-otter-patchwork":{"name":"Nell the Otter · Patchwork","kind":"plushie","rarity":"Rare","icon":"🦦","description":"Mismatched corduroy squares, little stone pocket.","source":"Avon Gorge","interaction":"Hoot checks the pocket"},"nell-the-otter-wildflower":{"name":"Nell the Otter · Wildflower","kind":"plushie","rarity":"Epic","icon":"🦦","description":"Embroidered meadow flowers, little stone pocket.","source":"Cloud Observatory","interaction":"Hoot checks the pocket"},"nell-the-otter-stargazer":{"name":"Nell the Otter · Stargazer","kind":"plushie","rarity":"Legendary","icon":"🦦","description":"Midnight velvet with gold constellations, little stone pocket.","source":"Avon Gorge","interaction":"Hoot checks the pocket"},"crumb-the-dormouse-original":{"name":"Crumb the Dormouse · Original","kind":"plushie","rarity":"Common","icon":"🐭","description":"Brushed cotton, curled tail.","source":"Beacon Woods","interaction":"Hoot tucks it under a wing"},"crumb-the-dormouse-bedtime":{"name":"Crumb the Dormouse · Bedtime","kind":"plushie","rarity":"Uncommon","icon":"🐭","description":"Powder-blue sleep cap, curled tail.","source":"Beacon Woods","interaction":"Hoot tucks it under a wing"},"crumb-the-dormouse-patchwork":{"name":"Crumb the Dormouse · Patchwork","kind":"plushie","rarity":"Rare","icon":"🐭","description":"Mismatched corduroy squares, curled tail.","source":"Beacon Woods","interaction":"Hoot tucks it under a wing"},"sprout-the-rabbit-original":{"name":"Sprout the Rabbit · Original","kind":"plushie","rarity":"Common","icon":"🐰","description":"Brushed cotton, one bent ear.","source":"Clifton Rooftops","interaction":"Hoot smooths the ear"},"sprout-the-rabbit-bedtime":{"name":"Sprout the Rabbit · Bedtime","kind":"plushie","rarity":"Uncommon","icon":"🐰","description":"Powder-blue sleep cap, one bent ear.","source":"Clifton Rooftops","interaction":"Hoot smooths the ear"},"sprout-the-rabbit-patchwork":{"name":"Sprout the Rabbit · Patchwork","kind":"plushie","rarity":"Rare","icon":"🐰","description":"Mismatched corduroy squares, one bent ear.","source":"Clifton Rooftops","interaction":"Hoot smooths the ear"},"orbit-the-whale-original":{"name":"Orbit the Whale · Original","kind":"plushie","rarity":"Common","icon":"🐋","description":"Brushed cotton, embroidered blowhole.","source":"Tidal Islands","interaction":"Hoot makes a fountain sound"},"orbit-the-whale-bedtime":{"name":"Orbit the Whale · Bedtime","kind":"plushie","rarity":"Uncommon","icon":"🐋","description":"Powder-blue sleep cap, embroidered blowhole.","source":"Tidal Islands","interaction":"Hoot makes a fountain sound"},"orbit-the-whale-patchwork":{"name":"Orbit the Whale · Patchwork","kind":"plushie","rarity":"Rare","icon":"🐋","description":"Mismatched corduroy squares, embroidered blowhole.","source":"Tidal Islands","interaction":"Hoot makes a fountain sound"},"luna-the-moon-original":{"name":"Luna the Moon · Original","kind":"plushie","rarity":"Common","icon":"🌙","description":"Brushed cotton, dangling star.","source":"Cloud Observatory","interaction":"Hoot rocks it to sleep"},"luna-the-moon-bedtime":{"name":"Luna the Moon · Bedtime","kind":"plushie","rarity":"Uncommon","icon":"🌙","description":"Powder-blue sleep cap, dangling star.","source":"Cloud Observatory","interaction":"Hoot rocks it to sleep"},"luna-the-moon-patchwork":{"name":"Luna the Moon · Patchwork","kind":"plushie","rarity":"Rare","icon":"🌙","description":"Mismatched corduroy squares, dangling star.","source":"Cloud Observatory","interaction":"Hoot rocks it to sleep"},"kingfisher-wizard-hat":{"name":"Kingfisher Wizard Hat","kind":"hat","rarity":"Epic","icon":"🧙","description":"Teal and copper chevrons, drooping tip with dangling charm.","source":"Tidal Islands","interaction":"Tilts head to settle it","color":"#258c89"},"midnight-wizard-hat":{"name":"Midnight Wizard Hat","kind":"hat","rarity":"Legendary","icon":"🧙","description":"Ink blue with silver stars, drooping tip with dangling charm.","source":"Avon Gorge","interaction":"Tilts head to settle it","color":"#3b426a"},"aurora-wizard-hat":{"name":"Aurora Wizard Hat","kind":"hat","rarity":"Mythic","icon":"🧙","description":"Shifting polar lights, drooping tip with dangling charm.","source":"Cloud Observatory","interaction":"Tilts head to settle it","color":"#8ccabc"}};
const SEASONAL_ITEMS={"bloom-the-lamb-2027":{"name":"Bloom the Lamb · 2027","kind":"plushie","rarity":"Rare","icon":"🌸","description":"Dated woven label and petal confetti. Hugs it in a swirl of petal confetti.","source":"Bluebell Hollow","season":"Spring","edition":2027,"interaction":"Hugs it in a swirl of petal confetti"},"bluebell-bloom-the-lamb-2027":{"name":"Bluebell Bloom the Lamb · 2027","kind":"plushie","rarity":"Legendary","icon":"🌸","description":"Dated woven label and petal confetti. Hugs it in a swirl of petal confetti.","source":"Bluebell Hollow","season":"Spring","edition":2027,"interaction":"Hugs it in a swirl of petal confetti"},"sunny-the-crab-2027":{"name":"Sunny the Crab · 2027","kind":"plushie","rarity":"Rare","icon":"✨","description":"Dated woven label and firefly sparks. Hugs it in a swirl of firefly sparks.","source":"Firefly Cove","season":"Summer","edition":2027,"interaction":"Hugs it in a swirl of firefly sparks"},"firefly-sunny-the-crab-2027":{"name":"Firefly Sunny the Crab · 2027","kind":"plushie","rarity":"Legendary","icon":"✨","description":"Dated woven label and firefly sparks. Hugs it in a swirl of firefly sparks.","source":"Firefly Cove","season":"Summer","edition":2027,"interaction":"Hugs it in a swirl of firefly sparks"},"conker-the-squirrel-2027":{"name":"Conker the Squirrel · 2027","kind":"plushie","rarity":"Rare","icon":"🍁","description":"Dated woven label and tumbling leaves. Hugs it in a swirl of tumbling leaves.","source":"Chestnut Trail","season":"Autumn","edition":2027,"interaction":"Hugs it in a swirl of tumbling leaves"},"harvest-moon-conker-the-squirrel-2027":{"name":"Harvest Moon Conker the Squirrel · 2027","kind":"plushie","rarity":"Legendary","icon":"🍁","description":"Dated woven label and tumbling leaves. Hugs it in a swirl of tumbling leaves.","source":"Chestnut Trail","season":"Autumn","edition":2027,"interaction":"Hugs it in a swirl of tumbling leaves"},"snowdrop-the-stoat-2027":{"name":"Snowdrop the Stoat · 2027","kind":"plushie","rarity":"Rare","icon":"❄️","description":"Dated woven label and snow crystals. Hugs it in a swirl of snow crystals.","source":"Frostglass Lake","season":"Winter","edition":2027,"interaction":"Hugs it in a swirl of snow crystals"},"northern-star-snowdrop-the-stoat-2027":{"name":"Northern Star Snowdrop the Stoat · 2027","kind":"plushie","rarity":"Legendary","icon":"❄️","description":"Dated woven label and snow crystals. Hugs it in a swirl of snow crystals.","source":"Frostglass Lake","season":"Winter","edition":2027,"interaction":"Hugs it in a swirl of snow crystals"},"cherry-blossom-bonnet-2027":{"name":"Cherry Blossom Bonnet · 2027","kind":"hat","rarity":"Rare","icon":"🌸","description":"Dated woven label and petal confetti. Tilts head to settle it.","source":"Bluebell Hollow","season":"Spring","edition":2027,"interaction":"Tilts head to settle it"},"cherry-blossom-shawl-2027":{"name":"Cherry Blossom Shawl · 2027","kind":"neck","rarity":"Epic","icon":"🌸","description":"Dated woven label and petal confetti. Puffs chest to show it off.","source":"Bluebell Hollow","season":"Spring","edition":2027,"interaction":"Puffs chest to show it off"},"bluebell-cloak-2027":{"name":"Bluebell Cloak · 2027","kind":"body","rarity":"Epic","icon":"🌸","description":"Dated woven label and petal confetti. Turns for a full view.","source":"Bluebell Hollow","season":"Spring","edition":2027,"interaction":"Turns for a full view"},"bluebell-crown-2027":{"name":"Bluebell Crown · 2027","kind":"hat","rarity":"Mythic","icon":"🌸","description":"Dated woven label and petal confetti. Tilts head to settle it.","source":"Bluebell Hollow","season":"Spring","edition":2027,"interaction":"Tilts head to settle it"},"lemon-sorbet-bonnet-2027":{"name":"Lemon Sorbet Bonnet · 2027","kind":"hat","rarity":"Rare","icon":"✨","description":"Dated woven label and firefly sparks. Tilts head to settle it.","source":"Firefly Cove","season":"Summer","edition":2027,"interaction":"Tilts head to settle it"},"lemon-sorbet-shawl-2027":{"name":"Lemon Sorbet Shawl · 2027","kind":"neck","rarity":"Epic","icon":"✨","description":"Dated woven label and firefly sparks. Puffs chest to show it off.","source":"Firefly Cove","season":"Summer","edition":2027,"interaction":"Puffs chest to show it off"},"firefly-cloak-2027":{"name":"Firefly Cloak · 2027","kind":"body","rarity":"Epic","icon":"✨","description":"Dated woven label and firefly sparks. Turns for a full view.","source":"Firefly Cove","season":"Summer","edition":2027,"interaction":"Turns for a full view"},"firefly-crown-2027":{"name":"Firefly Crown · 2027","kind":"hat","rarity":"Mythic","icon":"✨","description":"Dated woven label and firefly sparks. Tilts head to settle it.","source":"Firefly Cove","season":"Summer","edition":2027,"interaction":"Tilts head to settle it"},"russet-maple-bonnet-2027":{"name":"Russet Maple Bonnet · 2027","kind":"hat","rarity":"Rare","icon":"🍁","description":"Dated woven label and tumbling leaves. Tilts head to settle it.","source":"Chestnut Trail","season":"Autumn","edition":2027,"interaction":"Tilts head to settle it"},"russet-maple-shawl-2027":{"name":"Russet Maple Shawl · 2027","kind":"neck","rarity":"Epic","icon":"🍁","description":"Dated woven label and tumbling leaves. Puffs chest to show it off.","source":"Chestnut Trail","season":"Autumn","edition":2027,"interaction":"Puffs chest to show it off"},"harvest-moon-cloak-2027":{"name":"Harvest Moon Cloak · 2027","kind":"body","rarity":"Epic","icon":"🍁","description":"Dated woven label and tumbling leaves. Turns for a full view.","source":"Chestnut Trail","season":"Autumn","edition":2027,"interaction":"Turns for a full view"},"harvest-moon-crown-2027":{"name":"Harvest Moon Crown · 2027","kind":"hat","rarity":"Mythic","icon":"🍁","description":"Dated woven label and tumbling leaves. Tilts head to settle it.","source":"Chestnut Trail","season":"Autumn","edition":2027,"interaction":"Tilts head to settle it"},"frosted-pine-bonnet-2027":{"name":"Frosted Pine Bonnet · 2027","kind":"hat","rarity":"Rare","icon":"❄️","description":"Dated woven label and snow crystals. Tilts head to settle it.","source":"Frostglass Lake","season":"Winter","edition":2027,"interaction":"Tilts head to settle it"},"frosted-pine-shawl-2027":{"name":"Frosted Pine Shawl · 2027","kind":"neck","rarity":"Epic","icon":"❄️","description":"Dated woven label and snow crystals. Puffs chest to show it off.","source":"Frostglass Lake","season":"Winter","edition":2027,"interaction":"Puffs chest to show it off"},"northern-star-cloak-2027":{"name":"Northern Star Cloak · 2027","kind":"body","rarity":"Epic","icon":"❄️","description":"Dated woven label and snow crystals. Turns for a full view.","source":"Frostglass Lake","season":"Winter","edition":2027,"interaction":"Turns for a full view"},"northern-star-crown-2027":{"name":"Northern Star Crown · 2027","kind":"hat","rarity":"Mythic","icon":"❄️","description":"Dated woven label and snow crystals. Tilts head to settle it.","source":"Frostglass Lake","season":"Winter","edition":2027,"interaction":"Tilts head to settle it"}};
const FINAL_M4_FRUIT={"blueberry":{"name":"Blueberry","kind":"fruit","rarity":"Uncommon","source":"Clifton Rooftops","icon":"🫐","description":"Whole fruit. 5 XP and 1 intelligence.","interaction":"5 XP and 1 intelligence","xp":5,"energy":0,"happy":0,"practice":"Intelligence"},"mango":{"name":"Mango","kind":"fruit","rarity":"Uncommon","source":"Avon Gorge","icon":"🥭","description":"Whole fruit. 12 XP and 1 power.","interaction":"12 XP and 1 power","xp":12,"energy":0,"happy":0,"practice":"Power"},"watermelon":{"name":"Watermelon","kind":"fruit","rarity":"Uncommon","source":"Beacon Woods","icon":"🍉","description":"Whole fruit. 8 XP and 12 energy.","interaction":"8 XP and 12 energy","xp":8,"energy":12,"happy":0},"grapes":{"name":"Grapes","kind":"fruit","rarity":"Rare","source":"Tidal Islands","icon":"🍇","description":"Whole fruit. 7 XP and 1 run.","interaction":"7 XP and 1 run","xp":7,"energy":0,"happy":0,"practice":"Run"},"dragon-fruit":{"name":"Dragon Fruit","kind":"fruit","rarity":"Rare","source":"Cloud Observatory","icon":"🐉","description":"Whole fruit. 15 XP and 1 fly.","interaction":"15 XP and 1 fly","xp":15,"energy":0,"happy":0,"practice":"Fly"},"pear":{"name":"Pear","kind":"fruit","rarity":"Rare","source":"Avon Gorge","icon":"🍐","description":"Whole fruit. 8 XP and 1 stamina.","interaction":"8 XP and 1 stamina","xp":8,"energy":0,"happy":0,"practice":"Stamina"},"fig":{"name":"Fig","kind":"fruit","rarity":"Epic","source":"Beacon Woods","icon":"🟣","description":"Whole fruit. 10 XP and 1 creativity.","interaction":"10 XP and 1 creativity","xp":10,"energy":0,"happy":0,"practice":"Creativity"},"star-fruit":{"name":"Star Fruit","kind":"fruit","rarity":"Epic","source":"Tidal Islands","icon":"⭐","description":"Whole fruit. 20 XP and a sparkling trail.","interaction":"20 XP and a sparkling trail","xp":20,"energy":0,"happy":0},"golden-apple":{"name":"Golden Apple","kind":"fruit","rarity":"Epic","source":"Cloud Observatory","icon":"🍏","description":"Whole fruit. 50 XP.","interaction":"50 XP","xp":50,"energy":0,"happy":0}};
const FINAL_M4_FINDS={"tiny-skateboard":{"name":"Tiny Skateboard","kind":"toy","rarity":"Common","source":"Orchard Lane","icon":"🛹","description":"Nest-sized toy. Tries a kickturn.","interaction":"Tries a kickturn","motion":"skate"},"stacking-rings":{"name":"Stacking Rings","kind":"toy","rarity":"Uncommon","source":"Reedbed Walk","icon":"🪀","description":"Nest-sized toy. Sorts by colour.","interaction":"Sorts by colour","motion":"stack"},"paper-plane":{"name":"Paper Plane","kind":"toy","rarity":"Uncommon","source":"Clifton Rooftops","icon":"✈","description":"Nest-sized toy. Races it across the room.","interaction":"Races it across the room","motion":"fly"},"wooden-train":{"name":"Wooden Train","kind":"toy","rarity":"Rare","source":"Avon Gorge","icon":"🚂","description":"Nest-sized toy. Pushes it round the nest.","interaction":"Pushes it round the nest","motion":"train"},"bubble-wand":{"name":"Bubble Wand","kind":"toy","rarity":"Rare","source":"Beacon Woods","icon":"🫧","description":"Nest-sized toy. Pops bubbles with his beak.","interaction":"Pops bubbles with his beak","motion":"bubble"},"wind-up-beetle":{"name":"Wind-up Beetle","kind":"toy","rarity":"Epic","source":"Avon Gorge","icon":"🪲","description":"Nest-sized toy. Stalks it through the grass.","interaction":"Stalks it through the grass","motion":"beetle"},"mini-piano":{"name":"Mini Piano","kind":"toy","rarity":"Epic","source":"Beacon Woods","icon":"🎹","description":"Nest-sized toy. Taps the keys.","interaction":"Taps the keys","motion":"piano"},"ribbon-wand":{"name":"Ribbon Wand","kind":"toy","rarity":"Legendary","source":"Avon Gorge","icon":"🎀","description":"Nest-sized toy. Follows wide loops.","interaction":"Follows wide loops","motion":"ribbon"},"kaleidoscope":{"name":"Kaleidoscope","kind":"toy","rarity":"Legendary","source":"Beacon Woods","icon":"🔮","description":"Nest-sized toy. Peers inside.","interaction":"Peers inside","motion":"kaleido"},"puzzle-box":{"name":"Puzzle Box","kind":"toy","rarity":"Mythic","source":"Tidal Islands","icon":"🧩","description":"Nest-sized toy. Slides the panels.","interaction":"Slides the panels","motion":"puzzle"},"clockwork-planetarium":{"name":"Clockwork Planetarium","kind":"toy","rarity":"Mythic","source":"Cloud Observatory","icon":"🪐","description":"Nest-sized toy. Watches stars drift overhead.","interaction":"Watches stars drift overhead","motion":"planet"},"fern-beanie":{"name":"Fern Beanie","kind":"hat","rarity":"Common","source":"Clifton Rooftops","icon":"🧢","description":"sage green, turn-up brim and pompom. Tilts head to settle it.","interaction":"Tilts head to settle it","color":"#769665","shape":"beanie"},"blackberry-beanie":{"name":"Blackberry Beanie","kind":"hat","rarity":"Uncommon","source":"Clifton Rooftops","icon":"🧢","description":"plum with lilac trim, turn-up brim and pompom. Tilts head to settle it.","interaction":"Tilts head to settle it","color":"#725286","shape":"beanie"},"marigold-beanie":{"name":"Marigold Beanie","kind":"hat","rarity":"Rare","source":"Clifton Rooftops","icon":"🧢","description":"saffron with floral stitching, turn-up brim and pompom. Tilts head to settle it.","interaction":"Tilts head to settle it","color":"#d3a344","shape":"beanie"},"kingfisher-beanie":{"name":"Kingfisher Beanie","kind":"hat","rarity":"Epic","source":"Tidal Islands","icon":"🧢","description":"teal and copper chevrons, turn-up brim and pompom. Tilts head to settle it.","interaction":"Tilts head to settle it","color":"#258c89","shape":"beanie"},"midnight-beanie":{"name":"Midnight Beanie","kind":"hat","rarity":"Legendary","source":"Cloud Observatory","icon":"🧢","description":"ink blue with silver stars, turn-up brim and pompom. Tilts head to settle it.","interaction":"Tilts head to settle it","color":"#3b426a","shape":"beanie"},"aurora-beanie":{"name":"Aurora Beanie","kind":"hat","rarity":"Mythic","source":"Beacon Woods","icon":"🧢","description":"shifting polar lights, turn-up brim and pompom. Tilts head to settle it.","interaction":"Tilts head to settle it","color":"#8ccabc","shape":"beanie"},"fern-round-specs":{"name":"Fern Round Specs","kind":"face","rarity":"Common","source":"Beacon Woods","icon":"👓","description":"sage green, fine circular rims. Adjusts it with a wing.","interaction":"Adjusts it with a wing","color":"#769665","shape":"specs"},"blackberry-round-specs":{"name":"Blackberry Round Specs","kind":"face","rarity":"Uncommon","source":"Beacon Woods","icon":"👓","description":"plum with lilac trim, fine circular rims. Adjusts it with a wing.","interaction":"Adjusts it with a wing","color":"#725286","shape":"specs"},"marigold-round-specs":{"name":"Marigold Round Specs","kind":"face","rarity":"Rare","source":"Beacon Woods","icon":"👓","description":"saffron with floral stitching, fine circular rims. Adjusts it with a wing.","interaction":"Adjusts it with a wing","color":"#d3a344","shape":"specs"},"kingfisher-round-specs":{"name":"Kingfisher Round Specs","kind":"face","rarity":"Epic","source":"Tidal Islands","icon":"👓","description":"teal and copper chevrons, fine circular rims. Adjusts it with a wing.","interaction":"Adjusts it with a wing","color":"#258c89","shape":"specs"},"midnight-round-specs":{"name":"Midnight Round Specs","kind":"face","rarity":"Legendary","source":"Beacon Woods","icon":"👓","description":"ink blue with silver stars, fine circular rims. Adjusts it with a wing.","interaction":"Adjusts it with a wing","color":"#3b426a","shape":"specs"},"aurora-round-specs":{"name":"Aurora Round Specs","kind":"face","rarity":"Mythic","source":"Tidal Islands","icon":"👓","description":"shifting polar lights, fine circular rims. Adjusts it with a wing.","interaction":"Adjusts it with a wing","color":"#8ccabc","shape":"specs"},"fern-monocle":{"name":"Fern Monocle","kind":"face","rarity":"Common","source":"Garden Gate","icon":"👓","description":"sage green, delicate hanging chain. Adjusts it with a wing.","interaction":"Adjusts it with a wing","color":"#769665","shape":"monocle"},"blackberry-monocle":{"name":"Blackberry Monocle","kind":"face","rarity":"Uncommon","source":"Garden Gate","icon":"👓","description":"plum with lilac trim, delicate hanging chain. Adjusts it with a wing.","interaction":"Adjusts it with a wing","color":"#725286","shape":"monocle"},"marigold-monocle":{"name":"Marigold Monocle","kind":"face","rarity":"Rare","source":"Garden Gate","icon":"👓","description":"saffron with floral stitching, delicate hanging chain. Adjusts it with a wing.","interaction":"Adjusts it with a wing","color":"#d3a344","shape":"monocle"},"kingfisher-monocle":{"name":"Kingfisher Monocle","kind":"face","rarity":"Epic","source":"Avon Gorge","icon":"👓","description":"teal and copper chevrons, delicate hanging chain. Adjusts it with a wing.","interaction":"Adjusts it with a wing","color":"#258c89","shape":"monocle"},"midnight-monocle":{"name":"Midnight Monocle","kind":"face","rarity":"Legendary","source":"Avon Gorge","icon":"👓","description":"ink blue with silver stars, delicate hanging chain. Adjusts it with a wing.","interaction":"Adjusts it with a wing","color":"#3b426a","shape":"monocle"},"aurora-monocle":{"name":"Aurora Monocle","kind":"face","rarity":"Mythic","source":"Tidal Islands","icon":"👓","description":"shifting polar lights, delicate hanging chain. Adjusts it with a wing.","interaction":"Adjusts it with a wing","color":"#8ccabc","shape":"monocle"},"fern-bow-tie":{"name":"Fern Bow Tie","kind":"neck","rarity":"Common","source":"Orchard Lane","icon":"🎀","description":"sage green, off-centre knot. Puffs chest to show it off.","interaction":"Puffs chest to show it off","color":"#769665","shape":"bowtie"},"blackberry-bow-tie":{"name":"Blackberry Bow Tie","kind":"neck","rarity":"Uncommon","source":"Orchard Lane","icon":"🎀","description":"plum with lilac trim, off-centre knot. Puffs chest to show it off.","interaction":"Puffs chest to show it off","color":"#725286","shape":"bowtie"},"marigold-bow-tie":{"name":"Marigold Bow Tie","kind":"neck","rarity":"Rare","source":"Orchard Lane","icon":"🎀","description":"saffron with floral stitching, off-centre knot. Puffs chest to show it off.","interaction":"Puffs chest to show it off","color":"#d3a344","shape":"bowtie"},"kingfisher-bow-tie":{"name":"Kingfisher Bow Tie","kind":"neck","rarity":"Epic","source":"Beacon Woods","icon":"🎀","description":"teal and copper chevrons, off-centre knot. Puffs chest to show it off.","interaction":"Puffs chest to show it off","color":"#258c89","shape":"bowtie"},"midnight-bow-tie":{"name":"Midnight Bow Tie","kind":"neck","rarity":"Legendary","source":"Beacon Woods","icon":"🎀","description":"ink blue with silver stars, off-centre knot. Puffs chest to show it off.","interaction":"Puffs chest to show it off","color":"#3b426a","shape":"bowtie"},"aurora-bow-tie":{"name":"Aurora Bow Tie","kind":"neck","rarity":"Mythic","source":"Cloud Observatory","icon":"🎀","description":"shifting polar lights, off-centre knot. Puffs chest to show it off.","interaction":"Puffs chest to show it off","color":"#8ccabc","shape":"bowtie"},"fern-cardigan":{"name":"Fern Cardigan","kind":"body","rarity":"Common","source":"Garden Gate","icon":"🧥","description":"sage green, cable knit front. Turns for a full view.","interaction":"Turns for a full view","color":"#769665","shape":"cardigan"},"blackberry-cardigan":{"name":"Blackberry Cardigan","kind":"body","rarity":"Uncommon","source":"Garden Gate","icon":"🧥","description":"plum with lilac trim, cable knit front. Turns for a full view.","interaction":"Turns for a full view","color":"#725286","shape":"cardigan"},"marigold-cardigan":{"name":"Marigold Cardigan","kind":"body","rarity":"Rare","source":"Garden Gate","icon":"🧥","description":"saffron with floral stitching, cable knit front. Turns for a full view.","interaction":"Turns for a full view","color":"#d3a344","shape":"cardigan"},"kingfisher-cardigan":{"name":"Kingfisher Cardigan","kind":"body","rarity":"Epic","source":"Cloud Observatory","icon":"🧥","description":"teal and copper chevrons, cable knit front. Turns for a full view.","interaction":"Turns for a full view","color":"#258c89","shape":"cardigan"},"midnight-cardigan":{"name":"Midnight Cardigan","kind":"body","rarity":"Legendary","source":"Avon Gorge","icon":"🧥","description":"ink blue with silver stars, cable knit front. Turns for a full view.","interaction":"Turns for a full view","color":"#3b426a","shape":"cardigan"},"aurora-cardigan":{"name":"Aurora Cardigan","kind":"body","rarity":"Mythic","source":"Beacon Woods","icon":"🧥","description":"shifting polar lights, cable knit front. Turns for a full view.","interaction":"Turns for a full view","color":"#8ccabc","shape":"cardigan"},"fern-satchel":{"name":"Fern Satchel","kind":"back","rarity":"Common","source":"Avon Gorge","icon":"🎒","description":"sage green, enamel clasp. Looks over one shoulder.","interaction":"Looks over one shoulder","color":"#769665","shape":"satchel"},"blackberry-satchel":{"name":"Blackberry Satchel","kind":"back","rarity":"Uncommon","source":"Avon Gorge","icon":"🎒","description":"plum with lilac trim, enamel clasp. Looks over one shoulder.","interaction":"Looks over one shoulder","color":"#725286","shape":"satchel"},"marigold-satchel":{"name":"Marigold Satchel","kind":"back","rarity":"Rare","source":"Avon Gorge","icon":"🎒","description":"saffron with floral stitching, enamel clasp. Looks over one shoulder.","interaction":"Looks over one shoulder","color":"#d3a344","shape":"satchel"},"kingfisher-satchel":{"name":"Kingfisher Satchel","kind":"back","rarity":"Epic","source":"Tidal Islands","icon":"🎒","description":"teal and copper chevrons, enamel clasp. Looks over one shoulder.","interaction":"Looks over one shoulder","color":"#258c89","shape":"satchel"},"midnight-satchel":{"name":"Midnight Satchel","kind":"back","rarity":"Legendary","source":"Avon Gorge","icon":"🎒","description":"ink blue with silver stars, enamel clasp. Looks over one shoulder.","interaction":"Looks over one shoulder","color":"#3b426a","shape":"satchel"},"aurora-satchel":{"name":"Aurora Satchel","kind":"back","rarity":"Mythic","source":"Tidal Islands","icon":"🎒","description":"shifting polar lights, enamel clasp. Looks over one shoulder.","interaction":"Looks over one shoulder","color":"#8ccabc","shape":"satchel"},"fern-wellies":{"name":"Fern Wellies","kind":"feet","rarity":"Common","source":"Garden Gate","icon":"🥾","description":"sage green, mud spatters. Does a little shuffle.","interaction":"Does a little shuffle","color":"#769665","shape":"wellies"},"blackberry-wellies":{"name":"Blackberry Wellies","kind":"feet","rarity":"Uncommon","source":"Garden Gate","icon":"🥾","description":"plum with lilac trim, mud spatters. Does a little shuffle.","interaction":"Does a little shuffle","color":"#725286","shape":"wellies"},"marigold-wellies":{"name":"Marigold Wellies","kind":"feet","rarity":"Rare","source":"Garden Gate","icon":"🥾","description":"saffron with floral stitching, mud spatters. Does a little shuffle.","interaction":"Does a little shuffle","color":"#d3a344","shape":"wellies"},"kingfisher-wellies":{"name":"Kingfisher Wellies","kind":"feet","rarity":"Epic","source":"Beacon Woods","icon":"🥾","description":"teal and copper chevrons, mud spatters. Does a little shuffle.","interaction":"Does a little shuffle","color":"#258c89","shape":"wellies"},"midnight-wellies":{"name":"Midnight Wellies","kind":"feet","rarity":"Legendary","source":"Avon Gorge","icon":"🥾","description":"ink blue with silver stars, mud spatters. Does a little shuffle.","interaction":"Does a little shuffle","color":"#3b426a","shape":"wellies"},"aurora-wellies":{"name":"Aurora Wellies","kind":"feet","rarity":"Mythic","source":"Cloud Observatory","icon":"🥾","description":"shifting polar lights, mud spatters. Does a little shuffle.","interaction":"Does a little shuffle","color":"#8ccabc","shape":"wellies"},"fern-feather-brooch":{"name":"Fern Feather Brooch","kind":"pin","rarity":"Common","source":"Clifton Rooftops","icon":"📍","description":"sage green, engraved vane. Polishes it with a feather.","interaction":"Polishes it with a feather","color":"#769665","shape":"brooch"},"blackberry-feather-brooch":{"name":"Blackberry Feather Brooch","kind":"pin","rarity":"Uncommon","source":"Clifton Rooftops","icon":"📍","description":"plum with lilac trim, engraved vane. Polishes it with a feather.","interaction":"Polishes it with a feather","color":"#725286","shape":"brooch"},"marigold-feather-brooch":{"name":"Marigold Feather Brooch","kind":"pin","rarity":"Rare","source":"Clifton Rooftops","icon":"📍","description":"saffron with floral stitching, engraved vane. Polishes it with a feather.","interaction":"Polishes it with a feather","color":"#d3a344","shape":"brooch"},"kingfisher-feather-brooch":{"name":"Kingfisher Feather Brooch","kind":"pin","rarity":"Epic","source":"Clifton Rooftops","icon":"📍","description":"teal and copper chevrons, engraved vane. Polishes it with a feather.","interaction":"Polishes it with a feather","color":"#258c89","shape":"brooch"},"midnight-feather-brooch":{"name":"Midnight Feather Brooch","kind":"pin","rarity":"Legendary","source":"Cloud Observatory","icon":"📍","description":"ink blue with silver stars, engraved vane. Polishes it with a feather.","interaction":"Polishes it with a feather","color":"#3b426a","shape":"brooch"},"aurora-feather-brooch":{"name":"Aurora Feather Brooch","kind":"pin","rarity":"Mythic","source":"Cloud Observatory","icon":"📍","description":"shifting polar lights, engraved vane. Polishes it with a feather.","interaction":"Polishes it with a feather","color":"#8ccabc","shape":"brooch"}};
const OUTFIT_SLOTS=['hat','face','neck','body','back','feet','pin'];
const ITEMS = Object.freeze({
  ...FINAL_M4_FRUIT,
  ...FINAL_M4_FINDS,
  ...SEASONAL_ITEMS,
  ...EXPANSION_ITEMS,
  apple: {name:'Apple',kind:'fruit',rarity:'Common',icon:'🍎',xp:10,energy:0,happy:0,description:'A crisp little orchard apple.'},
  banana:{name:'Banana',kind:'fruit',rarity:'Common',icon:'🍌',xp:5,energy:8,happy:0,description:'A sweet energy boost.'},
  strawberry:{name:'Strawberry',kind:'fruit',rarity:'Common',icon:'🍓',xp:8,energy:0,happy:3,description:'A little burst of joy.'},
  'bell-ball':{name:'Bell Ball',kind:'toy',rarity:'Common',icon:'🟡',description:'Roll it and listen to the gentle jingle.'},
  'toast-the-pigeon-original':{name:'Toast the Pigeon',kind:'plushie',rarity:'Common',icon:'🕊️',description:'Iridescent neck, soft wings. Hoot’s first companion.'},
  'pip-the-robin-original':{name:'Pip · Original',kind:'plushie',rarity:'Common',icon:'🐦',description:'Red bib and soft brushed cotton.'},
  'pip-the-robin-bedtime':{name:'Pip · Bedtime',kind:'plushie',rarity:'Uncommon',icon:'🐦',description:'A little robin in a powder-blue sleep cap.'},
  'pip-the-robin-patchwork':{name:'Pip · Patchwork',kind:'plushie',rarity:'Rare',icon:'🐦',description:'Mismatched corduroy and a red bib.'},
  'fern-wizard-hat':{name:'Fern Wizard Hat',kind:'hat',rarity:'Common',icon:'🧙',color:'#769665',description:'Sage green, with a dangling charm.'},
  'blackberry-wizard-hat':{name:'Blackberry Wizard Hat',kind:'hat',rarity:'Uncommon',icon:'🧙',color:'#725286',description:'Plum with lilac trim.'},
  'marigold-wizard-hat':{name:'Marigold Wizard Hat',kind:'hat',rarity:'Rare',icon:'🧙',color:'#d3a344',description:'Saffron with floral stitching.'}
});
// A whole-character outfit should only require its meaningful, visible pieces.
const CORE_OUTFIT_PIECES=Object.freeze(['beanie','cardigan','wellies','satchel']);
const permanentThemes=['fern','blackberry','marigold','kingfisher','midnight','aurora'];
const shelvedAccessories=['round-specs','monocle','bow-tie','feather-brooch','wizard-hat'];
function retiredCollectible(id){return permanentThemes.some(theme=>shelvedAccessories.some(piece=>id===theme+'-'+piece))}
function isCollectible(id){return !!ITEMS[id]&&ITEMS[id].kind!=='fruit'}
function availableFinds(pool,s){const owned=new Set((s?.inventory||[]).map(i=>i.itemId));return (pool||[]).filter(id=>isCollectible(id)&&!retiredCollectible(id)&&!owned.has(id))}
const FRUIT=['apple','banana','strawberry'];
const ALL_FRUIT=[...FRUIT,...Object.keys(FINAL_M4_FRUIT)];
const ROUTE_POOL=['pip-the-robin-original','pip-the-robin-bedtime','pip-the-robin-patchwork','fern-wizard-hat','blackberry-wizard-hat','marigold-wizard-hat',...Object.keys(FINAL_M4_FINDS).filter(id=>FINAL_M4_FINDS[id].source==='Garden Gate'&&['Common','Uncommon','Rare'].includes(FINAL_M4_FINDS[id].rarity))];
const SKILLS=['Run','Fly','Power','Stamina'];
const RARITIES=['Common','Uncommon','Rare','Epic','Legendary','Mythic'];
const scenery=[
 ['🌿','A little wander beneath the garden gate, through lavender and along the old stone wall.'],
 ['🍎','An orchard of crooked apple trees, little hedgerows and warm brick walls.'],
 ['🐸','A quiet riverside reedbed, where Hoot follows ripples and watches for frogs.'],
 ['🏘️','Chimneys and terracotta rooftops overlooking Bristol, with the bridge beyond.'],
 ['🌉','A winding path through the gorge, under limestone cliffs and woodland.'],
 ['🌲','Deep woodland and fern-lined paths, with a little beacon on the hill.'],
 ['🌊','Salt air, rock pools and island coves at the edge of the tide.'],
 ['🌙','A long flight to a tiny observatory beneath a sky full of stars.']
];
const ROUTES=Object.freeze([{"name":"Garden Gate","level":1,"requires":{},"minutes":5,"xp":10,"rareOrBetterPercent":5},{"name":"Orchard Lane","level":2,"requires":{"Run":2},"minutes":15,"xp":25,"rareOrBetterPercent":8},{"name":"Reedbed Walk","level":4,"requires":{"Stamina":3},"minutes":30,"xp":45,"rareOrBetterPercent":12},{"name":"Clifton Rooftops","level":6,"requires":{"Fly":5},"minutes":60,"xp":80,"rareOrBetterPercent":16},{"name":"Avon Gorge","level":9,"requires":{"Power":6},"minutes":120,"xp":140,"rareOrBetterPercent":21},{"name":"Beacon Woods","level":12,"requires":{"Stamina":9},"minutes":240,"xp":250,"rareOrBetterPercent":27},{"name":"Tidal Islands","level":16,"requires":{"Fly":12},"minutes":480,"xp":440,"rareOrBetterPercent":34},{"name":"Cloud Observatory","level":22,"requires":{"Fly":15,"Stamina":15},"minutes":720,"xp":720,"rareOrBetterPercent":42}].map((r,index)=>Object.freeze({...r,id:r.name.toLowerCase().replaceAll(' ','-'),icon:scenery[index][0],description:scenery[index][1],pool:index===0?ROUTE_POOL:Object.keys({...EXPANSION_ITEMS,...FINAL_M4_FINDS}).filter(id=>ITEMS[id].source===r.name),fruitPool:[...FRUIT,...Object.keys(FINAL_M4_FRUIT).filter(id=>ITEMS[id].source===r.name)],practice:index===0?1:index<=2?2:index<=4?3:index<=6?4:5})));
const STARTER_DESIGNS=11;
const SEASONS=Object.freeze([{"name":"Bluebell Hollow","season":"Spring","edition":2027,"startMonth":3,"months":3,"itemIds":["bloom-the-lamb-2027","cherry-blossom-bonnet-2027","cherry-blossom-shawl-2027","bluebell-cloak-2027","bluebell-bloom-the-lamb-2027","bluebell-crown-2027"]},{"name":"Firefly Cove","season":"Summer","edition":2027,"startMonth":6,"months":3,"itemIds":["sunny-the-crab-2027","lemon-sorbet-bonnet-2027","lemon-sorbet-shawl-2027","firefly-cloak-2027","firefly-sunny-the-crab-2027","firefly-crown-2027"]},{"name":"Chestnut Trail","season":"Autumn","edition":2027,"startMonth":9,"months":3,"itemIds":["conker-the-squirrel-2027","russet-maple-bonnet-2027","russet-maple-shawl-2027","harvest-moon-cloak-2027","harvest-moon-conker-the-squirrel-2027","harvest-moon-crown-2027"]},{"name":"Frostglass Lake","season":"Winter","edition":2027,"startMonth":12,"months":3,"itemIds":["snowdrop-the-stoat-2027","frosted-pine-bonnet-2027","frosted-pine-shawl-2027","northern-star-cloak-2027","northern-star-snowdrop-the-stoat-2027","northern-star-crown-2027"]}]);
const seasonIcons={Spring:'🌸',Summer:'✨',Autumn:'🍁',Winter:'❄️'};
const SEASONAL_ROUTES=Object.freeze(SEASONS.flatMap(season=>[15,120].map(minutes=>{
 const base=minutes===15?ROUTES[1]:ROUTES[4],short=minutes===15;
 return Object.freeze({...base,id:season.name.toLowerCase().replaceAll(' ','-')+(short?'-short':'-long')+'-2027',name:season.name+' · '+(short?'Little outing':'Long expedition'),seasonId:season.name,edition:season.edition,startMonth:season.startMonth,season:season.season,level:short?2:9,requires:{},skillOnly:short?'Run':'Power',minutes,seasonalPercent:short?15:35,seasonalPool:season.itemIds,icon:seasonIcons[season.season],description:'A '+season.season.toLowerCase()+' adventure with a limited annual collection. Early finds are from '+base.name+'.'});
})));
function isSeasonOpen(r,time=Date.now()){if(!r.season)return true;const {date,month}=londonParts(time),year=Number(date.slice(0,4));return r.season==='Winter'?(year===r.edition&&month===12||year===r.edition+1&&month<=2):year===r.edition&&month>=r.startMonth&&month<r.startMonth+3}
function currentSeasonalRoutes(time=Date.now()){return SEASONAL_ROUTES.filter(r=>isSeasonOpen(r,time))}
function routeInfo(id){return [...ROUTES,...SEASONAL_ROUTES].find(r=>r.id===id||r.name===id)||null}
function routeAvailability(s,id,time=Date.now()){const r=routeInfo(id);if(!r)return {ok:false,reason:'Unknown route.'};const missing=[];if(!isSeasonOpen(r,time))missing.push(r.season+' '+r.edition+' only');if(profileLevel(s).level<r.level)missing.push('Level '+r.level);for(const [k,v] of Object.entries(r.requires))if(s.skills[k]<v)missing.push(k+' '+v);return {ok:!missing.length,reason:missing.join(' · ')||'Ready to explore'}}
function routeSkills(r){if(r.skillOnly)return [r.skillOnly];const keys=Object.keys(r.requires);return keys.length?keys:SKILLS}
const PERKS=Object.freeze([
 {id:'hover',skill:'Fly',req:2,cost:1,name:'Hover',description:'A joyful little wing flutter on the perch.',motion:'right'},
 {id:'glide',skill:'Fly',req:5,cost:1,requires:'hover',name:'Glide',description:'Hoot sweeps his wings in a graceful glide.',motion:'left'},
 {id:'aerial-tricks',skill:'Fly',req:9,cost:2,requires:'glide',name:'Aerial Tricks',description:'A little celebratory jump and flap.',motion:'hop'},
 {id:'quick-feet',skill:'Run',req:2,cost:1,name:'Quick Feet',description:'A quick happy hop on the spot.',motion:'hop'},
 {id:'dance',skill:'Run',req:5,cost:1,requires:'quick-feet',name:'Dance',description:'A playful little wing dance.',motion:'pleased'},
 {id:'carry',skill:'Power',req:2,cost:1,name:'Carry',description:'A confident little wing pose.',motion:'wave'},
 {id:'toss',skill:'Power',req:5,cost:1,requires:'carry',name:'Toss',description:'A springy toy-toss celebration.',motion:'hop'},
 {id:'longer-play',skill:'Stamina',req:2,cost:1,name:'Longer Play',description:'An energetic happy gesture.',motion:'pleased'},
 {id:'endurance',skill:'Stamina',req:5,cost:1,requires:'longer-play',name:'Endurance',description:'A proud wing wave after practice.',motion:'wave'}
]);
function availablePerkPoints(s){return Math.max(0,profileLevel(s).perkPoints-(s.perks||[]).reduce((n,id)=>n+(PERKS.find(p=>p.id===id)?.cost||0),0))}
function perkAvailability(s,id){const p=PERKS.find(x=>x.id===id);if(!p)return {ok:false,reason:'Unknown perk.'};if((s.perks||[]).includes(id))return {ok:false,reason:'Learned'};if(p.requires&&!(s.perks||[]).includes(p.requires))return {ok:false,reason:'Learn '+PERKS.find(x=>x.id===p.requires).name+' first'};if(s.skills[p.skill]<p.req)return {ok:false,reason:p.skill+' '+p.req+' required'};if(availablePerkPoints(s)<p.cost)return {ok:false,reason:p.cost+' perk points needed'};return {ok:true,reason:'Ready to learn'}}
function learnPerk(s,id,now){if(s.trip||!perkAvailability(s,id).ok)return false;activeDay(s,now);s.perks??=[];s.perks.push(id);badge(s,'first-trick',now);const p=PERKS.find(x=>x.id===id);journal(s,'play','New trick · '+p.name,p.description,now);return true;}

const BADGES=[
  ['first-flight','First Flight','🪽','Complete your first adventure.'],
  ['home-before-tea','Home Before Tea','🫖','Recall Hoot before his trip ends.'],
  ['berries','Pocket Full of Berries','🍓','Find ten fruit on adventures.'],
  ['soft-spot','Soft Spot','🧸','Choose a plushie to sleep beside.'],
  ['flock','Flock Together','🐦','Collect five different bird plushie designs.'],
  ['four-seasons','Four Seasons','🍂','Visit all four seasonal routes.'],
  ['hello-world','Hello World','💻','Finish a coding project together.'],
  ['one-year','One Year Together','🕯️','Spend one year together.'],
  ['little-explorer','Little Explorer','🧭','Complete three different permanent routes.'],
  ['world-wanderer','World Wanderer','🗺️','Complete all eight permanent routes.'],
  ['first-trick','First Trick','✨','Learn your first perk.'],
 ['little-neighbour','A Little Neighbour','🐦','Say hello to your first wildlife visitor.'],
 ['garden-company','Garden Company','🌿','Meet three different wildlife friends.'],
 ['wildlife-whisperer','Wildlife Whisperer','🦋','Meet all six wildlife friends.']
];
// M5 daily rituals and actual rewards. Optional additive state; older saves
// have no quest activation, no retroactive reward and no forced migration XP.
const DAILY_QUESTS=Object.freeze([
 {id:'pet',icon:'♥',title:'A little affection',description:'Pet or stroke Hoot three times.',target:3,xp:4},
 {id:'play',icon:'🧸',title:'Time to play',description:'Play with a toy or plushie once.',target:1,xp:5},
 {id:'adventure',icon:'🧭',title:'An adventure awaits',description:'Complete one adventure, not an early recall.',target:1,xp:8},
 {id:'snack',icon:'🍎',title:'A tasty little snack',description:'Share a fruit with Hoot.',target:1,xp:5},
 {id:'scene',icon:'🌿',title:'Fresh air',description:'Switch to an unlocked garden, greenhouse or hill.',target:1,xp:5}
].map(Object.freeze));
const DAILY_LOGIN_XP=4;
const DAY_PATTERN=/^\d{4}-\d{2}-\d{2}$/;
const isDay=d=>typeof d==='string'&&DAY_PATTERN.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const LEGACY_DAILY=Object.freeze(['pet','play','adventure']);
function planForDay(s,day){
 const n=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
 const canPlay=s.inventory.some(i=>['toy','plushie'].includes(ITEMS[i.itemId]?.kind));
 const canVisit=(s.unlockedAreas||[]).some(id=>id!=='attic'&&Object.hasOwn(AREA_LEVELS,id))||profileLevel(s).level>=AREA_LEVELS.garden;
 return ['pet',canPlay&&n%2===1?'play':'snack',canVisit&&n%3===0?'scene':'adventure'];
}
function priorLoginHistory(s){
 if(s.daily?.loginHistory)return [...s.daily.loginHistory];
 return [...new Set([...(s.rewardReceipts||[]).filter(r=>r.type==='login').map(r=>r.ref),...(s.daily?.loginClaimed?[s.daily.day]:[])].filter(isDay))].sort().slice(-30);
}
function dailyView(s,now){
 const day=londonParts(now).date,d=s.daily,active=d?.day===day,plan=active?(d.plan||LEGACY_DAILY):planForDay(s,day);
 return {day,locked:!!d&&day<d.day,loginClaimed:active&&d.loginClaimed,loginDays:d?.loginDays||0,loginHistory:priorLoginHistory(s),quests:plan.map(id=>{const q=DAILY_QUESTS.find(q=>q.id===id),count=active?d.counts[id]:0;return {...q,count,complete:count>=q.target}})};
}
function openDaily(s,now){
 const day=londonParts(now).date;
 if(s.daily?.day>day)return false;
 if(s.daily?.day===day)return true; // Never change today's original quest plan.
 const plan=planForDay(s,day),history=priorLoginHistory(s);
 s.daily={day,plan,loginClaimed:false,loginDays:s.daily?.loginDays||0,loginHistory:history,counts:Object.fromEntries(plan.map(id=>[id,0]))};return true;
}
function addReceipt(s,{id,type,ref,xp:amount=0,items=[],skill=null,points=0,full=null,areas,fromLevel,decor},now){
 s.rewardReceipts??=[];if(s.rewardReceipts.some(r=>r.id===id))return;
 s.rewardReceipts.push({id,type,ref,xp:amount,items,skill,points,full,at:iso(now),acknowledged:false,...(areas?{areas}:{} ),...(fromLevel!==undefined?{fromLevel}:{} ),...(decor?.length?{decor}:{} )});
 if(s.rewardReceipts.length>64){
  const drop=s.rewardReceipts.findIndex(r=>r.acknowledged);s.rewardReceipts.splice(drop<0?0:drop,1);
 }
}
function pendingRewards(s){return (s.rewardReceipts||[]).filter(r=>!r.acknowledged)}
function acknowledgeRewards(s,ids){
 if(!Array.isArray(ids)||ids.length<1||ids.length>24||new Set(ids).size!==ids.length||ids.some(id=>typeof id!=='string'||id.length>150))throw Error('Invalid reward acknowledgement');
 for(const r of s.rewardReceipts||[])if(ids.includes(r.id))r.acknowledged=true;return true;
}
function claimDailyLogin(s,now){
 if(!openDaily(s,now)||s.daily.loginClaimed)return {ok:false,reason:"Today's gift is already collected or the device date is earlier."};
 const history=priorLoginHistory(s);s.daily.loginClaimed=true;s.daily.loginDays++;s.daily.loginHistory=[...new Set([...history,s.daily.day])].sort().slice(-30);xp(s,DAILY_LOGIN_XP);addItem(s,'apple',now);activeDay(s,now);
 addReceipt(s,{id:'login:'+s.daily.day,type:'login',ref:s.daily.day,xp:DAILY_LOGIN_XP,items:['apple']},now);
 return {ok:true,xp:DAILY_LOGIN_XP};
}
function dailyProgress(s,id,now){
 // The actual app activates today on foreground launch. Direct legacy API
 // reconciliation must not grant quest XP before M5 has been opened.
 if(!s.daily||!openDaily(s,now))return;
 const q=DAILY_QUESTS.find(x=>x.id===id);if(!q||!(s.daily.plan||LEGACY_DAILY).includes(id))return;
 const old=s.daily.counts[id];if(old>=q.target)return;
 s.daily.counts[id]=old+1;
 if(s.daily.counts[id]===q.target){xp(s,q.xp);addReceipt(s,{id:'quest:'+s.daily.day+':'+id,type:'quest',ref:id,xp:q.xp},now)}
}
function visitScene(s,area,now){
 if(s.trip||typeof area!=='string'||area==='attic'||!Object.hasOwn(AREA_LEVELS,area)||(!(s.unlockedAreas||[]).includes(area)&&profileLevel(s).level<AREA_LEVELS[area]))return false;
 dailyProgress(s,'scene',now);return true;
}
function progressSnapshot(s){
 const level=Math.max(profileLevel(s).level,s.progressionVersion===2?1:legacyLevel(s.totalXP));
 const areas=new Set([...(s.unlockedAreas||[]),...Object.entries(AREA_LEVELS).filter(([,v])=>v<=level).map(([id])=>id),...(s.progressionVersion!==2&&level>=2?['garden']:[]),...(s.progressionVersion!==2&&level>=4?['greenhouse']:[])]);
 return {xp:s.totalXP,level,areas:[...areas],decor:[...new Set([...(s.homeDecor?.unlocked||[]),...eligibleDecor(s)])]};
}
function recordGrowth(s,before,now){
 const level=profileLevel(s).level;if(s.totalXP<=before.xp||level<=before.level)return;
 const areas=(s.unlockedAreas||[]).filter(id=>!before.areas.includes(id));
 const decor=eligibleDecor(s).filter(id=>!(before.decor||[]).includes(id));
 addReceipt(s,{id:'growth:level-'+level,type:'growth',ref:String(level),areas,fromLevel:before.level,decor},now);
}
function validateDailyRewards(s){
 if(s.daily!==undefined&&s.daily!==null){
  const d=s.daily,plan=d.plan||LEGACY_DAILY;
  if(!d||!isDay(d.day)||typeof d.loginClaimed!=='boolean'||!Number.isSafeInteger(d.loginDays)||d.loginDays<0||d.loginDays>100000||!Array.isArray(plan)||plan.length!==3||new Set(plan).size!==3||!plan.includes('pet')||plan.filter(id=>['play','snack'].includes(id)).length!==1||plan.filter(id=>['adventure','scene'].includes(id)).length!==1||!d.counts||Object.keys(d.counts).length!==3||plan.some(id=>{const q=DAILY_QUESTS.find(q=>q.id===id);return !q||!Number.isSafeInteger(d.counts[id])||d.counts[id]<0||d.counts[id]>q.target}))throw Error('Invalid daily ritual');
  if(d.loginHistory!==undefined&&(!Array.isArray(d.loginHistory)||d.loginHistory.length>30||new Set(d.loginHistory).size!==d.loginHistory.length||d.loginHistory.some(day=>!isDay(day)||day>d.day)||d.loginHistory.length>d.loginDays||d.loginClaimed&&!d.loginHistory.includes(d.day)))throw Error('Invalid login history');
 }
 const rs=s.rewardReceipts;if(rs===undefined)return;
 if(!Array.isArray(rs)||rs.length>64||new Set(rs.map(r=>r?.id)).size!==rs.length)throw Error('Invalid reward receipts');
 for(const r of rs){
  if(!r||typeof r.id!=='string'||r.id.length>150||typeof r.acknowledged!=='boolean'||!Number.isFinite(Date.parse(r.at))||!Number.isSafeInteger(r.xp)||r.xp<0||r.xp>10000||!Array.isArray(r.items)||r.items.length>3||r.items.some(id=>!ITEMS[id])||!(r.skill===null||SKILLS.includes(r.skill))||!Number.isSafeInteger(r.points)||r.points<0||r.points>5||!(r.full===null||typeof r.full==='boolean'))throw Error('Invalid reward receipt');
  const q=DAILY_QUESTS.find(q=>q.id===r.ref);
  const day=r.id.slice(6,16);
  if(r.type==='quest'){if(!q||!isDay(day)||r.id!=='quest:'+day+':'+q.id||r.xp!==q.xp||r.items.length||r.skill!==null||r.points||r.full!==null)throw Error('Invalid quest receipt')}
  else if(r.type==='login'){if(!isDay(r.ref)||r.id!=='login:'+r.ref||r.xp!==DAILY_LOGIN_XP||r.items.join()!=='apple'||r.skill!==null||r.points||r.full!==null)throw Error('Invalid login receipt')}
  else if(r.type==='badge'){if(!BADGES.some(b=>b[0]===r.ref)||r.id!=='badge:'+r.ref||r.xp||r.items.length||r.skill!==null||r.points||r.full!==null)throw Error('Invalid badge receipt')}
  else if(r.type==='growth'){const l=Number(r.ref);if(!Number.isSafeInteger(l)||l<2||l>10000||r.id!=='growth:level-'+l||(r.fromLevel!==undefined&&(!Number.isSafeInteger(r.fromLevel)||r.fromLevel<1||r.fromLevel>=l))||r.xp||r.items.length||r.skill!==null||r.points||r.full!==null||!Array.isArray(r.areas)||new Set(r.areas).size!==r.areas.length||r.areas.some(id=>!Object.hasOwn(AREA_LEVELS,id)||AREA_LEVELS[id]>l)||r.decor!==undefined&&(!Array.isArray(r.decor)||new Set(r.decor).size!==r.decor.length||r.decor.some(id=>!designById(id)||designById(id).level>l)))throw Error('Invalid level receipt')}
  else if(r.type==='adventure'){if(!routeInfo(r.ref)||!/^trip:trip-\d+$/.test(r.id)||typeof r.full!=='boolean'||r.full!==(r.skill!==null)||(!r.full&&r.points!==0)||(r.full&&r.points<1))throw Error('Invalid adventure receipt')}
  else throw Error('Unknown reward receipt');
 }
}
const clamp=(v,lo=0,hi=100)=>Math.max(lo,Math.min(hi,v));
const iso=n=>new Date(n).toISOString();
function londonParts(now){
  const vals=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:TIMEZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value]));
  return {date:vals.year+'-'+vals.month+'-'+vals.day,minute:Number(vals.hour)*60+Number(vals.minute),month:Number(vals.month)};
}
function asleep(s,now){const m=londonParts(now).minute;return !s.trip&&(m>=1350||m<420)&&!(s.awakeUntil&&now<s.awakeUntil);}
// V2 curve: later levels require an increasingly meaningful amount of XP.
// The first two boundaries remain unchanged, and the original save's already
// earned levels/areas are retained. No synthetic XP is added by migration.
const AREA_LEVELS=Object.freeze({attic:1,garden:5,greenhouse:10,troopers:15});
function levelCost(level){return 100+20*(level-1)+5*(level-1)*(level-2)}
// M5 home studio: cosmetic rewards, two independent growing pots. No XP,
// inventory consumption, penalties, or new currency from changing decoration.
const DECOR_SLOTS=Object.freeze([
 {id:'attic-left',area:'attic',label:'Left corner',kind:'furniture'},
 {id:'attic-right',area:'attic',label:'Right corner',kind:'furniture'},
 {id:'garden-left',area:'garden',label:'Garden nook',kind:'furniture'},
 {id:'garden-pot',area:'garden',label:'Garden pot',kind:'plant'},
 {id:'greenhouse-left',area:'greenhouse',label:'Greenhouse nook',kind:'furniture'},
 {id:'greenhouse-pot',area:'greenhouse',label:'Greenhouse pot',kind:'plant'}
].map(Object.freeze));
const HOME_DESIGNS=Object.freeze([
 {id:'wool-basket',name:'Wicker Wool Basket',level:2,areas:['attic'],kind:'furniture',art:0,description:'A few balls of yarn, a little lace and a soft gingham blanket.'},
 {id:'fern-footstool',name:'Fern Footstool',level:4,areas:['attic'],kind:'furniture',art:1,description:'Carved wood and embroidered fern leaves.'},
 {id:'amber-lantern',name:'Amber Lantern',level:6,areas:['attic','greenhouse','garden'],kind:'furniture',art:2,description:'A brass lantern with an amber glow.'},
 {id:'walnut-chest',name:'Walnut Keepsake Chest',level:12,areas:['attic'],kind:'furniture',art:3,description:'A carved wooden chest for little treasures.'},
 {id:'moss-birdbath',name:'Mossy Birdbath',level:8,areas:['garden'],kind:'furniture',art:4,description:'A stone bath to welcome fluttering visitors.'},
 {id:'garden-bench',name:'Wildwood Bench',level:13,areas:['garden'],kind:'furniture',art:5,description:'A weathered oak bench with moss and carved sides.'},
 {id:'watering-can',name:'Daisy Watering Can',level:5,areas:['garden','greenhouse'],kind:'furniture',art:6,description:'A painted green can with a brass spout.'},
 {id:'seed-tray',name:'Brass Seed Tray',level:11,areas:['greenhouse'],kind:'furniture',art:14,description:'A tiny compartmented tray for seeds.'},
 {id:'daisy-planter',name:'Cream Daisy Planter',level:9,areas:['attic','garden','greenhouse'],kind:'furniture',art:15,description:'A hand-painted ceramic pot of daisies.'},
 {id:'fiddle-leaf-fig',name:'Fiddle Leaf Fig',level:6,areas:['attic','greenhouse'],kind:'furniture',art:16,description:'Broad violin-shaped leaves in a warm terracotta pot, a lovely cottage houseplant.'},
 {id:'monstera',name:'Monstera',level:8,areas:['attic','greenhouse'],kind:'furniture',art:17,description:'A lush Swiss-cheese plant with glossy split leaves and a woven planter.'},
 {id:'lavender',name:'English Lavender',level:5,areas:['garden','greenhouse'],kind:'plant',art:10,hours:2,description:'A fragrant spray of purple flowers.'},
 {id:'cottage-rose',name:'Cottage Rose',level:8,areas:['garden','greenhouse'],kind:'plant',art:11,hours:6,description:'Deep red blooms for the little garden.'},
 {id:'alpine-strawberry',name:'Alpine Strawberry',level:10,areas:['garden','greenhouse'],kind:'plant',art:12,hours:4,description:'Tiny red berries to enjoy looking at (decorative, not bag fruit).'},
 {id:'marigold',name:'Golden Marigold',level:12,areas:['garden','greenhouse'],kind:'plant',art:13,hours:8,description:'A cheerful mound of golden blossoms.'}
].map(d=>Object.freeze({...d,areas:Object.freeze(d.areas)})));
const slotById=id=>DECOR_SLOTS.find(x=>x.id===id);
const designById=id=>HOME_DESIGNS.find(x=>x.id===id);
const areaOpen=(s,area)=>!!Object.hasOwn(AREA_LEVELS,area)&&((s.unlockedAreas||[]).includes(area)||profileLevel(s).level>=AREA_LEVELS[area]);
const eligibleDecor=s=>HOME_DESIGNS.filter(d=>profileLevel(s).level>=d.level&&d.areas.some(a=>areaOpen(s,a))).map(d=>d.id);
const emptyHome=()=>({unlocked:[],placed:{},pots:{}});
// Retain unlocked designs even after a correction to historical XP. Reads never
// initialize home progress; only explicit actions or normal progression do.
function ensureHome(s){s.homeDecor??=emptyHome();const old=s.homeDecor.unlocked.length;for(const id of eligibleDecor(s))if(!s.homeDecor.unlocked.includes(id))s.homeDecor.unlocked.push(id);return s.homeDecor.unlocked.length>old}
function decorAvailability(s,slotId,designId){
 const slot=slotById(slotId),d=designById(designId);
 if(!slot||!d||d.kind!==slot.kind||!d.areas.includes(slot.area))return {ok:false,reason:'This design does not fit that spot.'};
 if(!areaOpen(s,slot.area))return {ok:false,reason:'Unlock the '+slot.area+' first.'};
 if(!(s.homeDecor?.unlocked||[]).includes(d.id)&&!eligibleDecor(s).includes(d.id))return {ok:false,reason:'Unlocks at Level '+d.level};
 return {ok:true};
}
function gardenView(s,slotId,now){
 const slot=slotById(slotId);if(!slot||slot.kind!=='plant')return null;
 const pot=s.homeDecor?.pots?.[slotId],d=pot&&designById(pot.design);
 if(!d)return {design:null,art:7,stage:'empty',progress:0,bloomAt:null,canWater:false};
 const duration=d.hours*3600000,base=pot.plantedAt+duration,bloomAt=pot.wateredAt===null?base:Math.max(pot.wateredAt,base-duration/4);
 const progress=Math.max(0,Math.min(1,(now-pot.plantedAt)/Math.max(1,bloomAt-pot.plantedAt)));
 return {design:d,art:progress>=1?d.art:progress>=.55?9:progress>=.15?8:7,stage:progress>=1?'bloom':progress>=.55?'leafy':progress>=.15?'sprout':'seed',progress,bloomAt,canWater:progress<1&&pot.wateredAt===null&&now>=pot.plantedAt,watered:pot.wateredAt!==null};
}
function homeDecorView(s,area,now){
 return DECOR_SLOTS.filter(slot=>slot.area===area).map(slot=>({...slot,open:areaOpen(s,area),selected:slot.kind==='plant'?gardenView(s,slot.id,now):designById(s.homeDecor?.placed?.[slot.id])||null,designs:HOME_DESIGNS.filter(d=>d.kind===slot.kind&&d.areas.includes(area)).map(d=>({...d,...decorAvailability(s,slot.id,d.id)}))}));
}
function placeHomeDecor(s,slotId,designId,now){
 const slot=slotById(slotId);if(!slot||slot.kind!=='furniture'||!areaOpen(s,slot.area)||s.trip)return {ok:false,reason:'That room is not available right now.'};
 if(designId!==null){const a=decorAvailability(s,slotId,designId);if(!a.ok)return a;}
 ensureHome(s);if(designId===null)delete s.homeDecor.placed[slotId];else{
  // A single unlocked physical furnishing can occupy only one nook in the home.
  for(const [other,id] of Object.entries(s.homeDecor.placed))if(id===designId)delete s.homeDecor.placed[other];
  s.homeDecor.placed[slotId]=designId;
 }return {ok:true};
}
function plantHomeBed(s,slotId,designId,now){
 const slot=slotById(slotId);if(!slot||slot.kind!=='plant'||!areaOpen(s,slot.area)||s.trip)return {ok:false,reason:'That pot is not available right now.'};
 if(designId!==null){const a=decorAvailability(s,slotId,designId);if(!a.ok)return a;}
 ensureHome(s);if(designId===null)delete s.homeDecor.pots[slotId];else if(s.homeDecor.pots[slotId]?.design!==designId){s.homeDecor.pots[slotId]={design:designId,plantedAt:now,wateredAt:null};}
 return {ok:true};
}
function waterHomeBed(s,slotId,now){
 const slot=slotById(slotId),v=gardenView(s,slotId,now);
 if(s.trip||!slot||!areaOpen(s,slot.area)||!v?.canWater)return {ok:false,reason:'This pot is happy as it is.'};
 s.homeDecor.pots[slotId].wateredAt=now;return {ok:true};
}
function validateHomeDecor(s){
 const h=s.homeDecor;if(h===undefined)return;
 const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
 if(!plain(h)||Object.keys(h).some(k=>!['unlocked','placed','pots'].includes(k))||!Array.isArray(h.unlocked)||new Set(h.unlocked).size!==h.unlocked.length||h.unlocked.some(id=>!designById(id))||!plain(h.placed)||!plain(h.pots))throw Error('Invalid home decoration');
 const seen=new Set();for(const [slotId,id] of Object.entries(h.placed)){const slot=slotById(slotId),d=designById(id);if(!slot||slot.kind!=='furniture'||!d||d.kind!=='furniture'||!d.areas.includes(slot.area)||!h.unlocked.includes(id)||seen.has(id))throw Error('Invalid furniture');seen.add(id);}
 for(const [slotId,pot] of Object.entries(h.pots)){const slot=slotById(slotId),d=pot&&designById(pot.design);if(!slot||slot.kind!=='plant'||!plain(pot)||Object.keys(pot).some(k=>!['design','plantedAt','wateredAt'].includes(k))||!d||d.kind!=='plant'||!d.areas.includes(slot.area)||!h.unlocked.includes(d.id)||!Number.isSafeInteger(pot.plantedAt)||pot.plantedAt<0||!(pot.wateredAt===null||Number.isSafeInteger(pot.wateredAt)&&pot.wateredAt>=pot.plantedAt&&pot.wateredAt<=pot.plantedAt+d.hours*3600000))throw Error('Invalid garden pot');}
}
// M5 Wildlife friends: all visitors are fictional game characters. A visit is
// derived from shared London time, unlocked places and level, not real location.
const WILDLIFE_FRIENDS=Object.freeze([
 {id:'rowan-robin',name:'Rowan',species:'Robin',level:5,areas:['garden','troopers'],art:0,description:'A bright little robin who likes the garden wall.',greeting:'Rowan chirps and lifts a tiny wing.'},
 {id:'fern-mouse',name:'Fern',species:'Field mouse',level:6,areas:['garden','greenhouse'],art:2,description:'A curious mouse with very big ears.',greeting:'Fern gives a little wave.'},
 {id:'moss-hedgehog',name:'Moss',species:'Hedgehog',level:8,areas:['garden','troopers'],art:4,description:'A shy, round hedgehog from the hedgerow.',greeting:'Moss smiles and uncurls a little paw.'},
 {id:'hazel-squirrel',name:'Hazel',species:'Red squirrel',level:9,areas:['garden','troopers'],art:6,description:'A russet squirrel with a favourite acorn.',greeting:'Hazel proudly shows Hoot an acorn.'},
 {id:'ripple-frog',name:'Ripple',species:'Frog',level:10,areas:['garden','greenhouse'],art:8,description:'A small green frog from the pond.',greeting:'Ripple stretches up and waves.'},
 {id:'marigold-butterfly',name:'Marigold',species:'Butterfly',level:12,areas:['garden','greenhouse','troopers'],art:10,description:'A little tortoiseshell butterfly who loves flowers.',greeting:'Marigold flutters her bright wings.'}
].map(f=>Object.freeze({...f,areas:Object.freeze(f.areas)})));
const wildlifeById=id=>WILDLIFE_FRIENDS.find(f=>f.id===id);
function wildlifeVisitor(s,area,now){
 if(s.trip||asleep(s,now)||!areaOpen(s,area)||area==='attic')return null;
 const p=londonParts(now),minute=p.minute-420;
 if(minute<0||minute>=840||minute%120>=100)return null;
 const available=WILDLIFE_FRIENDS.filter(f=>f.areas.includes(area)&&(profileLevel(s).level>=f.level||Object.hasOwn(s.wildlifeFriends||{},f.id)));
 if(!available.length)return null;
 const day=Math.floor(Date.parse(p.date+'T00:00:00Z')/86400000),slot=Math.floor(minute/120),offset=['attic','garden','greenhouse','troopers'].indexOf(area),n=((day+slot+offset)%available.length+available.length)%available.length;
 return available[n];
}
function wildlifeView(s,area,now){
 const current=wildlifeVisitor(s,area,now),p=londonParts(now);
 return {current,roster:WILDLIFE_FRIENDS.map(f=>{const known=s.wildlifeFriends?.[f.id];return {...f,unlocked:!!known||profileLevel(s).level>=f.level&&f.areas.some(a=>areaOpen(s,a)),days:known?.days||0,firstAt:known?.firstAt??null,lastAt:known?.lastAt??null,greetedToday:known?.lastDay===p.date,friendship:!known?'Not met yet':known.days>=7?'Little friend':known.days>=3?'Familiar face':'Just met'}})};
}
function greetWildlife(s,area,id,now){
 const f=wildlifeVisitor(s,area,now);
 if(!f||f.id!==id)return {ok:false,reason:'That little visitor has wandered off for now.'};
 const day=londonParts(now).date,prior=s.wildlifeFriends?.[id];
 if(prior&&day<=prior.lastDay)return {ok:true,first:false,counted:false,greeting:f.greeting,days:prior.days};
 s.wildlifeFriends??={};const first=!prior,record=prior||{firstAt:now,firstArea:area,days:0};
 record.lastAt=now;record.lastArea=area;record.lastDay=day;record.days++;s.wildlifeFriends[id]=record;
 const milestone=first?'met':record.days===3?'familiar':record.days===7?'friend':null;
 if(milestone){
  const where={garden:'the Garden',greenhouse:'the Greenhouse',troopers:'Troopers Hill'}[area];
  const title=first?'A new little friend: '+f.name:milestone==='familiar'?'A familiar face: '+f.name:'A little friendship: '+f.name;
  const body=first?'Hoot said hello to '+f.name+' the '+f.species.toLowerCase()+' in '+where+'. '+f.greeting:'Hoot and '+f.name+' have greeted each other on '+record.days+' different days.';
  journal(s,'friend',title,body,now);s.journal[0].visitor=id;s.journal[0].friendMilestone=milestone;
 }
 const count=Object.keys(s.wildlifeFriends).length;if(count>=1)badge(s,'little-neighbour',now);if(count>=3)badge(s,'garden-company',now);if(count>=WILDLIFE_FRIENDS.length)badge(s,'wildlife-whisperer',now);
 return {ok:true,first,counted:true,greeting:f.greeting,days:record.days,milestone};
}
function validateWildlife(s){
 const f=s.wildlifeFriends;if(f===undefined)return;
 if(!f||typeof f!=='object'||Array.isArray(f)||Object.keys(f).length>WILDLIFE_FRIENDS.length)throw Error('Invalid wildlife friendships');
 for(const [id,r] of Object.entries(f)){const d=wildlifeById(id);if(!d||!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).some(k=>!['firstAt','firstArea','lastAt','lastArea','lastDay','days'].includes(k))||!Number.isSafeInteger(r.firstAt)||r.firstAt<0||!Number.isSafeInteger(r.lastAt)||r.lastAt<r.firstAt||!d.areas.includes(r.firstArea)||!d.areas.includes(r.lastArea)||!isDay(r.lastDay)||r.lastDay!==londonParts(r.lastAt).date||!Number.isSafeInteger(r.days)||r.days<1||r.days>Math.floor((Date.parse(r.lastDay+'T00:00:00Z')-Date.parse(londonParts(r.firstAt).date+'T00:00:00Z'))/86400000)+1)throw Error('Invalid wildlife friendship record');}
}
// Yearly scrapbook: render only actually recorded game events. Private chat
// reward history stays separate and is never counted in this year-in-review.
const recordedGameJournal=s=>(s.journal||[]).filter(e=>e&&e.type!=='chat_reward'&&Number.isFinite(Date.parse(e.at)));
function scrapbookYears(s,now){
 const current=Number(londonParts(now).date.slice(0,4));
 return [...new Set([current,...recordedGameJournal(s).map(e=>Number(londonParts(Date.parse(e.at)).date.slice(0,4)))])].sort((a,b)=>b-a);
}
function yearlyScrapbook(s,year,now){
 const years=scrapbookYears(s,now);if(!years.includes(year))year=years[0];
 const rows=recordedGameJournal(s).map(e=>({entry:e,date:londonParts(Date.parse(e.at)).date})).filter(x=>Number(x.date.slice(0,4))===year);
 const months=[];for(const {entry,date} of rows){const key=date.slice(0,7);let m=months.find(x=>x.key===key);if(!m){m={key,entries:[]};months.push(m)}m.entries.push(entry)}
 months.sort((a,b)=>b.key.localeCompare(a.key));for(const m of months)m.entries.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 const full=rows.filter(x=>x.entry.postcard?.full===true),recalled=rows.filter(x=>x.entry.postcard?.full===false),places=new Set(full.map(x=>{const r=routeInfo(x.entry.postcard.route);return r?.seasonId||r?.id}).filter(Boolean)),friends=new Set(rows.filter(x=>x.entry.type==='friend'&&x.entry.friendMilestone==='met'&&wildlifeById(x.entry.visitor)).map(x=>x.entry.visitor));
 return {year,years,months,entries:rows.length,finished:full.length,recalled:recalled.length,places:places.size,newFriends:friends.size};
}
function xpAtLevel(level){let sum=0;for(let l=1;l<level;l++)sum+=levelCost(l);return sum}
function levelInfo(total,floor=1){
 let level=1,remaining=Math.max(0,total),next=levelCost(1);
 while(remaining>=next&&level<10000){remaining-=next;level++;next=levelCost(level)}
 if(floor>level){level=Math.min(10000,floor);remaining=Math.max(0,total-xpAtLevel(level));next=levelCost(level)}
 return {level,xp:remaining,next,perkPoints:level-1};
}
function legacyLevel(total){let level=1,remaining=Math.max(0,total),next=100;while(remaining>=next&&level<10000){remaining-=next;level++;next+=20}return level}
function profileLevel(s){return levelInfo(s.totalXP,s.earnedLevelFloor||1)}
function syncProgression(s){
 let changed=false;
 if(s.progressionVersion!==2){
  const old=legacyLevel(s.totalXP);
  s.progressionVersion=2;s.earnedLevelFloor=old;
  s.unlockedAreas=['attic',...(old>=2?['garden']:[]),...(old>=4?['greenhouse']:[])];changed=true;
 }
 if(!Array.isArray(s.unlockedAreas)){s.unlockedAreas=['attic'];changed=true}
 const level=profileLevel(s).level;
 for(const [id,required] of Object.entries(AREA_LEVELS))if(level>=required&&!s.unlockedAreas.includes(id)){s.unlockedAreas.push(id);changed=true}
 if(s.homeDecor&&ensureHome(s))changed=true;
 return changed;
}
function initial(now=Date.now()){
  const s={version:1,progressionVersion:2,earnedLevelFloor:1,unlockedAreas:['attic'],createdAt:now,totalXP:0,energy:76,happiness:80,affection:0,fullness:60,curiosity:50,luck:10,bond:0,skills:Object.fromEntries(SKILLS.map(k=>[k,1])),
    interests:{Intelligence:1,Creativity:1,Wisdom:1,Focus:1,Exploration:1,Empathy:1},inventory:[],nextId:1,equipped:null,companion:null,shelfCompanion:null,bedCompanion:null,bedNights:{},trip:null,completedTrips:[],badges:{},journal:[],awakeUntil:0,petDay:'',petCount:0,fruitFinds:0,settings:{motion:true,haptics:false,sound:false},lastTab:'Hoot',lastCollection:'Owned',perks:[],routeVisits:{},favourites:{},activeDays:[],worn:{neck:null,body:null},outfitPresets:[],stitchingMaterials:0,seasonalVisits:{},snackDay:'',snackCount:0,preferenceDays:{fruit:{},route:{}},preferenceCounts:{fruit:{},route:{}},pinnedItems:[],pinnedBadges:[],daily:null,rewardReceipts:[]};
  for(const item of ['apple','bell-ball','toast-the-pigeon-original'])addItem(s,item,now);
  journal(s,'home','A little attic to call home','Hoot has moved in. Apple, Bell Ball and Toast are waiting in the bag.',now);
  return s;
}
function journal(s,type,title,body,now){s.journal.unshift({id:'journal-'+s.nextId++,type,title,body,at:iso(now)});}
function badge(s,id,now){if(!s.badges[id]){s.badges[id]=iso(now);if(BADGES.some(b=>b[0]===id))addReceipt(s,{id:'badge:'+id,type:'badge',ref:id},now)}}
function addItem(s,item,now){const i={instanceId:'item-'+s.nextId++,itemId:item,receivedAt:iso(now),nickname:'',days:{play:[],bed:[],trip:[]}};s.inventory.push(i);return i;}
const itemById=(s,id)=>s.inventory.find(i=>i.instanceId===id);
function noteDay(i,kind,now){const day=londonParts(now).date;if(!i.days[kind].includes(day))i.days[kind].push(day);}
function itemSource(id){const i=ITEMS[id];if(!i)return 'Retired keepsake';if(retiredCollectible(id))return 'Archive · no longer found on adventures';if(id==='apple')return 'Starter gift · orchard finds';if(['bell-ball','toast-the-pigeon-original'].includes(id))return 'Starter gift';if(i.kind==='fruit')return FRUIT.includes(id)?'Orchard finds · any trip':(i.source+' · special orchard find');return i.source||'Garden Gate'}
function itemLifetime(i){return {play:i.counts?.play??i.days.play.length,bed:i.counts?.bed??i.days.bed.length,trip:i.counts?.trip??i.days.trip.length}}
function bumpCount(i,kind){i.counts??=itemLifetime(i);i.counts[kind]=(i.counts[kind]||0)+1}
function noteChoice(s,kind,id,now){s.preferenceDays??={fruit:{},route:{}};s.preferenceCounts??={fruit:{},route:{}};s.preferenceDays[kind]??={};s.preferenceCounts[kind]??={};
 const day=londonParts(now).date,days=s.preferenceDays[kind][id]??=[];if(!days.includes(day)){days.push(day);days.sort();s.preferenceDays[kind][id]=days.slice(-30)}s.preferenceCounts[kind][id]=(s.preferenceCounts[kind][id]||0)+1;activeDay(s,now);}
function togglePin(s,kind,id){if(kind==='badge'){if(!BADGES.some(b=>b[0]===id))return false;s.pinnedBadges??=[];const at=s.pinnedBadges.indexOf(id);if(at>=0)s.pinnedBadges.splice(at,1);else s.pinnedBadges.push(id);return true}
 if(kind==='item'){const i=itemById(s,id);if(!i||!ITEMS[i.itemId]||ITEMS[i.itemId].kind==='fruit')return false;s.pinnedItems??=[];const at=s.pinnedItems.indexOf(id);if(at>=0)s.pinnedItems.splice(at,1);else s.pinnedItems.push(id);return true}return false;}

function activeDay(s,now){s.activeDays??=[];const day=londonParts(now).date;if(!s.activeDays.includes(day)){s.activeDays.push(day);s.activeDays.sort();s.activeDays=s.activeDays.slice(-30);}}
function xp(s,n){s.totalXP+=n;return n}
function pet(s,now){if(s.trip)return 0;activeDay(s,now);if(asleep(s,now))s.awakeUntil=now+300000;else if(londonParts(now).minute>=1350||londonParts(now).minute<420)s.awakeUntil=now+300000;const day=londonParts(now).date;if(s.petDay!==day){s.petDay=day;s.petCount=0;}const reward=s.petCount<4?2:s.petCount<8?1:0;s.petCount++;s.affection=clamp(s.affection+1);s.bond++;s.energy=clamp(s.energy+1);s.happiness=clamp(s.happiness+1);xp(s,reward);dailyProgress(s,'pet',now);return reward;}
function poke(s,now){if(s.trip)return false;if(asleep(s,now)){s.awakeUntil=now+300000;return true}return false;}
function snackReward(s,it,now){const count=s.snackDay===londonParts(now).date?(s.snackCount||0):0;return count<4?it.xp:count<8?Math.floor(it.xp/2):0}
function useItem(s,instanceId,action,now){const i=itemById(s,instanceId),it=i&&ITEMS[i.itemId];if(!it||s.trip)return {ok:false,reason:'Hoot is away or the item is missing.'};if(asleep(s,now)&&action!=='bed')return {ok:false,reason:'Hoot is asleep. A gentle poke wakes him.'};
 if(action==='feed'&&it.kind==='fruit'){noteChoice(s,'fruit',i.itemId,now);s.inventory=s.inventory.filter(x=>x.instanceId!==instanceId);s.fullness=clamp(s.fullness+10);s.energy=clamp(s.energy+it.energy);s.happiness=clamp(s.happiness+it.happy);const day=londonParts(now).date;if(s.snackDay!==day){s.snackDay=day;s.snackCount=0}const gain=snackReward(s,it,now);s.snackCount=(s.snackCount||0)+1;xp(s,gain);let practice=null;if(it.practice&&gain>0){const group=SKILLS.includes(it.practice)?s.skills:s.interests;group[it.practice]=(group[it.practice]||1)+1;practice=it.practice}journal(s,'play','A little snack',it.name+' earned '+gain+' XP.'+(practice?' +1 '+practice:''),now);dailyProgress(s,'snack',now);return {ok:true,xp:gain,practice};}
 if(action==='wear'&&OUTFIT_SLOTS.includes(it.kind)){activeDay(s,now);const wasWorn=it.kind==='hat'?s.equipped===instanceId:s.worn?.[it.kind]===instanceId;if(it.kind==='hat')s.equipped=wasWorn?null:instanceId;else{s.worn??={neck:null,body:null};s.worn[it.kind]=wasWorn?null:instanceId}if(!wasWorn){bumpCount(i,'play');noteDay(i,'play',now)}return {ok:true,xp:0}}
 if(action==='give'&&it.kind==='plushie'){activeDay(s,now);s.companion=instanceId;if(s.shelfCompanion===instanceId)s.shelfCompanion=null;bumpCount(i,'play');noteDay(i,'play',now);s.happiness=clamp(s.happiness+3);return {ok:true,xp:0};}
 if(action==='shelf'&&it.kind==='plushie'){if(s.companion===instanceId)s.companion=null;s.shelfCompanion=instanceId;return {ok:true,xp:0};}
 if(action==='bed'&&it.kind==='plushie'){s.bedCompanion=instanceId;return {ok:true,xp:0};}
 if(action==='play'&&(it.kind==='toy'||it.kind==='plushie')){activeDay(s,now);bumpCount(i,'play');noteDay(i,'play',now);s.happiness=clamp(s.happiness+2);s.curiosity=clamp(s.curiosity+1);dailyProgress(s,'play',now);return {ok:true,xp:0};}
 return {ok:false,reason:'That action does not fit this item.'};}

function currentOutfit(s){return Object.fromEntries(OUTFIT_SLOTS.map(k=>[k,k==='hat'?s.equipped||null:s.worn?.[k]||null]));}
function validOutfit(s,slots){return slots&&typeof slots==='object'&&!Array.isArray(slots)&&Object.keys(slots).length===OUTFIT_SLOTS.length&&OUTFIT_SLOTS.every(k=>Object.hasOwn(slots,k)&&(slots[k]===null||ITEMS[itemById(s,slots[k])?.itemId]?.kind===k));}
function saveOutfit(s,name){name=String(name??'').trim().slice(0,36);if(!name||s.trip)return false;s.outfitPresets??=[];const existing=s.outfitPresets.find(x=>x.name===name);if(existing){existing.slots=currentOutfit(s);return true}if(s.outfitPresets.length>=5)return false;s.outfitPresets.push({id:'outfit-'+s.nextId++,name,slots:currentOutfit(s)});return true;}
function applyOutfit(s,id,now){const o=s.outfitPresets?.find(x=>x.id===id);if(!o||s.trip||asleep(s,now)||!validOutfit(s,o.slots))return false;const prev=currentOutfit(s);activeDay(s,now);s.equipped=o.slots.hat;s.worn=Object.fromEntries(OUTFIT_SLOTS.filter(k=>k!=='hat').map(k=>[k,o.slots[k]]));for(const k of OUTFIT_SLOTS){const i=itemById(s,o.slots[k]);if(i&&prev[k]!==o.slots[k]){bumpCount(i,'play');noteDay(i,'play',now)}}return true;}
function deleteOutfit(s,id){const old=s.outfitPresets||[];s.outfitPresets=old.filter(x=>x.id!==id);return s.outfitPresets.length!==old.length;}
function exchangeQuote(s,id){const i=itemById(s,id),it=i&&ITEMS[i.itemId];if(!it||it.kind==='fruit'||s.inventory.filter(x=>x.itemId===i.itemId).length<2)return {ok:false,reason:'Only spare copies can be exchanged.'};if([s.equipped,s.companion,s.shelfCompanion,s.bedCompanion,s.trip?.passenger,...Object.values(s.worn||{}),...(s.pinnedItems||[]),...Object.values(s.favourites||{}),...(s.outfitPresets||[]).flatMap(x=>Object.values(x.slots))].includes(id)||i.nickname)return {ok:false,reason:'Keep named, favourite, pinned, packed or worn keepsakes.'};return {ok:true,materials:RARITIES.indexOf(it.rarity)+1};}
function exchangeItem(s,id,now){if(s.trip)return {ok:false,reason:'Wait until Hoot returns.'};const q=exchangeQuote(s,id);if(!q.ok)return q;const i=itemById(s,id);s.inventory=s.inventory.filter(x=>x.instanceId!==id);s.stitchingMaterials=(s.stitchingMaterials||0)+q.materials;journal(s,'play','A spare for the sewing basket',ITEMS[i.itemId].name+' · '+q.materials+' stitching materials',now);return q;}
function editJournalNote(s,id,note){const e=s.journal.find(x=>x.id===id);if(!e||e.type==='chat_reward'||typeof note!=='string'||note.length>500)return false;e.note=note.trim();return true;}

function rename(s,id,name){const i=itemById(s,id);if(i)i.nickname=String(name).trim().slice(0,36);}
function pick(arr,rng){return arr[Math.min(arr.length-1,Math.max(0,Math.floor(rng()*arr.length)))];}
const highWeights=[60,25,10,5];
const eligibleTier=(pool,tier,s)=>availableFinds(pool,s).filter(id=>ITEMS[id].rarity===tier);
// Never redistribute probability due to ownership: a depleted rarity yields
// a consumable rather than silently promoting a roll to a more valuable tier.
function highOdds(pool,percent){const weights=highWeights.map((w,i)=>({w,tier:RARITIES[i+2]})).filter(x=>eligibleTier(pool,x.tier).length);const total=weights.reduce((n,x)=>n+x.w,0);return weights.map(x=>({tier:x.tier,percent:percent*x.w/total}))}
function seasonalTierOdds(r){return r.seasonalPool?highOdds(r.seasonalPool,r.seasonalPercent):[]}
function rareTierOdds(r){return highOdds(r.pool,r.rareOrBetterPercent)}
function regularOdds(r){return [{tier:'Common',percent:30},{tier:'Uncommon',percent:15},...rareTierOdds(r)]}
function adventureFindOdds(r,s){const seasonal=r.seasonalPool?r.seasonalPercent/100:0;const rows=[...regularOdds(r).map(o=>({...o,percent:o.percent*(1-seasonal),seasonal:false})),...seasonalTierOdds(r).map(o=>({...o,seasonal:true}))].map(o=>({...o,percent:eligibleTier(o.seasonal?r.seasonalPool:r.pool,o.tier,s).length?o.percent:0})).filter(o=>o.percent>0);return {rows,consumable:Math.max(0,100-rows.reduce((n,o)=>n+o.percent,0))}}
function drawFruit(r,rng){const v=rng(),special=(r.fruitPool||FRUIT).slice(FRUIT.length);return special.length&&v>=.75?pick(special,()=> (v-.75)*4):pick(FRUIT,()=>special.length?v/.75:v)}
function finalFind(r,s,rng){
 const seasonal=r.seasonalPool&&rng()<r.seasonalPercent/100,pool=seasonal?r.seasonalPool:r.pool;
 const odds=seasonal?highOdds(pool,100):regularOdds(r);let value=rng()*100;
 const chosen=odds.find(o=>(value-=o.percent)<0);
 return chosen?pick(eligibleTier(pool,chosen.tier,s),rng)||drawFruit(r,rng):drawFruit(r,rng);
}
function startTrip(s,now,skill='Run',passenger=null,rng=Math.random,route='garden-gate'){
 const r=routeInfo(route);if(s.trip||!r||!routeAvailability(s,r.id,now).ok||!routeSkills(r).includes(skill))return false;
 if(passenger&&ITEMS[itemById(s,passenger)?.itemId]?.kind!=='plushie')return false;
 // One collectible roll at completion. Both early checkpoints are consumables.
 const fruit=drawFruit(r,rng),standard=drawFruit(r,rng),final=finalFind(r,s,rng);
 activeDay(s,now);s.trip={id:'trip-'+s.nextId++,route:r.name,start:now,end:now+r.minutes*60000,skill,passenger,fruit,standard,final,ruleVersion:3,routeId:r.id,baseXP:r.xp,practicePoints:r.practice,...(r.season?{seasonEdition:r.edition}:{})};
 return true;}
function tripPreview(t,now){if(!t)return null;const duration=t.end-t.start,base=t.ruleVersion===1?10:t.baseXP,elapsed=clamp(now-t.start,0,duration),full=elapsed>=duration;return {elapsed,progress:elapsed/duration,full,xp:full?base:Math.floor(.75*base*elapsed/duration),fruit:elapsed>=duration*.25?t.fruit:null,standard:elapsed>=duration*.6?t.standard:null,final:full?t.final:null,practice:full?t.skill:null,practicePoints:full?(t.practicePoints||1):0,baseXP:base};}
function settleTrip(s,now){const t=s.trip;if(!t)return null;if(s.completedTrips.includes(t.id)){s.trip=null;return null}const p=tripPreview(t,now);s.completedTrips.push(t.id);s.trip=null;xp(s,p.xp);const names=[];
 for(const slot of ['fruit','standard','final']){let id=p[slot];if(!id)continue;if(isCollectible(id)&&s.inventory.some(i=>i.itemId===id)){id='apple';p[slot]=id}addItem(s,id,now);names.push(ITEMS[id].name);}
 const fruitCount=[p.fruit,p.standard,p.final].filter(id=>ITEMS[id]?.kind==='fruit').length;if(fruitCount){s.fruitFinds+=fruitCount;if(s.fruitFinds>=10)badge(s,'berries',now)}
 if(p.full){s.skills[t.skill]+=p.practicePoints;badge(s,'first-flight',now);s.routeVisits??={};const route=routeInfo(t.route);if(route)noteChoice(s,'route',route.id,t.end);if(route?.season){s.seasonalVisits??={};const key=route.seasonId+':'+route.edition;s.seasonalVisits[key]=(s.seasonalVisits[key]||0)+1;if(SEASONS.every(x=>Object.keys(s.seasonalVisits).some(k=>k.startsWith(x.name+':'))))badge(s,'four-seasons',now)}else if(route){s.routeVisits[route.id]=(s.routeVisits[route.id]||0)+1;const visits=Object.keys(s.routeVisits).filter(id=>ROUTES.some(r=>r.id===id));if(visits.length>=3)badge(s,'little-explorer',now);if(visits.length>=8)badge(s,'world-wanderer',now)}if(t.passenger){const i=itemById(s,t.passenger);if(i){bumpCount(i,'trip');noteDay(i,'trip',t.end);activeDay(s,t.end)}}}else badge(s,'home-before-tea',now);
 if(t.passenger&&itemById(s,t.passenger))s.companion=t.passenger;
 if(new Set(s.inventory.filter(i=>ITEMS[i.itemId]?.kind==='plushie'&&/robin|pigeon|owl|puffin|magpie|kingfisher|duck/.test(i.itemId)).map(i=>i.itemId)).size>=5)badge(s,'flock',now);
 journal(s,'trip',p.full?t.route+' · Home again':'Home before tea · '+t.route,p.xp+' XP'+(names.length?' · '+names.join(', '):' · no finds yet')+(p.practice?' · '+p.practice+' practice +'+p.practicePoints:''),now);s.journal[0].postcard={route:routeInfo(t.route)?.id||'garden-gate',full:p.full,departedAt:iso(t.start),returnedAt:iso(now)};addReceipt(s,{id:'trip:'+t.id,type:'adventure',ref:routeInfo(t.route)?.id||'garden-gate',xp:p.xp,items:[p.fruit,p.standard,p.final].filter(Boolean),skill:p.practice,points:p.practicePoints,full:p.full},now);if(p.full)dailyProgress(s,'adventure',now);return p;}
function reconcile(s,now){let changed=syncProgression(s),result=null;if(s.trip&&now>=s.trip.end){result=settleTrip(s,now);changed=true;}
 const parts=londonParts(now);if(!s.trip&&asleep(s,now)&&s.bedCompanion){const i=itemById(s,s.bedCompanion);const date=parts.minute<420?londonParts(now-12*3600000).date:parts.date;if(i&&!i.days.bed.includes(date)){bumpCount(i,'bed');i.days.bed.push(date);badge(s,'soft-spot',now);activeDay(s,parts.minute<420?now-12*3600000:now);changed=true;}}
 if(now-s.createdAt>=365*86400000&&!s.badges['one-year']){badge(s,'one-year',now);changed=true}if(syncProgression(s))changed=true;if(syncFavourites(s))changed=true;return {changed,result};}
function preferenceWindow(s){return new Set((s.activeDays?.length?s.activeDays:[...new Set(s.inventory.flatMap(x=>[...x.days.play,...x.days.bed,...x.days.trip]))].sort()).slice(-30))}
function countRecent(s,days){const window=preferenceWindow(s);return [...new Set(days)].filter(d=>window.has(d)).length}
function favouriteScore(s,i,kind){return countRecent(s,kind==='bedtime'?i.days.bed:[...i.days.play,...i.days.bed,...i.days.trip])}
function favourite(s,kind){
 const prior=s.favourites?.[kind];const eligible=i=>{const k=ITEMS[i.itemId]?.kind;if(kind==='possession')return !!k&&k!=='fruit';if(kind==='outfit')return OUTFIT_SLOTS.includes(k);if(kind==='bedtime')return k==='plushie';return k===kind};
 const scored=s.inventory.filter(eligible).map(i=>({i,count:favouriteScore(s,i,kind)})).filter(o=>o.count>=3).sort((a,b)=>b.count-a.count||Number(b.i.instanceId===prior)-Number(a.i.instanceId===prior)||a.i.receivedAt.localeCompare(b.i.receivedAt)||a.i.instanceId.localeCompare(b.i.instanceId));return scored[0]?.i||null;}
// Spontaneous snuggles are intentional: active companion or earned favourite.
// A plushie merely owned or placed on a shelf does not qualify.
function cuddleCandidates(s,sleeping=false){
 const ids=[...(sleeping?[s.bedCompanion,favourite(s,'bedtime')?.instanceId]:[]),s.companion,favourite(s,'plushie')?.instanceId];
 return [...new Set(ids.filter(Boolean))].map(id=>itemById(s,id)).filter(i=>i&&ITEMS[i.itemId]?.kind==='plushie');
}
function cuddleCompanion(s,sleeping=false){return cuddleCandidates(s,sleeping)[0]||null;}
function canCuddle(s,instanceId,sleeping=false){return cuddleCandidates(s,sleeping).some(i=>i.instanceId===instanceId);}
function favouriteChoice(s,kind){if(!['fruit','route'].includes(kind))return null;const all=s.preferenceDays?.[kind]||{},prior=s.favourites?.[kind];
 return Object.entries(all).filter(([id])=>kind==='fruit'?ITEMS[id]?.kind==='fruit':routeInfo(id)).map(([id,days])=>({id,count:countRecent(s,days),lifetime:s.preferenceCounts?.[kind]?.[id]||days.length})).filter(o=>o.count>=3).sort((a,b)=>b.count-a.count||Number(b.id===prior)-Number(a.id===prior)||a.id.localeCompare(b.id))[0]||null;}
function syncFavourites(s){let changed=false;if(!s.activeDays){s.activeDays=[...new Set(s.inventory.flatMap(x=>[...x.days.play,...x.days.bed,...x.days.trip]))].sort().slice(-30);changed=true}if(!s.favourites){s.favourites={};changed=true}for(const k of ['plushie','toy','hat','possession','outfit','bedtime','fruit','route']){const next=['fruit','route'].includes(k)?favouriteChoice(s,k)?.id||null:favourite(s,k)?.instanceId||null;if((s.favourites[k]||null)!==next){if(next)s.favourites[k]=next;else delete s.favourites[k];changed=true}}return changed;}
function validTrip(t){if(!Number.isFinite(t.start)||!Number.isFinite(t.end)||!SKILLS.includes(t.skill)||!ALL_FRUIT.includes(t.fruit))return false;if(t.ruleVersion===1)return FRUIT.includes(t.fruit)&&t.route==='Garden Gate'&&t.end===t.start+300000&&ROUTE_POOL.includes(t.standard)&&ROUTE_POOL.includes(t.final);const r=routeInfo(t.routeId);if(t.ruleVersion===3)return r?.name===t.route&&r.fruitPool.includes(t.fruit)&&r.fruitPool.includes(t.standard)&&(r.fruitPool.includes(t.final)||availableFinds([...r.pool,...(r.seasonalPool||[])]).includes(t.final))&&t.end===t.start+r.minutes*60000&&t.baseXP===r.xp&&t.practicePoints===r.practice&&routeSkills(r).includes(t.skill)&&(!r.season||t.seasonEdition===r.edition&&isSeasonOpen(r,t.start));return t.ruleVersion===2&&r?.name===t.route&&r.fruitPool.includes(t.fruit)&&r.id!=='garden-gate'&&t.end===t.start+r.minutes*60000&&t.baseXP===r.xp&&t.practicePoints===r.practice&&routeSkills(r).includes(t.skill)&&r.pool.includes(t.standard)&&(r.pool.includes(t.final)||r.seasonalPool?.includes(t.final))&&(!r.season||t.seasonEdition===r.edition&&isSeasonOpen(r,t.start))&&['Common','Uncommon'].includes(ITEMS[t.standard]?.rarity)}
function validateSave(s){if(!s||s.version!==SAVE_VERSION||!Number.isFinite(s.createdAt)||!Number.isSafeInteger(s.totalXP)||s.totalXP<0||!Number.isSafeInteger(s.nextId)||s.nextId<1||!Array.isArray(s.inventory)||!Array.isArray(s.journal)||!Array.isArray(s.completedTrips)||!s.badges||!s.skills||!s.interests||!s.settings)throw new Error('Unsupported or damaged Hoot save');if(s.progressionVersion!==undefined&&(s.progressionVersion!==2||!Number.isSafeInteger(s.earnedLevelFloor)||s.earnedLevelFloor<1||s.earnedLevelFloor>10000||!Array.isArray(s.unlockedAreas)||s.unlockedAreas.some(x=>!Object.hasOwn(AREA_LEVELS,x))||new Set(s.unlockedAreas).size!==s.unlockedAreas.length))throw Error('Invalid progression metadata');const ids=new Set();for(const i of s.inventory){if(!i||typeof i.instanceId!=='string'||ids.has(i.instanceId)||typeof i.itemId!=='string'||typeof i.receivedAt!=='string'||!i.days||!['play','bed','trip'].every(k=>Array.isArray(i.days[k])))throw new Error('Invalid item instance');ids.add(i.instanceId)}for(const k of SKILLS)if(!Number.isSafeInteger(s.skills[k])||s.skills[k]<1)throw new Error('Invalid skill');for(const k of ['energy','happiness','affection','fullness','curiosity','luck','bond'])if(!Number.isFinite(s[k])||s[k]<0)throw new Error('Invalid stat');if(s.perks!==undefined&&(!Array.isArray(s.perks)||new Set(s.perks).size!==s.perks.length||s.perks.some(id=>!PERKS.some(p=>p.id===id))))throw Error('Invalid learned perks');if(s.activeDays!==undefined&&(!Array.isArray(s.activeDays)||s.activeDays.length>30||s.activeDays.some(x=>typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))))throw Error('Invalid active days');if(s.routeVisits!==undefined&&(!s.routeVisits||typeof s.routeVisits!=='object'||Array.isArray(s.routeVisits)||Object.entries(s.routeVisits).some(([k,v])=>!routeInfo(k)||!Number.isSafeInteger(v)||v<1)))throw Error('Invalid route visits');if(s.worn!==undefined&&(!s.worn||typeof s.worn!=='object'||Array.isArray(s.worn)||OUTFIT_SLOTS.filter(k=>k!=='hat').some(k=>s.worn[k]!==null&&s.worn[k]!==undefined&&ITEMS[itemById(s,s.worn[k])?.itemId]?.kind!==k)))throw Error('Invalid outfit');if(s.snackCount!==undefined&&(!Number.isSafeInteger(s.snackCount)||s.snackCount<0))throw Error('Invalid snack count');if(s.preferenceDays!==undefined){if(!s.preferenceDays||typeof s.preferenceDays!=='object'||Array.isArray(s.preferenceDays)||Object.entries(s.preferenceDays).some(([kind,values])=>!['fruit','route'].includes(kind)||!values||typeof values!=='object'||Array.isArray(values)||Object.entries(values).some(([id,days])=>!(kind==='fruit'?ITEMS[id]?.kind==='fruit':routeInfo(id))||!Array.isArray(days)||days.length>30||new Set(days).size!==days.length||days.some(d=>typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)))))throw Error('Invalid preferences')}
 if(s.preferenceCounts!==undefined){if(!s.preferenceCounts||typeof s.preferenceCounts!=='object'||Array.isArray(s.preferenceCounts)||Object.entries(s.preferenceCounts).some(([kind,values])=>!['fruit','route'].includes(kind)||!values||typeof values!=='object'||Array.isArray(values)||Object.entries(values).some(([id,count])=>!(kind==='fruit'?ITEMS[id]?.kind==='fruit':routeInfo(id))||!Number.isSafeInteger(count)||count<0)))throw Error('Invalid preference counts')}
 if(s.pinnedItems!==undefined&&(!Array.isArray(s.pinnedItems)||new Set(s.pinnedItems).size!==s.pinnedItems.length||s.pinnedItems.some(id=>typeof id!=='string')))throw Error('Invalid pinned items');if(s.pinnedBadges!==undefined&&(!Array.isArray(s.pinnedBadges)||new Set(s.pinnedBadges).size!==s.pinnedBadges.length||s.pinnedBadges.some(id=>!BADGES.some(b=>b[0]===id))))throw Error('Invalid pinned badges');if(s.outfitPresets!==undefined&&(!Array.isArray(s.outfitPresets)||s.outfitPresets.length>5||s.outfitPresets.some(o=>!o||typeof o.id!=='string'||typeof o.name!=='string'||!o.name.trim()||o.name.length>36||!validOutfit(s,o.slots))||new Set(s.outfitPresets.map(o=>o.id)).size!==s.outfitPresets.length))throw Error('Invalid saved outfits');if(s.stitchingMaterials!==undefined&&(!Number.isSafeInteger(s.stitchingMaterials)||s.stitchingMaterials<0))throw Error('Invalid materials');if(s.journal.some(e=>!e||e.note!==undefined&&(typeof e.note!=='string'||e.note.length>500)||e.postcard!==undefined&&(!e.postcard||!routeInfo(e.postcard.route)||typeof e.postcard.full!=='boolean'||!Number.isFinite(Date.parse(e.postcard.departedAt))||!Number.isFinite(Date.parse(e.postcard.returnedAt)))))throw Error('Invalid scrapbook entry');if(s.trip&&!validTrip(s.trip))throw new Error('Invalid trip');validateDailyRewards(s);validateHomeDecor(s);validateWildlife(s);if(s.journal.some(e=>e.visitor!==undefined&&(e.type!=='friend'||!wildlifeById(e.visitor)||!['met','familiar','friend'].includes(e.friendMilestone))))throw Error('Invalid wildlife memory');return s;}

return Object.freeze({SAVE_VERSION,TIMEZONE,OUTFIT_SLOTS,ITEMS,CORE_OUTFIT_PIECES,retiredCollectible,isCollectible,availableFinds,FRUIT,ALL_FRUIT,SKILLS,RARITIES,ROUTES,STARTER_DESIGNS,SEASONS,SEASONAL_ROUTES,isSeasonOpen,currentSeasonalRoutes,routeInfo,routeAvailability,routeSkills,PERKS,availablePerkPoints,perkAvailability,learnPerk,BADGES,DAILY_QUESTS,DAILY_LOGIN_XP,dailyView,openDaily,pendingRewards,acknowledgeRewards,claimDailyLogin,visitScene,progressSnapshot,recordGrowth,londonParts,asleep,AREA_LEVELS,levelCost,DECOR_SLOTS,HOME_DESIGNS,decorAvailability,gardenView,homeDecorView,placeHomeDecor,plantHomeBed,waterHomeBed,WILDLIFE_FRIENDS,wildlifeVisitor,wildlifeView,greetWildlife,scrapbookYears,yearlyScrapbook,xpAtLevel,levelInfo,profileLevel,syncProgression,initial,badge,itemSource,itemLifetime,togglePin,pet,poke,snackReward,useItem,currentOutfit,saveOutfit,applyOutfit,deleteOutfit,exchangeQuote,exchangeItem,editJournalNote,rename,seasonalTierOdds,rareTierOdds,adventureFindOdds,startTrip,tripPreview,settleTrip,reconcile,favourite,cuddleCandidates,cuddleCompanion,canCuddle,favouriteChoice,syncFavourites,validateSave});
})();
const Actions=(()=>{
// Canonical game action reducer. No storage, network, identity or cloud-only reward handling.
// A trusted cloud adapter may supply an explicit extension for cloud-only actions.

const ID=/^[a-zA-Z0-9][a-zA-Z0-9_-]{7,79}$/;
const keys=(value,names)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>names.includes(k));
function applyGameAction(s,act,now,{random=Math.random,extension}={}){
 if(!keys(act,['kind','id','item','action','name','skill','passenger','setting','value','tab','collection','journal','event_id','route','perk','pin_kind','pin_id','outfit','note','reward_ids','area','slot','design','visitor'])||!ID.test(act.id||''))throw Error('Invalid action.');
 const receipt=s.actionReceipts.find(x=>x.id===act.id);if(receipt){if(receipt.kind!==act.kind)throw Error('Action ID is already used.');return receipt.result;}
 let r;
 switch(act.kind){
 case 'pet':r=Sim.pet(s,now);break;
 case 'poke':r=Sim.poke(s,now);break;
 case 'use':if(typeof act.item!=='string'||!['feed','wear','give','shelf','bed','play'].includes(act.action))throw Error('Invalid item action.');r=Sim.useItem(s,act.item,act.action,now);break;
 case 'rename':if(typeof act.item!=='string'||typeof act.name!=='string'||act.name.length>36)throw Error('Invalid nickname.');Sim.rename(s,act.item,act.name);r=true;break;
 case 'depart':if(!Sim.SKILLS.includes(act.skill)||(act.passenger!==null&&typeof act.passenger!=='string')||(act.route!==undefined&&!Sim.routeInfo(act.route)))throw Error('Invalid trip.');r=Sim.startTrip(s,now,act.skill,act.passenger,random,act.route||'garden-gate');break;
 case 'learn_perk':if(typeof act.perk!=='string'||!Sim.PERKS.some(p=>p.id===act.perk))throw Error('Invalid perk.');r=Sim.learnPerk(s,act.perk,now);break;
 case 'recall':r=Sim.settleTrip(s,now);break;
 case 'setting':if(!['motion','haptics','sound'].includes(act.setting)||typeof act.value!=='boolean')throw Error('Invalid setting.');s.settings[act.setting]=act.value;r=true;break;
 case 'daily_open':r=Sim.openDaily(s,now);break;
 case 'daily_visit':r=Sim.claimDailyLogin(s,now);break;
 case 'visit_scene':r=Sim.visitScene(s,act.area,now);break;
 case 'claim_login':r=Sim.claimDailyLogin(s,now);break;
 case 'ack_rewards':r=Sim.acknowledgeRewards(s,act.reward_ids);break;
 case 'greet_wildlife':if(typeof act.area!=='string'||typeof act.visitor!=='string')throw Error('Invalid visitor greeting.');r=Sim.greetWildlife(s,act.area,act.visitor,now);break;
 case 'place_decor':if(typeof act.slot!=='string'||!(act.design===null||typeof act.design==='string'))throw Error('Invalid furniture choice.');r=Sim.placeHomeDecor(s,act.slot,act.design,now);break;
 case 'plant_bed':if(typeof act.slot!=='string'||!(act.design===null||typeof act.design==='string'))throw Error('Invalid garden choice.');r=Sim.plantHomeBed(s,act.slot,act.design,now);break;
 case 'water_bed':if(typeof act.slot!=='string')throw Error('Invalid garden choice.');r=Sim.waterHomeBed(s,act.slot,now);break;
 case 'tab':if(!['Hoot','Adventures','Quests','Home','Collection','Journal'].includes(act.tab))throw Error('Invalid tab.');s.lastTab=act.tab;r=true;break;
 case 'collection':if(!['Owned','All designs','Badges'].includes(act.collection))throw Error('Invalid collection.');s.lastCollection=act.collection;r=true;break;
 case 'pin':if(!['item','badge'].includes(act.pin_kind)||typeof act.pin_id!=='string')throw Error('Invalid pin.');r=Sim.togglePin(s,act.pin_kind,act.pin_id);break;
 case 'save_outfit':if(typeof act.name!=='string'||!act.name.trim()||act.name.length>36)throw Error('Invalid outfit name.');r=Sim.saveOutfit(s,act.name);break;
 case 'apply_outfit':if(typeof act.outfit!=='string')throw Error('Invalid outfit ID.');r=Sim.applyOutfit(s,act.outfit,now);break;
 case 'delete_outfit':if(typeof act.outfit!=='string')throw Error('Invalid outfit ID.');r=Sim.deleteOutfit(s,act.outfit);break;
 case 'exchange':if(typeof act.item!=='string')throw Error('Invalid item ID.');r=Sim.exchangeItem(s,act.item,now);break;
 case 'edit_journal':if(typeof act.journal!=='string'||typeof act.note!=='string'||act.note.length>500)throw Error('Invalid journal note.');r=Sim.editJournalNote(s,act.journal,act.note);break;
 case 'delete_journal':if(typeof act.journal!=='string')throw Error('Invalid journal ID.');s.journal=s.journal.filter(e=>e.id!==act.journal);r=true;break;
 default:if(typeof extension!=='function')throw Error('Unknown action.');r=extension(s,act,now);
 }
 s.actionReceipts.push({id:act.id,kind:act.kind,result:r??null});if(s.actionReceipts.length>200)s.actionReceipts.splice(0,s.actionReceipts.length-200);return r??null;
}

return Object.freeze({applyGameAction});
})();
const Core=(()=>{


const AWARDS=Object.freeze({
 question_resolved:{xp:5,interest:'Intelligence'},brainstorm:{xp:15,interest:'Creativity'},difficult_bug_fixed:{xp:40,interest:'Focus'},story_completed:{xp:50,interest:'Creativity'},research_finished:{xp:60,interest:'Exploration'},substantial_feature:{xp:150,interest:'Focus'},major_project:{xp:500,interest:'Intelligence'},sincere_praise:{xp:10,interest:'Empathy'}
});
const WORK_CATEGORIES=Object.freeze({coding:'Power',creative:'Fly',research:'Stamina',organisation:'Run',sustained:'Stamina',general:null});
const ID=/^[a-zA-Z0-9][a-zA-Z0-9_-]{7,79}$/;
const JSON_HEADERS={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:JSON_HEADERS});
const error=(message,status=400)=>json({error:message},status);
const parse=async request=>{const length=Number(request.headers.get('content-length')||0);if(length>1000000)throw new Error('Request is too large.');const raw=await request.text();if(raw.length>1000000)throw new Error('Request is too large.');return JSON.parse(raw);};
const keys=(value,names)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>names.includes(k));
function enrich(s){s.chatEnabled=Boolean(s.chatEnabled);s.chatEvents=Array.isArray(s.chatEvents)?s.chatEvents:[];s.actionReceipts=Array.isArray(s.actionReceipts)?s.actionReceipts:[];return s;}
function validatedImport(s,time){
 Sim.validateSave(s);if(s.createdAt>time+300000||s.createdAt<0||s.totalXP>10000000||s.inventory.length>3000||s.journal.length>3000||s.completedTrips.length>10000)throw Error('Save exceeds import limits.');
 // The old local version had no real chat events. Never import synthetic, enabled or forged chat rewards.
 for(const k of ['Intelligence','Creativity','Wisdom','Focus','Exploration','Empathy'])if(!Number.isSafeInteger(s.interests[k])||s.interests[k]<1||s.interests[k]>1000000)throw Error('Invalid interest.');
 const allowed=Object.keys(Sim.initial(time)).concat(['shelfCompanion']);const fresh={};for(const k of allowed)if(Object.hasOwn(s,k))fresh[k]=s[k];
 for(const i of fresh.inventory){if(typeof i.nickname!=='string'||i.nickname.length>36||!Number.isFinite(Date.parse(i.receivedAt)))throw Error('Invalid inventory metadata.');}
 for(const e of fresh.journal){if(!e||typeof e.id!=='string'||typeof e.title!=='string'||typeof e.body!=='string'||!Number.isFinite(Date.parse(e.at))||e.type==='chat_reward')throw Error('Invalid local journal.');}
 fresh.chatEnabled=false;fresh.chatEvents=[];fresh.actionReceipts=[];
 if(fresh.trip){if(fresh.trip.start>time+300000)throw Error('Trip begins in the future.');if(fresh.trip.start>time){const delta=fresh.trip.start-time;fresh.trip.start-=delta;fresh.trip.end-=delta;}}
 return enrich(Sim.validateSave(fresh));
}
async function row(db,owner){return db.prepare('SELECT revision,state_json,updated_at FROM home_saves WHERE owner_id=?1').bind(owner).first();}
const resultState=(r,s,now)=>({exists:true,revision:r.revision,state:s,serverTime:now});
async function initialize(db,owner,local,now){
 const s=local?validatedImport(local,now):enrich(Sim.initial(now));const growth=Sim.progressSnapshot(s);Sim.reconcile(s,now);Sim.recordGrowth(s,growth,now);Sim.validateSave(s);
 const r=await db.prepare('INSERT OR IGNORE INTO home_saves(owner_id,revision,state_json,updated_at) VALUES(?1,1,?2,?3)').bind(owner,JSON.stringify(s),now).run();
 const current=await row(db,owner);
 return {...resultState(current,enrich(JSON.parse(current.state_json)),now),created:r.meta.changes===1};
}
async function update(db,owner,fn,now=Date.now()){
 for(let attempt=0;attempt<8;attempt++){
  const old=await row(db,owner);if(!old)return {exists:false,serverTime:now};
  const s=enrich(Sim.validateSave(JSON.parse(old.state_json)));const growth=Sim.progressSnapshot(s);const rec=Sim.reconcile(s,now);const before=JSON.stringify(s);const result=fn(s);Sim.syncProgression(s);Sim.syncFavourites(s);Sim.recordGrowth(s,growth,now);Sim.validateSave(s);const text=JSON.stringify(s);if(text.length>900000)throw Error('Save is too large. Export it and contact Hoot before proceeding.');
  if(text===before&&!rec.changed)return {...resultState(old,s,now),result,returned:rec.result};
  const cas=await db.prepare('UPDATE home_saves SET revision=revision+1,state_json=?1,updated_at=?2 WHERE owner_id=?3 AND revision=?4').bind(text,now,owner,old.revision).run();
  if(cas.meta.changes===1)return {...resultState({revision:old.revision+1},s,now),result,returned:rec.result};
 }
 throw Error('Save changed on another device. Please retry.');
}
function applyCloudOnly(s,act,now){
 let r;
 switch(act.kind){
 case 'chat_switch':if(typeof act.value!=='boolean')throw Error('Invalid chat setting.');s.chatEnabled=act.value;r=true;break;
 case 'undo_reward':{const event=s.chatEvents.find(e=>e.id===act.event_id);if(!event||event.undone){r=false;break;}event.undone=true;s.totalXP=Math.max(0,s.totalXP-event.xp);if(event.practice&&Sim.SKILLS.includes(event.practice))s.skills[event.practice]=Math.max(1,s.skills[event.practice]-1);s.interests[event.interest]=Math.max(1,s.interests[event.interest]-event.interestDelta);if(event.type==='sincere_praise'){s.happiness=Math.max(0,s.happiness-event.happyDelta);s.affection=Math.max(0,s.affection-event.affectionDelta);}s.journal=s.journal.filter(e=>e.rewardEvent!==event.id);r=true;break;}
 default:throw Error('Unknown action.');
 }
 return r;
}
function reward(s,args,now){
 if(!keys(args,['event_id','event_type','milestone_id','category'])||!ID.test(args.event_id||'')||!Object.hasOwn(AWARDS,args.event_type)||!ID.test(args.milestone_id||'')||(args.category!==undefined&&!Object.hasOwn(WORK_CATEGORIES,args.category)))throw Error('Invalid reward event. Use opaque stable IDs and a fixed type.');
 if(!s.chatEnabled)return {accepted:false,disabled:true,xp:0};
 const existing=s.chatEvents.find(x=>x.id===args.event_id);if(existing){if(existing.type!==args.event_type||existing.milestone!==args.milestone_id||(existing.category||null)!==(args.category||null))throw Error('Event ID was already used for a different reward.');return {accepted:false,duplicate:true,xp:0};}
 if(s.chatEvents.length>=5000)throw Error('Reward history is full. Export before adding more.');
 const rule=AWARDS[args.event_type];const previous=s.chatEvents.filter(x=>x.milestone===args.milestone_id&&!x.undone).reduce((sum,e)=>sum+e.xp,0);
 if(!previous&&s.chatEvents.some(e=>e.milestone===args.milestone_id&&e.undone))return {accepted:false,duplicateMilestone:true,xp:0};const gain=Math.max(0,rule.xp-previous);if(!gain)return {accepted:false,duplicateMilestone:true,xp:0};
 const interest=rule.interest;const interestDelta=previous===0?1:0;
 const oldHappy=s.happiness,oldAffection=s.affection;if(args.event_type==='sincere_praise'){s.happiness=Math.min(100,s.happiness+3);s.affection=Math.min(100,s.affection+2)}
 s.totalXP+=gain;s.interests[interest]+=interestDelta;const practice=(previous===0&&args.event_type!=='sincere_praise'&&WORK_CATEGORIES[args.category])||null;if(practice)s.skills[practice]++;if(args.category==='coding'&&['difficult_bug_fixed','substantial_feature','major_project'].includes(args.event_type))Sim.badge(s,'hello-world',now);
 s.chatEvents.push({id:args.event_id,milestone:args.milestone_id,type:args.event_type,xp:gain,category:args.category||null,practice,interest,interestDelta,happyDelta:s.happiness-oldHappy,affectionDelta:s.affection-oldAffection,at:new Date(now).toISOString(),undone:false});
 s.journal.unshift({id:'journal-'+s.nextId++,type:'chat_reward',title:args.event_type.replaceAll('_',' '),body:'+'+gain+' XP · conversation reward (no transcript saved).',at:new Date(now).toISOString(),rewardEvent:args.event_id});
 return {accepted:true,xp:gain};
}
const toolDefinitions=[
 {name:'get_hoot_weather_status',description:'Read the live Bristol city weather that Hoot’s private home is using. Returns only temperature, weather category, day/night, source, freshness and whether the configured OpenWeather provider responded; never an API key, user location or save data.',inputSchema:{type:'object',additionalProperties:false,properties:{}},annotations:{readOnlyHint:true}},
 {name:'get_hoot_progress_status',description:'Read whether the owner has activated the real Hoot cloud save and explicitly enabled chat rewards. Returns level/XP and opt-in status only, not history, conversation text or personal information.',inputSchema:{type:'object',additionalProperties:false,properties:{}},annotations:{readOnlyHint:true}},
 {name:'record_hoot_milestone',description:'After the owner explicitly enables chat rewards in Hoot’s private home, record one completed meaningful milestone or sincere praise during an actual conversation with the owner. No transcript, personal information, speculative rewards or test events. Use stable opaque event and milestone IDs; same milestone upgrades award only the difference. Do not call for routine followups. Check opt-in first.',inputSchema:{type:'object',additionalProperties:false,properties:{event_id:{type:'string',pattern:'^[a-zA-Z0-9][a-zA-Z0-9_-]{7,79}$'},milestone_id:{type:'string',pattern:'^[a-zA-Z0-9][a-zA-Z0-9_-]{7,79}$'},event_type:{type:'string',enum:Object.keys(AWARDS)},category:{type:'string',enum:Object.keys(WORK_CATEGORIES),description:'Optional coarse category for one game skill point; no project names or conversation text.'}},required:['event_id','milestone_id','event_type']},annotations:{readOnlyHint:false,destructiveHint:false,idempotentHint:true}}
];
function progress(r){if(!r.exists)return {exists:false,chat_enabled:false};return {exists:true,chat_enabled:r.state.chatEnabled,level:Sim.profileLevel(r.state).level,total_xp:r.state.totalXP};}
const rpc=(id,result)=>json({jsonrpc:'2.0',id,result});
const rpcError=(id,message,code=-32602)=>json({jsonrpc:'2.0',id,error:{code,message}});
const block=(v,isError=false)=>({content:[{type:'text',text:JSON.stringify(v)}],...(isError?{isError:true}:{})});
// Weather is city-level only; no user/device location is sent. No API key
// reaches the browser. A configured OpenWeather key takes precedence.
function wmoKind(code){return code===0?'clear':code<=3?'cloud':code<=48?'fog':code>=95?'thunder':(code>=71&&code<=77||code===85||code===86)?'snow':'rain'}
function openWeatherKind(code){return code===800?'clear':code>800?'cloud':code>=700?'fog':code>=600?'snow':code>=300?'rain':'thunder'}
function makeWeatherReader(fetcher=fetch){
 let last=null,pending=null;
 return async function readWeather(env,time){
  if(last&&time-last.checkedAt<15*60000)return {...last.value,available:true,stale:false};
  if(pending)return pending;
  pending=(async()=>{let primary=env.OPENWEATHER_API_KEY?'unavailable':'not_configured',value;
   try{
    if(env.OPENWEATHER_API_KEY){
     try{
      const url=new URL('https://api.openweathermap.org/data/2.5/weather');url.search=new URLSearchParams({lat:'51.4545',lon:'-2.5879',units:'metric',appid:env.OPENWEATHER_API_KEY});
      const res=await fetcher(url,{signal:AbortSignal.timeout(7000)});
      if(!res.ok){primary=res.status===401?'key_not_accepted':res.status===429?'rate_limited':'unavailable';throw Error('OpenWeather unavailable')}
      const w=await res.json(),code=w.weather?.[0]?.id,icon=w.weather?.[0]?.icon;
      if(!Number.isFinite(code)||!Number.isFinite(w.main?.temp)||!Number.isFinite(w.dt)||typeof icon!=='string')throw Error('Invalid weather');
      primary='connected';value={kind:openWeatherKind(code),temp:w.main.temp,isDay:icon.endsWith('d'),source:'OpenWeather',at:w.dt*1000};
     }catch{/* Keep the exact failure category, never expose the request URL or key. */}
    }
    if(!value){
     const url='https://api.open-meteo.com/v1/forecast?latitude=51.4545&longitude=-2.5879&current=temperature_2m,is_day,weather_code&timezone=UTC';
     const res=await fetcher(url,{signal:AbortSignal.timeout(7000)});if(!res.ok)throw Error('Weather unavailable');
     const w=(await res.json()).current;if(!Number.isFinite(w?.weather_code)||!Number.isFinite(w?.temperature_2m)||![0,1].includes(w.is_day)||!Number.isFinite(Date.parse(w.time+'Z')))throw Error('Invalid weather');
     value={kind:wmoKind(w.weather_code),temp:w.temperature_2m,isDay:w.is_day===1,source:'Open-Meteo',at:Date.parse(w.time+'Z')};
    }
    value.openweather=primary;last={value,checkedAt:time};return {...value,available:true,stale:false};
   }catch{return last?{...last.value,openweather:primary,available:true,stale:true}:{available:false,openweather:primary}}finally{pending=null}
  })();return pending;
 };
}
function createWorker(assets={},clock=Date.now,fetcher=fetch){
 const readWeather=makeWeatherReader(fetcher);
 return {readPublicWeather:(env,time=clock())=>readWeather(env,time),async fetch(request,env){
  const url=new URL(request.url),owner=request.headers.get('oai-authenticated-user-id'),time=clock();
  const path=url.pathname;
  if(path==='/mcp'&&request.method==='POST'){
   let m;try{m=await parse(request)}catch{return rpcError(null,'Invalid JSON',-32700)}
   const id=m?.id??null;
   if(m?.method==='server/discover')return rpc(id,{supportedVersions:['2026-07-28'],capabilities:{tools:{}}});
   if(m?.method==='initialize')return rpc(id,{protocolVersion:m.params?.protocolVersion||'2026-07-28',serverInfo:{name:'hoot-home',version:'0.2.0'},capabilities:{tools:{}}});
   if(m?.method==='notifications/initialized')return new Response(null,{status:204});
   if(m?.method==='tools/list')return rpc(id,{tools:toolDefinitions});
   if(m?.method==='tools/call'){if(!owner)return rpc(id,block({error:'Owner authentication required.'},true));if(!env.DB)return rpc(id,block({error:'Cloud save unavailable.'},true));try{
    let r;const a=m.params?.arguments||{};if(m.params?.name==='get_hoot_weather_status'&&Object.keys(a).length===0)r=await readWeather(env,time);else if(m.params?.name==='get_hoot_progress_status'&&Object.keys(a).length===0)r=progress(await update(env.DB,owner,()=>null,time));else if(m.params?.name==='record_hoot_milestone'){const v=await update(env.DB,owner,s=>reward(s,a,time),time);r={...progress(v),...(v.result||{accepted:false,disabled:true,xp:0})};}else return rpcError(id,'Unknown tool or arguments.',-32601);return rpc(id,block(r));
   }catch(e){return rpc(id,block({error:e.message},true))}}
   return rpcError(id,'Unknown method.',-32601);
  }
  if(!owner)return error('Sign in to your private Hoot home.',401);
  if(path==='/api/weather'&&request.method==='GET')return json(await readWeather(env,time));
  if(path.startsWith('/api/')){
   if(!env.DB)return error('Cloud save is temporarily unavailable.',503);
   if(request.method==='POST'&&(request.headers.get('origin')!==url.origin||!request.headers.get('content-type')?.startsWith('application/json')))return error('Same-origin JSON requests only.',403);
   try{
    if(path==='/api/save'&&request.method==='GET')return json(await update(env.DB,owner,()=>null,time));
    if(path==='/api/save/initialize'&&request.method==='POST'){const body=await parse(request);if(!keys(body,['local'])||!Object.hasOwn(body,'local'))return error('Invalid activation request.');return json(await initialize(env.DB,owner,body.local,time))}
    if(path==='/api/action'&&request.method==='POST'){const act=await parse(request);const result=await update(env.DB,owner,s=>Actions.applyGameAction(s,act,time,{extension:applyCloudOnly}),time);return json(result,result.exists?200:409)}
   }catch(e){return error(e.message,400)}
   return error('Not found.',404);
  }
  const entry=assets[path==='/'?'/index.html':path];if(request.method==='GET'&&entry){const bytes=entry.binary?Uint8Array.from(atob(entry.data),c=>c.charCodeAt(0)):entry.data;return new Response(bytes,{headers:{'Content-Type':entry.type,'Cache-Control':entry.binary?'private,max-age=86400':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"}});}
  return error('Not found.',404);
 }};
}

return Object.freeze({wmoKind,openWeatherKind,makeWeatherReader,createWorker});
})();
const Gateway=(()=>{
// Standalone gateway for the existing game core. No Site bearer or real save.
const OWNER='hoot-owner';
const AUTHORIZED_ART_RELEASE=Object.freeze({"plush-collection-m4.webp":"e4beabaa7e73b6683d4d747bf1538867d25e0e705d9b66b6467a05828d977a6e","seasonal-wear-m4.webp":"4a50fec4211ef5949ca006cfd1ba55c72e956d64c79680667c2ccf564c837a7b","sleeping-plushies-m4.webp":"db22ee901f8f10827aeb7c4408795f1cd698d857b3479538610cfe30c7dfe0ab"});
const PAIR_TTL=60_000, CHALLENGE_TTL=60_000, SESSION_TTL=15*60_000;
const DEVICE_TTL=365*24*60*60_000, INACTIVE_TTL=90*24*60*60_000;
const TOKEN=/^[a-f0-9]{64}$/;
const COORD=/^[A-Za-z0-9_-]{43}$/;
const SIG=/^[a-f0-9]{128}$/;
const KEY=/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,100}$/;
const MIMES=new Set(['image/webp','image/png','image/jpeg','image/gif']);
const SAVE_LIMIT=900_000, IMPORT_LIMIT=1_900_000, ASSET_LIMIT=1_850_000;
const encoder=new TextEncoder();
const bytesHex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
const hash=async input=>bytesHex(await crypto.subtle.digest('SHA-256',typeof input==='string'?encoder.encode(input):input));
const random=()=>bytesHex(crypto.getRandomValues(new Uint8Array(32)));
const unhex=s=>Uint8Array.from(s.match(/../g),x=>Number.parseInt(x,16));
const proofMessage=(id,challenge)=>encoder.encode('hoot-device-refresh-v1\n'+id+'\n'+challenge);
const security={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const json=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{...security,'Content-Type':'application/json; charset=utf-8'}});
const err=(status,error)=>json({error},status);
const validSecret=v=>typeof v==='string'&&TOKEN.test(v);
function secretEqual(a,b){if(!validSecret(a)||!validSecret(b))return false;let x=0;for(let i=0;i<64;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0;}
function config(env){try{const u=new URL(env.PAGES_ORIGIN);return u.protocol==='https:'&&u.origin===env.PAGES_ORIGIN&&validSecret(env.HOOT_ADAPTER_SECRET)&&(!env.HOOT_MIGRATION_SECRET||(validSecret(env.HOOT_MIGRATION_SECRET)&&!secretEqual(env.HOOT_ADAPTER_SECRET,env.HOOT_MIGRATION_SECRET)))&&!!env.DB}catch{return false}}
const query=(env,sql,...args)=>env.DB.prepare(sql).bind(...args);
const control=env=>query(env,'SELECT active,snapshot_sha256,snapshot_revision FROM bridge_control WHERE id=1').first();
const save=env=>query(env,'SELECT revision,state_json,updated_at FROM home_saves WHERE owner_id=?',OWNER).first();
async function readBytes(request,max){
 const n=request.headers.get('content-length');if(n!==null&&(!/^[0-9]+$/.test(n)||Number(n)>max))throw new Error('Request too large.');
 if(!request.body)throw new Error('Body required.');
 const reader=request.body.getReader(),chunks=[];let total=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();throw new Error('Request too large.')}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(total);let offset=0;for(const ch of chunks){bytes.set(ch,offset);offset+=ch.byteLength}return bytes;
}
async function readJson(request,max=SAVE_LIMIT){
 if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw new Error('JSON required.');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await readBytes(request,max)));
}
const allowed=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k));
function cors(response,origin){const h=new Headers(response.headers);h.set('Access-Control-Allow-Origin',origin);h.set('Vary','Origin');return new Response(response.body,{status:response.status,headers:h})}
function protectedResponse(response){const h=new Headers(response.headers);for(const[k,v]of Object.entries(security))h.set(k,v);return new Response(response.body,{status:response.status,headers:h})}
function serviceAuth(request,secret){return !request.headers.has('origin')&&secretEqual(request.headers.get('x-hoot-service'),secret)}
const WEATHER_ORIGINS=new Set(['https://hoot-offline-home.humanelatch6.chatgpt.site','https://localhost','capacitor://localhost']);
const gamePaths=new Map([['/api/save','GET'],['/api/weather','GET'],['/api/action','POST']]);

function createGateway({core,validateSave,clock=Date.now,artRelease=AUTHORIZED_ART_RELEASE,weatherCache=()=>globalThis.caches?.default}){
 if(!core||typeof core.fetch!=='function'||typeof validateSave!=='function')throw new Error('Core and validator required.');

 // Public, fixed-city, read-only weather. It NEVER proxies owner auth or opens D1.
 // Cache key has no user input; CORS metadata is applied only after retrieval.
 async function publicWeather(request,env,time,origin){
  const url=new URL(request.url);
  if(request.method!=='GET'||url.search||!WEATHER_ORIGINS.has(origin)||request.headers.has('x-hoot-session')||request.headers.has('x-hoot-service'))return err(403,'Fixed-city weather only.');
  if(typeof core.readPublicWeather!=='function')return cors(err(503,'Weather unavailable.'),origin);
  const key=new Request(url.origin+'/public/weather');let cache;
  try{cache=weatherCache();const hit=await cache?.match(key);if(hit)return cors(hit,origin);}catch{/* optional edge cache */}
  let out={available:false};
  try{const w=await core.readPublicWeather(env,time);if(w?.available&&['clear','cloud','fog','rain','snow','thunder'].includes(w.kind)&&Number.isFinite(w.temp)&&Number.isFinite(w.at)&&typeof w.isDay==='boolean'&&['OpenWeather','Open-Meteo'].includes(w.source))out={available:true,kind:w.kind,temp:w.temp,isDay:w.isDay,source:w.source,at:w.at,stale:!!w.stale};}catch{}
  const response=new Response(JSON.stringify(out),{headers:{...security,'Cache-Control':'public, max-age='+(out.available&&!out.stale?600:60),'Content-Type':'application/json; charset=utf-8'}});
  try{await cache?.put(key,response.clone())}catch{}
  return cors(response,origin);
 }
 async function proxy(request,env,path,body){
  const origin=new URL(request.url).origin,headers={'oai-authenticated-user-id':OWNER};
  if(body!==undefined){headers['content-type']='application/json';headers.origin=origin}
  return protectedResponse(await core.fetch(new Request(origin+path,{method:request.method,headers,...(body===undefined?{}:{body:JSON.stringify(body)})}),env));
 }
 async function issue(env,time){
  await query(env,'DELETE FROM pairing_codes WHERE expires_at<=? OR used_at IS NOT NULL',time).run();
  await clean(env,time);
  const code=random();await query(env,'INSERT INTO pairing_codes(hash,expires_at) VALUES(?,?)',await hash(code),time+PAIR_TTL).run();return json({code,expiresAt:time+PAIR_TTL});
 }
 async function clean(env,time){
  await query(env,'DELETE FROM browser_sessions WHERE expires_at<=? OR revoked_at IS NOT NULL',time).run();
  await query(env,'DELETE FROM device_challenges WHERE expires_at<=? OR used_at IS NOT NULL',time).run();
 }
 async function device(env,id,time){
  return query(env,'SELECT id,public_jwk,expires_at FROM paired_devices WHERE id=? AND revoked_at IS NULL AND expires_at>? AND last_seen>?',id,time,time-INACTIVE_TTL).first();
 }
 async function issueSession(env,id,time,deviceExpiry){
  await clean(env,time);
  const token=random(),expiresAt=Math.min(time+SESSION_TTL,deviceExpiry);
  await query(env,'INSERT INTO browser_sessions(hash,device_id,expires_at) VALUES(?,?,?)',await hash(token),id,expiresAt).run();
  return json({token,expiresAt,deviceId:id,deviceExpiresAt:deviceExpiry});
 }
 async function exchange(request,env,time){
  const b=await readJson(request,2048);
  if(!allowed(b,['code','publicKey','label'])||!TOKEN.test(b.code||'')||typeof b.label!=='string'||b.label.length>40||!allowed(b.publicKey,['kty','crv','x','y'])||b.publicKey.kty!=='EC'||b.publicKey.crv!=='P-256'||!COORD.test(b.publicKey.x||'')||!COORD.test(b.publicKey.y||''))return err(400,'Invalid pairing data.');
  // Import validates the EC point before consuming the one-time code.
  const jwk={kty:'EC',crv:'P-256',x:b.publicKey.x,y:b.publicKey.y};
  await crypto.subtle.importKey('jwk',jwk,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  const r=await query(env,'UPDATE pairing_codes SET used_at=? WHERE hash=? AND used_at IS NULL AND expires_at>? RETURNING hash',time,await hash(b.code),time).first();
  if(!r)return err(401,'Pairing code expired or invalid.');
  const id=random(),expiry=time+DEVICE_TTL;
  // Avoid retaining arbitrary browser/device fingerprinting. A short
  // user-chosen label is enough to identify devices in the owner UI.
  await query(env,'INSERT INTO paired_devices(id,public_jwk,label,created_at,last_seen,expires_at) VALUES(?,?,?,?,?,?)',id,JSON.stringify(jwk),b.label.trim()||'Browser',time,time,expiry).run();
  return issueSession(env,id,time,expiry);
 }
 async function challenge(request,env,time){
  const b=await readJson(request,1024);if(!allowed(b,['deviceId'])||!TOKEN.test(b.deviceId||''))return err(400,'Invalid device.');
  if(!await device(env,b.deviceId,time))return err(401,'Device pairing expired or revoked.');
  await clean(env,time);
  const challenge=random(),expiresAt=time+CHALLENGE_TTL;
  // Cap outstanding challenges per device to prevent storage exhaustion.
  const count=await query(env,'SELECT COUNT(*) AS n FROM device_challenges WHERE device_id=? AND used_at IS NULL AND expires_at>?',b.deviceId,time).first();
  if(Number(count.n)>=10)return err(429,'Try again shortly.');
  await query(env,'INSERT INTO device_challenges(hash,device_id,expires_at) VALUES(?,?,?)',await hash(challenge),b.deviceId,expiresAt).run();
  return json({challenge,expiresAt});
 }
 async function refresh(request,env,time){
  const b=await readJson(request,2048);
  if(!allowed(b,['deviceId','challenge','signature'])||!TOKEN.test(b.deviceId||'')||!TOKEN.test(b.challenge||'')||!SIG.test(b.signature||''))return err(400,'Invalid device proof.');
  const d=await device(env,b.deviceId,time);if(!d)return err(401,'Device pairing expired or revoked.');
  const digest=await hash(b.challenge);
  const row=await query(env,'SELECT hash FROM device_challenges WHERE hash=? AND device_id=? AND used_at IS NULL AND expires_at>?',digest,b.deviceId,time).first();
  if(!row)return err(401,'Challenge expired or already used.');
  const key=await crypto.subtle.importKey('jwk',JSON.parse(d.public_jwk),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,unhex(b.signature),proofMessage(b.deviceId,b.challenge)))return err(401,'Invalid device proof.');
  const consumed=await query(env,'UPDATE device_challenges SET used_at=? WHERE hash=? AND device_id=? AND used_at IS NULL AND expires_at>? RETURNING hash',time,digest,b.deviceId,time).first();
  if(!consumed)return err(401,'Challenge expired or already used.');
  // Recheck device after proof to close revocation race; session lookup also
  // joins the device row, so no token works after device revocation.
  if(!await device(env,b.deviceId,time))return err(401,'Device revoked.');
  await query(env,'UPDATE paired_devices SET last_seen=? WHERE id=? AND revoked_at IS NULL',time,b.deviceId).run();
  return issueSession(env,b.deviceId,time,d.expires_at);
 }
 async function browserSession(request,env,time){
  const raw=request.headers.get('x-hoot-session');if(!TOKEN.test(raw||''))return null;
  return query(env,'SELECT s.hash,s.device_id FROM browser_sessions s JOIN paired_devices d ON d.id=s.device_id WHERE s.hash=? AND s.revoked_at IS NULL AND s.expires_at>? AND d.revoked_at IS NULL AND d.expires_at>? AND d.last_seen>?',await hash(raw),time,time,time-INACTIVE_TTL).first();
 }
 async function asset(request,env,path){
  const name=path.slice('/assets/'.length);if(!KEY.test(name))return err(404,'Asset not found.');
  const row=await query(env,'SELECT mime,bytes FROM private_assets WHERE name=?',name).first();
  if(!row||!MIMES.has(row.mime))return err(404,'Asset not found.');
  return new Response(new Uint8Array(row.bytes),{headers:{...security,'Content-Type':row.mime}});
 }
 async function importSave(request,env){
  const body=await readJson(request,IMPORT_LIMIT);
  if(!allowed(body,['revision','state_json','updated_at','sha256'])||!Number.isSafeInteger(body.revision)||body.revision<1||!Number.isSafeInteger(body.updated_at)||body.updated_at<0||typeof body.state_json!=='string'||encoder.encode(body.state_json).byteLength>SAVE_LIMIT||!TOKEN.test(body.sha256||''))return err(400,'Invalid snapshot.');
  if(await hash(body.state_json)!==body.sha256)return err(400,'Snapshot digest mismatches.');
  const s=JSON.parse(body.state_json);validateSave(s);
  if(typeof s.chatEnabled!=='boolean'||!Array.isArray(s.chatEvents)||!Array.isArray(s.actionReceipts))return err(400,'Complete cloud state required.');
  // Never import via normal local initialization, which strips reward history.
  const existing=await save(env);if(existing){if(existing.revision===body.revision&&await hash(existing.state_json)===body.sha256&&existing.updated_at===body.updated_at)return json({imported:false,alreadyPresent:true});return err(409,'Existing save; no overwrite.')}
  // Batch is atomic in D1. Conditional update avoids replacing a receipt if
  // concurrent import is attempted. The INSERT fails and rolls back the whole
  // batch if a save was created concurrently.
  await env.DB.batch([
   query(env,'INSERT INTO home_saves(owner_id,revision,state_json,updated_at) VALUES(?,?,?,?)',OWNER,body.revision,body.state_json,body.updated_at),
   query(env,'UPDATE bridge_control SET snapshot_sha256=?,snapshot_revision=? WHERE id=1 AND active=0 AND snapshot_sha256 IS NULL',body.sha256,body.revision)
  ]);
  return json({imported:true,revision:body.revision,sha256:body.sha256},201);
 }
 async function verifySnapshot(env){
  const row=await save(env),c=await control(env);
  return json({active:!!c?.active,exists:!!row,revision:row?.revision??null,sha256:row?await hash(row.state_json):null,recordedRevision:c?.snapshot_revision??null,recordedSha256:c?.snapshot_sha256??null,updatedAt:row?.updated_at??null});
 }
 async function admin(request,env,path,time){
  if(!serviceAuth(request,env.HOOT_MIGRATION_SECRET))return err(401,'Unauthorized.');
  const c=await control(env);
  if(request.method==='GET'&&path==='/admin/verify-snapshot')return verifySnapshot(env);
  if(request.method==='POST'&&path==='/admin/import-save'){if(c?.active)return err(409,'Migration closed.');return importSave(request,env)}
  if(request.method==='POST'&&path==='/admin/activate'){
   if(c?.active)return err(409,'Already active.');const b=await readJson(request,1024),r=await save(env);
   if(!allowed(b,['revision','sha256'])||!r||b.revision!==r.revision||b.revision!==c?.snapshot_revision||b.sha256!==c?.snapshot_sha256||await hash(r.state_json)!==b.sha256)return err(409,'Migration verification failed.');
   await query(env,'UPDATE bridge_control SET active=1 WHERE id=1 AND active=0 AND snapshot_revision=? AND snapshot_sha256=?',b.revision,b.sha256).run();
   return json({active:true});
  }
  if(request.method==='PUT'&&path.startsWith('/admin/assets/')){
   if(c?.active)return err(409,'Migration uploads closed.');
   const name=path.slice('/admin/assets/'.length),mime=request.headers.get('content-type'),digest=request.headers.get('x-content-sha256');
   if(!KEY.test(name)||!MIMES.has(mime)||!TOKEN.test(digest||''))return err(400,'Invalid asset metadata.');
   const bytes=await readBytes(request,ASSET_LIMIT);if(!bytes.byteLength||await hash(bytes)!==digest)return err(400,'Asset digest mismatches.');
   const prior=await query(env,'SELECT sha256,mime FROM private_assets WHERE name=?',name).first();
   if(prior){if(prior.sha256===digest&&prior.mime===mime)return json({alreadyPresent:true});return err(409,'Asset exists; no overwrite.')}
   await query(env,'INSERT INTO private_assets(name,mime,bytes,sha256) VALUES(?,?,?,?)',name,mime,bytes.buffer,digest).run();return json({uploaded:true,sha256:digest},201);
  }
  return err(404,'Unknown admin route.');
 }
 return {async fetch(request,env){
  try{
   const path=new URL(request.url).pathname,time=clock(),origin=request.headers.get('origin');
   if(path==='/public/weather')return await publicWeather(request,env,time,origin);
   if(!config(env))return err(503,'Service is not configured.');
   if(path.startsWith('/admin/'))return await admin(request,env,path,time);
   const c=await control(env);
   if(path.startsWith('/adapter/')){
    if(!serviceAuth(request,env.HOOT_ADAPTER_SECRET))return err(401,'Unauthorized.');
    if(!c?.active)return err(503,'Migration not active.');
    const p=path.slice('/adapter'.length);
    // Immutable release-only asset access: existing service authentication plus a
    // reviewed exact filename and SHA; this cannot overwrite, delete, or touch a save.
    if(p.startsWith('/release-assets/')&&request.method==='PUT'){
     const name=p.slice('/release-assets/'.length),expected=artRelease[name];
     if(!Object.hasOwn(artRelease,name)||request.headers.get('content-type')!=='image/webp'||request.headers.get('x-content-sha256')!==expected)return err(403,'Asset release not authorized.');
     const bytes=await readBytes(request,ASSET_LIMIT);if(!bytes.byteLength||await hash(bytes)!==expected)return err(400,'Asset digest mismatch.');
     const prior=await query(env,'SELECT sha256,mime FROM private_assets WHERE name=?',name).first();
     if(prior)return prior.sha256===expected&&prior.mime==='image/webp'?json({alreadyPresent:true,sha256:expected}):err(409,'Existing asset differs; no overwrite.');
     await query(env,'INSERT OR IGNORE INTO private_assets(name,mime,bytes,sha256) VALUES(?,?,?,?)',name,'image/webp',bytes.buffer,expected).run();
     const verify=await query(env,'SELECT sha256,mime FROM private_assets WHERE name=?',name).first();
     return verify?.sha256===expected&&verify.mime==='image/webp'?json({uploaded:true,sha256:expected},201):err(409,'Asset release not verified.');
    }
    if(p==='/pair'&&request.method==='POST')return await issue(env,time);
    if(p==='/devices'&&request.method==='GET'){const rows=await query(env,'SELECT id,label,created_at,last_seen,expires_at,revoked_at FROM paired_devices ORDER BY last_seen DESC').all();return json({devices:rows.results})}
    if(p==='/revoke'&&request.method==='POST'){
     const b=await readJson(request,1024);if(!allowed(b,['deviceId'])||(b.deviceId!==undefined&&!TOKEN.test(b.deviceId)))return err(400,'Invalid device.');
     if(b.deviceId)await query(env,'UPDATE paired_devices SET revoked_at=? WHERE id=? AND revoked_at IS NULL',time,b.deviceId).run();
     else{await query(env,'UPDATE paired_devices SET revoked_at=? WHERE revoked_at IS NULL',time).run();await query(env,'DELETE FROM pairing_codes').run()}
     return json({revoked:true})
    }
    if(p==='/mcp'&&request.method==='POST')return await proxy(request,env,p,await readJson(request,65_536));
    if(gamePaths.get(p)!==request.method)return err(404,'Unknown adapter route.');
    return await proxy(request,env,p,request.method==='POST'?await readJson(request,65_536):undefined);
   }
   // Browser routes: anonymous requests and any wrong/null origin fail. CORS
   // is not authentication; a server can forge Origin, so require session.
   if(origin!==env.PAGES_ORIGIN)return err(403,'Origin not allowed.');
   if(request.method==='OPTIONS'){
    const m=request.headers.get('access-control-request-method');
    if(!['GET','POST'].includes(m))return cors(err(405,'Method not allowed.'),origin);
    const requested=(request.headers.get('access-control-request-headers')||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
    if(requested.some(x=>!['x-hoot-session','content-type'].includes(x)))return cors(err(403,'Header not allowed.'),origin);
    return new Response(null,{status:204,headers:{...security,'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, X-Hoot-Session','Access-Control-Max-Age':'600','Vary':'Origin, Access-Control-Request-Method, Access-Control-Request-Headers'}});
   }
   if(!c?.active)return cors(err(503,'Migration not active.'),origin);
   if(path==='/api/pages/exchange'&&request.method==='POST')return cors(await exchange(request,env,time),origin);
   if(path==='/api/pages/challenge'&&request.method==='POST')return cors(await challenge(request,env,time),origin);
   if(path==='/api/pages/refresh'&&request.method==='POST')return cors(await refresh(request,env,time),origin);
   const session=await browserSession(request,env,time);if(!session)return cors(err(401,'Pair Hoot to continue.'),origin);
   if(path==='/api/pages/logout'&&request.method==='POST'){await query(env,'UPDATE paired_devices SET revoked_at=? WHERE id=? AND revoked_at IS NULL',time,session.device_id).run();return cors(json({revoked:true}),origin)}
   if(path.startsWith('/assets/')&&request.method==='GET')return cors(await asset(request,env,path),origin);
   if(gamePaths.get(path)!==request.method)return cors(err(404,'Unknown game route.'),origin);
   return cors(await proxy(request,env,path,request.method==='POST'?await readJson(request,65_536):undefined),origin);
  }catch{
   // Never return SQL errors, request bodies, tokens or real save data in error.
   const response=err(400,'Request could not be processed.');
   return request.headers.get('origin')===env.PAGES_ORIGIN?cors(response,env.PAGES_ORIGIN):response;
  }
 }};
}

return Object.freeze({AUTHORIZED_ART_RELEASE,hash,proofMessage,createGateway});
})();
export default Gateway.createGateway({core:Core.createWorker(),validateSave:Sim.validateSave});
