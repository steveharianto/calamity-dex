# Taxonomy Audit 02: Tools, Consumables, Materials & Summons (1,951 Items)

> **Scope:** Read-only programmatic audit of `tools` (`316`), `potions` (`227`), `materials` (`1,158`), and `summons` (`250`) = **1,951 items** (22.3% of the 8,761-item database) in [`data/calamity-data.js`](../../data/calamity-data.js), cross-referenced against [`data/raw/vanilla-baseline.json`](../../data/raw/vanilla-baseline.json), [`data/raw/calamity-scraped.json`](../../data/raw/calamity-scraped.json), [`scripts/scrape_calamity.py`](../../scripts/scrape_calamity.py), and [`js/store.js`](../../js/store.js).

## Executive Summary

| Current `cat` | Total | Vanilla (`v`) | Modified (`m`) | Calamity (`c`) | Core Finding |
|---|---:|---:|---:|---:|---|
| `tools` | **316** | 239 | 11 | 66 | Cleanest of the four, but polluted by **4 wiki index stubs**, **1 Rogue weapon (`Spadefish`)**, and **4 Palworld-crossover combat/mining pals**. Needs `sub` pills for Mining / Hooks / Fishing / Utility / Placement / Teleport. |
| `potions` | **227** | 102 | 64 | 61 | **96 of 227 (42.3%) are Food & Drinks** and **24 (10.6%) are Alcohols**, so the label `Potions` actively misleads players. **All 28** permanent upgrades in `guides.arsenalAbyss.permanentUpgrades` are scattered into `misc` (plus `Life Crystal`/`Life Fruit` in `potions` and `Mana Crystal` in `materials` = **31 total**). **7 instant ground pickups** pollute the list. |
| `materials` | **1,158** | 870 | 35 | 253 | **CRITICAL POLLUTION: 782 of 1,158 items (67.5%) are misplaced non-materials.** Driven by the vanilla baseline's `usedInRec` rule (`898/905` vanilla materials have `usedIn > 0`) plus Calamity `crafting material` tags. Moving blocks, walls, chests, platforms, furniture, stations, banners, and paints back to their real categories — and exposing **`Used in Craft` (`mat: 1`)** as a cross-category filter pill — cuts `materials` down to **~376 true resources & crafting reagents**. |
| `summons` | **250** | 154 | 18 | 78 | Mixes **3 completely different player intents**: combat progression (**54 Boss/Event/Boss Rush summons** + 3 hybrids), travel/mobility (**44 Mounts/Skates + 27 Minecarts = 71**), and companions (**99 Cosmetic Pets + 21 Light Pets = 120**). All **3 Town Pet Licenses** live in `misc`, while `Minecart Track` and `Super Dummy` are misplaced inside `summons`. |
| **Total** | **1,951** | **1,365** | **128** | **458** | **Zero unclassified items; every table below sums exactly.** |

### Immediate Data Hygiene Bugs Discovered (Scraper / Wiki Stubs)

| Category | Count | Item IDs & Names | Root Cause / Action |
|---|---:|---|---|
| `tools` | 4 | `10934` `Fishing poles`, `11107` `Hooks`, `11954` `Seeking Mechanisms`, `12076` `Spawn blockers` | Calamity wiki group/index page infoboxes scraped as items (`mod: "calamity"`). **Blacklist / delete.** |
| `materials` | 2 | `10375` `Bars`, `11589` `Ores` | Calamity wiki group/index page infoboxes scraped as items (`usedIn === 0`). **Blacklist / delete.** |
| `materials` | 1 | `11715` `Polished Navystone Brick` | `usedIn === 0`, placeable brick (`mod: "calamity"`). Move to `blocks`. |
| `tools` | 1 | `12073` `Spadefish` | Has `st.stealth` (Rogue stealth strike weapon that doubles as a 50% pickaxe). Primary category should be `weapons` (Rogue), cross-tagged as pickaxe utility. |
| `summons` | 1 | `11720` `Portabulb` | Summons Plantera (not a pet!). Currently missing from Plantera's `summonItems` linkage — ensure it carries `sub: "boss-summon"`. |
| `summons` | 1 | `10558` `Charred Relic` | Summons the `Brimling` **cosmetic pet** (NOT a mount). |

---

## 1. Tools (`316` Items)

### Complete Mutually Exclusive Subtype Breakdown

Every single one of the **316** items in `cat: "tools"` falls into exactly one bucket below:

