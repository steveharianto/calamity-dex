# 00 — Optimal Categorization & Browsing Strategy for CalamityDex

> **Lead Information Architecture Spec** synthesizing programmatic audits across all **`8,761` items** (`6,138` Vanilla base [`5,852` pure + `286` modified] + `2,623` Calamity Mod v2.2.4), **6 Encyclopedia domains** (`69` bosses, `45` NPCs, `21` events, `32` biomes, `525` bestiary, `280` buffs), **`102` armor sets**, **`104` modifiers / `12` enchantments / `5` exhume / `5` vouchers**, and **`10` Reference Guides**.
>
> **Companion Audits:** [01-combat-weapons-armor-accessories.md](01-combat-weapons-armor-accessories.md) (`2,442` items) · [02-tools-consumables-materials-summons.md](02-tools-consumables-materials-summons.md) (`1,951` items) · [03-blocks-stations-vanity-misc-encyclopedia.md](03-blocks-stations-vanity-misc-encyclopedia.md) (`4,368` items + Encyclopedia/Reference).
>
> **Verification Guarantee:** Every before → after migration total, every Level-2 `sub` count, every orthogonal facet total, every `328px` sidebar pill-wrap height, and every byte-size delta in this document was empirically verified by executing the exact deterministic rule cascade in Node against live `data/calamity-data.js` (`8,761 / 8,761` items classified, `0` dropped, `0` duplicated, `103 / 103` globally unique 3-char `sub` slugs, largest single `sub` bucket = `811` items).

---

## 1. Executive Diagnosis: Structural Flaws in the Current 12-Category System

The current flat 12-category item taxonomy (`data/calamity-data.js` + `js/store.js`) was inherited from raw Terraria wiki scraping and Calamity Cargo fallbacks. Across all **`8,761`** items, **12 systemic architectural defects** severely degrade browsing and discovery:

| # | Flaw | Exact Quantitative Impact | Root Cause & Player Pain |
|---|---|---|---|
| **1** | **`blocks` Mega-Blob** | **`2,805` items** (`32.0%` of entire DB) | Dumps furniture (`992`), lighting (`499`), enemy banners (`307`), paintings (`209`), wiring/traps (`162`), statues (`116`), cages (`96`), boss trophies/relics (`95`), terrain (`94`), walls (`49`), tombstones/pots (`49`), **34 fishing crates**, **14 pylons**, **31 crafting/buff stations**, **18 utility/storage props**, and **19 wiki stubs** into one unsearchable wall. |
| **2** | **`materials` Hijacking (`usedInRec` Bug)** | **`782 / 1,158` (`67.5%`) misplaced!** | `1,146 / 1,158` (`99.0%`) of `materials` landed there solely because `usedIn > 0`, pulling **300 walls**, **239 terrain/bricks**, **76 chests**, **65 platforms**, **19 torches/candles**, **18 furniture**, **15 wiring/traps**, **12 fences**, **12 paints**, **3 banners**, **`Extractinator`**, **`Charging Station`**, **`Mana Crystal`**, **`Water Bucket`**, and **2 stubs** out of their true homes — while `1,430` items in *other* categories also have `usedIn > 0` (`2,665` total via `anyGroups`). "Used in a recipe" is an **orthogonal boolean facet**, not a category! |
| **3** | **`misc` Calamity Junk Drawer** | **`575` items** (`331` Calamity, `242` Vanilla, `2` Modified) | Unmapped Calamity `wikiPage` buckets fell through to `misc`: **97** blocks/furniture/lighting, **54** Lore items, **43** Calamity dyes, **25** Calamity boss bags (+ **18** Vanilla = `43`), **14** Arsenal turrets, **14** wiki stubs, **9** cages, **5** monoliths, **5** fish, plus **28** Permanent Upgrades, **49** Quest Fish, **18** team blocks, **13** Vanilla hair dyes, **12** keys, **4** altars, and **`Coldheart Icicle`** (Melee weapon!). |
| **4** | **`weapons` Classless/None Leaks & Missing Subtypes** | **`35` `(none)` weapons** + **6 cross-cat weapon leaks** | Of `35` `(none)` weapons, **`30` are NOT weapons**: `18` mining explosives, `4` thrown biome waters, `4` fireworks, `4` placeable cannons/mines, plus `1` ghost stub (`Turrets`), `2` unclassed Calamity weapons (`Relic of Deliverance` → `Classless`, `Evil Smasher` → `Melee`), and `2` 1.4.5 novelty weapons (`Mud Ball`, `Pretty Mirror`). Meanwhile **`Sergeant United Shield`** (`accessories`), **`Coldheart Icicle`** (`misc`), and **`Spadefish` / `Trident` / `Cattiva`×2** (`tools`) are missing from `weapons`. Zero weapon subtype filters exist (`1,189` weapons only split by 5 classes). |
| **5** | **`accessories` Noise & Rework Leak** | **`131 / 680` (`19.3%`) non-accessories** | Polluted by **`113` Music Boxes** (`112` Calamity + blank `Music Box`), **`15` Golf Balls**, **`2` wiki stubs** (`Monoliths`, `Wings`), and **`1` weapon** (`Sergeant United Shield`). Meanwhile **`Flame Waker Boots`** (reworked by Calamity with `+25% Heat debuff damage` + fire attacks) is buried in `vanity`. |
| **6** | **`ammo` 50% Non-Combat Pollution** | **`81 / 162` (`50.0%`) non-combat** | Terraria's internal `useAmmo` flag leaks **`46` catchable critters**, **`7` fishing baits & boss worms** (`Truffle Worm`, `Bloodworm`), **`10` Sand Blocks**, **`9` Clentaminator Solutions**, **`4` Coins**, and **`5` multi-use items** (`Acorn`, `Ale`, `Fallen Star`, `Gel`, `Wulfrum Metal Scrap`) into `ammo`. Only `81` items are true combat ammunition (+ `Cannonball` stuck in `blocks` + `Empty Bullet` in `materials` = `83`). |
| **7** | **`summons` Mixing 3 Unrelated Player Intents** | **`250` items** (`54+3` combat vs `71` mounts vs `120` pets) | Mixes **Boss & Event Summons** (`54` + `3` hybrids) with **Mounts & Minecarts** (`71`) and **Cosmetic & Light Pets** (`120`). Meanwhile all `3` Town Pet Licenses + `The Housing Contract` sit in `misc`, `Truffle Worm`/`Bloodworm` sit in `ammo`, and `Minecart Track` + `Super Dummy` leak into `summons`. |
| **8** | **`stations` Drowned by Decorative Furniture** | **`216 / 264` (`81.8%`) decorative variants** | `45` real crafting stations are buried beneath `216` themed Work Benches/Bookcases/Sinks (+ `3` stubs), while **`27+` core crafting, lab, and buff stations** (`Chlorophyte Extractinator`, `Extractinator`, `Charging Station`, `Power Cell Factory`, `The Codebreaker` + 6 parts, `Demon/Crimson Altar`, `Static Refiner`, `Eutrophic Shelf`, `Ancient Altar`, `Botanic Planter`, `Wulfrum Labstation`, `Bewitching Table`, `Sharpening Station`, `Ammo Box`, `War Table`, `Slice of Cake`, `Bast Statue`, `Heart Lantern`, `Star in a Bottle`, 6 Calamity Special Candles, 3 Effigies) sit outside `stations` — and **`44`** Calamity Bookcases (`22`) & Sinks (`22`) sit in `blocks` instead of `stations`. |
| **9** | **Fragmented Families (`vanity`, `potions`, Upgrades)** | **Music Boxes (`214`), Dyes (`180`), Perm Upgrades (`31`), Food (`96`)** | Music Boxes split `vanity` (`101`) vs `accessories` (`113`); Dyes+Hair Dyes (`162` dyes + `17` hair dyes + `1` `Critter Shampoo`) split `vanity` (`124`) vs `misc` (`56`); Torches split `materials` (`17`) vs `misc` (`11`) vs `blocks` (`8`); Cages split `blocks` (`96`) vs `misc` (`9`); Fishing Crates split `blocks` (`34`) vs `misc` (`1` `Abandoned Crate`, total `35`); Pylons split `blocks` (`14`) vs `misc` (`1`); **Permanent Upgrades (`31`)** split `misc` (`28`) vs `potions` (`2`) vs `materials` (`1`). `potions` (`227`) is **42.3% Food (`96`)** and **10.6% Alcohol (`24`)** — `Potions` is the wrong label! |
| **10** | **`armor` Piece-Only View Hides Calamity Reworks** | **`386` loose pieces vs `102` sets** | Only **`3`** individual armor pieces carry `mod: "modified"`, whereas **`26` of `102` armor sets** carry reworked Calamity set bonuses — browsing loose pieces hides **23 of 26 Calamity armor reworks**. Plus `8` Gem/Mystic Robes have `x.set === undefined` because each belongs to two sets (`Wizard set` & `Magic Hat set`). |
| **11** | **53 Wiki-Index Gallery/Stub Artifacts** | **`53` non-item pages** in `items[]` | Plural overview pages (`Turrets`, `Monoliths`, `Wings`, `Fishing poles`, `Hooks`, `Seeking Mechanisms`, `Spawn blockers`, `Bars`, `Ores`, `Basins`, `Chests`, `Bookcases`, `Work Benches`, `Adrenaline Meter`, `Speedrun Timer`, `Treasure Bag`, etc.) slipped past `scrape_calamity.py`'s initial 17-item gallery blacklist (`1` weapons, `2` accessories, `4` tools, `2` materials, `19` blocks, `3` stations, `8` vanity, `14` misc). |
| **12** | **Encyclopedia & Reference Filter Bugs / Overlaps** | **4 filter bugs + 4 guide overlaps** | `npcs` omits `Wandering` (3 NPCs lumped into `Pre-HM`); `events` & `biomes` duplicate `Calamity` alongside the `Mod` filter; `Jungle Temple` double-matches `Evil & HM` + `Special & Hubs`; `Fishing & Crates` matches `Surface`; `#srcFilters` omits `Exhume` (`5` items); and `10` Reference Guides appear as an ungrouped flat list with 4 duplicated sub-sections. |

