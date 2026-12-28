# Taxonomy Audit 03 — Blocks, Stations, Vanity, Misc & Encyclopedia

> Read-only programmatic audit of `data/calamity-data.js` (**4,368 items** across `blocks`, `stations`, `vanity`, `misc` + all **9** Encyclopedia & Reference collections) plus current filter definitions in `js/store.js`, `js/guides.js`, and `index.html`.
> Generated via Node scripts executing `window.CALAMITY_DATA` directly; every category breakdown is mutually exclusive and sums to the exact database count.

---

## Executive Totals & Cross-Category Fragmentation

| Category | Total | Vanilla | Calamity | Modified | Core Problem |
|---|---:|---:|---:|---:|---|
| `blocks` | **2,805** | 2,273 | 515 | 17 | 32% of the entire DB dumped into one flat blob — mixes furniture, lighting, banners, statues, trophies, wiring/traps, paintings, crates, pylons, buff/crafting stations, critter cages, and 19 wiki-index stubs. |
| `stations` | **264** | 230 | 32 | 2 | **45** real crafting stations drowned by **216** decorative themed Work Benches, Bookcases & Sinks + **3** wiki-index stubs. Meanwhile, key Calamity & buff stations are scattered across `blocks`, `materials`, `summons`, and `misc`. |
| `vanity` | **724** | 670 | 49 | 5 | Holds **101** Vanilla Music Boxes (while **113** Calamity Music Boxes sit in `accessories`!), **122** dyes + **4** Calamity hair dyes (while **13** Vanilla hair dyes + **43** Calamity dyes sit in `misc`!), **11** monoliths/filters, **1** functional stat item (`Flame Waker Boots`), and **8** wiki-index stubs. |
| `misc` | **575** | 242 | 331 | 2 | Fallback scraper junk drawer. **331** Calamity items landed here because unmapped `wikiPage` buckets fell through to `misc` (97 blocks/furniture/lighting, 54 lore, 43 dyes, 25 boss bags, 14 turrets, 14 wiki stubs, etc.), alongside **28** permanent upgrades, **49** quest fish, **18** team blocks/platforms, and **2** weapons/explosives. |
| **Subtotal** | **4,368** | **3,415** | **927** | **26** | Includes **44** non-item wiki-index/plural stub entries that should be hidden or pruned. |

### Major Cross-Category Splits Identified

| Item Family | Total | Current Split Across Categories | Recommended Home |
|---|---:|---|---|
| **Music Boxes** | **214** | `vanity` **101** (101 V) + `accessories` **113** (112 C, 1 M) | `vanity` → `sub: music-boxes` |
| **Dyes (non-Hair)** | **164** | `vanity` **121** + `misc` **43** (all Calamity `wikiPage: "Dyes"`) | `vanity` → `sub: dyes` |
| **Hair Dyes** | **17** | `vanity` **4** (all Calamity) + `misc` **13** (all Vanilla, incl. `Hair Dye Remover`) | `vanity` → `sub: dyes` (or `hair-dyes`) |
| **Torches** | **36** | `materials` **17** (V/M) + `misc` **11** (C) + `blocks` **8** | `blocks` → `sub: lighting` (with `mat: 1` where used in craft) |
| **Fishing Crates** | **38** | `blocks` **34** (26 V, 8 C) + `misc` **4** (`Abandoned Crate`, `Aged/Auric/Reinforced Crate`) *(excludes `Crate Potion` in `potions`)* | `misc`/Loot → `sub: crates-bags` |
| **Pylons** | **15** | `blocks` **14** (10 V, 4 C) + `misc` **1** (`Universal Pylon`) | `tools`/Utility or `blocks` → `sub: utility` |
| **Permanent Upgrades** | **33*** | `misc` **28** + `potions` **4** (`Blood Orange`, `Elderberry`, `Life Crystal`, `Life Fruit`) + `materials` **1** (`Mana Crystal`) | `consumables` → `sub: perm-upgrades` |
| **Cages / Terrariums / Jars** | **105** | `blocks` **96** (all V) + `misc` **9** (all C `wikiPage: "Cages"`) | `blocks` → `sub: furniture` or `cages-terrariums` |
| **Buff Stations & Candles** | **30+** | `blocks` **18** + `materials` **3** (`Shadow Candle`, `Corruption Effigy`, `Crimson Effigy`) + `stations` (`Crystal Ball`, `Alchemy Table`, `Imbuing Station`, `Teapot`) | `stations` → `sub: buff-stations` |
| **Core Crafting Stations** | **57** | `stations` **45** + `blocks` **7** (`Chlorophyte Extractinator`, `Static Refiner`, `Eutrophic Shelf`, `Ancient Altar`, `Monolith Amalgam`, `Botanic Planter`, `Power Cell Factory`, `Wulfrum Labstation` = 8) + `materials` **1** (`Charging Station`) + `summons` **1** (`The Codebreaker`) + `misc` **5** (`Codebreaker Base`, `Demon/Crimson Altar`, `Replica Demon/Crimson Altar`) | `stations` → `sub: core` |