| Subtype | Total | `v` | `m` | `c` | Notes & Key Examples |
|---|---:|---:|---:|---:|---|
| Pickaxes & Drills | **52** | 41 | 0 | 11 | **37** Pickaxes, **14** Drills (incl. `Crystyl Crusher`), **1** Shovel (`Gravedigger's Shovel`). |
| Axes & Chainsaws | **36** | 29 | 0 | 7 | **26** Axes (incl. `Axearang`, `Feller of Evergreens`, `Lucy the Axe`), **10** Chainsaws (incl. `Photon Ripper`, `Respiteblock`). |
| Hooks | **30** | 25 | 3 | 2 | `Grappling Hook` through `Lunar Hook`, `Bobbit Hook`, `Serpent's Bite`, `Hook of Dissonance`, `Ivy Whip`, `Web Slinger`, `Skeletron Hand`. *(Excludes stub `Hooks`.)* |
| Hammers & Jackhammers | **29** | 23 | 0 | 6 | **27** Hammers (incl. `Pwnhammer`, `Hammush`, `Marnite Deconstructor`), **2** Jackhammers (`Chlorophyte Jackhammer`, `Hydraulic Volt Crasher`). |
| Inventory Toggles, Spawn Blockers & Calamity Artifacts | **24** | 9 | 1 | 14 | **8** Guide toggle pairs (4 active + 4 inactive, incl. 1.4.5 `Guide to Old World Parkour`), `Encumbering`/`Uncumbering Stone` (2), **6** Calamity spawn blockers (`Anti-Cyst Ointment`, `Anti-Tumor Ointment`, `Bleach Ball`, `Broken Water Filter`, `Sirenproof Earmuffs`, `Voodoo Demon Voodoo Doll`), `Ball and Chain`, `Bakidon`, `Cosmolight`, `Brimstone Locus`, `Disgusting Meat`, `Momentum Capacitor`, `Relic of Convergence`, `Relic of Resilience`. |
| Golf & Novelty / Toys | **23** | 23 | 0 | 0 | **16** Golf Clubs (4 sets × Driver/Iron/Putter/Wedge) + `Golf Whistle`, `Slime Gun`, `Water Gun`, `Shimmer Gun`, `Snake Charmer's Flute`, `Lucky Clover`, `Wilted Clover`. |
| Fishing Poles | **20** | 9 | 1 | 10 | Full Vanilla + Calamity progression (`Wood Fishing Pole` → `Golden Fishing Rod`, `Early Bloom Rod`, `Rift Reeler`, `The Devourer of Cods`, `Trusty Old Rod`, etc.). *(Excludes stub `Fishing poles`.)* |
| Multi-Tools (Picksaw / Hamaxe / Hampick / Drax) | **18** | 12 | 1 | 5 | **Pick+Axe (4):** `Drax`, `Pickaxe Axe`, `Picksaw`, `Shroomite Digging Claw`. **Pick+Hammer (1):** `Seismic Hampick`. **Axe+Hammer (13):** `Aerial`/`Astral`/`Meteor`/`Molten`/`Nebula`/`Reefclaw`/`Solar Flare`/`Spectre`/`Stardust`/`Vortex Hamaxe`, `Grax`, `Haemorrhaxe`, `The Axe`. |
| Wands, Placement & Gathering | **15** | 15 | 0 | 0 | `Bone`/`Hive`/`Leaf`/`Living Mahogany`/`Living Wood`/`Rich Mahogany Leaf Wand`, `Mitey-Titey`, `Portable Kiln`, `Rubblemaker` (S/M/L), `Ice Rod`, `Acorn Slingshot`, `Staff of Regrowth`, `Sickle`. |
| Wiring & Painting | **14** | 14 | 0 | 0 | `Blue`/`Green`/`Red`/`Yellow`/`Multicolor Wrench`, `Wire Cutter`, `Actuation Rod`, `The Grand Design`, `Paintbrush`/`Roller`/`Scraper` + 3 `Spectre` upgrades. |
| Buckets, Sponges & Liquid Droppers | **14** | 14 | 0 | 0 | **4** Bottomless Buckets (Water/Lava/Honey/Shimmer), **4** Absorbant Sponges (Super/Lava/Honey/Ultra), **5** Magic Liquid Droppers (Water/Lava/Honey/Sand/Shimmer), `Sandcastle Bucket`. |
| Teleport & Recall | **14** | 9 | 4 | 1 | `Magic Mirror`, `Ice Mirror`, `Cell Phone`, **5** `Shellphone` states (base + Home/Ocean/Spawn/Underworld), `Magic Conch`, `Demon Conch`, `Rod of Discord`, `Rod of Harmony`, `Normality Relocator`, `Portal Gun`. |
| Light, Vision, Info & Mobility | **8** | 6 | 1 | 1 | `Binoculars`, `Flare Gun`, `Scrying Orb`, `Stat Meter`, `Breathing Reed`, `Trident`, `Umbrella`, `Tragic Umbrella`. |
| Calamity & Terraforming Utility | **7** | 3 | 0 | 4 | `Clentaminator`, `Terraformer`, `Lawn Mower`, `Androomba`, `Wulfrum Digging Turtle`, `Wulfrum Scaffold Kit`, `Wulfrum Treasure Pinger`. |
| **Misplaced: Combat / Mining Pal Summons (1.4.5)** | **4** | 4 | 0 | 0 | `Cattiva`, `Trusty Cattiva`, `Digtoise`, `Trusty Digtoise` — Palworld summon pets/helpers. |
| **Misplaced: Wiki Index Stubs** | **4** | 0 | 0 | 4 | `Fishing poles`, `Hooks`, `Seeking Mechanisms`, `Spawn blockers`. |
| Bug Nets | **3** | 3 | 0 | 0 | `Bug Net`, `Golden Bug Net`, `Lavaproof Bug Net`. |
| **Misplaced: Rogue Weapon** | **1** | 0 | 0 | 1 | `Spadefish` (`st.stealth` + `st.pick: "50"`). |
| **TOTAL** | **316** | **239** | **11** | **66** | **Exact match (316/316).** |

### Misplaced Items Affecting `tools` (From Other Categories)

| Item | Current `cat` | Why It Belongs in `tools` (or Dual-Tag) |
|---|---|---|
| `Water Bucket` | `materials` | Liquid utility bucket dragged into `materials` because it's used in 86 Sink/Lava Bucket recipes. |
| `Empty Dropper` | `materials` | Base dropper tool dragged into `materials` by the 5 Magic Dropper recipes. |
| `Glowstick`, `Spelunker Glowstick` | `materials` | Thrown light utilities (`consumable`), not crafting materials. |
| `The Codebreaker` | `summons` | Primary function is Arsenal schematic decryption station + Exo Mechs summon (also has 4 component items in `misc`: `Codebreaker Base`, `Decryption Computer`, `Auric Quantum Cooling Cell`, `Long Ranged Sensor Array`). |
| `Rod of Discord`, `Normality Relocator` | `tools` | Already correctly in `tools`, **but** note they are also listed as `summonItems` for `Primordial Wyrm` (Hidden). Keep in `tools` and cross-link from boss card. |

### Variant Collapsing Opportunity
- `Shellphone` occupies **5** rows (base + 4 toggle destinations) and `Guide to ...` occupies **8** rows (4 active + 4 inactive). Collapsing or visually grouping toggle-state items cuts visual noise by **9 rows** without losing data.

### Recommended `tools` Sub-Pills
```
All | Pickaxes & Drills | Axes & Chainsaws | Hammers | Multi-Tools | Hooks | Fishing & Nets | Liquids | Teleport | Wiring & Paint | Building & Wands | Toggles & Utility | Golf & Toys
```
*(Consider keeping `Hooks` accessible via a secondary cross-link inside `Accessories` → `Mobility`, since players frequently compare hooks alongside wings and boots.)*