### Cross-Audit Data Reconciliations (Empirically Verified via Node)
Resolving six minor count/classification discrepancies across Audits `01`, `02`, and `03` against live `data/calamity-data.js`:
1. **Permanent Upgrades = exactly `31` (NOT `33`):** `28` items from `guides.arsenalAbyss.permanentUpgrades` (currently in `misc`) + `Life Crystal` (`id:29`) & `Life Fruit` (`id:1291`, `potions`) + `Mana Crystal` (`id:109`, `materials`). Audit 03's extra `2` (`Blood Orange` `id:4285`, `Elderberry` `id:4289`) are **Vanilla Terraria fruit foods** (`Well Fed`), NOT Calamity Permanent Upgrades (`Sanguine Tangerine` and `Tainted Cloudberry` are the Calamity upgrades, carrying `Blood Orange`/`Elderberry` as historical `aliases`).
2. **Vanilla Paintings `Acorns` (`id:3055`) & `Sunflowers` (`id:1427`):** Both are Vanilla wall **Paintings** (staying in `blocks → art`), distinct from `Acorn` (`id:27`, tree seed → `world → sed`) and `Sunflower` (`id:63`, Happy! buff flower → `stations → buf`).
3. **Grappling Hooks = exactly `29` (matching `DATA.mobility.hooks` 29/29):** Audit 02 counted `30` because `Hotline Fishing Hook` matched `*Hook`; `Hotline Fishing Hook` is a **Fishing Rod** (`tools → tfh`, bringing `Fishing & Nets` to `23` = `20` rods + `3` bug nets).
4. **Dyes & Hair Dyes = exactly `180` (NOT `182`):** `162` Dyes (`119` Vanilla/Cal in `vanity` + `43` Calamity in `misc`) + `17` Hair Dyes (`4` Calamity in `vanity` + `13` Vanilla in `misc` incl. `Hair Dye Remover`) + `1` `Critter Shampoo` = `180`. Audit 03's `122` vanity dyes included `Dye Trader Robe` & `Dye Trader's Turban`, which are vanity **Outfits** (`vanity → out`), not dyes!
5. **Souls & Essences (`25`) & `Galactica Singularity`:** Audit 02 §3 Part A mentions `Galactica Singularity`, which is absent from live `data/calamity-data.js` and blacklisted in `FORBIDDEN_ENTITIES` (removed in v2.2.4); the `25` real `Souls & Essences` items already sum to `25` without it.
6. **Lab Crates (`3` Furniture), Calamity Bookcases/Sinks (`44`), & 5 Calamity `misc` Fish:** `Aged Reinforced Crate`, `Auric Reinforced Crate`, and `Reinforced Crate` carry `wikiPage: "Laboratory_furniture"` + `rec: 1` (crafted decor → `blocks → frn`, making true Fishing Crates = `35` = `34` `blocks` + `1` `Abandoned Crate`). Calamity Bookcases (`22`) + Sinks (`22`) moved from `blocks` to `stations → dec` = **`44`** (not `42`, reconciling `216 + 44 = 260` = `86` Work Benches + `86` Bookcases + `88` Sinks). Of the `5` Calamity `misc` fish (`usedIn === 0`), `3` are openable grab-bag fish (`Fish of Flight`, `Glimmering Gemfish`, `Gorecodile` → `world → bag` alongside `Stuffed Fish`) and `2` are vendor-only fish (`Charred Lasher`, `Greenwave Loach` → `world → nov`), keeping `materials → mfn` `100%` (`36/36`) crafting-ingredient fish!

---

## 2. The Optimal 2-Level + Faceted Taxonomy Architecture

### Core Design Principle: 3 Orthogonal Layers, Zero Category Overload
1. **Level 1 (`cat`) — 12 Mutually Exclusive Primary Categories** (same top-level pill count as today: `All` + `12` = `13` pills, zero sidebar bloat!). Every item belongs to **exactly one** primary home matching what the item *is*.
2. **Level 2 (`sub`) — Contextual Subcategories** (shown **ONLY** when a primary category is active, `3–9` scannable pills per category, zero empty buckets, zero `1,000+` blobs, zero catch-all junk drawers).
3. **Level 3 — Orthogonal Facets** (`Mod`, `Progression`, `Acquisition`, `Used in Craft`, `Class`, `Dual-Use Ammo`, `True Melee`, `Dedicated`). Cross-cutting properties NEVER steal items out of their true primary category!

---

### 2.1 Level 1 — Primary Categories (`cat`, Exactly 12 Buckets = `8,761` Items)

> **Dual-Label Discipline (Anti-Overflow Rule):** Each primary category defines a full **`label`** (Home Hub, breadcrumbs, tooltips) AND a compact **`pillLabel`** (`<= 11 chars`) for the `350px` Desktop sidebar so all `13` pills (`All` + `12`) wrap to **exact `3` rows (`72px`)** — identical to today!

| # | `cat` Key | Full Label | Sidebar `pillLabel` | Before | After (`8,761` Exact) | Post-Stub Prune (`8,708`) | Net Delta | Primary Purpose & Key Migrations |
|---|---|---|---|---:|---:|---:|---:|---|
| 1 | `weapons` | **Weapons** | `Weapons` | 1,214 | **1,189** | 1,189 | `-25` | Combat weapons only. Evicts `30` non-weapon `(none)` items (`18` bombs, `4` waters → `tools`; `4` placeables → `blocks`; `4` fireworks → `world`) + `1` stub (`Turrets`). Imports `Sergeant United Shield`, `Coldheart Icicle`, `Spadefish`, `Trident`, `Cattiva`, `Trusty Cattiva` (`+6`). |
| 2 | `armor` | **Armor** | `Armor` | 386 | **386** | 386 | `0` | All `386` armor pieces (`373` across `102` armor sets + `13` standalone pieces). Default UI view switches to **`Sets (102)`** with **`Sets \| Pieces`** toggle! |
| 3 | `accessories` | **Accessories** | `Accessories` | 680 | **550** | 550 | `-130` | Genuine equippable accessories only. Evicts `113` Music Boxes → `vanity`, `15` Golf Balls → `world`, `Sergeant United Shield` → `weapons`, `2` stubs (`Monoliths`, `Wings`). Imports **`Flame Waker Boots`** from `vanity` (`+1`). |
| 4 | `tools` | **Tools** | `Tools` | 316 | **399** | 399 | `+83` | Mining/chopping, hooks, fishing rods/nets, recall/pylons, liquids/explosives/terraformers, wiring/paint/building wands, toggles/storage. Imports `18` explosives + `4` waters (`weapons`), `9` Solutions (`ammo`), `15` Pylons (`14` `blocks` + `1` `misc`), `32` Paints/Coatings (`20` `misc` + `12` `materials`), `6` Seeking Mechanisms, `11` storage/light props (`blocks`), `9` utility tools (`misc`), `4` bucket/glowsticks (`materials`), `Super Dummy` (`summons`). Evicts `4` weapons, `2` Digtoise pals (`summons`), `17` Golf items (`world`), `4` stubs. |
| 5 | `consumables` | **Consumables** *(was `potions`)* | `Consumables` | 227 | **255** | 255 | `+28` | Renamed from `Potions` (which was 42% food!). Imports **all `28` Perm Upgrades** (`misc`) + **`Mana Crystal`** (`materials`) = **`31` Perm Upgrades**, **`Ale`** (`ammo`, +`ammo:1`), `5` Tinkerer Vouchers, `Drumstick`, `Marshmallow on a Stick`, `Smoke Bomb` (`misc`). Evicts `7` auto-pickups (`world`) + `Bottled Water`/`Mushroom`/`Glowing Mushroom` (`materials`). |
| 6 | `ammo` | **Ammo** | `Ammo` | 162 | **83** | 83 | `-79` | Pure combat ammunition only (`81` baseline + `Empty Bullet` from `materials` + `Cannonball` from `blocks`; `Dryad's Tear` filed under `Bullets`). Evicts all `81` non-combat/dual-use items to their true homes while stamping **`ammo: 1`** so the `+ Dual-Use Ammo` toggle still surfaces them on demand! |
| 7 | `materials` | **Materials** | `Materials` | 1,158 | **339** | 339 | `-819` | **Slashed `-70.7%`!** True ores/bars, boss progression reagents, souls/essences, gems, mob drops, herbs/woods/fossils, ingredient fish (`36/36` `usedIn > 0`), Arsenal tech. Evicts **`782`** misplaced blocks/walls/chests/platforms/torches/banners/furniture/wiring/stations/paints/tools/perm-upgrades + **`54`** critters (`world`). Imports `Fallen Star`, `Gel`, `Wulfrum Metal Scrap` (`ammo`), `Bottled Water`, `Mushroom`, `Glowing Mushroom` (`potions`), `Strange Plant` (`blocks`). |
| 8 | `summons` | **Summons** | `Summons` | 250 | **255** | 255 | `+5` | Boss & Event Summons, Mounts, Minecarts, Light Pets, Cosmetic & Town Pets. Imports `Truffle Worm` & `Bloodworm` (`ammo`, +`ammo:1`), `3` Town Pet Licenses + `The Housing Contract` (`misc`), `Digtoise` ×2 (`tools`). Evicts `Minecart Track` (`blocks`), `Super Dummy` (`tools`), `The Codebreaker` (`stations`). |
| 9 | `stations` | **Stations** | `Stations` | 264 | **354** | 354 | `+90` | Unifies ALL **72** Core Crafting & Lab Stations + **22** Buff Stations & Wizard Candles + **260** Decorative Themed Work Benches (`86`), Bookcases (`86`), & Sinks (`88`) — bringing **`44`** Calamity Bookcases (`22`) & Sinks (`22`) from `blocks` + `27+` missing core/buff stations. Default ranking displays `Core` → `Buff` BEFORE `Decorative`. Evicts `3` stubs. |
| 10 | `blocks` | **Blocks & Decor** | `Blocks` | 2,805 | **3,539** | 3,539 | `+734` | Unified building & decor home (`+741` from `materials`, `+145` from `misc` [incl. `3` crafted Lab Reinforced Crates], `+10` Sand from `ammo`, `+4` placeable weapons, `+1` `Minecart Track`; `-77` stations/bookcases/sinks, `-56` crates/presents/stubs, `-25` pylons/storage/light, `-4` monoliths, `-1` `Strange Plant`, `-1` `Cannonball`). Split into **9 balanced `sub` pills** (largest = `811`, zero `1,000+` blobs!). |
| 11 | `vanity` | **Vanity & Audio** | `Vanity` | 724 | **898** | 898 | `+174` | Unified cosmetics, audio & visual filters. Imports `113` Music Boxes (`accessories`), `43` Calamity Dyes + `13` Hair Dyes + `5` Monoliths + `3` Globes (`misc`), `4` Monoliths (`blocks`), `2` inactive dev items (`materials`). Evicts `Flame Waker Boots` (`accessories`) + `8` stubs. |
| 12 | `world` | **Loot & World** *(was `misc`)* | `Loot` | 575 | **514** | **461** | `-61` (`-114`) | Reborn from junk drawer into a crisp world-exploration browser: Boss Bags, Fishing Crates & Openable Fish (`94`), Keys (`12`), Lore & Schematics (`59`), ALL unified Critters & Bait (`110`), Quest Fish (`49`), Seeds & Gemcorns (`33`), Golf/Kites/Vendor Fish/Novelty (`104`), plus `53` quarantined wiki stubs (`stb`, hidden in UI & pruned in Pass 1.5 → `461` real items). |
| — | **TOTAL** | **All Items** | **13 pills (3 rows)** | **8,761** | **8,761** | **8,708** | **`0`** (`-53`) | **100.00% coverage (`0` dropped, `0` duplicated).** |

---

### 2.2 Level 2 — Contextual Subcategories (`sub`, Shown ONLY When a Primary Category Is Active)

Every item receives a **globally unique, deterministic 3-character `sub` slug** (`103` distinct slugs across all `103` `(cat, sub)` rows — **`0` collisions** across categories, `0 B` bundle penalty!). In `js/store.js`, `SUB_META` is keyed by `${cat}:${sub}` and stores `{ label, pillLabel, aliases }`:
- **`pillLabel` (`<= 12 chars`):** Rendered inside the `350px` Desktop sidebar & `390px` Mobile ribbon — empirically verified to wrap to **`1–2` rows max (`<= 50px`)** for EVERY category!
- **`label` (full descriptive title):** Shown on hover tooltips, detail badges, and Home Hub cards.
- **Zero `1,000+` blobs:** Largest single `sub` bucket across all `8,761` items is `blocks::frn = 811`.

#### Complete Master Table of All 12 Categories & Verified `sub` Counts (`103` Unique Slugs, Sum = `8,761`)