*\*Note: `Dragonfruit` is not present as a separate item in `items[]` (Calamity overrides `Blood Orange`/`Elderberry` progression; `guides.arsenalAbyss.permanentUpgrades` tracks 28 checklist entries).*

---

## 1. Blocks (`2,805` items — 2,273 Vanilla / 515 Calamity / 17 Modified)

### Mutually Exclusive Subcategory Breakdown (Sum = **2,805**)

| Subcategory | Total | Vanilla | Calamity | Modified | Notes / Key Signals |
|---|---:|---:|---:|---:|---|
| **Furniture** (themed sets & standalone) | **992** | 732 | 257 | 3 | Chairs, Tables, Doors, Beds, Dressers, Sofas/Benches, Clocks, Pianos/Organs, Bathtubs, Toilets, Chests/Safes, Bookcases & Sinks (`wikiPage` covers 13 furniture pages). Note: Vanilla Bookcases (64) & Sinks (66) live in `stations`, while Calamity Bookcases (21) & Sinks (21) live here! |
| **Lighting** | **499** | 390 | 109 | 0 | **8** Torches, **16** Campfires, **86** Candles, **84** Candelabras, **91** Lamps/Posts, **94** Lanterns, **91** Chandeliers, **29** Bulbs/Lights/Sconces/Braziers (incl. 8 Christmas Bulbs/Lights & `Lantern Center`, `Jackelier`, `Hanging Brazier`, `Oil Rag Sconce`). |
| **Enemy & Event Banners** | **307** | 303 | 4 | 0 | `wikiPage === 'Banners'` or `/\bBanner$/i`. *(3 additional banners are in `materials`!)* |
| **Paintings & Wall Decor** | **209** | 205 | 4 | 0 | `wikiPage === 'Paintings'`, dungeon/sky/loot paintings (79), residual vanilla paintings (126), plus Calamity wall decor (`Calamity Canvas`, `Thank You`, `Banner of the Beast`, etc.). |
| **Wiring, Traps, Mechanisms & Tracks** | **162** | 161 | 1 | 0 | Timers, Switches, Levers, Pressure Plates, Logic Gates/Sensors, Gem Locks, Pumps, Teleporters, Dart/Flame/Spear/Spiky Ball Traps, Boulders, Explosives, Minecart Tracks, Trapped Chests, Signs, Cannons, Pin Flags. Only 1 Calamity item (`Auric Land Mine`). |
| **Statues** *(excl. `Bast Statue`)* | **116** | 116 | 0 | 0 | Letter/number, critter, enemy & decorative statues (`Bast Statue` counted under Buff/Crafting Stations below so it isn't hidden among vanity statues). |
| **Cages, Terrariums & Critter Jars** | **96** | 96 | 0 | 0 | Placed critter cages, butterfly/dragonfly/jellyfish jars, `Pupfish Bowl`, `Soul in a Bottle` decor. *(9 Calamity cages sit in `misc`!)* |
| **Boss Trophies & Relics** | **95** | 65 | 30 | 0 | **67** Trophies (`wikiPage: "Trophies"`: 37 V, 30 C) + **28** Relics (all V). *(Note: 5 non-block items matched `/Relic$/i` across `summons`/`tools`/`weapons`.)* |
| **Natural Terrain, Building Blocks, Bricks & Platforms** | **94** | 50 | 44 | 0 | Remainder not stolen by `materials` (which holds most ores/blocks/bricks!). Includes Stained Glass (7), Beams (4), Columns (3), Clouds (5), Pearl Piles (3), `Shell Pile`, `Thin Ice`, `Eutrophic Glass`, `Arid Soil`, `Auric Absorber`, `Exo-Auric Panel`, `Wulfrum Pillar`, etc. |
| **Background Walls, Fences & Wallpaper** | **49** | 43 | 6 | 0 | Only 49 remain here — the vast majority of walls/fences were pulled into `materials` because they craft back into blocks! |
| **Tombstones, Planters & Potted Plants** | **49** | 37 | 0 | 12 | **11** Tombstones/Grave Markers/Obelisk, **8** Planter Boxes, **1** `Seaweed Planter`, **8** Hanging Herbs, **21** Potted Plants/Clay Pots/Hanging Pots. |
| **Crates (Fishing)** | **34** | 26 | 8 | 0 | **MISPLACED** — all 17 crate pairs (13 Vanilla + 4 Calamity pairs). Belongs with Loot/Bags (`misc` → `crates-bags`). |
| **Crafting, Arsenal & Buff Stations** | **31** | 14 | 16 | 1 | **MISPLACED** — see complete list below! |
| **Monoliths & Water/Lava Fountains** | **21** | 10 | 11 | 0 | Biome Water Fountains (incl. `Brimstone Lava Fountain`) & decorative Monoliths (`wikiPage: "Monoliths"` / `"Water_fountains"`). |
| **Wiki-Index Stub Artifacts** | **19** | 0 | 19 | 0 | **PRUNE/HIDE** — plural Calamity wiki guide-page entries, not real items (listed below). |
| **Misplaced Utility / Consumable / Natural Props** | **18** | 15 | 2 | 1 | Glowsticks, portable storage, sundial/moondial, seeds/plants — listed below! |
| **Pylons** | **14** | 10 | 4 | 0 | **MISPLACED** — all biome Pylons except `Universal Pylon` (which is in `misc`!). |
| **TOTAL** | **2,805** | **2,273** | **515** | **17** | **100% accounted for (0 residual).** |

### Exact `blocks` Misplacements That Belong Elsewhere

1. **Crates → Loot / Bags (`34` items):**
   - Vanilla (26): `Azure`, `Boreal`, `Bramble`, `Corrupt`, `Crimson`, `Defiled`, `Divine`, `Dungeon`, `Frozen`, `Golden`, `Hallowed`, `Hellstone`, `Hematic`, `Iron`, `Jungle`, `Mirage`, `Mythril`, `Oasis`, `Obsidian`, `Ocean`, `Pearlwood`, `Seaside`, `Sky`, `Stockade`, `Titanium`, `Wooden Crate`.
   - Calamity (8): `Astral`, `Brimstone`, `Eutrophic`, `Hydrothermal`, `Monolith`, `Prism`, `Slag`, `Sulphurous Crate`.
2. **Pylons → Tools / Utility or Misc/World (`14` items):**
   - Vanilla (10): `Aether`, `Cavern`, `Desert`, `Forest`, `Hallow`, `Jungle`, `Mushroom`, `Ocean`, `Snow`, `Underworld Pylon`.
   - Calamity (4): `Astral`, `Crags`, `Sulphur`, `Sunken Pylon`. *(Pair with `Universal Pylon` from `misc`!)*
3. **Crafting, Arsenal & Altar Stations → `stations` (`11` items):**
   - `Ancient Altar` (C), `Astral Beacon` (C — boss summon altar), `Botanic Planter` (C), `Chlorophyte Extractinator` (V — referenced as recipe `st`!), `Eutrophic Shelf` (C), `Gluttony Blender` (C), `Lihzahrd Altar` (V), `Monolith Amalgam` (C), `Power Cell Factory` (C), `Static Refiner` (C), `Wulfrum Labstation` (C).
   - Also `Defender's Forge` (V — portable storage station) & `Eternia Crystal Stand` (V — event summon stand).
4. **Buff Stations & Wizard Candles → `stations` (`sub: buff-stations`, `18` items):**
   - Vanilla/Modified (11): `Ammo Box` (V), `Bast Statue` (M — +5 def), `Bewitching Table` (V), `Garden Gnome` (V — +0.2 Luck), `Heart Lantern` (V), `Peace Candle` (V), `Sharpening Station` (V), `Slice of Cake` (V), `Star in a Bottle` (V), `War Table` (V), `Water Candle` (V).
   - Calamity (7): `Chaos Candle`, `Effigy of Decay`, `Resilient Candle`, `Spiteful Candle`, `Tranquility Candle`, `Vigorous Candle`, `Weightless Candle`.
   - *(Plus `Campfire` variants [16] provide Cozy Fire regen — keep under Lighting or dual-tag as Buff Station!)*
5. **Misplaced Utility / Tools / Storage / Props (`18` items):**
   - **Portable Storage Summons (3):** `Void Bag` (V), `Closed Void Bag` (V), `Money Trough` (M) → `tools` or `summons`.
   - **Throwable Light Tools (3):** `Bouncy Glowstick` (V), `Fairy Glowstick` (V), `Sticky Glowstick` (V) → `tools` / `consumables`.
   - **Time/Portal/Event Utility (5):** `Enchanted Sundial` (V), `Enchanted Moondial` (V), `Portal Gun Station` (V), `Wulfrum Lure` (C — summons Wulfrum automatons), `Urn of Avarice` (C — Town NPC sacrifice/coin utility).
   - **Grab/Breakable Loot (3):** `Present` (V), `Party Present` (V), `Pigronata` (V) → `crates-bags` / novelty.
   - **Plants / Seeds / Buff Flower (4):** `Acorns` (V → seeds/materials), `Strange Plant` (V → dye quest mat), `Sunflower` (V — Happy! buff), `Sunflowers` (V — painting? verify).
6. **Wiki-Index Stub Artifacts (`19` items — remove/hide from item browse):**
   `Basins`, `Bathtubs`, `Beds`, `Cages`, `Candelabras`, `Chandeliers`, `Chests`, `Dressers`, `Effigies`, `Grandfather Clocks`, `Laboratory furniture`, `Lamps`, `Lanterns`, `Living Fire Blocks`, `Pianos`, `Sconce`, `Sofas`, `Toilets`, `Wall Mounted Bulbs`.

*(Also note: **28** Calamity `blocks` items are only here with `st` metadata on 5 items: `Ashen Accent Slab`, `Auric Land Mine`, `Auric Toilet`, `Basalt Slab`, `Scorched Remains`; 3 carry `dedicated` donor metadata: `Thank You`, `Thaumatic Chair`, `Zenith Throne`.)*

---

## 2. Stations (`264` items — 230 Vanilla / 32 Calamity / 2 Modified)

### Mutually Exclusive Breakdown (Sum = **264**)

| Subcategory | Total | Vanilla | Calamity | Modified | Notes |
|---|---:|---:|---:|---:|---|
| **Core Progression, Specialty & Buff Stations** | **45** | 36 | 7 | 2 | The actual useful stations players look for (listed below). |
| **Decorative Themed Work Benches** | **86** | 64 | 22 | 0 | All `<Theme> Work Bench` variants (excl. `Work Bench` and `Heavy Work Bench`). |
| **Decorative Themed Bookcases** | **64** | 63 (+`Martian Holobookcase`) | 0 | 0 | All Vanilla Bookcase variants (excl. plain `Bookcase`). **21** Calamity Bookcases are in `blocks`! |
| **Decorative Themed Sinks** | **66** | 66 | 0 | 0 | All Vanilla Sink variants. **21** Calamity Sinks are in `blocks`! |
| **Wiki-Index Stub Artifacts** | **3** | 0 | 3 | 0 | `Bookcases` (`id:10443`), `Sinks` (`id:12026`), `Work Benches` (`id:12515`). |
| **TOTAL** | **264** | **230** | **32** | **2** | **81.8% (216/264) are purely decorative furniture variants!** |

### The 45 Core Stations Currently in `stations`
- **Progression / Metal / Arsenal (16):** `Work Bench`, `Furnace`, `Hellforge`, `Adamantite Forge`, `Titanium Forge`, `Iron Anvil`, `Lead Anvil`, `Mythril Anvil`, `Orichalcum Anvil` (M), `Tinkerer's Workshop`, `Autohammer`, `Ancient Manipulator`, `Cosmic Anvil` (C), `Draedon's Forge` (C), `Altar of the Accursed` (C), `Heavy Assembler`.
- **Biome / Furniture Specialty (20):** `Sawmill`, `Loom`, `Living Loom`, `Glass Kiln`, `Ice Machine`, `Bone Welder`, `Flesh Cloning Vat`, `Decay Chamber`, `Honey Dispenser`, `Sky Mill`, `Solidifier`, `Steampunk Boiler`, `Blend-O-Matic`, `Meat Grinder`, `Lihzahrd Furnace`, `Dye Vat`, `Ashen Altar` (C), `Plague Infuser` (C), `Void Condenser` (C), `Profaned Crucible` (C).
- **Alchemy / Food / Buff (9):** `Alchemy Table`, `Imbuing Station`, `Cooking Pot`, `Cauldron`, `Keg`, `Teapot` (M), `Crystal Ball`, `Bookcase`, `Alchemy Flask` *(16 + 20 + 9 = **45**; `Heavy Work Bench` is renamed `Heavy Assembler` in Calamity).*

### Crafting, Arsenal & Buff Stations **MISSING** from `stations` (**27+ items**)

| Missing Station | Current `cat` | Mod | Type |
|---|---|---|---|
| `Chlorophyte Extractinator` | `blocks` | V | Crafting / Extractinating (`recFreq: 62`!) |
| `Extractinator` | `materials` | V | Extractinating |
| `Charging Station` | `materials` | C | Arsenal Lab Machine |
| `Power Cell Factory` | `blocks` | C | Arsenal Lab Machine |
| `The Codebreaker` | `summons` | C | Arsenal Boss Machine |
| `Codebreaker Base` (+ 5 parts) | `misc` | C | Arsenal Machine Component |
| `Static Refiner` | `blocks` | C | Calamity Specialty Station |
| `Eutrophic Shelf` | `blocks` | C | Calamity Specialty Station |
| `Ancient Altar` | `blocks` | C | Calamity Specialty Station |
| `Monolith Amalgam` | `blocks` | C | Calamity Specialty Station |
| `Botanic Planter` | `blocks` | C | Calamity Specialty Station |
| `Wulfrum Labstation` | `blocks` | C | Calamity Specialty Station |
| `Gluttony Blender` | `blocks` | C | Calamity Food Station |
| `Lihzahrd Altar` | `blocks` | V | World Boss Altar |
| `Demon Altar`, `Crimson Altar`, `Replica Demon Altar`, `Replica Crimson Altar` | `misc` | V | World Crafting Altars |
| `Bewitching Table`, `Sharpening Station`, `Ammo Box`, `War Table`, `Slice of Cake` | `blocks` | V | Active Buff Stations |
| `Bast Statue` (M), `Heart Lantern`, `Star in a Bottle`, `Garden Gnome`, `Peace Candle`, `Water Candle` | `blocks` | V/M | Passive Buff Stations |
| `Chaos Candle`, `Tranquility Candle`, `Resilient Candle`, `Spiteful Candle`, `Vigorous Candle`, `Weightless Candle`, `Effigy of Decay` | `blocks` | C | Calamity Buff Candles / Effigy |
| `Shadow Candle`, `Corruption Effigy`, `Crimson Effigy` | `materials` | V/C | Buff Candle / Effigies |

> **Recommendation:** Split `stations` into 3 sub-pills: **`Core Crafting` (~50–55)**, **`Buff Stations` (~25)**, and **`Decorative Variants` (~216 + 42 Calamity Bookcases/Sinks moved from `blocks`)**. Prune the 3 plural wiki stubs.

---

## 3. Vanity (`724` items — 670 Vanilla / 49 Calamity / 5 Modified)

### Mutually Exclusive Breakdown (Sum = **724**)

| Subcategory | Total | Vanilla | Calamity | Modified | Notes |
|---|---:|---:|---:|---:|---|
| **Vanity Armor, Outfits & Costume Masks** | **365** | 344 | 17 | 4 | Regular vanity clothes, seasonal/biome sets, 30 non-boss masks (e.g., `Cat Mask`, `Robot Mask`, `Mime Mask`, `Creeper Mask`), legacy Calamity helms (`God Slayer`/`Silva`), `Floret Protector` set (M), `Wandering Jingasa` (M). |
| **Dyes (incl. `Critter Shampoo`)** | **122** | 121 | 1 | 0 | Only `Defiled Flame Dye` (C) is here; **43** Calamity dyes sit in `misc`! |
| **Music Boxes** | **101** | 101 | 0 | 0 | All Vanilla! **113** Calamity/Modified Music Boxes sit in `accessories`! |
| **Developer & Dedicated Donor Sets** | **91** | 72 | 19 | 0 | Vanilla Expert Treasure Bag dev sets (72) + Calamity Patreon/Dedicated vanity sets (`Luci's`, `Xyk's`, `Set of Calamity`, `The High-Flying Finery`, `Ace's Apron`, `Oracle Headphones`, `Magic Scarf and Hat`, `Ha-pu Fruit`, `Little E`, `Ghost Bracelet`, `Glimmering Ribbon`, `Sharky Plush`). |
| **Boss Masks** | **21** | 21 | 0 | 0 | All 21 Vanilla boss/event-boss masks (from `King Slime` to `Moon Lord` + `Dark Mage`, `Ogre`, `Betsy`). |
| **Monoliths & Visual Filters** | **11** | 11 | 0 | 0 | `Aether`, `Blood Moon`, `CRT`, `Nebula`, `Retro`, `Solar`, `Stardust`, `Void`, `Vortex Monolith` + `Film Projector`, `Radio Thing`. *(Note: 5 Calamity monoliths sit in `misc`!)* |
| **Wiki-Index / Set-Summary Stubs** | **8** | 0 | 8 | 0 | **PRUNE/HIDE** — `Ancient God Slayer set`, `Calamitous set`, `Legacy vanity headpieces`, `Luci's set`, `Old Hunter set`, `Set of Calamity`, `The High-Flying Finery`, `Xyk's Blessing`. |
| **Hair Dyes** | **4** | 0 | 4 | 0 | `Adrenaline`, `Rage`, `Stealth`, `Wing Time Hair Dye` (C). **13 Vanilla Hair Dyes sit in `misc`!** |
| **Misplaced Functional Item** | **1** | 0 | 0 | 1 | **`Flame Waker Boots`** (`id:4822`, Modified) — *"25% increased Heat debuff damage; Attacks light enemies on fire"* → **Move to `accessories`!** |
| **TOTAL** | **724** | **670** | **49** | **5** | **100% accounted for (0 residual).** |

### Misplacements & Key Findings in `vanity`
- **Misplaced functional accessory:** `Flame Waker Boots` (Modified — grants real combat stats in Calamity!) must move to `accessories`.
- **Vanity items with notable non-stat utility:** `Critter Shampoo` (dyes minions), `Magic Scarf and Hat` (snowman transform, `Noseless Popo`), `Abandoned Wulfrum Helmet` (can be worn as regular helmet), `Xyk's Blessing (Blue/Orange)` (visual dash/wing/death effects).
- **Consolidating Music Boxes & Dyes:** Moving **113** Calamity Music Boxes from `accessories`, **43** Calamity Dyes from `misc`, **13** Vanilla Hair Dyes from `misc`, and **5** Calamity Monoliths from `misc` into `vanity` creates one cohesive **`Vanity & Audio`** category (~890 real items after pruning the 8 stubs & moving `Flame Waker Boots`!).

---

## 4. Misc (`575` items — 242 Vanilla / 331 Calamity / 2 Modified)

### Why are `331` Calamity items in `misc`?
Because the scraper used `misc` as a catch-all fallback when Calamity `wikiPage` names weren't mapped to target categories — **dumped verbatim** are `Lore_items` (54), `Dyes` (43), `Wall_Mounted_Bulbs` (30), `Laboratory_furniture` (27), `Treasure_Bag` (25), `Turrets` (14), `Torches` (11), `Pianos` (9), `Cages` (9), `Sofas` (8), `Fishing` (8), `The_Codebreaker` (6), `Seeking_Mechanisms` (6), `Tinkerer_Vouchers` (5), `Basins` (5), `Monoliths` (5), `Schematics` (5), `Vents` (3), `Platforms` (3), `Beds` (2), `Grandfather_Clocks` (2), `Candles` (1), `Sconce` (1), `Sanguine_Tangerine` (1).

### Complete Mutually Exclusive Breakdown (Sum = **575**)

| Subcategory | Total | Vanilla | Calamity | Modified | Recommended Destination |
|---|---:|---:|---:|---:|---|
| **Misplaced Blocks, Furniture & Lighting** | **97** | 0 | 97 | 0 | `blocks` *(30 Wall Mounted Bulbs, 24 Lab Furniture [excl. 3 reinforced crates counted in grab bags below], 11 Torches, 9 Pianos, 8 Sofas, 5 Basins, 3 Platforms, 2 Beds, 2 Clocks, 1 Candle, 1 Sconce, 1 `Giant Plantera Bulb` = **97**).* |
| **Lore Items** | **54** | 0 | 54 | 0 | `misc` / World → `sub: lore-logs` |
| **Quest Fish** (`qf: 1`) | **49** | 41 | 8 | 0 | `misc` → `sub: quest-fish` (or Fishing hub link) |
| **Dyes (non-Hair)** | **43** | 0 | 43 | 0 | `vanity` → `sub: dyes` |
| **Boss Treasure Bags / Coffers / Caches** | **43** | 18 | 25 | 0 | `misc`/Loot → `sub: bags-crates` *(incl. `Treasure Box (Exo Mechs)`, `Treasure Cache (Yharon)`, `Treasure Coffer (Calamitas)`)* |
| **Traps, Turrets, Vents, Altars & Team Blocks** | **41** | 24 | 17 | 0 | **14** Turrets, **3** Vents, **2** Gas Traps, **18** Team Blocks/Platforms → `blocks`; **4** Altars (`Demon/Crimson` + Replicas) → `stations` |
| **Tools, Utility, Novelty & Junk** | **34** | 33 | 1 | 0 | Split: `Honey/Lava Bucket`, `Dirt Rod`, `Purification Powder`, `Rope Coils` (4), `Phasic Warp Ejector` → `tools`; `Smoke Bomb`, `Rainbow Glowstick`, `Drumstick`, `Marshmallow on a Stick` → `consumables`/`tools`; `Etherian Mana`, `Defender Medal`, `Damage/Life/Mana Booster` → combat/event tokens; `Beach Ball`, `Football`, `Bubble Wand`, `Confetti Gun`, `Kwad Racer Drone`, `Wall Racer Car`, `Rain Song`, `Sparkle Slime Balloon`, `Coal`, `Tin Can`, `Old Shoe`, `Antlion Eggs`, `Giant Tiki`, `Huge Dragon Egg`, `Ivy`, `Disgusting Slop` (C) → `novelty` |
| **Seeds, Saplings & Fertilizer** | **32** | 28 | 3 | 1 | `misc`/World → `sub: seeds-farming` *(incl. `Pumpkin Seed`, `Fertilizer` [M], `Infused Fertilizer`, `Small Spine`, `Sanguine Tangerine Plant`)* |
| **Permanent Upgrades** | **28** | 12 | 15 | 1 | **Move to `consumables` → `sub: perm-upgrades`!** *(Incl. `Arcane Crystal` [M], `Aegis Fruit`, `Ambrosia`, `Artisan Loaf`, `Demon Heart`, `Vital Crystal`, `Galaxy Pearl`, `Gummy Worm`, `Minecart Upgrade Kit`, `Peddler's Satchel`, `Torch God's Favor`, `Advanced Combat Techniques` Vol.1/2, `Celestial Onion`, `Comet Shard`, `Ectoheart`, `Electrolyte Gel Pack`, `Enchanted Starfish`, `Ethereal Core`, `Infernal Blood`, `Miracle Fruit`, `Mushroom Plasma Root`, `Phantom Heart`, `Red Lightning Container`, `Sacred Strawberry`, `Sanguine Tangerine`, `Starlight Fuel Cell`, `Tainted Cloudberry`)* |
| **Kites** | **24** | 24 | 0 | 0 | `misc` → `sub: novelty` (kites/toys) |
| **Paints & Coatings** | **20** | 20 | 0 | 0 | `blocks` (painting supplies) or `vanity` / `tools` |
| **Grab Bags, Lock Boxes & Reinforced Crates** | **14** | 6 | 8 | 0 | `misc`/Loot → `sub: bags-crates` *(Vanilla: `Golden/Obsidian Lock Box`, `Goodie Bag`, `Herb Bag`, `Oyster`, `Geode`; Calamity: `Abyssal/Sulphuric Treasure`, `Starter Bag`, `Stuffed Fish`, `Abandoned Crate`, `Aged/Auric/Reinforced Crate`)* |
| **Wiki-Index Stub Artifacts** | **14** | 0 | 14 | 0 | **PRUNE/HIDE** — `Adrenaline Meter`, `Boss Health Bar`, `Charge Meter`, `Draedon's Logs`, `Enchantment`, `Flight Time Bar`, `Pots`, `Rage Meter`, `Schematics`, `Speedrun Timer`, `The Stealth Meter`, `Tinkerer Vouchers`, `Treasure Bag`, `Vents`. |
| **Hair Dyes** | **13** | 13 | 0 | 0 | `vanity` → `sub: dyes` *(incl. `Hair Dye Remover`)* |
| **Keys & Chest Lock** | **12** | 12 | 0 | 0 | `misc`/Loot → `sub: keys` (`Golden`, `Shadow`, `Temple`, `Corruption`, `Crimson`, `Hallowed`, `Jungle`, `Frozen`, `Desert`, `Key of Light`, `Key of Night`, `Chest Lock`) |
| **Monoliths, Globes & `Universal Pylon`** | **9** | 4 | 5 | 0 | **5** Calamity Monoliths (`Astral Projector`, `Draconic Incense`, `Exo Obelisk`, `Monolith of the Accursed`, `Plague Humidifier`) → `vanity`; **3** Globes (`Moon/Tree/World`) → `vanity` or `blocks`; `Universal Pylon` → Pylons |
| **Critter Cages** | **9** | 0 | 9 | 0 | `blocks` → `sub: cages-terrariums` |
| **Codebreaker Parts** | **6** | 0 | 6 | 0 | `stations` / `materials` (tag `arsenal`) |
| **Seeking Mechanisms** | **6** | 0 | 6 | 0 | `tools` (Draedon lab locators) |
| **Tinkerer Vouchers** | **5** | 0 | 5 | 0 | `consumables` (reforge vouchers) |
| **Town NPC Licenses & Gifts** | **5** | 3 | 2 | 0 | `summons` (`Bunny/Cat/Dog License`, `The Housing Contract`) + `novelty` (`The Gift`) |
| **Critters, Bait & Release** | **5** | 3 | 2 | 0 | `Repair Unit` (C), `Nanodroid` (C) → Critters/Bait; `Can Of Worms`, `Chum Bucket`, `Release Doves` → Fishing/Novelty |
| **Calamity Non-Quest Fish** | **5** | 0 | 5 | 0 | `materials` → `sub: fish` (`Charred Lasher`, `Fish of Flight`, `Glimmering Gemfish`, `Gorecodile`, `Greenwave Loach`) |
| **Schematics** | **5** | 0 | 5 | 0 | `misc` → `sub: lore-logs` (`Encrypted Schematic` ×4 + `Schematic (Sunken Sea)`) |
| **Misplaced Weapons / Explosives** | **2** | 1 | 1 | 0 | **`Coldheart Icicle`** (C, `r:17`, weapon!) → `weapons`; **`Explosive Bunny`** (V) → `ammo`/`weapons`/`novelty` |
| **TOTAL** | **575** | **242** | **331** | **2** | **100% accounted for (0 residual).** |

> **The 2 Modified items in `misc`:**
> 1. `Arcane Crystal` (`id:5339`) — *"Additional Calamity Shimmer transmutation"* (belongs in `consumables` → `perm-upgrades`).
> 2. `Fertilizer` (`id:5438`) — *"Calamity Mod adds a craftable recipe (Placed Bottle)"* (belongs in `seeds-farming`).

---

## 5. Encyclopedia & Reference Collections Audit

### Current State & Exact Counts

| Collection | Count | Mod Split (V / C / M) | Current `SECTION_SUBFILTERS` (`js/store.js`) | Issues / Overlaps / Improvements |
|---|---:|---|---|---|
| **Bosses** | **69** | 0 / 35 / 34 | `All`, `Pre-HM`, `Hardmode`, `Post-ML`, `Mini-Boss`, `Event`, `Hidden` | **1.** `Lunar` (4 pillars) silently merged into `Hardmode` (19→23) & `Endgame` (3: Yharon, Exo Mechs, SCal) merged into `Post-ML` (9→12). **2.** Duplicates the orthogonal `Progression` filter right below it! Keep `Pre-HM / Hardmode / Post-ML / Endgame / Mini-Boss / Event / Hidden` crisp, OR let `Progression` own tiers and sub-filter own `Boss Type` (`Main`, `Mini-Boss`, `Event`, `Hidden`). |
| **NPCs** | **45** | 17 / 6 / 22 | `All`, `Pre-HM`, `Hardmode`, `Post-ML`, `Pets & Slimes` | **Missing `Wandering` pill!** All 3 Wandering NPCs (`Traveling Merchant`, `Skeleton Merchant`, `Shady Salesman`) are silently lumped into `Pre-HM` because `!obj.hm`. Add `Wandering` pill (and note `Town Piggy` is grouped under `Pets & Slimes` with 3 pets + 8 town slimes = 12). |
| **Events** | **21** | 5 / 2 / 14 | `All`, `Pre-HM`, `Weather`, `Hardmode`, `Post-ML`, `Seasonal`, `Calamity` | **`Calamity` pill mixes Mod origin with Event type!** `Acid Rain` matches both `Pre-HM` and `Calamity`; `Boss Rush` matches both `Post-ML` and `Calamity`. Drop `Calamity` sub-pill (the `Mod` filter already handles it!). |
| **Biomes & Structures** | **32** | 19 / 13 / 0 | `All`, `Surface`, `Underground`, `Evil & HM`, `Special & Hubs`, `Calamity` | **Three overlaps:** (1) `Calamity` duplicates the `Mod` filter; (2) `Jungle Temple` (`Hardmode Structure`) matches **both** `Evil & HM` and `Special & Hubs`; (3) `Fishing & Crates` (`tier: "Guide"`, `isFishingHub: true`) shows up under `Surface`! Split cleanly into: `Surface & Space`, `Underground & Hell`, `Evil & HM`, `Structures & Hubs`, `Special` — and move `Fishing & Crates` purely to Reference Guides (or keep pinned link). |
| **Bestiary (Enemies)** | **525** | 359 / 166 / 0 | `All`, `Enemies` (385), `Mini-Bosses` (36), `Critters` (104) | Clean `kind` split, **zero** boss-name overlap (`0/69`). Opportunity: normalize raw `env` strings (`Surface / Biome`: 58, `Calamity Biome`: 29, etc.) into optional Biome filter chips, and cross-link `Critters` (104) ↔ Cages (105). |
| **Buffs** | **280** | 148 / 107 / 25 | `All`, `Debuffs` (112), `Flasks` (11), `Buffs` (118), `Stations` (12), `Alcohols` (23), `Candles` (4) | Very crisp `kind` split! Minor gaps: `Buffs` (118) is broad (potions, food, pets, armor sets, Calamity modes), and **36 buffs** carry `bossImmunities` with no filter chip. Keep `Stations` (12) & `Candles` (4) cross-linked to our proposed `stations` → `buff-stations` bucket. |
| **Modifiers / Enchants / Vouchers** | **104** mod / **12** ench / **5** exhume / **5** vouchers | Mod: 67 / 21 / 16 | Guide tab inside `modifiers` (`pool`: 8 values incl. `voucher: 1` for `Horrible`) | Clean data, **one label discrepancy:** `reforgeTiers.categories` has **7** category tables (`Accessories`, `Melee Non-Swords`, `Melee Swords & Tools`, `Ranged`, `Magic`, `Summon`, `Rogue`), each with **6 tiers** — UI accurately says "6-tier reforge". Keep `voucher` (`Horrible`) clearly badged as Combat Voucher-only. |

### Reference Guides (`10` Pages) — Overlaps & Suggested Micro-Grouping

Currently `REFERENCE_PAGES` is a flat list of 10 pills with **4 content overlaps**:
1. **Enchantments (12) & Exhume (5)** appear in **both** `modifiers` and `rogue-stealth`. → Canonical home: **`modifiers`** (with cross-link from `rogue-stealth`).
2. **Permanent Upgrades (28)** appear in **both** `shimmer` and `arsenal-abyss`. → Canonical home: **`arsenal-abyss`** interactive checklist (with Shimmer transmutations linked from `shimmer`).
3. **Fishing (`fishing`)** appears as **both** a Reference Guide and a `biomes` entry (`Fishing & Crates`).
4. **Arsenal Labs & World Shrines** appear in **both** `biomes` (`Hub`: 2 entries) and `arsenal-abyss`.

**Recommended 3 Micro-Clusters for Home Hub & Reference Switcher** *(keeps all 10 guides, zero new tabs)*:
- **Progression & Combat:** `calamity-modes` (Rage & Adrenaline), `rogue-stealth` (Rogue & Stealth), `modifiers` (Modifiers, Reforging & Enchants), `mechanics` (Formulas, DR & Nerfs)
- **World & Exploration:** `arsenal-abyss` (Labs, Abyss & 28 Upgrades), `housing` (Housing, NPCs & Pylons), `shimmer` (Shimmer & Ore Ladder)
- **Gear, Brewing & Utility:** `mobility` (Wings, Tracers & Mounts), `alchemy` (Alchemy, Herbs & Blood Orbs), `fishing` (Fishing & Crates)

---

## Summary of Priority Actions for `00-OPTIMAL-CATEGORIZATION-STRATEGY.md`

1. **Prune/Hide 44 wiki-index plural stub entries** (`blocks`: 19, `stations`: 3, `vanity`: 8, `misc`: 14) so they never pollute search counts or category views.
2. **Eliminate the `misc` junk drawer** by remapping the 97 blocks/furniture/lighting, 43 dyes, 13 hair dyes, 25+18 boss bags, 14 turrets, 28 permanent upgrades, 9 cages, 5 fish, 5 monoliths, and `Coldheart Icicle` (`weapons`).
3. **Unify split families:** Music Boxes (214 → `vanity`), Dyes & Hair Dyes (181 → `vanity`), Torches (36 → `blocks`), Crates (38 → Loot/Bags), Pylons (15 → Utility/World), Cages (105 → `blocks`), Permanent Upgrades (33 → `consumables`), and Core/Buff Stations (+27 missing items → `stations`).
4. **Sub-filter `blocks` (2,805 → ~2,750 real items) into clean 2nd-level pills** (`Blocks & Walls`, `Furniture`, `Lighting`, `Banners`, `Paintings`, `Statues`, `Trophies & Relics`, `Wiring & Traps`, `Cages & Pots`) so no player ever scrolls through 2,805 mixed tiles.
5. **Fix the 3 Encyclopedia sub-filter bugs:** add `Wandering` to `npcs`, drop duplicate `Calamity` pills from `events` & `biomes`, fix `Jungle Temple` double-match and `Fishing & Crates` under `Surface`.