---

## 2. Potions / Consumables (`227` Items)

### Complete Mutually Exclusive Subtype Breakdown

Every single one of the **227** items in `cat: "potions"` falls into exactly one bucket below:

| Subtype | Total | `v` | `m` | `c` | Notes & Key Examples |
|---|---:|---:|---:|---:|---|
| Food & Drinks | **96** | 75 | 7 | 14 | **45** `Well Fed`, **33** `Plenty Satisfied`, **17** `Exquisitely Stuffed`, **1** special debuff food (`The Sandwich` → `Malnourished`). Includes Calamity foods (`Hadal Stew`, `Lava Chicken Broth`, `Quality Slop`, `Baguette`, `Delicious Meat`, `Blasphemous Donut`, `Barberry`, `Cometfruit`, `Jackfruit`, `Lotus`, `Mangosteen`, `Salak`, `Shroom Bowl`). |
| Exploration, Spawn & Utility Buff Potions | **28** | 0 | 22 | 6 | `Spelunker`, `Dangersense`, `Hunter`, `Biome Sight`, `Shine`, `Night Owl`, `Mining`, `Builder`, `Fishing`, `Sonar`, `Crate`, `Gills`, `Flipper`, `Water Walking`, `Obsidian Skin`, `Invisibility`, `Battle`, `Calming`, `Zen`, `Zerg`, `Luck` (3 tiers), `Ammo Reservation`, `Anechoic Coating`, `Ceaseless Hunger`, `Potion of Omniscience`, `Sulphurskin`. |
| Combat & Mobility Buff Potions | **26** | 0 | 18 | 8 | `Ironskin`, `Regeneration`, `Swiftness`, `Endurance`, `Lifeforce`, `Rage`, `Wrath`, `Archery`, `Magic Power`, `Mana Regeneration`, `Summoning`, `Inferno`, `Thorns`, `Titan`, `Warmth`, `Heartreach`, `Featherfall`, `Gravitation`, `Gravity Normalizer`, `Bounding`, `Calcium`, `Photosynthesis`, `Shadow`, `Soaring`, `Astral Injection`, `Aureus Cell`. |
| Calamity Keg Alcohols | **23** | 0 | 0 | 23 | **Exact 23/23 match** with `guides.alchemy.alcohols.list`: `Bacon Oil`, `Bloody Mary`, `Caribbean Rum`, `Cinnamon Roll`, `Everclear`, `Evergreen Gin`, `Fireball`, `Grape Beer`, `Manhattan`, `Margarita`, `Moonshine`, `Moscow Mule`, `Old Fashioned`, `Purple Haze` *(formerly Fabsol's Vodka)*, `Red Wine`, `Rum`, `Screwdriver`, `Star Beam Rye`, `Tequila`, `Tequila Sunrise`, `Vodka`, `Whiskey`, `White Wine`. |
| Healing Potions & Restoratives | **14** | 10 | 0 | 4 | `Lesser`→`Greater`→`Super`→`Supreme`→`Omega Healing Potion`, `Restoration Potion`, `Strange Brew`, `Bottled Honey`, `Eggnog`, `Honeyfin`, `Jungle Juice`, `Bloodfin`, `The Concoction` (`hp: 9999`), plus `Life Crystal`/`Life Fruit` are separated below. |
| Weapon Imbue Flasks | **11** | 1 | 7 | 3 | 8 Vanilla (`Cursed Flames`, `Fire`, `Gold`, `Ichor`, `Nanites`, `Party`, `Poison`, `Venom`) + 3 Calamity (`Flask of Brimstone`, `Flask of Crumbling`, `Flask of Holy Flames`). Matches `DATA.buffs` `kind: "Flask"` (11/11). |
| **Misplaced: Instant Ground Pickups** | **7** | 7 | 0 | 0 | `Heart`, `Star`, `Candy Apple`, `Candy Cane`, `Soul Cake`, `Sugar Plum`, `Mana Cloak Star` — non-inventory auto-pickup drops. Should move to `misc` (or `Pickups` sub-group) or be hidden from consumable browsing. |
| Novelty & Special Consumables | **6** | 2 | 3 | 1 | `Gender Change Potion`, `Love Potion`, `Stink Potion`, `Red Potion`, `Odd Mushroom`, `Torch God's Flavor` *(1.4.5 item granting Torch Blessing)*. |
| Mana Potions | **5** | 3 | 1 | 1 | `Lesser Mana`, `Mana`, `Greater Mana`, `Super Mana`, `Supreme Mana Potion`. |
| Recall & Teleport Potions | **5** | 0 | 4 | 1 | `Recall Potion`, `Potion of Return`, `Teleportation Potion`, `Wormhole Potion`, `The Elixir`. |
| **Dual/Misplaced: Raw Ingredients w/ Heal** | **3** | 3 | 0 | 0 | `Bottled Water` (`usedIn: 193`!), `Mushroom` (`usedIn: 7`), `Glowing Mushroom` (`usedIn: 34`) — classified as `potions` solely because of minor `hp` restore. Better housed in `materials` (with `heal` stat intact). |
| Permanent Upgrades *(in `potions`)* | **2** | 0 | 2 | 0 | `Life Crystal`, `Life Fruit`. |
| Vanilla Alcohol | **1** | 1 | 0 | 0 | `Sake` *(Vanilla alcohol; note `Ale` is currently in `ammo`!)*. |
| **TOTAL** | **227** | **102** | **64** | **61** | **Exact match (227/227).** |

### CRITICAL Audit: All 31 Permanent Character / World Upgrades

Checking `guides.arsenalAbyss.permanentUpgrades` (**28 items**) plus the 3 classic Terraria HP/MP upgrades (**3 items**) reveals **extreme fragmentation**:

| Current `cat` | Count | Exact Items |
|---|---:|---|
| **`misc`** | **28** *(ALL 28 from guide!)* | **Vanilla (13):** `Vital Crystal`, `Arcane Crystal`, `Aegis Fruit`, `Ambrosia`, `Gummy Worm`, `Galaxy Pearl`, `Artisan Loaf`, `Peddler's Satchel`, `Demon Heart`, `Torch God's Favor`, `Minecart Upgrade Kit`, `Advanced Combat Techniques`, `Advanced Combat Techniques: Volume Two`.<br>**Calamity HP (4):** `Sanguine Tangerine`, `Miracle Fruit`, `Tainted Cloudberry`, `Sacred Strawberry`.<br>**Calamity Mana (4):** `Enchanted Starfish`, `Comet Shard`, `Ethereal Core`, `Phantom Heart`.<br>**Calamity Rage (3):** `Mushroom Plasma Root`, `Infernal Blood`, `Red Lightning Container`.<br>**Calamity Adrenaline (3):** `Electrolyte Gel Pack`, `Starlight Fuel Cell`, `Ectoheart`.<br>**Calamity Slot (1):** `Celestial Onion`. |
| **`potions`** | **2** | `Life Crystal`, `Life Fruit`. |
| **`materials`** | **1** | `Mana Crystal` *(pulled into `materials` because it crafts Mana Regeneration Band, Celestial Magnet upgrades, Arcane Crystal, etc.)*. |
| **Total** | **31** | **90.3% (28/31) are hidden inside `misc` instead of `Consumables`.** |

### Additional Cross-Category Consumable Checks
- **Vanilla `Ale` (`id: 353`)** is in **`ammo`** (because of the Ale Tosser), while `Sake` and all **23** Calamity alcohols are in **`potions`**. Keep primary in `ammo` or `consumables`, and ensure `Ale` appears under the **`Alcohols`** sub-pill (making `25` total alcohols matching Calamity's Alcohol Poisoning cap note!).
- **All 6 Calamity Special Candles** (`Spiteful Candle`, `Vigorous Candle`, `Resilient Candle`, `Weightless Candle`, `Chaos Candle`, `Tranquility Candle`) are currently in **`blocks`** — NOT `potions` and NOT `stations`. They are placeable buff stations (Wizard Candles + Chaos/Tranquility), so they belong in **`Stations → Buff Stations`**, cross-referenced from the `Buffs → Candles` tab.
- **Note on `Delicious Meat` (`id: 10706`):** It is a reusable food (15-min cooldown) AND the summon item for hidden superboss `Supreme Ultramage, Permafrost`.

### Recommendation: Rename `Potions` → `Consumables`
**YES — rename `Potions` → `Consumables`**, move all **28** permanent upgrades from `misc` + `Mana Crystal` from `materials` into it, move `Heart`/`Star`/event pickups out to `misc`, and move `Bottled Water`/`Mushroom`/`Glowing Mushroom` to `materials`.

**Recommended `Consumables` Sub-Pills:**
```
All | Healing & Mana | Combat Buffs | Utility Buffs | Flasks | Food & Drinks | Alcohols | Recall | Perm Upgrades | Novelty
```
*(Exact count after cleanup = **246** items: `19` Healing & Mana [`14` Healing + `5` Mana] + `26` Combat Buffs + `28` Utility Buffs + `11` Flasks + `96` Food & Drinks + `24` Alcohols [`+Ale` cross-tag = `25`] + `5` Recall + `31` Perm Upgrades + `6` Novelty.)*

---

## 3. Materials (`1,158` Items — CRITICAL AUDIT)

### Root Cause: Why `1,158` Items Ended Up in `materials`

1. **Smoking-gun proof of the `usedInRec` rule:**
   - Out of **1,158** items in `cat: "materials"`, **`1,146` (99.0%)** have `usedIn > 0`.
   - In [`data/raw/vanilla-baseline.json`](../../data/raw/vanilla-baseline.json), **`898` of `905` (99.2%)** vanilla `materials` have `usedIn > 0`. The **only 7** vanilla items in `materials` with `usedIn === 0` are the **7 Pressure Plates** (`Blue`, `Brown`, `Gray`, `Green`, `Lihzahrd`, `Red`, `Yellow`).
   - In Calamity, [`scripts/scrape_calamity.py`](../../scripts/scrape_calamity.py#L777-L778) routes any non-gear item with `"crafting material"`, `"bar"`, or `"ore"` in its wiki infobox type straight to `materials`, adding **253** more items (including **71** background walls, **68** biome bricks/plating/blocks, and **2** wiki stubs `Bars`/`Ores`).
2. **Why moving ingredients into `materials` fundamentally fails:**
   Across the *other 11 categories*, **`1,430` items already have `usedIn > 0`** without being in `materials`!

   | Category | Items with `usedIn > 0` |
   |---|---:|
   | `weapons` | 443 |
   | `accessories` | 390 |
   | `blocks` | 155 |
   | `ammo` | 85 |
   | `misc` | 80 |
   | `vanity` | 78 |
   | `armor` | 70 |
   | `potions` | 49 |
   | `tools` | 48 |
   | `summons` | 22 |
   | `stations` | 10 |
   | **Non-material subtotal** | **1,430** |
   | `materials` | **1,146** |
   | **Grand Total (`usedIn > 0`)** | **2,576** *(29.4% of DB!)* |

   > **Architectural Takeaway:** "Is used in a crafting recipe" is a **boolean property / cross-category filter (`mat: 1` / `Used in Craft`)**, NOT a primary category! Putting `Gold Chest`, `Water Chest`, `Crawdad Banner`, `Dirt Block`, `Aether Torch`, `Extractinator`, `Charging Station`, `Mana Crystal`, and `Water Bucket` inside `materials` breaks browsing in both `materials` AND their real categories.

### Complete Dissection of ALL `1,158` Items in `materials`

**Summary Split:**
- **True Resources & Crafting Materials:** **`376` items (32.5%)** — `v: 261 | m: 16 | c: 99`
- **Misplaced Non-Materials (should move to real category + keep `mat: 1`):** **`782` items (67.5%)** — `v: 609 | m: 19 | c: 154`

#### Part A — True Resources & Crafting Materials (`376` Items)

| Natural Material Group | Total | `v` | `m` | `c` | Exact Contents / Examples |
|---|---:|---:|---:|---:|---|
| **Ores & Bars** | **63** | 33 | 9 | 21 | **30 Ores** (`Copper`→`Chlorophyte`, `Hellstone`, `Meteorite`, `Aerialite`, `Disenchanted Aerialite`, `Cryonic`, `Perennial`, `Scoria`, `Astral`, `Uelibloom`, `Hallowed`, `Auric`, `Exodium Cluster`, `Novae Slag`) + **33 Bars** (`Copper`→`Luminite`, `Spectre`, `Shroomite`, `Aerialite`→`Shadowspec`, `Life Alloy`). |
| **Plants, Herbs, Shells & Dye Flora** | **58** | 52 | 0 | 6 | 7 Vanilla alchemy herbs (`Daybloom`, `Moonglow`, `Blinkroot`, `Deathweed`, `Waterleaf`, `Fireblossom`, `Shiverthorn`), 7 grass seeds, dye plants/husks (`Marigold`, `Bloodroot`, `Lime Kelp`, `Pink Prickly Pear`, `Black Ink`, `Purple Mucus`, etc.), 10 Glowing/Biome Mosses, `Bamboo`, `Cactus`, `Pumpkin`, `Vine`, `Jungle Spores`, `Coral` (6), `Seashell`, `Junonia`/`Lightning Whelk`/`Tulip Shell`, `Kinship Peach` (2). |
| **Critters (Bug Net)** | **54** | 51 | 0 | 3 | Bunnies, Squirrels, Gem Critters (14), Fairies (3), Birds, Ducks, Frogs, Gold Critters (8), `Goldfish`, `Seahorse`, `Pufferfish`, `Pupfish`, `Shroomble`, `Piggy`, `Gold Piggy`. *(Consider giving Critters a dedicated `Critters` home or keeping cross-linked with Bestiary → Critters!)* |
| **Raw Mob Drops & Reagents** | **47** | 40 | 3 | 4 | `Rotten Chunk`, `Vertebra`, `Lens`, `Black Lens`, `Stinger`, `Feather`, `Giant Harpy`/`Bone`/`Fire`/`Ice Feather`, `Spider Fang`, `Shark Fin`, `Unicorn Horn`, `Pixie Dust`, `Flinx Fur`, `Bee Wax`, `Tattered Bee Wing`, `Broken Bat Wing`, `Worm Tooth`, `Antlion Mandible`, `Silk`, `Cobweb`, `Chain`, `Rope` (4), `Thread` (3), `Cog`, `Explosive Powder`, `Vial of Venom`, `Vile`/`Vicious Powder`, `Sulphuric Scale`, `Scorched Bone`, `Grand Scale`, `Suspicious Scrap`, `Hook`. |
| **Boss Drops & Progression Materials** | **41** | 16 | 1 | 24 | Vanilla: `Shadow Scale`, `Tissue Sample`, `Luminite`, `Beetle Husk`, `Turtle Shell`, `Living Shard`, `Broken Hero Sword`, `Frost Core`, `Dark`/`Light Shard`, `Spooky Twig`, `Cursed Flame`, `Ichor`, `Nanites`, `Desert Spirit Lamp`, `Mechanical Battery`/`Wagon`/`Wheel Piece`, `Ancient Bone Dust`. Calamity: `Purified Gel`, `Ebonian`/`Crimulan Gel`, `Blood Orb`, `Blood Sample`, `Rotten Matter`, `Blighted Gel`, `Unholy Core`, `Core of Calamity`, `Infected Armor Plating`, `Plague Cell Canister`, `Depth Cells`, `Reaper Tooth`, `Mollusk Husk`, `Stormlion Mandible`, `Pearl Shard`, `Solar Veil`, `Starblight Soot`, `Bloodstone`, `Divine Geode`, `Twisting Nether`, `Armored Shell`, `Dark Plasma`, `Effulgent Feather`, `Miracle Matter`, `Ashes of Annihilation`. |
| **Fish (Fishing)** | **36** | 27 | 0 | 9 | Vanilla ingredient fish (`Armored Cavefish`, `Bass`, `Chaos Fish`, `Crimson Tigerfish`, `Damselfish`, `Double Cod`, `Ebonkoi`, `Flarefin Koi`, `Frost Minnow`, `Hemopiranha`, `Prismite`, `Specular Fish`, `Stinkfish`, `Variegated Lardfish`, `Princess Fish`, etc.) + Calamity (`Aldebaran Alewife`, `Baby Flak Crab`*, `Coastal Demonfish`, `Crag Bullhead`, `Prismatic Guppy`, `Procyonid Prawn`, `Shadowfish`, `Sunken Sailfish`, `Twinkling Pollox`) + `Starfish`*. *(`Baby Flak Crab` is tagged fishing in Calamity data; `Starfish` is an ocean pickup.)* |
| **Souls, Essences & Fragments** | **25** | 12 | 1 | 12 | 6 Vanilla Souls + 4 Lunar Fragments + `Solar Tablet Fragment`, `Ectoplasm`, `Forbidden Fragment`, `Essence of Sunlight`/`Eleum`/`Havoc`, `Unholy Essence`, `Meld Blob`, `Galactica Singularity`, `Necroplasm`, `Ruinous Soul`, `Nightmare Fuel`, `Endothermic Energy`, `Darksun Fragment`, `Ascendant Spirit Essence`, `Yharon Soul Fragment`. |
| **Gems, Crystals & Pearls** | **18** | 11 | 0 | 7 | 7 Vanilla Gems (`Amethyst`→`Amber`), 3 Pearls (`White`/`Black`/`Pink`), `Crystal Shard`, `Sea Prism`, `Lumenyl`, `Prism Shard`, `Profaned Crystal`, `Silva Crystal`, `Fleshy Geode`, `Necromantic Geode`. |
| **Woods** | **15** | 11 | 1 | 3 | `Wood`, `Boreal`/`Palm`/`Ebon`/`Shade`/`Pearl`/`Ash`/`Dynasty`/`Pine`/`Spooky Wood`, `Rich Mahogany`, `Acidwood`, `Driftwood`, `Feywood`, `Astral Monolith`. |
| **Arsenal / Lab Tech** | **7** | 0 | 0 | 7 | `Mysterious Circuitry`, `Dubious Plating`, `Draedon Power Cell`, `Energy Core`, `Exo Prism`, `Lab Seeking Mechanism`, `Prototype Plasma Drive`. *(Note: `Wulfrum Metal Scrap` is currently in `ammo` — cross-tag here!)* |
| **Fossils & Biome Remains** | **5** | 2 | 0 | 3 | `Desert Fossil`, `Sturdy Fossil`, `Corroded Fossil`, `Sea Remains`, `Celestial Remains`. |
| **Base Vendor / Weapon Parts** | **4** | 4 | 0 | 0 | `Book` (`usedIn: 166`), `Illegal Gun Parts`, `Spell Tome`, `Harp`. |
| **Crafting Vessels & Containers** | **3** | 2 | 1 | 0 | `Bottle`, `Bowl`, `Terrarium` (`usedIn: 69`). |
| **Subtotal (True Materials)** | **376** | **261** | **16** | **99** | **Exact match.** |

#### Part B — Misplaced Non-Materials Inside `materials` (`782` Items)

| Misplaced Group | Total | `v` | `m` | `c` | Real Target Category | Key Examples / Why Pulled In |
|---|---:|---:|---:|---:|---|---|
| **Background Walls** | **300** | 229 | 0 | 71 | `blocks` → `Walls` | Uncraftable/craftable walls (e.g., `Abyss Gravel Wall`, `Acidwood Wall`, `Amber Gemspark Wall`). |
| **Terrain, Bricks & Building Blocks** | **239** | 146 | 15 | 78 | `blocks` → `Terrain` / `Bricks` / `Lab Blocks` | Raw terrain (`Dirt`, `Stone`, `Sand`, `Mud`, `Clay`, `Ash`, `Snow`, `Ice`, `Glass`, `Obsidian`, `Astral Clay`, `Planty Mush`), bricks (`Crimstone Brick`, `Aerialite Brick`), **19 Arsenal/Lab building blocks** (`Laboratory Plating`/`Panels`/`Plate Beam`/`Plate Pillar`, `Exo Plating`, `Exo Prism Panel`, `Hazard Chevron Panels`, `Rusted Plating`/`Pipes`, `Wulfrum Plating`/`Panels`/`Sheets`/`Siding`/`Energy Barrier`), and **6 Calamity crafted Plate blocks** (`Cinderplate`, `Elumplate`, `Havocplate`, `Navyplate`, `Onyxplate`, `Plagueplate`). |
| **Chests (Storage)** | **76** | 76 | 0 | 0 | `blocks` → `Furniture` (`Chests`) | `Chest`, `Gold Chest`, `Water Chest`, `Aetherium Chest`, `Flesh Chest`, `Corruption Chest`, etc. — sucked in by Trapped Chest recipes! |
| **Platforms** | **65** | 65 | 0 | 0 | `blocks` → `Platforms` | 65 wood/dungeon/gem/themed platforms. |
| **Lighting Furniture** | **19** | 15 | 4 | 0 | `blocks` → `Lighting` | 17 Torches (incl. `Torch`, `Aether Torch`), `Candle`, `Platinum Candle`. |
| **Furniture & Decor** | **18** | 18 | 0 | 0 | `blocks` → `Furniture & Decor` | `Barrel`, `Bell`, 4 Shelves, `Clay`/`Flower`/`Hanging Pot`, `Pink Vase`, `Sign`, `Mug`, `Toilet`, `Terra Toilet`, 6 Silly Balloons, `Decorative Cobweb`. |
| **Wiring, Traps & Mechanisms** | **15** | 15 | 0 | 0 | `blocks` → `Wiring & Traps` | **7 Pressure Plates** (`usedIn === 0`!), `Wire`, `Actuator`, `Dart Trap`, 2 `Conveyor Belts`, `Boulder`, `Spike`, `Mini Volcano`. |
| **Fences** | **12** | 12 | 0 | 0 | `blocks` → `Walls & Fences` | All 12 wood/iron/lead fences. |
| **Paints** | **12** | 12 | 0 | 0 | `vanity` (or `misc` → `Paints`) | `Blue`, `Cyan`, `Green`, `Lime`, `Orange`, `Pink`, `Purple`, `Red`, `Sky Blue`, `Teal`, `Violet`, `Yellow Paint`. |
| **Large Gems (Capture-the-Gem PvP)** | **7** | 7 | 0 | 0 | `misc` → `PvP / Novelty` | `Large Amber`, `Large Amethyst`, `Large Diamond`, `Large Emerald`, `Large Ruby`, `Large Sapphire`, `Large Topaz`. |
| **Enemy Banners** | **3** | 3 | 0 | 0 | `blocks` → `Banners` | `Crawdad Banner`, `Giant Shelly Banner`, `Salamander Banner` (sucked in because they Shimmer-cycle into each other!). |
| **Wiki Index Stubs** | **2** | 0 | 0 | 2 | **DELETE** | `Bars`, `Ores` (`usedIn === 0`). |
| **Core Crafting Stations** | **2** | 1 | 0 | 1 | **`stations`** | **`Extractinator`** (`v`) and **`Charging Station`** (`c`) — critical progression stations buried in `materials`! |
| **Buff Stations (Effigies)** | **2** | 0 | 0 | 2 | **`stations` → `Buff Stations`** | `Corruption Effigy`, `Crimson Effigy`. |
| **Vanity Variants** | **2** | 2 | 0 | 0 | `vanity` | `Chippy's Cloak (Inactive)`, `Heroicis' Wings (Inactive)`. |
| **Light Consumables** | **2** | 2 | 0 | 0 | `tools` → `Light & Utility` | `Glowstick`, `Spelunker Glowstick`. |
| **Permanent Upgrade** | **1** | 1 | 0 | 0 | **`consumables` → `Perm Upgrades`** | **`Mana Crystal`**. |
| **Tools** | **1** | 1 | 0 | 0 | `tools` → `Liquids` | **`Water Bucket`** (used in 86 Sink/Lava Bucket recipes). |
| **Tools / Crafting Vessel** | **1** | 1 | 0 | 0 | `tools` (or `materials`) | `Empty Dropper`. |
| **Ammo Intermediate** | **1** | 1 | 0 | 0 | `ammo` | `Empty Bullet`. |
| **Party Consumable** | **1** | 1 | 0 | 0 | `misc` (or `consumables`) | `Confetti`. |
| **Spawn / Utility Station** | **1** | 1 | 0 | 0 | **`stations` → `Buff Stations`** | `Shadow Candle`. |
| **Subtotal (Misplaced)** | **782** | **609** | **19** | **154** | **All retain `mat: 1` when `usedIn > 0`.** | |

**Check:** `376 + 782 = 1,158` (`v: 261+609 = 870`, `m: 16+19 = 35`, `c: 99+154 = 253`). **Exact.**

### Recommended `materials` Taxonomy & Sub-Pills
1. **Evict all 782 misplaced items** back to their real categories (`blocks`, `stations`, `vanity`, `tools`, `consumables`, `ammo`, `misc`).
2. **Add a global `Used in Craft` (`mat: 1`) toggle pill** inside the `Filters` / `Source` bar so players can instantly view ALL **2,576** crafting ingredients across any category — **without** duplicating or misfiling furniture, blocks, or weapons!
3. **Recommended `Materials` Sub-Pills (for the clean ~376 core items):**
   ```
   All | Ores & Bars | Boss & Progression | Souls & Essences | Arsenal Tech | Gems & Crystals | Mob Drops | Woods & Fossils | Plants & Herbs | Fish | Critters | Parts & Vessels
   ```
   *(Optional: if `audit-world-vanity` recommends moving Fish & Critters into a dedicated Fishing/Nature tab or keeping Critters in Bestiary, `materials` tightens further to **`~286`** pure crafting materials — extraordinarily scannable!)*

---

## 4. Summons (`250` Items — CRITICAL SPLIT AUDIT)

### Complete Mutually Exclusive Subtype Breakdown

Every single one of the **250** items in `cat: "summons"` falls into exactly one bucket below:

| Subtype | Total | `v` | `m` | `c` | Notes & Key Examples |
|---|---:|---:|---:|---:|---|
| Cosmetic Pets | **99** | 75 | 0 | 24 | Includes `Charred Relic` (`Brimling`, corrected from mount), `Eye Bone` (Chester storage pet), `Abyss Shell Fossil` (reduces Abyss detection), `The Dirtiest Block`, `Brimstone Jewel`, `Cosmic Plushie`, `Forgotten Dragon Egg`, `Levi`, `Plague Caller`, `Pineapple (Calamity)`, `Trash Can (Pet)`, `Friendly Boulder` (2), etc. |
| Mounts (Standard) | **36** | 30 | 0 | 6 | Vanilla (`Fuzzy Carrot` → `Drill Containment Unit`, `Witch's Broom`, `Shrimpy Truffle`, `The Black Spot`, `Chillet` ×4 Palworld mounts) + Calamity (`Brimrose`, `Exo Armaments Kit`, `Exo Box`, `Gaze of Crysthamyr`, `Onyx Excavator Key`, `Tundra Leash`). |
| Boss Summons (Calamity) | **27** | 0 | 0 | 27 | `Desert Medallion`, `Decapodita Sprout`, `Teratoma`, `Bloody Worm Food`, `Overloaded Sludge`, `Cryo Key`, `Charred Idol`, `Seafood`, `Eye of Desolation`, `Astral Chunk`, `Naiad's Warhorn`, `Abombination`, `Death Whistle`, `Starcore`, `Sandstorm's Core`, `Exotic Pheromones`, `Profaned Shard`/`Core`, `Mark of Providence`, `Necroplasmic Beacon`, `Cosmic Worm`, `Blessed Phoenix Egg`, `Ceremonial Urn`, `Eidolon Tablet` *(Cultist)*, `Portabulb` *(Plantera)*, `Bloody Vein` *(Hekate)*, `NO` *(THE LORDE)*. |
| Minecarts | **27** | 26 | 0 | 1 | 26 Vanilla carts (incl. `Mechanical Cart`, `Digging Molecart`, `Terra Fart Kart`, `Minecarp`, `The Dutchman`, `Party Wagon`, 7 Gem Minecarts) + 1 Calamity (`The Cart of Gods`). |
| Light Pets | **21** | 9 | 1 | 11 | 10 Vanilla (`Shadow Orb`, `Crimson Heart`, `Fairy Bell`, `Magic Lantern`, `Wisp in a Bottle`, `Suspicious Looking Tentacle`, `Jewel of Light`, `Guardian Golem`, `Creeper Egg`, `Pumpkin Scented Candle`) + 11 Calamity (`Burrower Beacon`, `Chromatic Orb`, `Enchanted Butterfly`, `Frosty`/`Toasty Bat Bottle`, `Little Light`, `Radiating Crystal`, `Rusted Jingle Bell`, `Strange Orb`, `Suspicious Looking NO U`, `Thief's Dime`). |
| Boss Summons (Vanilla) | **14** | 2 | 12 | 0 | `Slime Crown`, `Suspicious Looking Eye`, `Worm Food`, `Bloody Spine`, `Abeemination`, `Deer Thing`, `Gelatin Crystal`, `Mechanical Eye`/`Worm`/`Skull`, `Lihzahrd Power Cell`, `Celestial Sigil`, `Prismatic Lacewing`, `Ocram's Razor` *(Mechdusa)*. |
| Event, Weather & Boss Rush Summons | **13** | 3 | 5 | 5 | Vanilla: `Goblin Battle Standard`, `Pirate Map`, `Snow Globe`, `Pumpkin Moon Medallion`, `Naughty Present`, `Solar Tablet`, `Bloody Tear`, `Eternia Crystal`. Calamity: `Martian Distress Remote`, `Arid Artifact`, `Caustic Tear`, `Torrential Tear`, `Terminus` *(Boss Rush)*. |
| Mounts: Transformation & Skates (1.4.5) | **8** | 8 | 0 | 0 | 4 Transformations (`Amulet of the Night`, `Cursed Piper Flute`, `Lilith's Necklace`, `Enchanted Pixie Dust`) + 4 Roller Skates (`Blue`, `Classic`, `Green`, `Party Roller Skates`). |
| **Hybrid: Material & Boss Summon** | **2** | 0 | 0 | 2 | `Ashes of Calamity` (`usedIn: 12`, altar summon for SCal) & `Titan Heart` (`usedIn: 4`, Astral Beacon summon for Astrum Deus). |
| **Hybrid: Station & Boss Summon** | **1** | 0 | 0 | 1 | `The Codebreaker` (schematic decryption station + Exo Mechs summon). |
| **Misplaced: Blocks / Tracks** | **1** | 1 | 0 | 0 | `Minecart Track` — placeable rail block! Move to `blocks`. |
| **Misplaced: Utility / Training** | **1** | 0 | 0 | 1 | `Super Dummy` — DPS test dummy! Move to `tools` or `blocks` (`Training`). |
| **TOTAL** | **250** | **154** | **18** | **78** | **Exact match (250/250).** |

### Missing / Cross-Category Summon Items (NOT in `summons`)

| Group | Count | Exact Items & Current `cat` |
|---|---:|---|
| **Town Pet Licenses** | **3** | `Bunny License`, `Cat License`, `Dog License` — **all 3 are in `misc`** (0 in `summons`!). |
| **Boss `summonItems` in other categories** | **9** | `Eternia Crystal Stand` (`blocks`), `Clothier Voodoo Doll` (`accessories`), `Guide Voodoo Doll` (`accessories`), `Temple Key` (`misc`), `Truffle Worm` (`ammo`), `Bloodworm` (`ammo`), `Rod of Discord` (`tools`), `Normality Relocator` (`tools`), `Delicious Meat` (`potions`). |
| **Palworld Mining/Combat Pals (1.4.5)** | **4** | `Cattiva`, `Trusty Cattiva`, `Digtoise`, `Trusty Digtoise` — currently in **`tools`**! |

### UX & Primary Category Recommendation for `summons`

Players NEVER think of `Cosmic Worm`, `Drill Containment Unit`, `Digging Molecart`, and `Companion Cube` as the same thing:
- **Progression intent:** *"How do I summon Yharon / Solar Eclipse / Boss Rush?"* → wants **Boss & Event Summons (`54` + `3` hybrids)**, ideally linked straight from `Bosses` and `Events`.
- **Mobility/Travel intent:** *"What's the best mount or minecart right now?"* → wants **Mounts (`44`) & Minecarts (`27`) = `71` items** (often browsed alongside Wings/Boots/Hooks!).
- **Collection/Abyss utility intent:** *"Which Light Pets work in the Abyss? What pets do I still need?"* → wants **Pets (`99`) & Light Pets (`21`) = `120` items** (+ `3` Town Pet Licenses from `misc`).

**Recommended Design (Lowest Friction, Cleanest IA):**
Keep **1 primary category** renamed **`Summons`** → **`Summons & Mounts`** (or split into 2 top-level pills if the nav bar budget allows):
- **Option A (Recommended — Keep 1 category, crystal-clear sub-pills, move 2 misplaced items out + pull 3 Town Pet Licenses in):**
  Rename `Summons` → **`Summons & Pets`** *(or `Summons, Mounts & Pets`)* with sub-pills:
  ```
  All | Boss Summons (43) | Events & Weather (13) | Mounts (44) | Minecarts (27) | Light Pets (21) | Cosmetic Pets (99) | Town Pets (3)
  ```
  *(Plus a `Cross-Category Boss Triggers` chip showing the 9 boss-trigger items like `Guide Voodoo Doll`, `Truffle Worm`, `Bloodworm`, `Rod of Discord`, `Delicious Meat` without moving them out of their real categories!)*
- **Option B (If top-level item category consolidation frees up 1–2 slots):**
  - **`Boss & Event Summons`** (`~57` items — tightly paired next to `Bosses`/`Events`)
  - **`Mounts & Pets`** (`~194` items — `Mounts | Minecarts | Light Pets | Cosmetic Pets | Town Pets`, cleanly separating cosmetic/mobility companions from boss progression!).
  Option B is slightly cleaner for **boss-progression lookup** because `Boss Summons` stops being drowned under 120 cosmetic/light pets and 71 mounts/carts.

---

## Summary of Recommended Migrations (Impact on All 4 Categories)

| Category | Current | Removed (Artifacts / Misplaced) | Added (From Other Categories) | Clean Target Count |
|---|---:|---:|---:|---:|
| `tools` | 316 | `-9` (4 wiki stubs, `Spadefish`, 4 Palworld pals) | `+4` (`Water Bucket`, `Empty Dropper`, 2 Glowsticks) | **311** *(or 312 w/ `Super Dummy`)* |
| `potions` → **`consumables`** | 227 | `-10` (7 instant pickups, `Bottled Water`, `Mushroom`, `Glowing Mushroom`) | `+29` (28 perm upgrades from `misc` + `Mana Crystal` from `materials`) | **246** *(+`Ale` cross-tag; +`Confetti` if moved here)* |
| `materials` | 1,158 | `-782` (67.5% pollution: walls, blocks, chests, platforms, furniture, stations, banners, paints, stubs, etc.) | `+3` (`Bottled Water`, `Mushroom`, `Glowing Mushroom`) | **379** *(**289** if Fish & Critters move to a Nature/Fishing tab)* |
| `summons` *(→ Option A or split B)* | 250 | `-2` (`Minecart Track`, `Super Dummy`) | `+3` (3 Town Pet Licenses from `misc`) | **251** *(or **57** Boss/Event + **194** Mounts/Pets under Option B)* |
| **Net (4 Categories)** | **1,951** | **-803** | **+39** | **1,187** *(764 relocated cleanly to `blocks`, `stations`, `vanity`, `weapons`, `ammo`, `misc`, or deleted as wiki stubs)* |