| Primary `cat` | Full `label` | Sidebar `pillLabel` | Unique `sub` | Verified Count | Exact Contents & UX Notes |
|---|---|---|---:|---:|---|
| **`weapons`** (`1,189`) | *(Class Seg-Bar: `All \| Melee \| Ranged \| Magic \| Summon \| Rogue \| Classless` — subtype pills appear per active Class!)* | — | — | — | Max **7** subtype pills (`<= 2` rows) shown at once; orthogonal **`True Melee` (`44`)** toggle chip appears when `Melee` is active. |
| ↳ *Melee (`360`)* | **Broadswords** | `Swords` | `swd` | **182** | Broadswords, greatswords, phaseblades, Ark line, Exoblade, Zenith |
| ↳ *Melee* | **Spears & Lances** | `Spears` | `spr` | **39** | Spears, lances, pikes, halberds, tridents (incl. `Trident` moved from `tools`) |
| ↳ *Melee* | **Yo-yos** | `Yo-yos` | `yoy` | **39** | All 21 Vanilla + 18 Calamity yo-yos (`fx` `"Reach: X tiles"`) |
| ↳ *Melee* | **Claws, Scythes & Misc** | `Misc` | `msp` | **29** | Scythes, claws, gauntlets, clubs, Arkhalis/Terragrim, melee novelties |
| ↳ *Melee* | **Boomerangs & Hammers** | `Rangs` | `rng` | **27** | Boomerangs, chakrams, Paladin/Galaxy hammers, vampire/empyrean knives, **`Sergeant United Shield`**, **`Evil Smasher`** |
| ↳ *Melee* | **Flails & Chains** | `Flails` | `fla` | **25** | Maces, flails, chained melee, Melee chain-whips (`Mourningstar`, `Cosmic Discharge`, `Nebulash`, `Spine of Thanatos`) |
| ↳ *Melee* | **Shortswords** | `Shortswords` | `shr` | **19** | Shortswords, gladius, Cosmic Shiv, **`Coldheart Icicle`** (moved from `misc`) |
| ↳ *Ranged (`280`)* | **Guns & Rifles** | `Guns` | `gun` | **101** | Pistols, muskets, shotguns, SMGs, sniper rifles, pulse/energy rifles |
| ↳ *Ranged* | **Bows** | `Bows` | `bow` | **66** | All Vanilla & Calamity bows, greatbows, railbows |
| ↳ *Ranged* | **Launchers & Cannons** | `Launchers` | `lnc` | **40** | Rocket/grenade/star/flak/sand launchers & heavy cannons (`Grenade Launcher` stack fixed to `1`) |
| ↳ *Ranged* | **Darts & Specialist** | `Darts` | `dsp` | **24** | Blowpipes, dart guns, harpoons, Coin Gun, Ale Tosser, specialist ranged |
| ↳ *Ranged* | **Flamethrowers** | `Flamers` | `flm` | **19** | Gel-fueled flamethrowers & plasma/chemical sprayers |
| ↳ *Ranged* | **Thrown Consumables** | `Thrown` | `thr` | **19** | Vanilla 1.4 ex-Throwing stackable consumables (`Beenade`, `Javelin`, `Molotov`, `Shuriken`, etc.) |
| ↳ *Ranged* | **Repeaters** | `Repeaters` | `rep` | **11** | Repeaters, Chlorophyte Shotbow, Stake Launcher, Vernal Bolter, Arbalest |
| ↳ *Magic (`226`)* | **Relic & Misc Spells** | `Relics` | `mrl` | **76** | Magic gloves, dolls, cards, flasks, orbs, flares, artifacts (`Unstable Caster's Gauntlet` patched w/ `st.mana`) |
| ↳ *Magic* | **Staves & Wands** | `Staves` | `wnd` | **67** | Gem staves, scepters, wands, rods, magical tridents |
| ↳ *Magic* | **Tomes & Instruments** | `Tomes` | `tom` | **51** | Spell books/tomes (`Water Bolt`..`Apotheosis`/`Eternity`) & musical instruments |
| ↳ *Magic* | **Magic Guns & Beams** | `Magic Guns` | `mgn` | **32** | Laser/plasma/ray guns, Last Prism, Zapinators, SHPC, Yharim's Crystal |
| ↳ *Summon (`166`)* | **Minions** | `Minions` | `mns` | **106** | Minion staves & weapons (incl. `Cattiva` & `Trusty Cattiva` moved from `tools`) |
| ↳ *Summon* | **Sentries** | `Sentries` | `snt` | **35** | 100% deterministic via `/summons a sentry/i` |
| ↳ *Summon* | **Whips** | `Whips` | `whp` | **17** | 100% deterministic via summon tag damage / whip naming |
| ↳ *Summon* | **Focus & Special** | `Focus` | `ssp` | **8** | `Ares' Exoskeleton`, `Cnidarian`, `Flamsteed Ring`, `Universe Splitter`, `Temporal Umbrella`, etc. |
| ↳ *Rogue (`149`)* | **Axes, Spiky Balls & Misc** | `Misc` | `rms` | **37** | Thrown axes/hammers, spiky balls, bricks, `Deep Sea Dumbbell` (`st.stealth:1` fixed), **`Spadefish`** |
| ↳ *Rogue* | **Javelins & Spears** | `Spears` | `rsp` | **26** | Thrown spears, javelins, skewers, darts, `Scarlet Devil`, `Wave Skipper` |
| ↳ *Rogue* | **Boomerangs & Disks** | `Rangs` | `rrg` | **26** | Boomerangs, chakrams, disks, shurikens, glaives |
| ↳ *Rogue* | **Bombs & Flasks** | `Bombs` | `rbm` | **26** | Rogue bombs, grenades, barrels, flasks, mines |
| ↳ *Rogue* | **Knives & Daggers** | `Knives` | `rkn` | **25** | Knives, daggers, kunai, crystalline/shattered blades |
| ↳ *Rogue* | **Scythes** | `Scythes` | `rsc` | **9** | `Celestus`, `Nanoblack Reaper`, `The Final Dawn`, `The Old Reaper`, `Valediction`, etc. |
| ↳ *Classless (`8`)* | **Classless** | `Classless` | `cls` | **8** | All `6` Calamity average-scaling weapons (incl. **`Relic of Deliverance`** fixed!) + `Mud Ball`, `Pretty Mirror` |
| **`armor`** (`386` / `102` sets) | *(View Toggle: **`Sets (102) \| Pieces (386)`** — default `Sets`! Class filter matches multi-helmet sets across all their classes.)* | — | — | — | Exposes all **26** Calamity-modified sets, `helmetBonuses[]`, and `stealthCap`. Piece slots read directly from `item.st.slot`: |
| ↳ *Pieces* | **Helmets & Headgear** | `Helmets` | `hed` | **166** | All in-set `st.slot === "Head"` pieces |
| ↳ *Pieces* | **Chestplates & Robes** | `Chestplates` | `bdy` | **109** | All in-set `st.slot === "Body"` pieces (incl. `8` Gem/Mystic Robes fixed with `sets: [...]`) |
| ↳ *Pieces* | **Leggings & Greaves** | `Leggings` | `leg` | **98** | All in-set `st.slot === "Legs"` pieces (incl. `Hydrothermic Subligar`, `Omega Blue Tentacles`, `Plague Reaper Striders`) |
| ↳ *Pieces* | **Standalone Pieces** | `Standalone` | `slo` | **13** | Non-set utility/combat armor (`Diving Helmet`, `Flinx Fur Coat`, `Forbidden Circlet`, `Gi`, `Moon Lord Legs`, etc.) |
| **`accessories`** (`550`) | *(Unified Class bar filters `Combat` by `All-Class 54 \| Summon 51 \| Melee 45 \| Rogue 24 \| Magic 23 \| Ranged 20`!)* | — | — | — | **8 role pills (`2` rows)**, `0` Music Boxes, `0` Golf Balls, includes **`Flame Waker Boots`**. |
| ↳ | **Combat & Class** | `Combat` | `cmb` | **217** | Class emblems/gauntlets/quivers/mirrors/yoyo gear/summon relics (`163` tagged w/ `aCls`) + `54` all-class offense |
| ↳ | **Defense & Immunity** | `Defense` | `def` | **80** | Shields, regen, DR, damage reduction, Ankh Charm immunity tree (`Armor Bracing`, `The Sponge`, `Rampart`, etc.) |
| ↳ | **Boots, Jump & Dashes** | `Mobility` | `mob` | **79** | Running boots, `Flame Waker Boots`, balloons, double-jump bottles, dash scarves & ram shields (`Asgardian Aegis`) |
| ↳ | **Wings & Flight** | `Wings` | `wng` | **74** | All wings, Calamity Tracers, hoverboards, jetpacks, flight insignias, Aero Stone |
| ↳ | **Building & Economy** | `Utility` | `aut` | **31** | Hand of Creation, gizmos, chisels, Greedy Ring, Luck/Coin rings, Voodoo Dolls (cross-linked to bosses) |
| ↳ | **Abyss & Diving** | `Diving` | `div` | **25** | Abyssal Diving Gear/Suit, Amidias' Pendant, Anechoic Plating, flippers, lava/water mobility |
| ↳ | **Fishing** | `Fishing` | `afh` | **23** | Bobbers, Tackle Bag, Angler Earring, Alluring Bait, Enchanted Pearl |
| ↳ | **Informational** | `Info` | `inf` | **21** | PDA, GPS, R.E.K. 3000, Fish Finder, watches, meters, Radar, Compass |
| **`tools`** (`399`) | *(8 crisp utility pills (`2` rows) — pairs Recall + all 15 Pylons together!)* | — | — | — | Zero golf clutter (unified in `world → nov`). |
| ↳ | **Axes & Hammers** | `Axes` | `axe` | **78** | Axes, chainsaws, hammers, jackhammers, hamaxes |
| ↳ | **Wiring, Paint & Building** | `Building` | `bld` | **68** | Wrenches, Grand Design, paintbrushes/sprayers, all `32` Paints & Coatings, building wands, Rubblemaker, Rope Coils, `Super Dummy` |
| ↳ | **Toggles, Storage & Light** | `Utility` | `tut` | **61** | Guide toggles, Calamity Spawn Blockers, Seeking Mechanisms (`6`), Void Bag, Money Trough, Glowsticks, Sundial/Moondial, Stat Meter, Wulfrum tools |
| ↳ | **Pickaxes & Multi-Tools** | `Pickaxes` | `min` | **57** | Pickaxes, drills, Crystyl Crusher, Picksaw, Drax, Pickaxe Axe, Seismic Hampick, Shroomite Digging Claw |
| ↳ | **Explosives & Terraform** | `Explosives` | `ter` | **52** | `18` Mining bombs/dynamite, `9` Clentaminator Solutions (`ammo:1`), `4` Biome Waters, Clentaminator, Terraformer, Buckets, Sponges, Droppers |
| ↳ | **Teleport & Pylons** | `Teleport` | `tel` | **31** | **All `15` Biome/Universal Pylons**, Magic/Ice Mirrors, Cell Phone, Shellphone (`5`), Conches, Rod of Discord/Harmony, Normality Relocator, Portal Gun, Phasic Warp Ejector |
| ↳ | **Hooks** | `Hooks` | `hok` | **29** | Exact 29/29 match with `DATA.mobility.hooks` (cross-linked from Mobility Guide) |
| ↳ | **Fishing & Nets** | `Fishing` | `tfh` | **23** | All `20` Vanilla & Calamity Fishing Rods (incl. `Hotline Fishing Hook`) + `3` Bug Nets |
| **`consumables`** (`255`) | *(8 crisp consumable pills (`2` rows) — unifies all `31` Perm Upgrades & `25` Alcohols!)* | — | — | — | Renamed from `Potions`. |
| ↳ | **Food & Drinks** | `Food` | `fod` | **97** | Well Fed / Plenty Satisfied / Exquisitely Stuffed foods (incl. Vanilla `Blood Orange`, `Elderberry`, `Drumstick`, `Marshmallow on a Stick`) |
| ↳ | **Utility & Recall** | `Utility` | `ubf` | **33** | `28` Exploration/Fishing/Spawn/Abyss utility potions + `5` Recall/Wormhole/Teleport potions |
| ↳ | **Perm Upgrades** | `Upgrades` | `prm` | **31** | **ALL `28` `arsenalAbyss` checklist upgrades + `Life Crystal` + `Life Fruit` + `Mana Crystal`** |
| ↳ | **Combat Buffs** | `Combat` | `cbf` | **26** | Ironskin, Endurance, Lifeforce, Rage, Wrath, Summoning, Astral Injection, Aureus Cell, etc. |
| ↳ | **Alcohols** | `Alcohols` | `alc` | **25** | All `23` Calamity Keg Alcohols + `Sake` + **`Ale`** (`ammo:1`) |
| ↳ | **Healing & Mana** | `Heal/MP` | `hel` | **20** | Healing potions (Lesser→Omega), Mana potions (Lesser→Supreme), Restoration, Honeyfin, Bloodfin, The Concoction |
| ↳ | **Vouchers & Misc** | `Vouchers` | `vch` | **12** | All `5` Calamity Tinkerer Vouchers + `6` novelty potions + `Smoke Bomb` |
| ↳ | **Flasks** | `Flasks` | `flk` | **11** | Exact 11/11 match with `DATA.buffs` `kind: "Flask"` (8 Vanilla + 3 Calamity Rogue-friendly flasks) |
| **`ammo`** (`83`) | *(6 pure combat pills (`2` rows) + inline **`+ Dual-Use Ammo (81)`** toggle chip!)* | — | — | — | Zero critters, zero sand, zero solutions cluttering bullet/arrow search. |
| ↳ | **Bullets** | `Bullets` | `bul` | **28** | Musket Ball → Luminite, Bloodfire, God Slayer Slug, Hyperius, Marksman Round, Candy Corn, `Empty Bullet`, **`Dryad's Tear`** |
| ↳ | **Arrows** | `Arrows` | `arr` | **21** | Wooden → Luminite, Shimmer, Holy, Ichor, Elysian, Vanquisher, Bloodfire Arrow, Endless Quiver |
| ↳ | **Rockets & Shells** | `Rockets` | `rkt` | **17** | Rockets I–IV, Cluster, Mini Nuke, Liquid Rockets, Mortar Rounds, Explosive Jack O' Lantern, `Cannonball`, `Baby Cannonball Jellyfish` |
| ↳ | **Special Ammo** | `Special` | `asp` | **7** | `Blood Rune`, `Nail`, `Seed`, `Snowball`, `Stake`, `Stynger Bolt`, `Verium Bolt` |
| ↳ | **Flares** | `Flares` | `flr` | **6** | Flare, Blue, Cursed, Rainbow, Shimmer, Spelunker Flare |
| ↳ | **Darts** | `Darts` | `drt` | **4** | Poison, Cursed, Ichor, Crystal Dart |
| **`materials`** (`339`) | *(8 pure crafting resource pills (`2` rows) — down `-70.7%` from `1,158`!)* | — | — | — | Every non-material craft ingredient stays in its real home and appears via **`Used in Craft` (`mat: 1`)**! |
| ↳ | **Herbs, Woods & Fossils** | `Herbs` | `pln` | **81** | 7 alchemy herbs, dye flora, mosses, 15 woods, 5 fossils, shells, `Mushroom`/`Glowing Mushroom`, `Strange Plant` |
| ↳ | **Mob Drops & Parts** | `Drops` | `drp` | **67** | Gel, Fallen Star, Lenses, Stingers, Feathers, Chains, Silk, Rope, `Bottled Water`, `Book`, `Spell Tome`, `Illegal Gun Parts`, crafting vessels |
| ↳ | **Ores & Bars** | `Ores` | `ore` | **62** | All Vanilla & Calamity ores and bars (Copper → Shadowspec, Exodium Cluster, Novae Slag) |
| ↳ | **Boss & Progression** | `Boss` | `bmt` | **42** | Boss drops & tier gates (`Shadow Scale` → `Purified Gel`, `Blood Orb`, `Divine Geode`, `Miracle Matter`, `Ashes of Annihilation`) |
| ↳ | **Ingredient Fish** | `Fish` | `mfn` | **36** | **`36/36` (`100%`) `usedIn > 0`!** Pure potion/food crafting-ingredient fish (openable & vendor-only Calamity fish cleanly routed to `world`) |
| ↳ | **Souls & Essences** | `Souls` | `sol` | **25** | 6 Souls, 4 Lunar Fragments, Ectoplasm, 3 Calamity Essences, Ruinous Soul, Nightmare Fuel, Endothermic Energy, Ascendant Spirit Essence, Yharon Soul Fragment |
| ↳ | **Gems & Crystals** | `Gems` | `gem` | **18** | 7 Gems, 3 Pearls, Crystal Shard, Sea Prism, Lumenyl, Profaned/Silva Crystal, Geodes |
| ↳ | **Arsenal Tech** | `Tech` | `tch` | **8** | `Wulfrum Metal Scrap` (`ammo:1`), `Mysterious Circuitry`, `Dubious Plating`, `Draedon Power Cell`, `Energy Core`, `Exo Prism`, `Lab Seeking Mechanism`, `Prototype Plasma Drive` |
| **`summons`** (`255`) | *(6 pills (`2` rows) — Boss & Event progression separated cleanly from Mounts & Pets!)* | — | — | — | Default ranking puts `Boss` → `Event` → `Mounts` → `Pets`. |
| ↳ | **Pets & Town Pets** | `Pets` | `pet` | **106** | `99` Cosmetic pets (incl. `Charred Relic` corrected!) + `Digtoise` ×2 + `3` Town Pet Licenses + `The Housing Contract` |
| ↳ | **Boss Summons** | `Boss` | `bsm` | **45** | `27` Calamity (incl. `Portabulb` fixed!) + `14` Vanilla + `2` Hybrids (`Ashes of Calamity`, `Titan Heart`) + **`Truffle Worm`** & **`Bloodworm`** (`ammo:1`) |
| ↳ | **Mounts & Skates** | `Mounts` | `mnt` | **43** | Standard mounts, transformations, 4 Roller Skates, Calamity mounts (`Exo Box`, `Brimrose`, `Onyx Excavator Key`) |
| ↳ | **Minecarts** | `Carts` | `mct` | **27** | 26 Vanilla Minecarts + `The Cart of Gods` |
| ↳ | **Light Pets** | `Light Pets` | `lpt` | **21** | 10 Vanilla + 11 Calamity Light Pets (critical for Abyss lighting!) |
| ↳ | **Event & Weather** | `Events` | `evn` | **13** | Goblin/Pirate/Moons/Eclipse/Blood Moon/Eternia + `Caustic Tear`, `Torrential Tear`, `Arid Artifact`, `Martian Distress Remote`, **`Terminus`** (Boss Rush) |
| **`stations`** (`354`) | *(3 pills (`1` row) — Core & Buff ranked FIRST so 260 decorative variants never drown progression!)* | — | — | — | Unifies ALL Vanilla + Calamity themed benches, bookcases, and sinks! |
| ↳ | **Decorative Variants** | `Decorative` | `dec` | **260** | Exact `86` Work Benches + `86` Bookcases (`64` V + `22` C) + `88` Sinks (`66` V + `22` C) |
| ↳ | **Core Crafting & Labs** | `Core` | `cor` | **72** | All 45 core stations + `Extractinator`, `Chlorophyte Extractinator`, `Charging Station`, `Power Cell Factory`, `The Codebreaker` (+6 parts), `Static Refiner`, `Eutrophic Shelf`, `Ancient Altar`, `Monolith Amalgam`, `Botanic Planter`, `Wulfrum Labstation`, `Gluttony Blender`, `Demon/Crimson Altars` (×4), `Lihzahrd Altar`, `Astral Beacon`, `Eternia Crystal Stand`, `Defender's Forge` |
| ↳ | **Buff Stations & Candles** | `Buff` | `buf` | **22** | `Ammo Box`, `Bast Statue`, `Bewitching Table`, `Garden Gnome`, `Heart Lantern`, `Peace/Water/Shadow Candle`, `Sharpening Station`, `Slice of Cake`, `Star in a Bottle`, `War Table`, `Sunflower`, `6` Calamity Special Candles, `3` Effigies |
| **`blocks`** (`3,539`) | *(9 balanced pills (`2` rows) — **ZERO `1,000+` blobs!** Largest pill = `811`.)* | — | — | — | Splits giant `Furniture` cleanly into `Decor` vs `Seating`. |
| ↳ | **Doors, Beds & Props** | `Decor` | `frn` | **811** | Doors, Beds, Clocks, Pianos, Bathtubs, Toilets, Cages & Terrariums (`105`), Planters/Pots (`30`), Tombstones (`11`), Water Fountains (`15`), Lab props (incl. `3` crafted Reinforced Crates) |
| ↳ | **Lighting & Torches** | `Light` | `lgt` | **555** | Unified Torches (`36`), Campfires (`16`), Candles, Candelabras, Lamps, Lanterns, Chandeliers, Wall Bulbs (`30`), Sconces, Living Fire |
| ↳ | **Chests, Tables & Seating** | `Seating` | `set` | **456** | All Chests (`76` returned from `materials` + `blocks`), Dressers, Safes, Barrels, Chairs, Tables, Sofas, Benches, Thrones, Bar Stools |
| ↳ | **Blocks & Platforms** | `Blocks` | `blk` | **429** | Natural terrain (`Dirt`, `Stone`, `Sand`×10 [`ammo:1`]), Bricks, Slabs, Lab Plating, Platforms (`88+`), Team Blocks, Beams & Columns |
| ↳ | **Walls & Fences** | `Walls` | `wal` | **361** | All background walls (`300` returned from `materials` + `blocks`), Fences (`12`), Wallpaper |
| ↳ | **Banners** | `Banners` | `bnr` | **310** | All Enemy & Event Banners (incl. `3` Shimmer cavern banners returned from `materials`) |
| ↳ | **Traps, Wiring & Turrets** | `Wiring` | `wir` | **214** | Switches, Timers, Logic Gates, Pressure Plates, Traps, Boulders, Arsenal Turrets (`14`), Vents (`3`), Minecart Track, Cannons, Land Mines |
| ↳ | **Statues, Trophies & Relics** | `Statues` | `trp` | **211** | `116` Statues (excl. `Bast Statue`) + `67` Boss Trophies + `28` Master Relics |
| ↳ | **Paintings** | `Art` | `art` | **192** | All Vanilla & Calamity paintings & wall art (incl. `Acorns`, `Sunflowers`, `Calamity Canvas`, `Thank You`) |
| **`vanity`** (`898`) | *(6 clean pills (`2` rows) — unifies ALL `214` Music Boxes & `180` Dyes/Hair Dyes!)* | — | — | — | Zero functional stat accessories (`Flame Waker Boots` moved out). |
| ↳ | **Outfits & Costumes** | `Outfits` | `out` | **375** | Vanity armor sets, seasonal costumes, non-boss masks, legacy Calamity helms |
| ↳ | **Music Boxes** | `Music` | `mbx` | **214** | **Unified!** `101` Vanilla + `112` Calamity + blank `Music Box` |
| ↳ | **Dyes & Hair Dyes** | `Dyes` | `dye` | **180** | **Unified!** `162` Dyes (incl. `43` Calamity from `misc`) + `17` Hair Dyes (incl. `13` Vanilla from `misc`) + `Critter Shampoo` *(excludes Dye Trader clothes, kept in `out`)* |
| ↳ | **Dev & Donor Sets** | `Dev Sets` | `dev` | **85** | Vanilla Expert Dev sets (`72` + `2` inactive) + Calamity Patreon/Dedicated vanity items |
| ↳ | **Monoliths & Filters** | `Monoliths` | `mno` | **23** | All Vanilla (`9`) + Calamity (`9`) Monoliths, `Film Projector`, `Radio Thing`, `Moon/Tree/World Globe` |
| ↳ | **Boss Masks** | `Masks` | `msk` | **21** | Exact `21` Vanilla boss & event-boss masks (`King Slime` → `Moon Lord`, `Dark Mage`, `Ogre`, `Betsy`) |
| **`world`** (`514` / `461` live) | *(7 live world/loot pills (`2` rows) + quarantined `stb` hidden/pruned in Pass 1.5!)* | — | — | — | Replaces the `misc` junk drawer with pure high-signal exploration & loot. |
| ↳ | **Critters & Bait** | `Critters` | `crt` | **110** | **Unified!** `54` Critters (`materials`) + `46` Critters (`ammo`, `ammo:1`) + `5` Baits (`ammo`, `ammo:1`) + `5` misc critters/baits (`Repair Unit`, `Nanodroid`, `Can Of Worms`, `Chum Bucket`, `Release Doves`) |
| ↳ | **Golf, Kites & Novelty** | `Novelty` | `nov` | **104** | **Unified Golf** (`16` Clubs + `15` Balls + `Golf Whistle`), `24` Kites, `7` Large Gems, `7` Auto-Pickups, `4` Coins (`ammo:1`), `4` Fireworks, `2` vendor-only fish (`Charred Lasher`, `Greenwave Loach`), event tokens, toys & junk |
| ↳ | **Bags & Crates** | `Bags` | `bag` | **94** | `43` Boss Treasure Bags/Coffers/Caches + **`35` Fishing Crates** (`34` `blocks` + `1` `Abandoned Crate`) + `13` Grab Bags & Openable Fish (`6` Vanilla Lock Boxes/Bags + `4` Calamity Bags + `Fish of Flight`, `Glimmering Gemfish`, `Gorecodile`) + `3` Presents/Pigronata |
| ↳ | **Lore & Schematics** | `Lore` | `lor` | **59** | All `54` Calamity Boss/Biome Lore items + `5` Encrypted/Sunken Sea Schematics |
| ↳ | **Quest Fish** | `Quest Fish` | `qfs` | **49** | All `41` Vanilla + `8` Calamity Angler Quest Fish (`qf: 1`) |
| ↳ | **Seeds & Farming** | `Seeds` | `sed` | **33** | Grass/herb/pumpkin seeds, `Acorn` (`ammo:1`), `7` Gemcorns, saplings, Fertilizers, `Sanguine Tangerine Plant` |
| ↳ | **Keys & Locks** | `Keys` | `key` | **12** | Golden, Shadow, Temple, 6 Biome Keys, Key of Light/Night, Chest Lock |
| ↳ *(Pass 1.5 Prune)* | *Wiki-Index Stubs* *(hidden)* | *(hidden)* | `stb` | **53** | Quarantined gallery/HUD stubs for exact `8,761` accounting; **deleted in Pass 1.5** via `HARD_BLACKLIST_LOWER` (`8,761 → 8,708`). |
| **TOTAL** | **12 Categories · `103` Globally Unique `sub` Slugs (`102` live + `1` `stb`; `<= 2` rows per cat)** | — | **103 / 103 unique** | **8,761** | **Exact sum verified (`8,708` post-Pass-1.5 prune). Zero collisions, zero empty buckets, zero `1,000+` blobs!** |

---

### 2.3 Orthogonal Facets (Cross-Cutting Filters — NEVER Separate Categories)

| Facet | Values & Verified Item Counts | Where It Lives in UI | Architectural Role |
|---|---|---|---|
| **Mod Source** | `All (8,761)` · `Vanilla (5,852)` · `Calamity (2,623)` · `Modified (286)` | Compact 4-seg bar (all scopes except `Reference`) | Filters Vanilla vs Calamity vs Calamity-modified Vanilla uniformly across items AND all 6 Encyclopedia collections. |
| **Progression Tier** | `All` · `Pre-HM (5,788)` · `Hardmode (2,416)` · `Post-ML (557 / 558*)` | Compact 4-seg bar (hidden only when Encyclopedia sub-pills already filter tier) | `*558` at runtime after `store.js` bumps `Zenith` to Post-ML. |
| **Acquisition (`src`)** | `Any` · `Craft (5,044)` · `Shimmer (361)` · **`Exhume (5)`** · `Drop (1,312)` · `Chest/Crate (899)` · `Buy (930)` | Compact `<select>` paired next to `Sort` on **one single 28px row**! | Saves `~52px` vertically vs the old 6-button wrapping seg-bar AND surfaces **`Exhume`** (previously unfilterable!). |
| **Used in Craft (`mat`)** | Boolean toggle chip: `⚒ Used in Craft` (**`2,665` items**) | Inline pill toggle beside `Source`/`Sort` (and `is:material` in Spotlight) | **The keystone fix for `materials`:** lets `Dirt Block`, `Wood`, `Gold Chest`, `Torch`, `Fallen Star`, `Gel`, `Terra Blade`, etc. live in their TRUE category while appearing in 1 click when searching for crafting ingredients! |
| **Combat Class (`cls`)** | `All` · `Melee` · `Ranged` · `Magic` · `Summon` · `Rogue` *(+ `Classless` on Weapons)* | Contextual bar shown on **`Weapons`**, **`Armor`**, AND **`Accessories`** | Unified build-crafting filter across all three combat gear tabs! (`Armor` matches multi-helmet sets across every class helmet; `Accessories` filters the `163` class-specific accessories via `aCls`.) |
| **Trait Chips** | **`True Melee` (`44`)** · **`Dedicated / Donor` (`194`)** · **`+ Dual-Use Ammo` (`81`)** | Context-sensitive chips (`True Melee` when `Weapons → Melee`; `+ Dual-Use Ammo` when `Ammo`; `Dedicated` in `More`/Spotlight `is:dedicated`) | Zero clutter when inactive; instant precision when needed. |

---

## 3. Encyclopedia & Reference Organization Optimization

### 3.1 Fixing All 6 Encyclopedia Collections (`js/store.js` `SECTION_SUBFILTERS`)

| Collection | Count | Current Flaw / Bug | Optimal `SECTION_SUBFILTERS` (Exact Mutually Exclusive Counts) |
|---|---:|---|---|
| **Bosses** | **69** | `Lunar` (`4`) silently merged into `Hardmode`; `Endgame` (`3`) merged into `Post-ML`; sub-pills duplicate `#progFilters`! | **Let `#progFilters` (`Pre-HM / HM / Post-ML`) own progression** (keep `#progFilters` VISIBLE on Bosses!), and make `SECTION_SUBFILTERS.bosses` pure **Boss Role**: `All (69) \| Main Chain (48) \| Mini-Boss (5) \| Event (12) \| Hidden (4)` *(`Main Chain` = `13` Pre-HM + `19` HM + `4` Lunar + `9` Post-ML + `3` Endgame; zero overlap with `#progFilters`)*. |
| **NPCs** | **45** | **BUG:** Missing `Wandering` pill — `Traveling Merchant`, `Skeleton Merchant`, and `Shady Salesman` silently lump into `Pre-HM` via `!obj.hm`! | `All (45) \| Pre-HM (20) \| Hardmode (9) \| Post-ML (1) \| Wandering (3) \| Pets & Slimes (12)` — match `Pre-HM` strictly via `tier === "Pre-Hardmode"` (NOT `!hm`), `Wandering` via `tier === "Wandering"`, and `Pets & Slimes` via `tier === "Town Pet" \|\| tier === "Town Slime"` (`4` Town Pets incl. `Town Piggy` + `8` Town Slimes incl. `Diva Slime` [`hm: 1`])! |
| **Bestiary** | **525** | Clean `kind` split, zero boss overlap, but `env` strings (`Surface / Biome`: 58, `Calamity Biome`: 29) aren't filterable. | Keep `All (525) \| Enemies (385) \| Mini-Bosses (36) \| Critters (104)` + cross-link `Critters (104)` directly to `Loot & World → Critters & Bait (110)` and `Blocks → Cages (105)`! |
| **Events** | **21** | **BUG:** `Calamity` sub-pill duplicates `#modFilters` (`Acid Rain` double-matches `Pre-HM` + `Calamity`; `Boss Rush` double-matches `Post-ML` + `Calamity`). | Drop `Calamity` sub-pill! Clean **6-pill** bar: `All (21) \| Pre-HM (7) \| Hardmode (7) \| Post-ML (1) \| Weather (4) \| Seasonal (2)` *(`Pre-HM` includes `Acid Rain` [`tier === "Calamity" && !hm`]; `#modFilters` handles Vanilla/Calamity/Modified cleanly!)*. |
| **Biomes & Structures** | **32** (`31` live) | **3 BUGS:** (1) `Calamity` duplicates `#modFilters`; (2) `Jungle Temple` (`Hardmode Structure`) double-matches `Evil & HM` + `Special & Hubs`; (3) **4 dual-layer biomes** (`Snow & Ice`, `Desert`, `Jungle` [`Surface / UG`]; `Glowing Mushroom` [`Underground / Surface`]) double-match `Surface` + `Underground`! *(Note: `store.js` L1537 already skips `bm.isFishingHub` in queries — remove dead `t.includes("guide")` & fix count to `31`.)* | Strictly mutually exclusive `tier → pill` map across all `31` non-FishingHub entries:<br>• **`Surface & Space (7)`:** `tier in {"Surface", "Surface / UG", "Space"}`<br>• **`Underground & Hell (8)`:** `tier in {"Underground", "Underground / Surface", "Mini-Biome", "Underworld"}`<br>• **`Evil & HM (4)`:** `tier in {"Evil", "Hardmode"}`<br>• **`Structures & Labs (10)`:** `tier in {"Structure", "Hardmode Structure", "Hub"}`<br>• **`Special (2)`:** `tier === "Special"` *(Sum: `7+8+4+10+2 = 31`, `0` double-matches, `0` orphans!)* |
| **Buffs** | **280** | Broad `Buffs` (118) bucket; `36` debuffs have `bossImmunities` data with no quick filter. | Keep crisp 7-pill `kind` split (`All \| Debuffs (112) \| Buffs (118) \| Alcohols (23) \| Stations (12) \| Flasks (11) \| Candles (4)`) + add cross-link buttons from `Stations (12)` & `Candles (4)` directly to `Stations → Buff Stations (22)` and `Consumables → Alcohols (25)`. |

### 3.2 Grouping the `10` Reference Guides Into 3 Micro-Clusters (Zero Extra Tabs!)

Keeping the exact **10** `REFERENCE_PAGES` (zero new top-level tabs, zero URL hash breaks!), group them visually on the **Home Hub**, the **Reference Sidebar**, and the **Reference Switcher** into **3 logical micro-clusters**, and resolve the **4 content overlaps** with canonical homes + one-click cross-links:

| Micro-Cluster | Guides Included | Canonical Ownership & Overlap Resolution |
|---|---|---|
| **1. Combat & Mechanics** *(4)* | `calamity-modes` (Rage & Adrenaline) · `rogue-stealth` (Rogue & Stealth) · `modifiers` (Modifiers, Reforging & Enchants) · `mechanics` (Formulas, DR & Nerfs) | **Enchantments (`12`) & Exhume (`5`)** live canonically in **`modifiers`** (with a compact summary + jump link inside `rogue-stealth` instead of duplicating the full table). |
| **2. World & Progression** *(3)* | `arsenal-abyss` (Labs, Abyss & 28 Upgrades) · `housing` (Housing, NPCs & Pylons) · `shimmer` (Shimmer & Ore Ladder) | **Permanent Upgrades (`28` interactive checklist)** lives canonically in **`arsenal-abyss`** (with Shimmer transmutations linked from `shimmer`); **Arsenal Labs & World Shrines** link cleanly between `biomes` (`Structures & Labs`) and `arsenal-abyss`. |
| **3. Gear, Brewing & Fishing** *(3)* | `mobility` (Wings, Tracers & Mounts) · `alchemy` (Alchemy, Herbs & Blood Orbs) · `fishing` (Fishing & Crates) | **`fishing`** is the single canonical home for Fishing & Crates (removing duplicate entry under `biomes → Surface`, keeping `#biome=Fishing%20%26%20Crates` redirect intact for backwards compatibility!). |

---

## 4. Sidebar, Filter Bar & Spotlight UX Layout Spec (Desktop & Mobile)

### 4.1 Vertical Density Budget Proof (Desktop `1440×900`, `350px` Sidebar / `328px` Inner Width)

Adding contextual Level-2 sub-pills does **NOT** bloat the sidebar because we combine TWO layout optimizations:
1. Replacing the verbose 2-row wrapping `#srcFilters` button strip (`~52px`) with an inline **`Source ▾` + `Sort ▾`** control pair (`28px`) **SAVES `52px`** vertically!
2. Using compact **`pillLabel` (`<= 12 chars`)** strings from §§2.1–2.2 guarantees (empirically verified at `11px` bold, `3px 7px` padding, `3px` gap inside `328px`) that **Level 1 (`13` pills) wraps to exact `3` rows (`72px`)** and **EVERY SINGLE Level-2 category wraps to `1–2` rows (`24–50px`)** — never 4–6 rows!

| Sidebar State (Desktop `350px` wide) | Current `.filter-bar` Height | Proposed `.filter-bar` Height | Delta | Visible `.item-list` Rows (`900px` viewport) |
|---|---:|---:|---:|---|
| **Items → All** *(default)* | `~288 px` | **`~238 px`** *(3 L1 rows, 0 L2 rows)* | **`-50 px` (MORE COMPACT!)** | `~10–11` rows *(up from 8–9)* |
| **Items → Weapons (Melee)** | `~322 px` | **`~298 px`** *(Class bar + 2-row Melee pills + True Melee chip)* | **`-24 px` (MORE COMPACT!)** | `~9` rows *(up from 7–8)* |
| **Items → Armor (Sets default)** | `~288 px` | **`~282 px`** *(`Sets\|Pieces` toggle + Class bar)* | **`-6 px`** | `~9–10` rows *(only 102 Sets to scan!)* |
| **Items → Blocks (`3,539`)** | `~288 px` | **`~292 px`** *(10 compact `pillLabel`s = exact **2 rows**!)* | `+4 px` *(strictly `<= 300px`!)* | `~9` rows *(splits 3,539 → 192–811!)* |
| **Encyclopedia → Bosses/NPCs** | `~224 px` | **`~218 px`** | **`-6 px`** | `~11` rows |

### 4.2 Desktop Sidebar Wireframes (`350px` Wide, Using Verified `pillLabel`s)

```text
STATE A: DEFAULT "ALL ITEMS" (~238px — 50px SHORTER than today!)
┌──────────────────────────────────────────┐
│ [  Items  ] [ Encyclopedia ] [Reference] │  ← 3-col Scope Tabs (30px)
├──────────────────────────────────────────┤
│ [All] Weapons Armor Accessories Tools    │  ← Exact 3 rows inside 328px!
│ Consumables Ammo Materials Summons       │     (using compact pillLabels:
│ Stations Blocks Vanity Loot              │     Blocks, Vanity, Loot; 72px)
├──────────────────────────────────────────┤
│ (No #subFilters row when All is active!) │  ← 0px!
├──────────────────────────────────────────┤
│ [All|Vanilla|Calamity|Modified]          │  ← Mod Facet (28px)
│ [All|Pre-HM|Hardmode|Post-ML] [⚒ Craft]  │  ← Prog + Used-in-Craft (28px)
│ Source:[Any ▾]  Sort:[Relevance ▾]       │  ← Inline selects (28px, saves 52px!)
├──────────────────────────────────────────┤
│ 8,761 items                Reset filters │  ← list-meta (28px)
├──────────────────────────────────────────┤
│ [icon] Exoblade          [CAL]   320 DMG │  ← ~10-11 scrollable rows!
│ [icon] Zenith            [MOD]   210 DMG │
│ [icon] Murasama          [CAL] 2,001 DMG │
└──────────────────────────────────────────┘

STATE B: "WEAPONS -> MELEE" (~298px — 24px SHORTER than today!)
┌──────────────────────────────────────────┐
│ [  Items  ] [ Encyclopedia ] [Reference] │
│  All [Weapons] Armor Accessories Tools   │
├──────────────────────────────────────────┤
│ [All][Melee][Ranged][Magic][Summon]      │  ← Class Bar (shown on Weapons,
│ [Rogue][Classless]   [⚔ True Melee (44)] │     Armor & Accessories)
├──────────────────────────────────────────┤
│ [All] Swords Spears Yo-yos Rangs Flails  │  ← Exact 2 rows inside 328px!
│ Shortswords Misc                         │     (ONLY Melee's 7 subtypes!)
├──────────────────────────────────────────┤
│ [All|Van|Cal|Mod] [All|Pre|HM|Post-ML]   │  ← Compact Facets
│ Source:[Any ▾]  Sort:[Damage ↓ ▾]        │
└──────────────────────────────────────────┘

STATE C: "BLOCKS" (~292px — 9 sub-pills in exact 2 rows, <= 300px!)
┌──────────────────────────────────────────┐
│ [  Items  ] [ Encyclopedia ] [Reference] │
│  ... Stations [Blocks] Vanity Loot       │
├──────────────────────────────────────────┤
│ [All] Decor Light Seating Blocks Walls   │  ← Exact 2 rows inside 328px!
│ Banners Wiring Statues Art               │     (full titles on hover!)
├──────────────────────────────────────────┤
│ [All|Van|Cal|Mod] [All|Pre|HM|Post-ML]   │
│ Source:[Any ▾]  Sort:[Relevance ▾] [⚒]   │
└──────────────────────────────────────────┘

STATE D: "ARMOR" (Default Sets View — 102 Sets instead of 386 loose pieces!)
┌──────────────────────────────────────────┐
│ [  Items  ] [ Encyclopedia ] [Reference] │
│  All Weapons [Armor] Accessories Tools   │
├──────────────────────────────────────────┤
│ View: [● Sets (102) | Pieces (386)]      │  ← Instant Sets/Pieces toggle
│ [All][Melee][Ranged][Magic][Summon]      │  ← Multi-helmet sets match
│ [Rogue][Defense][Utility][Standalone 13] │     every class they support!
├──────────────────────────────────────────┤
│ [All|Van|Cal|Mod] [All|Pre|HM|Post-ML]   │
│ 102 armor sets             Reset filters │
│ [icon] Auric Tesla [CAL] 5 Helms · 132D  │  ← Shows total DEF + stealthCap!
│ [icon] Beetle      [MOD] 2 Bodies · 73D  │  ← Exposes all 26 MOD sets!
└──────────────────────────────────────────┘
```

### 4.3 Mobile UX Layout (`390×844` Phone Viewport)

```text
MOBILE LIST MODE (390px wide — ZERO horizontal overflow, 1-thumb scannable!)
┌──────────────────────────────────────┐
│ [CalamityDex]  [Wiki|Grid|Graph] [★] │  ← Topbar
│ [⌕ Search items, sub:wings, #rogue…] │  ← Search bar
├──────────────────────────────────────┤
│ [Items] [Encyclopedia] [Reference]   │  ← Scope tabs (30px)
│ All │[Blocks]│ Vanity │ World │… [⚙2]│  ← Horizontal-scroll cats + Filters(2)
│ [All] Furn │ Lighting │ Chests │ …   │  ← Single-line H-scroll #subFilters!
│                                      │     (ONLY shown when cat !== "all"!)
├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤  ← Below ONLY when [⚙ Filters] tapped:
│ Mod:    [All|Vanilla|Calamity|Mod]   │
│ Tier:   [All|Pre-HM|Hardmode|PostML] │
│ Flags:  [⚒ Used in Craft] [★ Donor]  │
│ Source: [Any ▾]   Sort: [Rel ▾]      │
├──────────────────────────────────────┤
│ 555 items               Reset filters│
│ [icon] Abyss Torch       [CAL]       │  ← Full remaining screen height!
└──────────────────────────────────────┘
```
- **Mobile Anti-Crowding Rule:** `#subFilters` is a single `34px` horizontal-scroll pill ribbon (using the same fade-mask scroll CSS as `.cat-row`) that appears ONLY when `cat !== "all"`. All orthogonal facets (`Mod`, `Progression`, `Source`, `Used in Craft`, `Dedicated`, `Sort`) stay cleanly inside the collapsible `Filters (N)` drawer with live active-filter badge count `(N)`.

### 4.4 Spotlight Quick-Filter Operators (`js/store.js` `parseQueryOperators` + `js/spotlight.js`)

Extend `parseQueryOperators` cleanly alongside existing `@station`, `#class`, `class:`, `mod:`, `tier:`, `!boss`, `$npc`, `~event`:

| Operator | Accepted Values / Human Aliases | Matches |
|---|---|---|
| **`cat:<category>`** | `weapons`, `armor`, `acc`/`accessories`, `tools`, `consumables`/`potions`, `ammo`, `materials`/`mats`, `summons`, `stations`, `blocks`, `vanity`, `world`/`misc` | Filters `item.cat` directly in Spotlight & Main Search. |
| **`sub:<slug\|alias>`** | Accepts **both** globally unique 3-char slugs (`103 / 103` collision-free!) AND intuitive human aliases via `SUB_META` (keyed `${cat}:${sub}`): e.g., `sub:yoyo` (`yoy`), `sub:wings` (`wng`), `sub:boss-summon` (`bsm`), `sub:music-box` (`mbx`), `sub:perm-upgrades` (`prm`), `sub:alcohol` (`alc`), `sub:lighting` (`lgt`), `sub:banners` (`bnr`), `sub:crates` (`bag`), `sub:pylons` (`tel`), `sub:whip` (`whp`), `sub:sentry` (`snt`), `sub:flamethrower` (`flm`), `sub:core-station` (`cor`), `sub:buff-station` (`buf`), `sub:lore` (`lor`), `sub:quest-fish` (`qfs`), `sub:fish` (union of `afh`/`tfh`/`mfn` when bare alias is ambiguous, or exact `sub:mfn`/`sub:tfh`/`sub:afh`!) | Instant O(1) lookup of any Level-2 subcategory with zero slug clobbering! |
| **`is:<trait>`** | `is:material` / `is:craft-mat` (`2,665`), `is:true-melee` (`44`), `is:dedicated` / `is:donor` (`194`), `is:ammo` (`164` = `83` pure + `81` dual-use), `is:set` (`373` set armor), `is:standalone` (`13` non-set armor) | Cross-category orthogonal trait queries! |
| **`src:<acquisition>`** | `src:craft`, `src:shimmer`, `src:exhume`, `src:drop`, `src:loot`/`src:crate`, `src:buy` | Mirrors the compact Acquisition `<select>`, finally making `src:exhume` searchable in 1 keystroke! |

**Updated Spotlight Hint Strip (`#spotHints` — stays compact on 1–2 rows):**
Keep high-frequency chips and add 3 flagship discovery chips: `@anvil` · `#rogue` · `mod:calamity` · `tier:postml` · **`sub:wings`** · **`sub:boss-summon`** · **`is:material`** · `!boss` · `$npc` · `~event`.

---

## 5. Deterministic Data Classification Spec (`scripts/classify_items.py`)

### 5.1 Target Item Schema (`data/calamity-data.js`)

```js
// Minimal schema additions per item object (all other 18 fields untouched):
{
  id: 10001,
  name: "Abyssal Mirror",
  cat: "accessories",  // 1 of 12 canonical Level-1 keys
  sub: "cmb",          // 1 of 103 globally unique 3-char Level-2 slugs (valid for cat)
  mat: 1,              // OPTIONAL: omitted when false; present ONLY on usedIn > 0 items (2,665)
  ammo: 1,             // OPTIONAL: omitted when false; present ONLY on dual-use non-ammo items (81)
  aCls: "R",           // OPTIONAL: omitted when non-class; M/R/G/S/K on 163 class accessories
  // ...existing fields (mod, r, hm, st, fx, rec, drops, loot, buy, sets, etc.)
}
```
*(Armor dual-set fix: on the `8` Gem/Mystic Robes, add `sets: ["Wizard set", "Magic Hat set"]` and keep `set: "Wizard set"` for backwards compatibility.)*

### 5.2 Exact 24-Step Ordered Rule Cascade (100.00% Deterministic Across All `8,761` Items)

Run as a pure post-merge / pre-serialize pass in **`scripts/classify_items.py`**, invoked by **`scripts/enrich_calamity.py`** right before emitting `data/calamity-data.js`. **Rule order is load-bearing** — high-specificity overrides execute first so zero generic regexes ever steal edge cases:

1. **Compute `usedInSet` (Pass 0):** Scan every `item.rec[].ings` expanding `ANY_GROUPS` & `INGREDIENT_ALIASES` → yields exact **`2,665`** items with `mat = 1`. Compute `armorInSet` from `DATA.armorSets` (`373` pieces).
2. **Quarantine 53 Wiki-Index Stubs (`WIKI_STUBS`):** Route all `53` plural/HUD overview pages to `("world", "stb")` *(Pass 1 exact `8,761` accounting; **Pass 1.5** adds these `53` exact titles to `HARD_BLACKLIST_LOWER` in `scrape_calamity.py` & `enrich_calamity.py` so they are removed cleanly → `8,708`)*.
3. **Exact Misclassification Overrides (`12` items):**
   - `Sergeant United Shield` → `("weapons", "rng")` *(patch `st.cls = "Melee"`, `st.dmg = 80`)*
   - `Coldheart Icicle` → `("weapons", "shr")` *(patch `st.cls = "Melee"`, `st.trueMelee = 1`)*
   - `Spadefish` → `("weapons", "rms")` *(patch `st.cls = "Rogue"`)*
   - `Trident` → `("weapons", "spr")`
   - `Cattiva`, `Trusty Cattiva` → `("weapons", "mns")`
   - `Digtoise`, `Trusty Digtoise` → `("summons", "pet")`
   - `Flame Waker Boots` → `("accessories", "mob")`
   - `Minecart Track` → `("blocks", "wir")`
   - `Super Dummy` → `("tools", "bld")`
   - `Cannonball` → `("ammo", "rkt")`
4. **Permanent Upgrades (`31` items):** Exact set (`guides.arsenalAbyss.permanentUpgrades` [28] ∪ `{"Life Crystal", "Life Fruit", "Mana Crystal"}`) → `("consumables", "prm")`. *(Never matches Vanilla fruits `Blood Orange`/`Elderberry`!)*
5. **Music Boxes (`214` items):** `wikiPage == "Music_Boxes"` or `/^(Otherworldly )?Music Box\b/i` → `("vanity", "mbx")`.
6. **Dyes & Hair Dyes (`180` items):** `wikiPage in {"Dyes", "Hair_Dyes"}` or `name in {"Hair Dye Remover", "Critter Shampoo"}` or (`/\bDye$/i` and `cat != "materials"`) → `("vanity", "dye")`.
7. **Monoliths & Visual Filters (`23` items):** Exact `MONOLITHS_FILTERS` (`19` monoliths/projectors/globes) or `wikiPage == "Monoliths"` → `("vanity", "mno")`.
8. **Stations (`354` items):**
   - Exact `CORE_STATIONS` or `wikiPage == "The_Codebreaker"` → `("stations", "cor")` (`72`)
   - Exact `BUFF_STATIONS` (11 Vanilla/Mod + `Shadow Candle` + `Sunflower` + 6 Calamity Special Candles + 3 Effigies) → `("stations", "buf")` (`22`)
   - Remaining `cat == "stations"` or `wikiPage in {"Bookcases", "Sinks", "Work_Benches"}` → `("stations", "dec")` (`260`)
9. **Pylons (`15` items):** `/\bPylon$/i` → `("tools", "tel")`.
10. **Boss & Event Summons (`58` items):**
    - Exact `BOSS_SUMMONS_EXACT` (41 Vanilla+Cal incl. `Portabulb` + `Ashes of Calamity`, `Titan Heart` + `Truffle Worm`, `Bloodworm` [stamp `ammo: 1`]) → `("summons", "bsm")` (`45`)
    - Exact `EVENT_SUMMONS_EXACT` (incl. `Terminus`) → `("summons", "evn")` (`13`)
11. **Lore & Schematics (`59` items):** `item.lore` or `wikiPage in {"Lore_items", "Schematics"}` or `/^(Encrypted )?Schematic/i` → `("world", "lor")`.
12. **Boss Treasure Bags, Fishing Crates & Grab Bags (`94` items):** `wikiPage == "Treasure_Bag"` or `/^Treasure (Bag|Box|Cache|Coffer)\b/i` or `GRAB_BAGS` (incl. `Abandoned Crate`, `Stuffed Fish`, `Present`, `Party Present`, `Pigronata`, excl. Lab furniture!) or (`/\bCrate$/i` and `cat != "potions"` and **`wikiPage != "Laboratory_furniture"`**) → `("world", "bag")` *(+ `3` openable Calamity fish from Step 24 = `94`; the `3` crafted `Aged/Auric/Reinforced Crate` items stay `blocks → frn`!)*.
13. **Keys & Chest Lock (`12` items):** Exact `KEYS_EXACT` → `("world", "key")`.
14. **Quest Fish (`49` items):** `item.qf` or `src` mentions `"angler's active daily quest"` → `("world", "qfs")`.
15. **Armor (`386` items):** `cat == "armor"` → if `!armorInSet`: `slo` (`13`); else read **`item.st.slot`** directly (`"Head"` → `hed` [`166`], `"Body"` → `bdy` [`109`], `"Legs"` → `leg` [`98`]).
16. **Weapons (`1,189` items):** For `cat == "weapons"`:
    - Evict `MINING_EXPLOSIVES` (`18`) + `BIOME_WATERS` (`4`) → `("tools", "ter")`; `FIREWORKS` (`4`) → `("world", "nov")`; `PLACEABLE_WEAPONS` (`4`) → `("blocks", "wir")`.
    - Patch `Relic of Deliverance`, `Mud Ball`, `Pretty Mirror` → `cls = "Classless"`; `Evil Smasher` → `cls = "Melee"`; `Deep Sea Dumbbell` → `st.stealth = 1`; `Grenade Launcher` → `stack = 1`; `Unstable Caster's Gauntlet` → `st.mana`.
    - Dispatch deterministic per-class subtype rules (`swd/spr/yoy/msp/rng/fla/shr`, `gun/bow/lnc/dsp/flm/thr/rep`, `mrl/wnd/tom/mgn`, `mns/snt/whp/ssp`, `rms/rsp/rrg/rbm/rkn/rsc`, `cls`).
17. **Accessories (`550` items):** For `cat == "accessories"`:
    - Evict `15` Golf Balls (`/\bGolf Ball$/i`) → `("world", "nov")`.
    - Classify `Abyssal Mirror` → `cmb (Rogue)`; Ankh intermediates (`Armor Bracing`, etc.) → `def`; then ordered role cascade `wng` (`74`) → `mob` (`79`) → `div` (`25`) → `afh` (`23`) → `inf` (`21`) → `aut` (`31`) → `cmb` (`217`, stamping `aCls` `M/R/G/S/K` on `163` class items) → `def` (`80`).
18. **Ammo (`83` pure + `81` dual-use):** For `cat == "ammo"`:
    - Evict with **`ammo: 1`**: `9` Solutions → `("tools", "ter")`; `4` Coins → `("world", "nov")`; `10` Sand (`/Sand\b/i`) → `("blocks", "blk")`; `Acorn` → `("world", "sed")`; `Ale` → `("consumables", "alc")`; `Fallen Star`, `Gel` → `("materials", "drp")`; `Wulfrum Metal Scrap` → `("materials", "tch")`; `5` Baits + `46` non-`dmg` Critters → `("world", "crt")`.
    - Pure combat ammo (`st.dmg !== undefined`): `arr` (`21`) → `bul` (`28`, incl. **`Dryad's Tear`**) → `rkt` (`17`) → `drt` (`4`) → `flr` (`6`) → `asp` (`7`).
19. **Consumables (`255` items):** For `cat == "potions"` + `wikiPage == "Tinkerer_Vouchers"`:
    - Evict `7` `INSTANT_PICKUPS` → `("world", "nov")`; `Bottled Water` → `("materials", "drp")`; `Mushroom`/`Glowing Mushroom` → `("materials", "pln")`.
    - Classify `alc` (`25`) → `flk` (`11`) → `ubf` (recall + utility `33`) → `hel` (`20`) → `fod` (`97`) → `cbf` (`26`) → `vch` (`12`, incl. 5 Vouchers).
20. **Summons (`255` items):** For remaining `cat == "summons"` + Town Licenses (`/\bLicense$/i`, `The Housing Contract`):
    - Classify `lpt` (`21`) → `mct` (`27`) → `Charred Relic` (`pet`) → `mnt` (`43`) → `pet` (`106`).
21. **Tools (`399` items):** For `cat == "tools"` + relocated tools (`Seeking_Mechanisms`, Buckets, Glowsticks, Void Bags, Money Trough, Sundial/Moondial, Rope Coils, Dirt Rod, etc.):
    - Evict `17` Golf Clubs & Whistle (`/\bGolf\b/i`) → `("world", "nov")`.
    - Classify `min` (`57`) → `axe` (`78`) → `hok` (`29`, excl. `Hotline Fishing Hook`) → `tfh` (`23`) → `tel` (`31`) → `ter` (`52`) → `bld` (`68`, incl. `32` Paints & Coatings) → `tut` (`61`).
22. **Vanity (`898` items):** For remaining `cat == "vanity"` + `2` inactive dev items (`materials`):
    - `VANILLA_BOSS_MASKS` (`21`, using exact `"Twins Mask"`) → `msk`; `DEV_VANITY_RX` or `item.dedicated` → `dev` (`85`); remainder → `out` (`375`).
23. **Materials Eviction & Cleanup (`339` pure items):** For remaining `cat == "materials"`:
    - Evict `Empty Bullet` → `("ammo", "bul")`, `Confetti` & `7` Large Gems → `("world", "nov")`, `12` Paints → `("tools", "bld")`, `3` Banners → `("blocks", "bnr")`, `312` Walls/Fences → `("blocks", "wal")`, `65` Platforms → `("blocks", "blk")`, `76` Chests → `("blocks", "set")`, `19` Torches/Candles → `("blocks", "lgt")`, `15` Wiring/Traps → `("blocks", "wir")`, `18` Furniture → `("blocks", "frn")`.
    - Preserve true resources BEFORE terrain block check: `tch` (`8`) → `sol` (`25`) → `bmt` (`42`) → `gem` (`18`) → `ore` (`62`) → `WOODS_FOSSILS` (`pln`) → `mfn` (`36`, 100% `usedIn > 0`).
    - Evict `54` Critters → `("world", "crt")`, `239` Terrain/Bricks/Plating/Basalt → `("blocks", "blk")`.
    - Remainder: Herbs/Plants/Moss/Shells → `pln` (`81`), Raw Mob Drops/Parts/Vessels → `drp` (`67`).
24. **Blocks (`3,539`) & Remaining Misc → Loot & World (`514`):**
    - `Blocks`: `Strange Plant` → `("materials", "pln")`; ordered cascade `bnr` (`310`) → `art` (`192`, using exact Vanilla Painting ID ranges + Calamity `Paintings`) → `trp` (`211`) → `wir` (`214`) → `lgt` (`555`) → `wal` (`361`) → `set` (`456`) → `frn` (`811`, incl. `3` crafted Lab Reinforced Crates) ↔ `blk` (`429`).
    - `Misc` remainder: `3` openable Calamity fish (`Fish of Flight`, `Glimmering Gemfish`, `Gorecodile`, `fx: "Press OPEN to extract..."`) → `("world", "bag")`; `2` vendor-only fish (`Charred Lasher`, `Greenwave Loach`) → `("world", "nov")`; `20` Paints/Coatings → `("tools", "bld")`; `100` Calamity blocks/lighting/furniture (incl. `3` Lab Reinforced Crates) + `14` Turrets + `3` Vents + `2` Gas Traps + `18` Team Blocks + `9` Cages → `blocks`; `Drumstick`/`Marshmallow` → `("consumables", "fod")`; `Smoke Bomb` → `("consumables", "vch")`; Seeds/Gemcorns/Fertilizer → `("world", "sed")`; remaining Critters/Bait → `("world", "crt")`; remainder → `("world", "nov")`.

### 5.3 Verified Bundle Size Impact (`< +120 KB`, Safely Under `3.80 MiB` `MAX_MIB`)

Measured directly on `data/calamity-data.js` (`3,788,224 B` = **`3.613 MiB`**, headroom = `196.4 KB` to `3.800 MiB`):

| Serialization Option | `sub` (`8,761`) | `mat: 1` (`2,665`) | `ammo: 1` (`81`) | `aCls` (`163`) | `cat` Rename | **Net Delta (Pre-Prune)** | **Net Delta (Post-53 Stub Prune)** | **Final Bundle Size** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **A. Recommended: `sub` (3-char) + `mat` derived in `store.js` from `usedIn` *(0 B JSON)*** | `+102.7 KB` | `0.0 KB` | `+0.7 KB` | `+1.8 KB` | `-1.1 KB` | **`+104.0 KB`** | **`+92.8 KB`** | **`3.704 MiB`** (`-98 KB` under cap!) |
| **B. Static `mat: 1` serialized + Pass 1.5 Stub Prune (`8,708` items)** | `+102.7 KB` | `+20.8 KB` | `+0.7 KB` | `+1.8 KB` | `-1.1 KB` | `+124.8 KB` | **`+113.6 KB`** | **`3.724 MiB`** (`-78 KB` under cap!) |
| **C. Static `mat: 1` serialized + 2-char `sub` codes (even pre-prune)** | `+94.1 KB` | `+20.8 KB` | `+0.7 KB` | `+1.8 KB` | `-1.1 KB` | **`+116.3 KB`** | **`+105.1 KB`** | **`3.715 MiB`** (`-87 KB` under cap!) |

> **Recommendation:** Use **Option B** (3-char human-readable `sub` slugs + static `mat: 1` + Pass 1.5 pruning of the 53 non-item wiki stubs → **`+113.6 KB`**, **`3.724 MiB`**) — OR **Option A** (`+104.0 KB` even before pruning) if `store.js` derives `item.mat = usedIn.has(item.name) ? 1 : 0` at boot (2 ms, already computed!). Both stay strictly **`< +120 KB`** and comfortably below `verify_calamity_data.js`'s `3.80 MiB` ceiling.

### 5.4 Pass 1.5 Data Hygiene Blacklist (`53` Wiki-Index Stubs to Add to `HARD_BLACKLIST_LOWER`)
`turrets`, `monoliths`, `wings`, `fishing poles`, `hooks`, `seeking mechanisms`, `spawn blockers`, `bars`, `ores`, `basins`, `bathtubs`, `beds`, `cages`, `candelabras`, `chandeliers`, `chests`, `dressers`, `effigies`, `grandfather clocks`, `laboratory furniture`, `lamps`, `lanterns`, `living fire blocks`, `pianos`, `sconce`, `sofas`, `toilets`, `wall mounted bulbs`, `bookcases`, `sinks`, `work benches`, `ancient god slayer set`, `calamitous set`, `legacy vanity headpieces`, `luci's set`, `old hunter set`, `set of calamity`, `the high-flying finery`, `xyk's blessing`, `adrenaline meter`, `boss health bar`, `charge meter`, `draedon's logs`, `enchantment`, `flight time bar`, `pots`, `rage meter`, `schematics`, `speedrun timer`, `the stealth meter`, `tinkerer vouchers`, `treasure bag`, `vents`.

---

## 6. Phased Implementation Roadmap (Clean 2-Pass Execution)

### Pass 1 — Data Pipeline, Reclassification & Static Integrity (`scripts/*`, `data/*`)
1. **Create `scripts/classify_items.py`:** Implement the exact 24-step rule cascade, `WIKI_STUBS`, `SUB_SLUGS`, `mat: 1`, `ammo: 1`, and `aCls` emission, plus the 7 concrete item metadata fixes (`Relic of Deliverance` → `Classless`, `Evil Smasher` → `Melee`, `Deep Sea Dumbbell` → `st.stealth: 1`, `Grenade Launcher` → `stack: 1`, `Unstable Caster's Gauntlet` → `st.mana`, `Sergeant United Shield` & `Coldheart Icicle` stats, `8` Gem/Mystic Robes → `sets: [...]`).
2. **Integrate into `scripts/enrich_calamity.py` (and `scripts/scrape_calamity.py`):**
   - Call `classify_items(items, armor_sets, any_groups, guides)` right before writing `data/calamity-data.js`.
   - Update `HARD_BLACKLIST_LOWER` with the `53` wiki-index stubs (Pass 1.5) and refresh `DATA.stats`.
3. **Update `scripts/verify_calamity_data.js`:**
   - Assert every item has a valid `cat` in the 12 canonical keys, a valid `sub` in `VALID_SUBS_BY_CAT[cat]`, and **global uniqueness across all `103` (`102` live) 3-char `sub` slugs** (`0` cross-category slug collisions).
   - Assert zero empty `sub` buckets, zero `sub` bucket `>= 1,000`, `0` forbidden wiki stubs, and bundle size `<= 3.80 MiB`.
   - Assert zero broken cross-references across `armorSets`, `recipes`, `bosses`, `npcs`, `progressionGrid`, and `DFS` trees.

### Pass 2 — Store Engine, Contextual Filter UI, Spotlight & Live QA (`index.html`, `css/*`, `js/*`)
1. **`js/store.js`:**
   - Update `CATEGORIES` (`potions` → `consumables`, `misc` → `world` labeled `"Loot & World"` with compact `pillLabel: "Loot"`, plus `Blocks` / `Vanity`), add `SUB_META` registry keyed by **`${cat}:${sub}`** (`{ label, pillLabel, aliases }`) plus O(1) `SUB_BY_SLUG` lookup across all `103` globally unique 3-char slugs, and add `state.sub`, `state.matOnly`, `state.dualAmmo`, `state.trueMeleeOnly`, `state.dedicatedOnly`, and `state.armorView = "sets"`.
   - Extend `parseQueryOperators` & `queryItemsAndBosses` for `cat:`, `sub:`, `is:material`, `is:true-melee`, `is:dedicated`, `is:ammo`, `src:exhume`, unified `#clsFilters` across `Weapons`/`Armor`/`Accessories`, and `defaultItemRank` boost for `stations::cor` & `stations::buf` over `stations::dec` and `summons::bsm`/`evn` over `pet`.
   - Fix all 4 `SECTION_SUBFILTERS` Encyclopedia bugs (`npcs` `Wandering` + exact `tier === "Pre-Hardmode"`, drop duplicate `Calamity` from `events`/`biomes`, mutually exclusive 5-bucket `biomes` tier map covering dual-layer biomes + `Jungle Temple`, separate `bosses` role `48/5/12/4` from `#progFilters`).
2. **`index.html`, `css/wiki.css`, `js/wiki.js`, `js/guides.js`:**
   - Replace the 2-row `#srcFilters` button strip with inline **`Source ▾` (with `Exhume`!) + `Sort ▾`** selects + **`⚒ Used in Craft`** toggle chip (shrinking default Desktop `.filter-bar` by `~50px`!).
   - Render contextual `#subFilters` strip ONLY when `cat !== "all"` (2-row compact wrap on Desktop `350px`; single-line H-scroll ribbon on Mobile `390px`), plus `Armor` **`Sets (102) | Pieces (386)`** view and `Ammo` **`+ Dual-Use Ammo`** chip.
   - Group the `10` Reference Guides into the **3 micro-clusters** on Home Hub, Reference Sidebar, and Reference Switcher, and cross-link duplicated topics (`Enchantments`, `Perm Upgrades`, `Fishing`, `Labs`).
3. **`js/spotlight.js` & Browser QA:**
   - Update `#spotHints` with `sub:wings`, `sub:boss-summon`, `is:material` and display `sub` pill badges on item rows/previews.
   - Run full `node --check`, `node scripts/verify_calamity_data.js`, and live headless Chrome QA at **Desktop `1440×900`** and **Mobile `390×844`** verifying zero overflow, sidebar height `<= 300px`, Armor Sets mode, `Used in Craft` filtering, Spotlight operators, and all 12 categories + 6 Encyclopedia tabs.
