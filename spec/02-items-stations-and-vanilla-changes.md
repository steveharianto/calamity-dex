# 02 — Items, Crafting Stations, Armor Sets, Rogue Class & Vanilla Changes (Calamity Mod v2.2.4)

> **Scope:** Implementation-ready specification for CalamityDex's item database (`DATA.items`), rarity system (`RARITY_HEX`), crafting stations, ores/bars/materials, Rogue class, armor sets (`DATA.armorSets`), permanent upgrades, lore items, mobility (`DATA.mobility`), vanilla Terraria overrides/recipes (`DATA.anyGroups`, Shimmer, balance changes), and scraper fallback rules.  
> **Baseline:** Live `calamitymod.wiki.gg` MediaWiki API (checked December 2026) — **Calamity Mod v2.2.4** (*"Maintenance's Harbinger"*, 2026-08-09).  
> **Do NOT use Fandom or stale 2.0.4 guides** — major changes occurred in v2.0.5 (*Drunk Princess removed*), v2.1.0 (*"The Brainstorm"*, 200+ item reworks), and v2.2.0 (*"Hog Wild"*, Shady Salesman & Rarity 18).

---

## 1. Version Baseline, Item Taxonomy & Rarity System

### 1.1 Exact Live Version Metadata (`Template:Latest Versions`)

| Component | Version | Notes |
| --- | --- | --- |
| **Calamity Mod** | **`2.2.4`** | *"Maintenance's Harbinger"* (released `2026-08-09`); final maintenance patch after v2.2.0 *"Hog Wild"* (`2026-06-11`) |
| **Calamity Mod Music** | **`2.1.0`** | Companion soundtrack mod |
| **Vanilla Calamity Mod Music (VCMM)** | **`2.1.3`** | Optional vanilla music replacement mod |
| **tModLoader** | **`2026.4.3.0`** | Target mod loader |
| **Terraria** | **`1.4.4.9`** | Base vanilla dataset (`terraria-dex` baseline: **6,138 items**, 3,961 recipes, 3,191 drops, 34 bosses, 71 armor sets) |

**Major post-2.0.4 diffs affecting items & data scraping:**
- **v2.0.5** (`2025-06-01`, *"What a Calamity"*): Removed Drunk Princess & Fabsol-related items; Alcohol recipes moved to Keg; 4 Candles moved to Wizard post-ML; `Fabsol's Vodka` → `Purple Haze`.
- **v2.1.0** (`2026-02-06`, *"The Brainstorm"*): Over 200 weapon/accessory/armor reworks; **Revengeance** locked to Expert, **Death** locked to Master; permanent HP fruits renamed (`Blood Orange` → `Sanguine Tangerine`, `Elderberry` → `Tainted Cloudberry`, `Dragonfruit` → `Sacred Strawberry`); `Infernal Suevite` added; `Yharon Soul Fragment` replaces legacy `Auric Soul`.
- **v2.2.0** (`2026-06-11`, *"Hog Wild"*): Added Shady Salesman NPC, `Horrible Hog` / `Divine Swine` / `Town Piggy`, Rarity **18** (Exo/Miracle Matter/Gem Tech).

### 1.2 `terraria-dex` Schema Alignment (`DATA.items`)

Existing `terraria-dex` `window.TERRARIA_DATA.items[]` fields (keep 100% compatible):
```json
{
  "id": 5114,
  "name": "Abigail's Flower",
  "img": "Abigail's_Flower.png",
  "cat": "weapons",
  "r": 3,
  "st": { "dmg": 6, "cls": "Summon", "spd": 36, "kb": 2, "auto": 1, "vel": 10, "buffs": ["Abigail"] },
  "fx": ["Summons a friendly ghost to fight for you"],
  "src": ["Found on grass near placed Tombstones."],
  "stack": 1,
  "res": 1,
  "sell": "1g",
  "demo": "Abigail's_Flower_(demo).gif"
}
```
Optional Calamity extension fields (omitted on vanilla items to keep payload small):
- `mod`: `"calamity"` (absent or `"vanilla"` for base Terraria items; `"modified"` flag optional or tracked via `vdiff: []` array on modified vanilla items).
- `calTier`: `"prehm" | "hm" | "postml" | "endgame"` (mirrors `hm` where `hm: 1` = Hardmode, `hm: 2` = Post-Moon Lord if extended).
- `st.cls`: Add `"Rogue"` and `"Classless"` alongside `"Melee"`, `"Ranged"`, `"Magic"`, `"Summon"`.
- `st.trueMelee`: `1` (for weapons with `True melee` damage type).
- `st.consumable`: `1` (for consumable Rogue weapons, if any).
- `st.stealth`: concise Stealth Strike effect string (or inside `fx[]`).
- `r`: Supports integers `-13`, `-12`, `-1`, `0`–`18`, plus string `"da"` (Draedon's Arsenal) and optional `rHex` override for unique vanity rarities.
- `ded`: `{ "who": "...", "kind": "donor" | "dev" }` for Dedicated/Donor items.
- `vdiff`: `["short summary of Calamity change"]` for vanilla items modified by Calamity.

### 1.3 Combined Item Count Breakdown by `terraria-dex` Category

Live `calamitymod.wiki.gg` counts from `Category:* items` and `List of items/*` (note: `List of items` index header was last synced at v2.0.7.2, so v2.1–2.2 adds a small delta):

| `terraria-dex` Category | Vanilla (`terraria-dex`) | Calamity Wiki Count (`calamitymod.wiki.gg`) | Combined Est. | Mapping Source |
| --- | ---: | ---: | ---: | --- |
| `weapons` | 471 | **884** *(890 incl. subcats)* | **~1,355** | `Category:Weapon items` (Melee 236, Ranged 194, Rogue 171, Magic 162, Summon 106, Classless 16) |
| `armor` | 256 | **~116–125 pieces** *(31 sets + 1 misc; 37 set pages)* | **~380** | `Category:Armor sets` (31) + `Armor.wiki` individual pieces incl. multi-class helmets |
| `accessories` | 351 | **259** *(268 incl. subcats)* | **~610** | `Category:Accessory items` (incl. 27 Rogue accessories, 10 wings + 6 flight accs) |
| `materials` | 905 | **703** *(incl. 12 ores, 9 bars)* | **~1,608** | `Category:Crafting material items` (`Ore items`: 13, `Bar items`: 11 incl. overview pages) |
| `tools` | 250 | **86** *(93 incl. subcats; incl. 2 hooks)* | **~336** | `Category:Tool items` |
| `potions` | 166 | **79** *(81 incl. subcats; incl. 15 perm power-ups)* | **~245** | `Category:Potion items` (`Healing items`: 79, `Permanent power-up items`: 17) |
| `ammo` | 126 | **40** *(42 incl. subcats)* | **~166** | `Category:Ammunition items` |
| `summons` | 172 | **~41** *(13 mount + 26 pet + 2 boss/other top-level)* | **~213** | `Category:Summoning items` + `Mount summon items` (13) + `Pet summon items` (26) |
| `blocks` | 2,290 | **~210** *(119 blocks + 91 walls)* | **~2,500** | `Category:Block items` + `Category:Wall items` |
| `stations` | 232 | **7 active + 3 Arsenal + ~100 furniture** | **~340** | `Category:Crafting station items` (13 incl. vanilla/historical) + `Furniture items` (98) |
| `vanity` | 675 | **25** *(+ dedicated/donor vanity)* | **~700** | `Category:Vanity items` |
| `misc` | 244 | **~120+** *(54 Lore, 7 bait, 50 bag loot, schematics, dyes, music boxes)* | **~364+** | `Category:Miscellaneous items` + `Lore items` + `Bag loot items` + `Bait items` |
| **Total Obtainable** | **6,138** | **`~2,749` listed (`List of items/*`)** *(+13 unobtainable)* | **~8,887** | Note: `List of items/a-d` (869), `e-h` (375), `i-l` (124), `m-p` (586), `q-t` (589), `u-z` (206) |

*Additional wiki cross-section counts:* `Hardmode-only items`: 1,209 · `Post-Moon Lord only items`: 510 · `Consumable items`: 481 · `Dedicated content`: 186 · `Unobtainable items`: 20 (`List of items/unobtainable`: 13).

### 1.4 Rarity Tiers & Exact Hex Colors (`RARITY_HEX`)

Keep vanilla tiers `-13` through `11` unchanged, **override/extend `12` and `13`**, and add `14`–`18` + `"da"`.  
> **CRITICAL:** In `terraria-dex`, `r=12` was `#ff3cc7` (custom UI alias) and `r=13` was `#38e5ff`. In CalamityDex, **Calamity's official integer IDs `12`–`18` take precedence!**

| Tier (`r`) | Name / Color | Exact Hex | Progression Scope | Fixed Weapon Sell Price |
| --- | --- | --- | --- | --- |
| `0`–`11` | Vanilla White → Purple | *(keep `terraria-dex` hexes)* | Pre-HM through Moon Lord | `0`: 10s, `1`: 20s, `2`: 40s, `3`: 1g, `4`: 2g, `5`: 4g, `6`: 7g, `7`: 9g, `8`: 12g, `9`: 16g, `10`: 20g, `11`: 24g |
| **`12`** | **Turquoise** | **`#00FFC8`** | Post-Providence (Uelibloom, Bloodstone, Sentinels, Necroplasmic Beacon) | **30g** |
| **`13`** | **Pure Green** | **`#00FF00`** | Post-Polterghast (Ruinous Soul, Acid Rain T3, Old Duke) | **35g** |
| **`14`** | **Violet / Light Purple** | **`#CE84FF`** | Post-Devourer of Gods (Cosmilite, Nightmare Fuel, Endothermic Energy, Darksun Fragment) | **40g** |
| **`15`** | **Gold / Bright Yellow** | **`#FFDC16`** | Post-Yharon (Yharon drops/Soul Fragment, Auric Bar, Blessed Phoenix Egg, some SCal drops) | **48g** |
| **`16`** | **Hot Pink / Magenta** | **`#FF00FF`** | Shadowspec / Dedicated Developer items & `Cynosure (Lore)` | **56g** |
| **`17`** | **Calamity Red** | **`#FF3636`** | Supreme Witch, Calamitas drops, Exhumed items, `Ceremonial Urn`, `Brimstone Locus`, `Coldheart Icicle` | **64g** *(unused in practice)* |
| **`18`** | **Exo Cycling** | Cycles **`#D3EB6C`** → **`#FF6B6B`** → **`#7DC4E1`** *(internal fallback `#F21B1B`)* | Exo Mechs drops, Miracle Matter items, `Gem Tech armor`, `Lava Chicken Broth` | *(variable)* |
| **`"da"`** | **Draedon's Arsenal** (Dark Orange) | **`#CC4723`** | Items crafted with `Dubious Plating` & `Mysterious Circuitry` | *(exempt from fixed sell table)* |
| **Tooltip tags** | Donor / Developer | Donor: **`#8B0000`** · Dev: **`#FF00FF`** | Tooltip suffix tags (`- Donor Item -`, `- Developer Item -`) | — |

#### Unique Vanity Rarity Colors (22 items — visual only, no sell price impact)

| Item | Hex / Gradient | Item | Hex / Gradient |
| --- | --- | --- | --- |
| `Angelic Alliance` | `#FFC437` / `#FFE76B` / `#FFFEF3` | `Nanoblack Reaper` | `#575757` / `#57FFFF` |
| `Contagion` | `#CF1175` | `Profaned Soul Crystal` | `#FFA600` / `#19FA19` |
| `Crystyl Crusher` | `#811D95` | `Red Sun` | `#CC5650` / `#ED458D` |
| `The Dance of Light` | `#FF80FF` / `#FFD9FF` | `Scarlet Devil` | `#BF2D47` / `#B9BBFD` |
| `Demonshade armor` | `#FF8416` / `#DD5507` | `Shattered Community` | `#803E80` / `#F569F5` |
| `Draconic Destruction` | `#FF4500` / `#8B0000` | `Soma Prime` | `#FFFFFF` / `#D1CC6F` |
| `Earth` | `#FF6392` / `#FFE45E` / `#7FC8F8` | `Staff of Blushie` | `#0000FF` |
| `Endogenesis` | `#83EFFF` / `#2437E6` | `Svantechnical` | `#DC143C` |
| `Eternity` | `#BCC0C1`/`#9D64B7`/`#F9A64D`/`#FF69EA`/`#43CCDB`/`#F9F563`/`#ECA8F7` | `Sylvestaff` | `#F9C5FF` |
| `Flamsteed Ring` | `#59E5FF` / `#FFFFFF` | `Temporal Umbrella` | `#D200FF` / `#FFF818` |
| `Illustrious Knives` | `#9AFF97` / `#E497FF` | `Triactis' True Paladinian Mage-Hammer of Might` | `#E3E2B4` |

*(For CSS: add `.r-12` through `.r-18`, `.r-da`, plus animated `@keyframes` gradient class for `r-18` and optional `rHex` inline style for the 22 unique items.)*

---

## 2. All Calamity Crafting Stations (v2.2.4 Complete List)

### 2.1 Active Calamity Crafting Stations (7 Total)

| Station | Tier | Exact Current Recipe | Crafted At | Used To Craft | Subsumes / Replaces |
| --- | --- | --- | --- | --- | --- |
| **`Ashen Altar`** | Hardmode | `10` Smooth Brimstone Slag + `5` Scorched Bone | Iron/Lead Anvil | Ancient & Ashen furniture, Music Box | *(light source; Shimmer decraft locked until 1 Mech Boss)* |
| **`Plague Infuser`** | Hardmode | `20` Plague Cell Canister + `6` Mysterious Circuitry | Iron/Lead Anvil | Plagued furniture set | — |
| **`Void Condenser`** | Hardmode | `25` Smooth Voidstone | Iron/Lead Anvil | Smooth Abyss Gravel & Smooth Voidstone furniture sets | — |
| **`Profaned Crucible`** | Post-ML | `10` Profaned Rock + `5` Unholy Essence | Mythril/Orichalcum Anvil | Profaned furniture set, `Profaned Soul Crystal` | Also counts as a **Basin** (light source) |
| **`Cosmic Anvil`** | Post-DoG | `1` Any Hardmode Anvil + `10` Cosmilite Bar + `10` Luminite Bar + `20` Exodium Cluster | Ancient Manipulator | Most Post-DoG gear (`Auric Tesla`, `God Slayer`, `Fearmonger`, `Silva`, `Zenith`, etc.), Cosmilite furniture | **All previous Anvils** (Iron/Lead, Mythril/Orichalcum) |
| **`Altar of the Accursed`** | Post-Yharon | `30` Brimstone Slag + `5` Auric Bar + `1` Core of Calamity | Mythril/Orichalcum Anvil | Sacrilegious furniture, `Ceremonial Urn`; right-click w/ `Ashes of Calamity` to summon **Supreme Witch, Calamitas** | *(indestructible by explosives)* |
| **`Draedon's Forge`** | Endgame | `1` Cosmic Anvil + `1` Any Hardmode Forge + `1` Tinkerer's Workshop + `1` Ancient Manipulator + `15` Auric Bar + `12` Exo Prism + `15` Ascendant Spirit Essence | By Hand | Endgame gear (`Shadowspec Bar`, `Miracle Matter`, `Demonshade`, `Gem Tech`, Exo weapons), Exo furniture | **Work Bench, Hardmode Forge, Cosmic Anvil, Iron/Lead & Hardmode Anvils, Tinkerer's Workshop, Table, Chair, Demon/Crimson Altar, Ancient Manipulator** |

### 2.2 Draedon's Arsenal Functional Machines (3 Total)

| Machine | Acquisition | Purpose |
| --- | --- | --- |
| **`Power Cell Factory`** | Looted/mined in Arsenal Labs (Abandoned Workshops & all Bio-center Labs) | Passively generates `1` `Draedon Power Cell` over time (15 sec intervals — 8,200 total needed for all schematics) |
| **`Charging Station`** | Looted/mined in Arsenal Labs (Abandoned Research Facilities & Bio-center Labs) | Recharges Draedon's Arsenal weapons using `Draedon Power Cell`s; also ingredient in `Codebreaker Base` |
| **`The Codebreaker`** | Built progressively from `Codebreaker Base` + 5 schematic-gated components | Decrypts `Encrypted Schematic`s to unlock Arsenal recipes; completed rig summons the **Exo Mechs** |

**`The Codebreaker` Component Chain (Exact Current Recipes):**

| Component | Recipe | Station | Power Cells to Decrypt Schematic |
| --- | --- | --- | --- |
| `Codebreaker Base` | `1` Charging Station + `20` Mysterious Circuitry + `35` Dubious Plating | Iron/Lead Anvil | — (reads `Schematic (Sunken Sea)` on pickup) |
| `Decryption Computer` | `18` Mysterious Circuitry + `10` Dubious Plating + `100` Wire + `10` Any Copper Bar + `15` Glass | Iron/Lead Anvil | **500** (`Encrypted Schematic (Planetoid)`) |
| `Long Ranged Sensor Array` | `10` Mysterious Circuitry + `10` Dubious Plating + `10` Any Mythril Bar + `50` Wire | Mythril/Orichalcum Anvil | **950** (`Encrypted Schematic (Jungle)`) |
| `Advanced Display` | `10` Mysterious Circuitry + `10` Dubious Plating + `3` Life Alloy + `20` Glass | Mythril/Orichalcum Anvil | **1,750** (`Encrypted Schematic (Underworld)`) |
| `Voltage Regulation System` | `10` Mysterious Circuitry + `10` Dubious Plating + `10` Uelibloom Bar + `10` Luminite Bar | Mythril/Orichalcum Anvil | **5,000** (`Encrypted Schematic (Ice)`) |
| `Auric Quantum Cooling Cell` | `5` Auric Bar + `8` Mysterious Circuitry + `8` Dubious Plating + `40` Endothermic Energy + `6` Essence of Eleum | Cosmic Anvil | Final component — unlocks Exo Mechs contact |

### 2.3 Legacy / Decorative-Only / Removed Stations (Do NOT list as active stations!)

| Item | v2.2.4 Status | Scraper Rule |
| --- | --- | --- |
| `Wulfrum Labstation` | **Decorative Furniture only** (no crafting recipes) | Categorize under `stations` (furniture) or `blocks`, NOT crafting stations |
| `Eutrophic Shelf` | **Decorative Furniture only** | Same |
| `Static Refiner` | **Decorative Furniture only** (`Statigel` now crafted at `Solidifier`) | Same |
| `Monolith Amalgam` | **Decorative Furniture only** | Same |
| `Ancient Altar` | **Decorative Furniture / Light source only** | Same |
| `Botanic Planter` | **Decorative Furniture / Light source only** | Same |
| `Silva Basin` | **Basin / Light source only** (see `Basins` page) | Same |
| `Particle Accelerator` | **Removed / Historical Content** (replaced conceptually by `Draedon's Forge`) | **SKIP completely** — Cargo `Recipes` still returns stale rows with `station="Particle Accelerator"`! |

---

## 3. All Calamity Ores, Bars & Key Crafting Materials

### 3.1 All 12 Calamity Ores (with Early Hardmode Progression Rework ON)

| # | Ore | Tier | Min Pickaxe Power / Tool | Location & Unlock Condition | Infinite Source (Enemy Drop) | Smelts Into |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `Sea Prism` | Pre-HM (T1) | Gold / Platinum Pickaxe (55–59%) | Sunken Sea (world gen) | Craftable from `Prism Shard` (Prism-Back post-DS, Blinded Angler) | *(raw material)* |
| 2 | `Aerialite Ore` | Pre-HM (T2) | Nightmare / Deathbringer Pickaxe (65–70%) | Floating Islands — after **The Hive Mind** or **The Perforators** | Enemy drops / Shimmer from `Cobalt Ore` | `Aerialite Bar` |
| — | `Disenchanted Aerialite Ore` | HM (Unranked) | Cobalt / Palladium Pickaxe (100–110%) | Floating Islands if **Hive Mind / Perforators NOT defeated** | *(placeholder variant)* | *(none)* |
| 3 | `Infernal Suevite` | HM (T3) | Mythril / Orichalcum Pickaxe (150–165%) | Brimstone Crag — after **1 Mechanical Boss** | Enemy drops | `Unholy Core` |
| 4 | `Cryonic Ore` | HM (T4) | Adamantite / Titanium Pickaxe (180–190%) | Ice biome — **spawns** post-**Cryogen**; mining requires 180% pickaxe (post-**2 Mechanical Bosses** under Early HM Rework) | Ice Slime variant | `Cryonic Bar` |
| 5 | `Hallowed Ore` | HM (T5) | Adamantite / Titanium Pickaxe (180–190%) | Underground Hallow — after **all 3 Mechanical Bosses** | Enemy drops / Shimmer from `Titanium Ore` | `Hallowed Bar` |
| 6 | `Perennial Ore` | HM (T6) | Pickaxe Axe / Drax (200%) | Cavern layer — after **Plantera** | Perennial Slime | `Perennial Bar` |
| 7 | `Scoria Ore` | HM (T7) | Picksaw (210%) | Abyss — after **Golem** | Devil Fish, Chaotic Puffer (post-Golem) | `Scoria Bar` |
| 8 | `Astral Ore` | HM (T8) | Picksaw (210%) | Astral Infection — after **Astrum Deus** | Astral Slime | `Astral Bar` |
| 9 | `Exodium Cluster` | Post-ML (T9) | Any Lunar Pickaxe (225%) | Planetoids — after **Moon Lord** | Shockstorm Shuttle (Space, post-ML) | *(raw / Shimmer → Luminite)* |
| 10 | `Uelibloom Ore` | Post-ML (T10) | Any Lunar Pickaxe (225%) | Mud in Underground Jungle & Cavern — after **Providence** | Bloom Slime | `Uelibloom Bar` |
| 11 | `Auric Ore` | Post-ML (T11) | Blossom Pickaxe (275%+) | Cavern layer — after **Yharon, Dragon of Rebirth** | Craftable: `1` Yharon Soul Fragment → `10` Auric Ore @ Shimmer | `Auric Bar` |

### 3.2 All 9 Calamity Bars

| Bar | Unlock Boss | Exact Current Recipe | Station | Alternate Sources |
| --- | --- | --- | --- | --- |
| `Aerialite Bar` | Hive Mind / Perforators | `3` Aerialite Ore → `1` | Furnace | Crates |
| `Cryonic Bar` | Cryogen | `4` Cryonic Ore → `1` | Adamantite/Titanium Forge | Fleshy Geode (`1–3`/`2–3`), Necromantic Geode (`5–10`/`7–12`) |
| `Perennial Bar` | Plantera | `4` Perennial Ore → `1` | Adamantite/Titanium Forge | Fleshy & Necromantic Geodes |
| `Scoria Bar` | Golem | `4` Scoria Ore → `1` | Adamantite/Titanium Forge | Fleshy & Necromantic Geodes |
| `Astral Bar` | Astrum Deus | `2` Astral Ore + `3` Starblight Soot → `1` | Ancient Manipulator | Chlorophyte Extractinator → Meteorite Bar |
| `Uelibloom Bar` | Providence | `4` Uelibloom Ore → `1` | Adamantite/Titanium Forge | — |
| `Cosmilite Bar` | Devourer of Gods | **Boss drop only** (`65–80` Classic / `75–90` Expert+) | — | DoG / DoG Treasure Bag |
| `Auric Bar` | Yharon | `50` Auric Ore + `1` Yharon Soul Fragment → `5` | Adamantite/Titanium Forge | — |
| `Shadowspec Bar` | **SCal + Exo Mechs** | `1` Auric Bar + `1` Exo Prism + `1` Ashes of Annihilation → `1` | **Draedon's Forge** | *(Developer rarity 16)* |

### 3.3 Key Crafting Materials (Drops, Fish & Crafted Intermediates)

#### Pre-Hardmode Drops (13)

| Material | Availability | Source & Amount |
| --- | --- | --- |
| `Ancient Bone Dust` | Always | Armored Skeleton, Hoplite, Overloaded Soldier, Skeleton, Skeleton Archer (`1`) |
| `Blighted Gel` | Always | Crimulan/Ebonian Blight Slime (`15–21`) |
| `Blood Orb` | Post-EoC | Blood Moon enemies (`1`–`120`), Blood Moon fishing mobs, Gorecodile (`5–15`), corrupting Piggy |
| `Dubious Plating` | Always | Extractinator on `Draedon Power Cell` (`1`), Burrower (`4–8`), Lab Turret (`8`), Abandoned Labs (`8–14`), Bio-center Labs (`10–17`) |
| `Energy Core` | Always | Supercharged Wulfrum bots (`1`), Wulfrum Amplifier (`1`) |
| `Mysterious Circuitry` | Always | Extractinator on `Draedon Power Cell` (`1`), Burrower (`4–8`), Abandoned Labs (`7–12`), Lab Turret (`8`), Bio-center Labs (`10–15`) |
| `Pearl Shard` | Post-Desert Scourge | Desert Scourge (`25–30` / `30–40`) |
| `Purified Gel` | Post-Slime God | The Slime God (`30–45` / `40–52`) |
| `Prototype Plasma Drive` | Always | Space Bio-center Lab (`1`) |
| `Stormlion Mandible` | Always | Stormlion (`1`) |
| `Sulphuric Scale` | Post-EoC | Acidwood Tree shake (`1–2`), Acid Eel / Nuclear Toad / Radiator / Skyfin (`1–3`) |
| `Suspicious Scrap` | Always | Arsenal Labs (`1`) |
| `Wulfrum Metal Scrap` | Always | Wulfrum Gyrator/Rover (`1–2`), Drone (`1–3`), Amplifier/Hovercraft (`2–3`), Extractinator on Battery/Rover Drive (`3–5`) |

#### Hardmode Drops (16)

| Material | Availability | Source & Amount |
| --- | --- | --- |
| `Ashes of Calamity` | Post-Calamitas Clone | Calamitas Clone (`25–30` / `30–35`) |
| `Corroded Fossil` | Post-Aquatic Scourge | Anthozoan Crab/Belching Coral (`1`), Acidwood shake (`1–2`), Flak Crab/Orthocera/Skater/Trilobite (`1–3`) |
| `Depth Cells` | Post-Leviathan & Anahita | Abyss enemies (varies) |
| `Essence of Eleum` | Hardmode | Ice enemies & Rimehound post-Cryogen (`1`); Cryogen & Ice Golem (`8–10` / `10–12`) |
| `Essence of Havoc` | Hardmode | Brimstone Crag enemies & Red Devil (`1`); Brimstone Elemental & Calamitas Clone (`8–10` / `10–12`) |
| `Essence of Sunlight` | Hardmode | Angry Nimbus/Harpy/Shockstorm Shuttle/Sunskater (`1`); Cloud Elemental, Golem, Wyvern (`8–10` / `10–12`) |
| `Grand Scale` | Post-Plantera | Great Sand Shark (`1` / `1–2`) |
| `Infected Armor Plating` | Post-PBG | The Plaguebringer Goliath (`30–40` / `40–50`) |
| `Living Shard` | Post-Plantera | Plantera (`25–30` / `30–35`) |
| `Lumenyl` | Post-Leviathan & Anahita | Abyss enemies (varies) |
| `Meld Blob` | Post-Lunatic Cultist | Celestial Pillars enemies (`1`); Astrum Deus (`16–24` / `20–32`) |
| `Mollusk Husk` | Hardmode | Clam (`1`); Giant Clam (`25–30`) |
| `Plague Cell Canister` | Post-Golem | Jungle Plague mobs (`1–4`), Plaguebringer (`8–12`), PBG (`15–20` / `25–30`) |
| `Solar Veil` | Post-Calamitas Clone | Solar Eclipse: Reaper, Psycho, Vampire (`2–4`) |
| `Starblight Soot` | Hardmode | Astral mobs, Monolith shake (`1–2`), Astral Crate (`4–10`), Aureus (`20–30`/`30–40`), Astral Chest (`30–80`), Deus (`55–95`/`65–105`) |
| `Titan Heart` | Hardmode | Atlas (`1`) |

*(Note: Wiki `Crafting materials` lists 16 HM drop rows + `Core of Calamity`/`Life Alloy`/`Unholy Core` under Crafted below.)*

#### Post-Moon Lord Drops (16)

| Material | Availability | Source & Amount |
| --- | --- | --- |
| `Armored Shell` | Post-Storm Weaver | Storm Weaver (`10–12` / `12–16`) |
| `Ashes of Annihilation` | Post-SCal | Supreme Witch, Calamitas (`25–30` / `30–40`) |
| `Bloodstone` | Post-Providence | Brimstone Crag enemies (`1`); Necromantic Geode (`100–120` / `120–140`) |
| `Dark Plasma` | Post-Ceaseless Void | Ceaseless Void (`10–12` / `12–16`) |
| `Darksun Fragment` | Post-DoG | Solar Eclipse enemies (`1–5`), Mothron (`20–30`) |
| `Divine Geode` | Post-Providence | Providence, the Profaned Goddess (`50–60` / `60–70`; `+75–90` enraged) |
| `Effulgent Feather` | Post-ML | Draconic Swarmer (`5–7`), Dragonfolly (`25–30` / `30–35`) |
| `Endothermic Energy` | Post-DoG | Frost Moon enemies (`1–2`), Everscream (`3–5`), Santa-NK1 (`5–10`), Ice Queen (`10–20`) |
| `Exo Prism` | Post-Exo Mechs | Exo Mechs (`25–30` / `30–40`) |
| `Necroplasm` | Post-ML | Dungeon Phantom Spirits / Overloaded Soldier (`1–4`); Polterghast (`30–40` / `40–50`) |
| `Nightmare Fuel` | Post-DoG | Pumpkin Moon enemies (`1–5`), Mourning Wood (`5–10`), Pumpking (`10–20`) |
| `Reaper Tooth` | Post-Polterghast | Reaper Shark (`3–4`) |
| `Ruinous Soul` | Post-Polterghast | Polterghast (`20–25` / `25–30`) |
| `Twisting Nether` | Post-Signus | Signus (`10–12` / `12–16`) |
| `Unholy Essence` | Post-ML | Profaned mobs (`2–4`), Profaned Guardians (`15–20`/`20–25`), Providence (`30–40`/`40–50`) |
| `Yharon Soul Fragment` | Post-Yharon | Yharon, Dragon of Rebirth (`35–40` / `40–50`) |

#### Material Fish (8) & Crafted Intermediates (8)

- **Fishing Materials (8):** `Aldebaran Alewife`, `Procyonid Prawn`, `Twinkling Pollox` (Astral Infection, HM) · `Coastal Demonfish`, `Crag Bullhead`, `Shadowfish` (Brimstone Crag lava; Shadowfish also Surface night) · `Prismatic Guppy`, `Sunken Sailfish` (Sunken Sea).
- **Crafted Intermediates (8):**

| Material | Unlock | Exact Current Recipe | Station |
| --- | --- | --- | --- |
| `Anodized Wulfrum Metal` | Always | `1` Stormlion Mandible + `1` Wulfrum Metal Scrap (or `2` Anodized Wulfrum Platform by hand) | Work Bench |
| `Lab Seeking Mechanism` | Always | `4` Mysterious Circuitry + `4` Dubious Plating + `10` Any Iron Bar | Iron/Lead Anvil |
| `Sea Remains` | Post-DS | `2` Pearl Shard + `2` Coral + `2` Starfish + `2` Seashell | Furnace |
| `Unholy Core` | Post-1 Mech | `3` Infernal Suevite + `2` Hellstone | Hellforge |
| `Life Alloy` | Post-Golem | `1` Cryonic Bar + `1` Perennial Bar + `1` Scoria Bar | Mythril/Orichalcum Anvil |
| `Core of Calamity` | Post-Cal Clone + Plantera | `1` Essence of Sunlight + `1` Essence of Eleum + `1` Essence of Havoc + `1` Ashes of Calamity + `1` Ectoplasm | Mythril/Orichalcum Anvil |
| `Ascendant Spirit Essence` | Post-DoG | `2` Necroplasm + `5` Nightmare Fuel + `5` Endothermic Energy + `2` Darksun Fragment | Mythril/Orichalcum Anvil |
| `Miracle Matter` | Post-Exo Mechs | `5` Auric Bar + `5` Exo Prism + `1` Life Alloy + `1` Ascendant Spirit Essence + `3` Solar/Vortex/Nebula/Stardust Fragments + `3` Meld Blob + `1` Core of Calamity | **Draedon's Forge** |

*(Also notable biome/misc crafting mats not on `Crafting materials`: `Planty Mush`, `Astral Monolith`, `Prism Shard`, `Acidwood`, `Smooth Voidstone`, `Profaned Rock`, `Brimstone Slag`, `Scorched Bone`, `Demonic Bone Ash`. Legacy **removed** materials still lurking in Cargo: `Bloodstone Core` [removed v2.2.2], `Tenebris` [removed v2.0.2.001], `Core of Sunlight/Eleum/Havoc`, `Meld Construct`, `Galactica Singularity`, `Crystallite`, `Trapper Bulb`, `Chaos Serpent Shard`, `Energy Orb`, `Ancient Feather`, `Ectoblood`, `Enchanted Metal`, `Auric Soul`.)*

---

## 4. Complete Rogue Class Specification

### 4.1 Core Mechanics & Exact Stealth Formula

- **Damage Class Inheritance:** Rogue weapons deal `rogue` damage and inherit generic damage bonuses plus tModLoader `throwing` bonuses (exceptions: `Glove of Precision` and `Glove of Recklessness` affect rogue only).
- **Stealth Meter:** Granted by wearing almost any Rogue armor set/helmet. Recharges whenever **not using items/weapons**:
  - **Standing still:** `2.0` seconds to full charge.
  - **Moving:** `4.0` seconds to full charge.
  - **Stealth cap range:** `60` (`Gladiator` / `Victide`) to `130` (`Auric Tesla`, `Gem Tech`), further boosted by accessories.
  - **Passive effects:** Each point of Stealth increases player transparency (disabled near Town NPCs / configurable) and grants **`-3` aggro per point**.
- **Exact Stealth Bonus Rogue Damage Formula:**
  1. `avgMult = 0.8 * movingGenMult + 0.2 * standingGenMult`
  2. `stealthGenFactor = max(1.5, (4 / avgMult)^(2/3))`
  3. `useTimeFactor = 0.75 + 0.75 * log₄(2 + useTime)`
  4. `bonusDmg% = stealthGenFactor × useTimeFactor × (currentStealth / 100) × 0.42` *(additive Rogue damage increase; e.g. `2.5` = `+250%`)*
- **Stealth Strikes:** Triggered when using a Rogue weapon at max Stealth (or reduced threshold from accessories below), consuming that Stealth for a modified/enhanced attack:
  - **Threshold-reducing Accessories:** `Coin of Deceit` (**90%**), `Ruin Medallion` (**75%**), `Dark Matter Sheath` (**50%**), `Eclipse Mirror` (**50%**).
  - **On-hit trigger cap:** Most accessory stealth-strike procs (e.g. `Electrician's Glove` sparks) trigger at most **3 times per stealth strike**. **Exception:** `Bloodstained Glove` lifesteal tree has no hit cap.
- **Note on Consumables:** Unlike legacy Terraria Throwing, modern Calamity Rogue weapons are predominantly **non-consumable**, though a handful of early/misc weapons remain consumable or benefit from `Statigel Mask`-style non-consumption.

### 4.2 Rogue Accessories (All 27 in `Category:Rogue accessories`)

`Abyssal Mirror` · `Bloodstained Glove` · `Blunder Booster` · `Coin of Deceit` · `Dark Matter Sheath` · `Dragon Scales` · `Eclipse Mirror` · `Electrician's Glove` · `Ethereal Extorter` · `Filthy Glove` · `Fragments of Another World` · `Glove of Precision` · `Glove of Recklessness` · `Ink Bomb` · `Mirage Mirror` · `Nanotech` · `Plagued Fuel Pack` · `Psychotic Amulet` · `Raider's Talisman` · `Rogue Emblem` · `Rotten Dogtooth` · `Ruin Medallion` · `Scuttler's Jewel` · `Silencing Sheath` · `Spectral Veil` · `Vampiric Talisman` · `Venerated Locket`.

### 4.3 Rogue Armor Max Stealth Summary

| Tier | Armor Set | Source | Max Stealth |
| --- | --- | --- | ---: |
| Pre-HM | `Gladiator armor` | **Vanilla (reworked)** | **60** *(+8% dmg, +3% crit, +10% vel, KB immun)* |
| Pre-HM | `Desert Prowler armor` | Calamity | *(Sandsmoke Bomb 200% supercrit, cap 200 dmg)* |
| Pre-HM | `Victide armor` (`Victide Headcrab`) | Calamity | **60** |
| Pre-HM | `Sulphurous armor` | Calamity | **65** |
| Pre-HM | `Aerospec armor` (`Aerospec Headgear`) | Calamity | **80** |
| Pre-HM | `Statigel armor` (`Statigel Mask`) | Calamity | **90** |
| HM | `Crystal Assassin armor` | **Vanilla (augmented)** | **90** |
| HM | `Monk armor` | **Vanilla (reworked)** | **90** *(melee stats → rogue stats)* |
| HM | `Titan Heart armor` | Calamity | **100** |
| HM | `Forbidden armor` (`Forbidden Circlet`) | **Vanilla + Calamity hybrid** | **105** |
| HM | `Daedalus armor` (`Daedalus Facemask`) | Calamity | **105** |
| HM | `Umbraphile armor` | Calamity | **110** |
| HM | `Shinobi Infiltrator armor` | **Vanilla (reworked)** | **110** *(melee stats → rogue stats)* |
| HM | `Hydrothermic armor` (`Hydrothermic Hood`) | Calamity | **110** |
| Post-ML | `Empyrean armor` | Calamity | **115** |
| Post-ML | `Tarragon armor` (`Tarragon Helmet`) | Calamity | **115** |
| Post-ML | `Bloodflare armor` (`Bloodflare Imp Mask`) | Calamity | **120** |
| Post-ML | `God Slayer armor` (`God Slayer Mask`) | Calamity | **120** |
| Post-ML | `Auric Tesla armor` (`Auric Tesla Plumed Helm`) | Calamity | **130** |
| Endgame | `Gem Tech armor` (`Red Gem`) | Calamity | **130** *(non-rogue items don't consume stealth)* |

### 4.4 Rogue Weapon Taxonomy & Progression Highlights

- **Counts:** `Category:Rogue weapons` = **171 pages + 5 subcategories (176 total)**; `Rogue.wiki` prose lists **155 active weapons** grouped into 6 archetypes:
  1. **Bombs (24):** e.g. `Seafoam Bomb`, `Duststorm in a Bottle`, `Skyfin Bombers`, `Ballistic Poison Bomb`, `Plaguenade`, `Wave Pounder`, `Totality Breakers`, `Penumbra`, `Sealed Singularity`, `Plasma Grenade`, `Supernova`.
  2. **Boomerangs (27):** e.g. `Enchanted Axe`, `Sand Dollar`, `Infested Clawmerang`, `Kylie`, `Brimblade`, `Kelvin Catalyst`, `Frostcrush Valari`, `Samsara Slicer`, `Epidemic Shredder`, `Molten Amputator`, `Valediction`, `Dynamic Pursuer`, `Celestus`, `Nanoblack Reaper`.
  3. **Daggers (33):** e.g. `Wulfrum Knife`, `Crystalline`, `Prismalline`, `Gel Dart`, `Gilded Dagger`, `Shinobi Blade`, `Cursed Dagger`, `Mythril Knife`, `Stormfront Razor`, `Malachite`, `Stellar Knife`, `Lunar Kunai`, `Cosmic Kunai`, `Radiant Star`, `Jaws of Oblivion`, `Seraphim`, `Sacrifice`.
  4. **Javelins (19):** e.g. `Scourge of the Desert`, `Scourge of the Seas`, `Turbulance`, `Palladium Javelin`, `Ichor Spear`, `Crystal Piercer`, `Wave Skipper`, `Spear of Destiny`, `The Atom Splitter`, `Shard of Antumbra`, `Profaned Partisan`, `Phantasmal Ruin`, `Eclipse's Fall`, `Wrathwing`, `Reality Rupture`, `Scarlet Devil`.
  5. **Spiky balls (6):** `Nasty Cholla`, `Web Ball`, `Burning Strife`, `System Bane`, `Metal Monstrosity`, `Gods' Paranoia`.
  6. **Others (37):** e.g. `Snap Clam`, `Iron Francisca`, `Lead Tomahawk`, `Rot Ball`, `Tooth Ball`, `Urchin Stinger`, `Lionfish`, `Deep Sea Dumbbell`, `Ice Star`, `Apoctolith`, `Heavenfallen Stardisk`, `Duke's Decapitator`, `The Old Reaper`, `Hypothermia`, `Refraction Rotor`, `Executioner's Blade`, `Celestial Reaper`, `The Final Dawn`.
- **Vanilla Rogue Flasks (all 7 extended to Rogue + Melee):** `Flask of Cursed Flames`, `Fire`, `Gold`, `Ichor`, `Nanites`, `Poison`, `Venom`. Calamity's 3 Flasks (`Brimstone`, `Crumbling`, `Holy Flames`) apply to **Melee, Whip, AND Rogue**.

### 4.5 CRITICAL v2.2.4 Fact Check: Vanilla Weapons Converted to Rogue

**Zero (0) vanilla weapons are converted to Rogue class in official base Calamity Mod v2.2.4!**
- On `calamitymod.wiki.gg`, `Shuriken`, `Throwing Knife`, `Poisoned Knife`, `Bone`, `Bone Glove`, `Bone Javelin`, `Spiky Ball`, `Snowball`, `Rotten Egg`, `Molotov Cocktail`, `Ale`, `Beenade`, `Frost Daggerfish`, `Star Anise`, `Magic Dagger`, `Light Disc`, `Shadowflame Knife`, `Vampire Knives`, `Bananarang`, `Thorn Chakram`, `Flamarang`, `Wooden Boomerang`, `Enchanted Boomerang`, `Paladin's Hammer`, `Possessed Hatchet`, `Combat Wrench`, and `Flying Knife` ALL redirect directly to `tgc:*` and **retain their vanilla damage classes** (Ranged after Terraria 1.4 merged Throwing, Melee, or Magic).
- *(Do NOT confuse base Calamity with unofficial addons like Calamity Overhaul or pre-1.4 tModLoader docs!)*
- What Calamity **actually** converts/augments from vanilla for Rogue: **4 armor sets** (`Gladiator`, `Crystal Assassin`, `Monk`, `Shinobi Infiltrator`), **1 hybrid helmet** (`Forbidden Circlet`), and **all 7 vanilla Flasks**.

---

## 5. All Calamity Armor Sets (31 Sets + 1 Misc Piece — `DATA.armorSets` Schema)

### 5.1 Schema Extension (Compatible with `terraria-dex`)

```json
"Aerospec armor": {
  "mod": "calamity",
  "tier": "Pre-HM",
  "hm": 0,
  "cls": "Multi",
  "station": "Iron/Lead Anvil",
  "keyMat": "Aerialite Bar",
  "def": "15–20",
  "pieces": ["Aerospec Breastplate", "Aerospec Leggings"],
  "helmets": [
    { "name": "Aerospec Helm", "cls": "Melee", "def": 7, "totalDef": 20, "bonus": "+5% melee crit, +300 aggro, +5% move speed" }
  ],
  "bonus": ["Taking >25 dmg releases homing feathers; faster fall & fall dmg immunity"]
}
```
*(For single-class sets, omit `helmets` and list all 2–3 pieces in `pieces[]` matching vanilla `terraria-dex` format.)*

### 5.2 Pre-Hardmode Sets (8 Sets)

| Armor Set | Class | Def | Station (Key Material) | Pieces | Set Bonus (Summary) |
| --- | --- | ---: | --- | --- | --- |
| **`Desert Prowler armor`** | Rogue | 9 | Loom (`Silk` + `Stormlion Mandible`) | `Desert Prowler Hat` (2), `Shirt` (4), `Pants` (3) | Active: Sandsmoke cloak (5s, ↑mobility, ↓def); next Rogue hit dispels for **2× supercrit** (cap 200 dmg; 2s CD on kill). Mighty Wind immun. |
| **`Wulfrum armor`** | Summon | 4 | Iron/Lead Anvil (`Wulfrum Metal Scrap` + `Energy Core`) | `Wulfrum Hat & Goggles` (1), `Jacket` (2), `Overalls` (1) | Double-tap Down: transform into robot (30s, ↑def, fusion cannon only). |
| **`Snow Ruffian armor`** | Ranged | 9 | Iron/Lead Anvil (`Boreal Wood` + `Silk` + `Flinx Fur`) | `Snow Ruffian Mask` (2), `Chestplate` (4), `Greaves` (3) | Ranged crits inflict Frostburn (2s); **glide & negate fall damage**. |
| **`Marnite Architect armor`** | Utility | 9 | Iron/Lead Anvil (`Any Gold Crown` + `Granite` + `Marble`) | `Marnite Architect Headgear` (4), `Toga` (5) | +5 placement/tool range, +50% placement speed; Mount key summons **Marnite Lift** (9 tiles, ∞ flight). |
| **`Victide armor`** | Multi (5) | 10–13 | Iron/Lead Anvil (`Sea Remains`) | Shared: `Breastplate` (5), `Greaves` (4) · Helms: `Shellmet` (4, Mel), `Coral Turban` (3, Rng), `Hermit Helmet` (2, Mag), `Mask` (1, Sum, +1 slot & sea snail), `Headcrab` (3, Rog, +60 stealth) | Shared: 10% returning seashell on hit; free liquid movement; ↓Abyss breath loss. All helms: +10% class dmg & +3 regen in liquid. |
| **`Sulphurous armor`** | Rogue | 16 | Iron/Lead Anvil (`Acidwood` + `Sulphuric Scale`) | `Sulphurous Helmet` (5), `Breastplate` (6), `Leggings` (5) | **+65 max stealth**; Poisoned on hit/struck; sulphurous bubble extra jump; ↓sulphuric water penalty; underwater breathing. |
| **`Aerospec armor`** | Multi (5) | 15–20 | Iron/Lead Anvil (`Aerialite Bar` + `Feather`) | Shared: `Breastplate` (7), `Leggings` (6) · Helms: `Helm` (7, Mel), `Hood` (5, Rng), `Hat` (3, Mag), `Helmet` (2, Sum, +1 slot & valkyrie), `Headgear` (4, Rog, +80 stealth) | Shared: >25 dmg taken fires homing feathers; faster fall & fall dmg immun. Helms: +5% crit/+5% speed (Sum: +11% dmg). |
| **`Statigel armor`** | Multi (5) | 22–27 | **Solidifier** (`Purified Gel` + `Blighted Gel`) | Shared: `Armor` (10), `Greaves` (8) · Helms: `Helm` (9, Mel), `Headgear` (7, Rng), `Cap` (5, Mag), `Hood` (4, Sum, +15% dmg & mini slime god), `Mask` (6, Rog, +90 stealth) | Shared: +5 block jump height, +12% jump speed, extra jump. |

### 5.3 Hardmode Sets (12 Sets)

| Armor Set | Class | Def | Station (Key Material) | Pieces | Set Bonus (Summary) |
| --- | --- | ---: | --- | --- | --- |
| **`Mollusk armor`** | All | 45 | Iron/Lead Anvil (`Mollusk Husk` + `Sea Prism`) | `Mollusk Shellmet` (15), `Shellplate` (18), `Shelleggings` (12) | +10% DR; summons 2 shellfish; free liquid move; **slowed horizontal speed**. |
| **`Titan Heart armor`** | Rogue | 32 | Iron/Lead Anvil (`Astral Monolith` + `Titan Heart`) | `Titan Heart Mask` (8), `Mantle` (14), `Boots` (10) | **+100 max stealth**; stealth strikes 2× KB + astral explosion; KB immun; inflicts Astral Infection. |
| **`Daedalus armor`** | Multi (5) | 37–56 | Mythril/Orichalcum Anvil (`Cryonic Bar`) | Shared: `Breastplate` (19), `Leggings` (15) · Helms: `Helm` (22, Mel, projectile reflect), `Headgear` (14, Rng, crystal shards on hurt), `Hood` (8, Mag, 10% dmg absorb heal), `Mask` (3, Sum, daedalus crystal), `Facemask` (10, Rog, +105 stealth & crystal shards) | Class-specific set bonuses per helmet (no shared set bonus). |
| **`Brimflame armor`** | Magic | 41 | Mythril/Orichalcum Anvil (`Unholy Core` + `Ashes of Calamity`) | `Brimflame Cowl` (12), `Robes` (16), `Boots` (13) | +8% mag dmg/crit; Active: **Brimflame Frenzy** (+40% mag dmg, -42 regen, no mana regen); fire/frostburn/brimstone immun. |
| **`Umbraphile armor`** | Rogue | 42 | Mythril/Orichalcum Anvil (`Solar Veil` + `Hallowed Bar`) | `Umbraphile Hood` (10), `Regalia` (18), `Boots` (14) | **+110 max stealth**; chance to explode on hit (**100% on stealth strike**). |
| **`Reaver armor`** | Multi (3) | 48–70 | Mythril/Orichalcum Anvil (`Perennial Bar`) | Shared: `Scale Mail` (24), `Cuisses` (18) · Helms: `Helm` (28, Tank/Mel: +600 aggro, Reaver Rage, -30% speed/flight), `Visage` (13, Mobility: +10% flight/speed, +50% hook, -33% dash CD), `Headgear` (6, Mining: -400 aggro, spelunker/light, abyss vision, lava immun) | Specialized Tank, Mobility, and Mining/Abyss set bonuses. |
| **`Fathom Swarmer armor`** | Summon | 41 | Mythril/Orichalcum Anvil (`Sea Remains` + `Planty Mush` + `Depth Cells`) | `Visage` (8), `Breastplate` (20), `Greaves` (13) | +10% sum dmg, +2 slots, wall climb, Abyss light/breath/def; in liquid: +20% sum dmg, +10 def, +5 regen. |
| **`Hydrothermic armor`** | Multi (5) | 40–67 | Mythril/Orichalcum Anvil (`Scoria Bar`) | Shared: `Armor` (20), `Subligar` (14) · Helms: `Helm` (33, Mel: chaos flames), `Headgear` (15, Rng: homing flare), `Mask` (9, Mag: dmg/heal orbs), `Helmet` (6, Sum: vent minion), `Hood` (12, Rog: +110 stealth & homing flames) | Shared: Inferno below 50% HP; explosion on hurt; lava & On Fire! immun. |
| **`Plague Reaper armor`** | Ranged | 44 | Mythril/Orichalcum Anvil (`Necro` + `Plague Cell Canister` + `Nanites`) | `Mask` (11), `Vest` (19), `Striders` (14) | +5% flight, +10% vs Plague, plague cinders on hurt; Active: blind self 5s for **+60% rng dmg / +20% crit**. Plague immun. |
| **`Plaguebringer armor`** | Summon | 32 | Mythril/Orichalcum Anvil (`Bee` + `Alchemical Decanter` + `Infected Armor Plating` + `Plague Cell Canister`) | `Visor` (9), `Carapace` (13), `Pistons` (10) | Invulnerable ramming dash; lil' plaguebringer minion; friendly bees inflict Plague. Plague immun. |
| **`Lunic Corps armor`** | Ranged | 56 | Ancient Manipulator (`Rover Drive` + `Astral Bar` + `Chlorophyte Bar`) | `Helmet` (14, +15% non-bow dmg), `Vest` (24), `Boots` (18) | +20% jump speed; **50-damage bubble shield** (5s wait, 2s recharge); night vision & creature detect. |
| **`Astral armor`** | Multi/All | 63 | Ancient Manipulator (`Astral Bar`) | `Helm` (17), `Breastplate` (25), `Leggings` (21) | +10% dmg/crit, +3 minion slots, +5% speed; danger/creature/treasure detect; **stars rain on crits** (1s CD). |

### 5.4 Post-Moon Lord Sets (11 Sets)

| Armor Set | Class | Def | Station (Key Material) | Pieces | Set Bonus (Summary) |
| --- | --- | ---: | --- | --- | --- |
| **`Empyrean armor`** | Rogue | 60 | Ancient Manipulator (`Meld Blob` + `Luminite Bar`) | `Mask` (16), `Cloak` (24), `Cuisses` (20) | **+115 max stealth**; special projectiles on hit; +10% dmg 3s on hit or while <50% HP. |
| **`Tarragon armor`** | Multi (5) | 70–100 | Mythril/Orichalcum Anvil (`Uelibloom Bar` + `Divine Geode`) | Shared: `Breastplate` (36), `Leggings` (24) · Helms: `Helm` (40, Mel: regen + Tarragon Cloak -50% contact dmg), `Visage` (28, Rng: homing energy/leaves), `Mask` (16, Mag: leaf burst/5 crits), `Horned Helm` (10, Sum: +30% dmg, +2 slots, aura), `Helmet` (24, Rog: +115 stealth, 2.5s immun/50 crits, +10% dmg/debuff) | Shared: ↑heart pickup range; enemies drop extra hearts. |
| **`Prismatic armor`** | Magic | 72 | Mythril/Orichalcum Anvil (`Armored Shell` + `Exodium Cluster` + `Divine Geode` + `Nanites`) | `Helmet` (18), `Regalia` (33), `Greaves` (21) | +9 mana regen; Active: **death lasers at cursor** (5s, 30s CD); -20% non-magic dmg. |
| **`Bloodflare armor`** | Multi (5) | 76–108 | Mythril/Orichalcum Anvil (`Bloodstone` + `Blood Orb` + `Ruinous Soul`) | Shared: `Body Armor` (36), `Cuisses` (28) · Helms: `Ram Mask` (44, Mel: true melee buff), `Demon Helm` (30, Rng: homing souls + bloodsplosion), `Hydra Hood` (18, Mag: ghostly bolts + flame explode), `Wyvern Helm` (12, Sum: +30% dmg, +2 slots, polterghast mines), `Imp Mask` (26, Rog: +120 stealth, +30 def >80% HP) | Shared: Enemies <50% HP drop hearts (5s CD). |
| **`Omega Blue armor`** | Multi/All | 50 | Mythril/Orichalcum Anvil (`Reaper Tooth` + `Depth Cells` + `Ruinous Soul`) | `Helmet` (15), `Chestplate` (20, no +regen, Hadopelagic Pressure), `Tentacles` (15) | +2 slots; **lifesteal tentacles**; Active: +10% dmg/crit & aggressive tentacles (5s, 25s CD). |
| **`God Slayer armor`** | Multi (3) | 100–120 | **Cosmic Anvil** (`Cosmilite Bar` + `Ascendant Spirit Essence`) | Shared: `Chestplate` (40), `Leggings` (30) · Helms: `Horned Greathelm` (50, Mel: god killer darts), `Helmet` (35, Rng: shrapnel round), `Mask` (30, Rog: +120 stealth, +10% stats at 100% HP, +0.5s i-frames) | Shared: **Dimensional Drive** dash (2s, invinc + debuff immun, 45s CD). |
| **`Fearmonger armor`** | Summon | 125 | **Cosmic Anvil** (`Spooky` + `Cosmilite Bar` + `Ascendant Spirit Essence` + `Soul of Fright`) | `Greathelm` (35), `Plate Mail` (48), `Greaves` (42) | +2 slots; **removes summon penalty**; frost/flame immun; minion hits give +5 regen & faster regen. |
| **`Silva armor`** | Multi (2) | 84–90 | **Cosmic Anvil** (`Planty Mush` + `Effulgent Feather` + `Ascendant Spirit Essence`) | Shared: `Armor` (38), `Leggings` (28) · Helms: `Masked Cap` (24, Mag: huge explosion/5s), `Horned Hood` (18, Sum: +40% dmg, +3 slots, silva crystal) | Shared: +6 regen, +5% run speed/accel; **5s death prevention at 1 HP** (5m CD). |
| **`Auric Tesla armor`** | Multi (5) | 104–140 | **Cosmic Anvil** (`Tarragon` + `Bloodflare` + `God Slayer`/`Silva` + `Auric Bar`) | Shared: `Body Armor` (44), `Cuisses` (42, magic carpet) · Helms: `Royal Helm` (54, Mel), `Hooded Facemask` (39, Rng), `Wire-Hemmed Visage` (24, Mag), `Space Helmet` (18, Sum, +4 slots), `Plumed Helm` (34, Rog, +130 stealth) | Combines ALL prior class set bonuses from Tarragon, Bloodflare, and God Slayer (Mel/Rng/Rog) or Silva (Mag/Sum). |
| **`Gem Tech armor`** | Multi/Hybrid | 69 | **Draedon's Forge** (`Exo Prism` + `Solar/Vortex/Nebula/Stardust Frag` + `Meld Blob` + `Core of Calamity`) | `Headgear` (14), `Body Armor` (31), `Schynbaulds` (24) | **6 orbiting Gems** (Yellow Mel +45%, Green Rng +50%, Violet Mag +50%/+8 mana regen, Blue Sum +72%/+4 slots/no penalty, Red Rog +50%/+130 stealth, Pink 75 def/+12% DR/+40% speed). >100 dmg hit loses 1 gem (30s respawn). Rarity `18`. |
| **`Demonshade armor`** | All / Sum | 150 | **Draedon's Forge** (`Shadowspec Bar`) | `Helm` (50), `Breastplate` (50), `Greaves` (50) | +100% sum dmg, +8 slots; shadowbeams/scythes on hurt; Active: nearby foes take **+50% dmg** / deal +25% dmg (10s). |

- **Misc Single Piece (1):** **`Forbidden Circlet`** (`Head`, 1 def, `1` Forbidden Fragment + `10` Any Adamantite Bar @ Mythril Anvil): +10% sum dmg, +15% rogue velocity; pairs with vanilla `Forbidden Robes`/`Treads` for stealth strikes summoning 6 homing Forbidden Eaters + Ancient Storm active.

---

## 6. Permanent Stat Upgrades, Lore Items, Dedicated Content & Mobility

### 6.1 All 15 Permanent Power-Ups

| Category | Item *(legacy name)* | Exact Recipe / Drop Source | Station | Permanent Effect |
| --- | --- | --- | --- | --- |
| **HP (+25)** | **`Sanguine Tangerine`** *(was Blood Orange)* | `1` Life Fruit + `10` Blood Orb + `5` each Mech Soul | Mythril Anvil | +25 max HP (post-Mechs) |
| **HP (+25)** | **`Miracle Fruit`** | `1` Life Fruit + `5` Life Alloy + `12` Living Shard | Mythril Anvil | +25 max HP (post-Golem) |
| **HP (+25)** | **`Tainted Cloudberry`** *(was Elderberry)* | `1` Life Fruit + `10` Uelibloom Bar + `8` Divine Geode | Mythril Anvil | +25 max HP (post-Providence) |
| **HP (+25)** | **`Sacred Strawberry`** *(was Dragonfruit)* | `1` Life Fruit + `5` Yharon Soul Fragment + `1` Ascendant Spirit Essence | Cosmic Anvil | +25 max HP (post-Yharon; total **600 HP**) |
| **Mana** | **`Enchanted Starfish`** | 10% Surface fishing at night | — | +20 max Mana (up to 200 cap, alt to Mana Crystal) |
| **Mana (+60)** | **`Comet Shard`** | `10` Meteorite Bar + `10` Fallen Star + `50` Starblight Soot | Iron Anvil | +60 max Mana (HM) |
| **Mana (+60)** | **`Ethereal Core`** | `10` Astral Bar + `20` Nebula Fragment + `20` Fallen Star | Ancient Manipulator | +60 max Mana (post-Cultist/Deus) |
| **Mana (+60)** | **`Phantom Heart`** | `5` Ruinous Soul + `25` Necroplasm | Mythril Anvil | +60 max Mana (post-Polterghast; total **380 base Mana**) |
| **Rage** | **`Mushroom Plasma Root`** | Dropped by **Crabulon** *(Revengeance / Death only)* | — | +1s Rage Mode duration |
| **Rage** | **`Infernal Blood`** | Dropped by **Ravager** *(Revengeance / Death only)* | — | +1s Rage Mode duration |
| **Rage** | **`Red Lightning Container`** | Dropped by **Dragonfolly** *(Revengeance / Death only)* | — | +1s Rage Mode duration |
| **Adrenaline** | **`Electrolyte Gel Pack`** | Dropped by **The Slime God** *(Revengeance / Death only)* | — | +20% Adrenaline dmg, +5% DR |
| **Adrenaline** | **`Starlight Fuel Cell`** | Dropped by **Astrum Aureus** *(Revengeance / Death only)* | — | +20% Adrenaline dmg, +5% DR |
| **Adrenaline** | **`Ectoheart`** | Dropped by **Polterghast** *(Revengeance / Death only)* | — | +20% Adrenaline dmg, +5% DR |
| **Slot** | **`Celestial Onion`** | Dropped by **Moon Lord** | — | **+1 permanent accessory slot** (6th Classic / 7th Expert+) |

*(Note: `Category:Permanent power-up items` reports 17 pages because it includes overview/related entries; these **15** are all consumable stat-upgrade items.)*

### 6.2 Lore Items (54 Total — Pure Lore / Zero Buffs in v2.2.4)

- **Behavior in v2.2.4:** **Purely readable lore items** (hold `Shift` to expand Yharim's commentary; float when dropped; **NO passive buffs, NO active effects**). Most drop on first boss kill and are craftable from the boss's Trophy.
- **Breakdown by Tier (54 total):**
  - **Pre-Hardmode (16):** `Awakening` *(Starter Bag)*, `King Slime`, `Desert Scourge`, `The Eye of Cthulhu`, `Crabulon`, `The Crimson` *(BoC)*, `The Corruption` *(EoW)*, `The Brain of Cthulhu`, `The Eater of Worlds`, `The Perforators and Their Hive`, `The Hive Mind`, `Queen Bee`, `Skeletron`, `The Slime God`, `The Underworld` *(WoF)*, `The Wall of Flesh`.
  - **Hardmode (25):** `Blood Moon` *(Dreadnautilus)*, `Queen Slime`, `The Archmage` *(Cryogen)*, `The Mechanical Trio` *(1st Mech)*, `The Twins`, `Sulphur Sea` *(Aquatic Scourge)*, `Aquatic Scourge`, `The Destroyer`, `Azafure` *(Brimstone Elemental)*, `Brimstone Elemental`, `Skeletron Prime`, `Calamitas Clone`, `Plantera`, `The Abyss` *(Leviathan & Anahita)*, `Leviathan and Anahita`, `Astrum Aureus`, `Golem`, `Plaguebringer Goliath`, `Empress of Light`, `Duke Fishron`, `The Ravager`, `Prelude` *(Lunatic Cultist)*, `Astral Infection` *(Astrum Deus)*, `Astrum Deus`, `Requiem` *(Moon Lord)*.
  - **Post-Moon Lord (13):** `The Profaned Guardians`, `Dragonfolly`, `Providence, the Profaned Goddess`, `Ceaseless Void`, `Storm Weaver`, `Signus`, `Polterghast`, `The Old Duke`, `The Devourer of Gods`, `Yharon, Resplendent Phoenix`, `The Exo Mechanical Trio`, `Calamitas`, `Cynosure` *(both Exo Mechs + SCal; Rarity 16)*.

### 6.3 Dedicated & Donor Items

- **186 total wiki pages** in `Category:Dedicated content` (weapons, tools, armor, vanity, pets, light pets, mounts, accessories, 1 material `Shadowspec Bar`, furniture, ammo, food `Baguette`, and dedicated NPCs).
- **Non-canon** to lore (except `Piggy`). Tooltip tags: `- Donor Item -` (**`#8B0000`**), `- Developer Item -` (**`#FF00FF`**; most use Rarity `16` or custom vanity hexes in §1.4).
- Key progression accessories: `Angelic Alliance` (Dev), `The Camper` (DoG no-move challenge), `Daawnlight Spirit Origin`, `Evasion Scarf`, `Profaned Soul Artifact`, `Profaned Soul Crystal` (Dev), `Shattered Community` (Dev), `Shield of the High Ruler`, `Tired Tail` (Dev).

### 6.4 Complete Calamity Mobility (`DATA.mobility` Schema Additions)

#### A. Calamity Wings (10), Flight Accessories (6) & Armor Glide (1)

*(Matches `DATA.mobility.wings[]`: `{ name, tier, hm, time, height, hSpeed, vMult, hover, special, r, src }`)*

| Item | Type | Tier | Time (s) | Height (tiles) | Horiz Accel | Hover | Rarity | Source / Current Recipe | Notes |
| --- | --- | --- | ---: | ---: | ---: | :---: | :---: | --- | --- |
| `Snow Ruffian armor` | Armor | Pre-HM | 0 | 0 | +0% | 0 | `1` | `45` Boreal Wood + `15` Silk + `4` Flinx Fur @ Anvil | Glide + fall dmg immun |
| `Skyline Wings` | Wing | Pre-HM | **1.33** | **60.5** | +0% | 0 | `3` | `10` Aerialite Bar + `5` Feather @ Iron Anvil | Only Pre-HM crafted Calamity wings |
| `Soul of Cryogen` | Flight Acc | HM | **2.67** | **111** | +0% | 0 | `5` | **Cryogen** drop | Rains icicles underneath while flying |
| `Starlight Wings` | Wing | HM | **2.83** | **117.5** | +50% | 0 | `5` | `20` Soul of Flight + `10` Cryonic Bar @ Mythril Anvil | — |
| `MOAB` | Flight Acc | HM | **1.25** | **159** | +0% | 0 | `6` | `1` Frog Leg + `1` Bundle of Horseshoe Balloons + `1` Jetpack + `1` each Mech Soul @ Mythril Anvil | Quad jump, auto-jump, +32% jump speed/height |
| `Aureate Booster` | Wing | HM | **2.0** | **128.5** | +50% | 0 | `7` | `20` Soul of Flight + `10` Perennial Bar @ Mythril Anvil | Quicker ascent w/ Up |
| `Hadarian Wings` | Wing | HM | **1.8** | **100** | +100% | **1** | `7` | **Hadarian** drop (post-Astrum Aureus) | Down+Jump hover (2× flight duration) |
| `Hadal Mantle` | Wing | HM | **2.17** | **108.5** | +100% | 0 | `8` | `20` Soul of Flight + `10` Scoria Bar @ Mythril Anvil | — |
| `Exodus Wings` | Wing | Post-ML | **3.0** | **222.5** | +150% | 0 | `10` | `20` Soul of Flight + `14` Meld Blob + `10` Luminite Bar @ Ancient Manipulator | Perm `Empyrean Wrath` w/ Empyrean armor |
| `Moon Walkers` | Boots+Flight | Post-ML | **2.67** | **170.5** | +160% | 0 | `10` | `1` Angel Treads + `20` Soul of Flight + `10` Luminite Bar @ Ancient Manipulator | +24% run accel, lava/Burning/On Fire immun, ice/liquid run |
| `Tarragon Wings` | Wing | Post-ML | **4.5** | **335.5** | +150% | 0 | `12` | `20` Soul of Flight + `10` Uelibloom Bar @ Mythril Anvil | — |
| `Elysian Wings` | Wing | Post-ML | **4.0** | **305.5** | +200% | 0 | `12` | **Providence** drop | — |
| `Void Striders` | Boots+Flight | Post-ML | **3.33** | **229.5** | +170% | 0 | `13` | `1` Moon Walkers + `3` Armored Shell + `3` Twisting Nether + `3` Dark Plasma @ Ancient Manipulator | +36% run accel, lava/fire immun |
| `Silva Wings` | Wing | Post-ML | **4.5** | **359.5** | +180% | 0 | `14` | `20` Soul of Flight + `45` Planty Mush + `10` Effulgent Feather + `3` Ascendant Spirit Essence @ Cosmic Anvil | — |
| `Seraph Tracers` | Boots+Flight | Endgame | **4.17** | **308** | +180% | 0 | `15` | `1` Void Striders + `5` Auric Bar + `3` Ascendant Spirit Essence @ Cosmic Anvil | +50% run accel, lava/fire + Astral/Auric Ore dmg immun |
| `Wings of Rebirth` | Wing | Endgame | **6.0** | **490.5** | +190% | 0 | `15` | **Yharon, Dragon of Rebirth** drop *(formerly Drew's Wings)* | Longest flight time & height |
| `Tired Tail` | Flight Acc | Endgame | **3.5** | `?` | `?` | **1** | `16` | `3` Armored Shell + `1` Sapphire @ Demon Altar | Toggle hover w/ Down; Up = +50% vert speed (1.5× drain) |

*Note on Augmented Vanilla Wings (26 modified):* Notable changes include `Angel`/`Demon`/`Fairy Wings` craftable at regular Iron Anvil; `Bone Wings` 2.83s→4s (-50% remaining flight on hit); `Tattered Fairy Wings` 3s→5s; `Festive Wings` drop flight-restoring ornaments; `Fishron`/`Empress Wings` drop rate raised to 25%/33.33%; `Solar`/`Nebula`/`Vortex`/`Stardust Wings` require `20` Souls of Flight + class armor synergies; `Celestial Starboard` nerfed (-38.89% horiz accel, -25% hover speed/accel). *(Full list on `Wings#Augmented Vanilla Wings`.)*

#### B. Calamity Hooks (2 Total)

| Hook | Tier | `hm` | Reach (tiles) | Velocity | Hooks | Latch Mode | Rarity | Sell | Source & Notes |
| --- | --- | ---: | ---: | ---: | ---: | --- | :---: | --- | --- |
| **`Serpent's Bite`** | Hardmode | 1 | **28.125** | **18** | 2 | Simultaneous | `4` | 2g 40s | Fishing in Sunken Sea (HM); fires 3× rapidly |
| **`Bobbit Hook`** | Post-ML | 2 | **40** | **25** | 1 | Individual | `13` | 26g | **Bobbit Worm** post-Polterghast (33.33%); fires 2× rapidly |

#### C. Calamity Mounts (10 Total)

| Item | Mount | Tier | Speed (mph) | Height (ft) | Flight (s) | Source | Notes |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| `Marnite Architect armor` | `Marnite Lift` | Pre-HM | 10 | 9 | ∞ | Armor set bonus | Low speed, 9-tile vertical cap |
| `Onyx Excavator Key` | `Onyx Excavator` | Pre-HM | 23 | 2 | — | Cavern Bio-center Lab | Mines terrain; ramming deals summon dmg |
| `Tundra Leash` | `Rimehound` | Pre-HM | 38 H / 41 V | 20 | — | Rimehound drop | Ramming deals summon dmg |
| `Suspicious Looking Jelly Bean` | `Squishy Bean` | HM | 40 H / 102 V | 110 | — | **Astrum Aureus** | High jump / fast fall |
| `Brimrose` | `Brimrose` | Post-ML | 62 H / 41 V | ∞ | ∞ | `10` Unholy Core + `20` Bloodstone @ Mythril Anvil | Infinite flight + float |
| `Folly Feed` | `Bumbledoge` | Post-ML | 72 H / 31 V | 234 | 10 | **Dragonfolly** | Auto-fires at foes; Down+Jump hover |
| `The Cart of Gods` | `Devourer Cart` | Post-ML | 112 | 7 | — | `10` Cosmilite Bar + `1` Ascendant Spirit Essence + `60` Wire @ Cosmic Anvil | Minecart tracks only; 18 segments |
| `Gaze of Crysthamyr` | `Shadow Dragon` | Post-ML | 51 H / 69 V | 1,816 | 12.5 | `1` Dragon Egg + `10` Soul of Night + `10` Darksun Fragment + `25` Exodium Cluster @ Cosmic Anvil | Hover + Up accel boost |
| `Exo Armaments Kit` | `Exo Tank` | Endgame | 115 H / 61 V | 36 | — | **Exo Mechs** (Master / Revengeance) | Auto-shoots, ram summon dmg, hover |
| `Exo Box` | `Draedon's Gamer Chair` | Endgame | 61 H / 61 V | ∞ | ∞ | **Exo Mechs** | Infinite flight, ultra-precise + Slow Down key |

---

## 7. Exhaustive Vanilla Terraria Changes & Overrides

### 7.1 Vanilla Items Given NEW Calamity Recipes (`Vanilla item recipes`)

- **Accessories (31 + Music Boxes):**
  - *Mobility / Bottles:* `Shiny Red Balloon` (`1` White String + `10` Cloud @ Solidifier), `Hermes Boots` (`10` Silk + `5` Swiftness Potion @ Loom), `Aglet` (`5` Any Copper Bar @ Anvil), `Anklet of the Wind` (`15` Jungle Spores + `5` Cloud + `5` Pink Gel @ Anvil), `Cloud in a Bottle` (`1` Bottle + `30` Cloud + `2` Feather @ Anvil), `Blizzard in a Bottle` (`1` Bottle + `15` Cloud + `30` Any Snow Block + `3` Feather @ Anvil), `Sandstorm in a Bottle` (`1` Bottle + `15` Cloud + `40` Any Sand Block + `3` Feather @ Anvil), `Water Walking Boots` (`5` Leather + `5` Water Walking Potion @ Loom), `Ice Skates` (`3` Flinx Fur + `5` Any Iron Bar @ Loom), `Flame Waker Boots` (`8` Silk + `5` Hellstone Bar + `4` Obsidian @ Anvil), `Flower Boots` (`7` Silk + `1` Jungle Rose + `5` Jungle Grass Seeds @ Loom), `Frog Leg` (`6` Frog @ Anvil), `Lucky Horseshoe` (`8` Any Gold Bar @ Anvil), `Flying Carpet` (`10` Silk + `3` Desert Feather + `5` Pearl Shard @ Anvil).
  - *Combat / Utility:* `Cobalt Shield` (`5` Any Cobalt Bar @ Anvil), `Lava Charm` (`3` Lava Bucket + `5` Obsidian + `5` Any Gold Bar @ Anvil), `Obsidian Rose` (`1` Jungle Rose + `5` Obsidian + `5` Hellstone @ Anvil), `Hand Warmer` (`10` Silk @ Loom), `Step Stool` (`10` Any Wood @ Sawmill), `Radar` (`5` Any Iron Bar @ Anvil), `Fishing Bobber` (`10` Driftwood + `1` Black Pearl + `1` Any Iron Bar @ Anvil), `Avenger Emblem` (adds `Rogue Emblem` path @ Tinkerer's).
  - *Evil / Ecto Mist & Shimmer swaps:* `Worm Scarf` ↔ `Brain of Confusion`, `Flesh Knuckles` ↔ `Putrid Scent` (Tinkerer's + Ecto Mist); `Shadow Orb (item)`, `Crimson Heart (item)`; `DPS Meter` → `Lifeform Analyzer` → `Stopwatch` → `DPS Meter` (Shimmer loop).
  - *Music Boxes:* Craftable recipes added for vanilla Music Boxes.
- **Ammunition (2):** `Rocket I`, `Rocket II`.
- **Armor (7):** `Snow Hood`, `Snow Coat`, `Snow Pants`, `Wandering Jingasa`, `Floret Protector Helmet`, `Floret Protector Shirt`, `Floret Protector Pants`.
- **Consumables (5):** `Bloody Tear` (`10` Blood Orb + `3` Any Copper Bar @ Anvil), `Life Crystal` (`5` Any Stone + `2` Ruby + `1` Healing Potion @ Anvil), `Life Fruit` (`10` Planty Mush + `1` Living Shard @ Mythril Anvil), `Snow Globe` (`10` Any Snow + `5` Glass + `3` Soul of Light + `3` Soul of Night @ Anvil), `Fertilizer`.
- **Crafting Materials (6):** `Ectoplasm` (`1` Necroplasm @ Shimmer), `Fallen Star`, `Luminite` (`1` Exodium Cluster @ Shimmer), `Wood` (`1` Acidwood / Astral Monolith / Driftwood @ Shimmer), `Meteorite`, `Meteorite Bar` (`1` Astral Bar @ Chlorophyte Extractinator).
- **Placeables (38):** `Bowl`, `Clay Pot`, `Glass`, `Pink Vase`, `Plate`, `Teapot`, `Target Dummy`, `Ultrabright Torch`, `Bast Statue` (`7` Any Iron Bar + `3` Any Gold Bar + `1` Ruby @ Anvil), `Aether Torch` (Shimmer from Calamity torches), 11 Tombstones/Golden Tombstones, 6 Moss Bricks, `Ice Torch`, `Desert Torch`, `Lihzahrd Brick`, `Clay`, `Dirt`, `Sand`, `Ice`, `Stone`, `Hardened Sand`, `Snow`, `Sandstone`.
- **Potions & Food (52 unique — wiki lists `Archery Potion` twice):** All major vanilla buff potions craftable via **`Blood Orb`s @ Alchemy Table** (`Archery`, `Wormhole`, `Warmth`, `Crate`, `Sonar`, `Fishing`, `Teleportation`, `Stink`, `Love`, `Wrath`, `Inferno`, `Rage`, `Endurance`, `Lifeforce`, `Ammo Reservation`, `Dangersense`, `Summoning`, `Flipper`, `Titan`, `Builder`, `Calming`, `Heartreach`, `Mining`, `Gender Change`, `Hunter`, `Gravitation`, `Water Walking`, `Thorns`, `Battle`, `Night Owl`, `Shine`, `Invisibility`, `Spelunker`, `Featherfall`, `Magic Power`, `Mana Regeneration`, `Ironskin`, `Gills`, `Swiftness`, `Regeneration`, `Obsidian Skin`, `Lesser/Normal/Greater Luck`, `Potion of Return`, `Biome Sight`), plus foods: `Bowl of Soup`, `Cooked Fish`, `Cooked Shrimp`, `Sashimi`, `Seafood Dinner`, `Frozen Banana Daiquiri`. *(Note: Blood Orbs allow `Lifeforce Potion` in Pre-HM!)*
- **Tools (7):** `Money Trough` (`1` Piggy Bank + `2` Feather + `1` Blood Orb + `15` Gold Coin @ Anvil), `Umbrella` (`5` Silk + `2` Any Copper Bar @ Loom), `Demon Conch` (`20` Scorched Bone + `1` Black Pearl @ Hellforge), `Magic Conch` (`20` Shell Pile + `1` White Pearl @ Anvil), `Tendon Hook` ↔ `Worm Hook` (Tinkerer's + Ecto Mist), `Encumbering Stone` (`100` Any Stone @ Anvil).
- **Weapons (26):** `Slime Staff` (`6` Any Wood + `40` Gel @ Anvil), `Starfury` (`7` Aerialite Bar + `10` Fallen Star @ Anvil), `Wand of Sparking` (`5` Any Wood + `3` Torch + `1` Fallen Star @ Anvil), `Water Bolt` (`1` Spell Tome + `3` Waterleaf + `1` Water Candle @ Bookcase), `Muramasa` (`7` Aerialite Bar + `10` Bone @ Anvil), `Sergeant United Shield` (`12` Any Cobalt Bar + `4` Soul of Light @ Anvil), `Pulse Bow` (`16` Shroomite Bar @ Mythril Anvil), `Enchanted Sword` (`10` Pearl Shard + `12` Any Gold Bar + `1` Diamond + `1` Ruby @ Anvil), `Wooden Boomerang` (`7` Any Wood @ Work Bench), `Finch Staff` (`1` Bird + `8` Any Wood @ Work Bench), `Terragrim` ↔ `Enchanted Sword` (Shimmer), `Cascade` ← `Hel-Fire` (Shimmer), `Gray Zapinator` ← `Orange Zapinator` (Shimmer), `Snowball`, plus Ecto Mist evil swaps: `Ball O' Hurt` ↔ `The Rotted Fork`, `Crimson Rod` ↔ `Vilethorn`, `Musket` ↔ `The Undertaker`, `Dart Pistol` ↔ `Dart Rifle`, `Clinger Staff` ↔ `Life Drain`, `Chain Guillotines` ↔ `Fetid Baghnakhs`.

*(Note on `Rod of Discord` & `Biome Keys`: Calamity does **NOT** add a crafting recipe for `Rod of Discord` in v2.2.4 — instead it raises Chaos Elemental drop rate `0.2%/0.25%` → **`0.8%/1%`** and locks `Rod of Harmony` Shimmer until **SCal + Exo Mechs**! Biome Keys drop from enemies/Mimics & are guaranteed in Shrines: Desert/Ice/Corruption/Crimson — see §7.3 & §8.)*

### 7.2 Vanilla Recipes MODIFIED by Calamity

| Category | Item | Exact Current Calamity Recipe & Change |
| --- | --- | --- |
| **Weapon** | **`Night's Edge`** | Evil Sword + `Muramasa` + `Blade of Grass` + `Volcano` + **`10` Purified Gel** @ Demon/Crimson Altar |
| **Weapon** | **`True Night's Edge`** | `Night's Edge` + `3` Soul of Fright + `3` Soul of Might + `3` Soul of Sight @ Mythril Anvil |
| **Weapon** | **`True Excalibur`** | `Excalibur` + `12` Chlorophyte Bar @ Mythril Anvil |
| **Weapon** | **`Terra Blade`** | `True Night's Edge` *(or `True Bloody Edge`)* + `True Excalibur` + `1` Broken Hero Sword + **`12` Living Shard** @ Mythril Anvil |
| **Weapon** | **`Zenith`** | Vanilla 10 swords + **`5` Auric Bar** @ **Cosmic Anvil** (moved to Post-Yharon!) |
| **Weapon** | *Other Weapons (9)* | `Enchanted Boomerang`, `Spirit Flame`, `Optic Staff`, `Dao of Pow`, `Chik`, `Meteor Staff`, `Cool Whip`, `Trimarang`, `Beenade` |
| **Accessory** | **`Fire Gauntlet`** | `Magma Stone` + `Mechanical Glove` + **`8` Scoria Bar** @ Tinkerer's |
| **Accessory** | **`Fairy Boots`** | `Spectre Boots` + `Flower Boots` + **`5` Soul of Light** @ Tinkerer's |
| **Accessory** | **`Hellfire Treads`** | `Flame Waker Boots` + `Spectre Boots` + **`4` Essence of Havoc** @ Tinkerer's |
| **Accessory** | **`Recon Scope`** | **`Rifle Scope`** *(not Sniper Scope)* + `Putrid Scent` @ Tinkerer's |
| **Accessory** | **`Solar/Nebula/Vortex/Stardust Wings`** | `20` Souls of Flight *(up from 10)* + `14` Fragment + `10` Luminite Bar @ Ancient Manipulator |
| **Accessory** | **`Angel` / `Demon` / `Fairy Wings`** | Craftable at **Iron/Lead Anvil** (moved down from Mythril Anvil) |
| **Accessory** | **`Warrior Emblem`** | Shimmer transmutation from `Rogue Emblem` |
| **Summon** | **`Mechanical Eye/Skull/Worm`** | Vanilla recipes stay (now **non-consumable**); `Ocram's Razor` = 1 of each Mech summon @ Iron Anvil |
| **Summon** | *Event Summons (3)* | `Goblin Battle Standard` (`5` Tattered Cloth + `5` Any Wood @ Loom), `Pumpkin Moon Medallion` (`30` Pumpkin + `5` Ectoplasm @ Mythril Anvil), `Naughty Present` (`20` Silk + `5` Ectoplasm @ Mythril Anvil) |
| **Station** | **`Orichalcum Anvil`** | `10` Orichalcum Bar @ Iron/Lead Anvil *(reduced from 12)* |
| **Material** | **`Chlorophyte Bar`** | `4` Chlorophyte Ore *(reduced from 5)* @ Adamantite/Titanium Forge |
| **Material** | **`Shroomite Bar`** | `1` Chlorophyte Bar + `5` Glowing Mushroom *(reduced from 15)* @ Autohammer |
| **Material** | *Others (4)* | `Leather`, `Chlorophyte Ore`, `Platinum Ore`, `Titanium Ore` |
| **Ammo** | *7 updated* | `Jester's Arrow`, `Cursed Arrow`, `Cursed Bullet`, `Ichor Arrow`, `Ichor Bullet`, `Mini Nuke I`, `Mini Nuke II` |
| **Tool** | `Fairy Bell` | Updated recipe |

### 7.3 Key Vanilla Mechanics, Drop Buffs & Gear Rebalances

- **Early Hardmode Ore Progression Rework (default ON):**
  - **Wall of Flesh** → Spawns `Cobalt`/`Palladium` immediately; Altars drop `4` Souls of Night; next Mech boss `-20%/-10%` HP/DMG.
  - **1st Mech Boss** → Spawns `Mythril`/`Orichalcum`; next Mech `-10%/-5%` HP/DMG.
  - **2nd Mech Boss** → Spawns `Adamantite`/`Titanium`; 3rd Mech unchanged.
  - **3rd Mech Boss** → Spawns **`Hallowed Ore`** in Underground Hallow; all Mechs begin dropping `Hallowed Bar`s.
- **Non-Linearity:** `Life Fruit` spawns start of HM; `3` Truffle Worms in Mushroom Shrine; `Plantera's Bulb` & `Prismatic Lacewing` start of HM; `Lihzahrd Power Cell` usable start of HM; `Eidolon Tablet` summons Cultist early; all **boss summons are non-consumable**.
- **Core Rule Shifts:** Damage variance `±15%` → **`±5%`** (Luck decoupled); **True Melee** damage type added (and all tools deal True Melee); **Summon damage penalty** (`0.75×` minion dmg while holding non-summon weapon); **Pierce Resistance**; **Defense Damage**; **Mana Regen** delay drastically reduced; base run speed `15` → **`23` mph**; boot speed cap removed; Balloons `+30%` → **`+15%`** jump speed; Wings grant **`+20%`** jump speed; respawn times standardized (`3s` idle / `6s` event / `15s` boss, full HP); Graveyards require `13` tombstones (was `7`); Sandstorms locked behind Desert Scourge; **use-time label brackets shifted** (`1–5` Insanely fast, `6–10` Very fast, `11–17` Fast, `18–24` Average, `25–30` Slow, `31–43` Very slow, `44–60` Extremely slow, `61+` Snail).
- **Major Vanilla Drop Rate Buffs:** `Rod of Discord` `0.2/0.25%` → **`0.8/1%`** · `Moon Charm` `1.67%` → `5%` · `Pocket Mirror` → `7.14/14.29%` · `Magic Quiver` `2.5%` → `5%` · `Light/Dark Shard` → `10%` · `Frozen Turtle Shell` `2%` → `5%` · `Black Belt`/`Tabi` → `25%` · `Paladin's Hammer` → `15%` · `Paladin's Shield` → `20%` · `Butterfly Dust` → `100%` · `Fire Feather` `2%` → `10%` · `Moon Stone` → `15%` · `Bat Hook` moved to Vampires (`2.5/5%`) · `Picksaw` `100%` on 1st Golem kill · `Golden Fishing Rod` `8.33%` from Angler in HM · Biome Keys added to Sand Elemental (`10%`), Ice Golem (`10%`), Biome Mimics (`10%`), Lihzahrd/Flying Snake (`0.67%`).
- **Notable Vanilla Accessory Rebalances (22 total):** `Soaring Insignia` **nerfed** (no infinite flight — **`+33%` flight time**, `+10%` jump, `+25%` run accel) · `Celestial Shell` melee speed bonuses **removed** · `Sniper Scope` dmg removed (`+12%` crit, `+15%` crit dmg) · `Eye of the Golem` `+15%` crit dmg · `Recon Scope` `+15%` rng dmg / `+5%` crit · `Fire Gauntlet` `+14%` melee dmg/spd · `Feral Claws` tree melee speed no longer stacks · `Flesh Knuckles` tree `+25` max HP · `Titan Glove` tree `+10%` true melee dmg · `Ancient Chisel` `25%` → `15%` mining · `Ankh Shield` adds Mighty Wind immun · `Fairy Boots` spawns buffing fairies · `Flame Waker Boots`/`Hellfire Treads` +25%/+50% heat DoT · `Molten Quiver` inflicts Hellfire · `Arcane Flower` `+5%` mag dmg · `Gravity Globe` +32% jump + air double-jump · `Shield of Cthulhu` `4` → `8` bonk i-frames · `Tabi` +100% dash vel · `Yoyo Glove` -50% 2nd yoyo dmg.
- **Notable Vanilla Armor Rebalances:** ALL 10 Pre-HM Ore sets (`Copper`–`Crimson`) gain new set bonuses (e.g., `Platinum` `+10% DR`, `Gold` crit/coin scaling, `Lead` KB immun, `Shadow` movement mult, `Crimson` ramping regen) · **4 Rogue-modified sets** (`Gladiator`, `Crystal Assassin`, `Monk`, `Shinobi Infiltrator`) · `Spectre Hood` penalty `-40%` → `-20%` · `Spectre Mask` orb dmg `100%` → `50%` · `Meteor` reduces all magic guns to `33%` mana (not 0 for Space Gun) · `Cobalt`/`Mythril`/`Adamantite` gain universal extra set bonuses · `Frost` scales 25% melee/ranged by distance · `Vortex` stealth `+80%` → `+40%` dmg · `Nebula` booster bonuses halved · `Solar Flare` shield 400 slam dmg / 12 i-frames / 25% additive DR · `Beetle` additive DR / reduced scale mail · `Valhalla`/`Squire` def lowered.
- **Notable Vanilla Weapon Balance:** Vast majority of yoyo durations/reaches buffed + local i-frames; bullet/dart velocity multipliers boosted (`2–5×` → `4–10×`); hardmode ore swords/spears massively buffed in true melee; `Zenith` `190`→`210` (exempt from pierce resist); `Terrarian` `190`→`90` (faster/longer reach); `Daedalus Stormbow` `38`→`30`; `Last Prism` `100`→`57`; `Piranha Gun` inflicts Heavy Bleeding + dynamic stats; `Vampire Knives` skip lifesteal at full HP; `Sandgun` gains 6 unique effects with Calamity sands (`Astral`, `Eutrophic`, `Sulphurous`, `Dunesand`, `Polyp`, `Volcanic`).

### 7.4 Calamity `anyGroups` / Recipe Groups (30 Total)

- **3 Augmented Vanilla Groups:**
  - `Any Wood`: + `Acidwood`, `Driftwood`
  - `Any Sand`: + `Astral Sand`, `Hardened Astral Sand`, `Dunesand`, `Eutrophic Sand`, `Hardened Eutrophic Sand`, `Polyp Sand`, `Volcanic Sand`, `Sulphurous Sand`
  - `Any Firefly`: + `Twinkler`
- **27 Calamity-Defined Groups:** `Any Copper Bar`, `Any Silver Bar`, `Any Gold Bar`, `Any Evil Block`, `Any Evil Bar`, `Any Cobalt Bar`, `Any Mythril Bar`, `Any Adamantite Bar`, `Any Evil Flesh`, `Any Evil Water`, `Any Hardmode Evil Component`, `Any Ice Block` *(+ Astral Ice)*, `Any Snow Block` *(+ Astral Snow)*, `Any Silt Block` *(+ Novae Slag)*, `Any Stone Block` *(+ Astral Stone)*, `Any Hallowed Helmet`, `Any Hallowed Plate Mail`, `Any Hallowed Greaves`, `Any Tombstone`, `Any Hardmode Anvil`, `Any Hardmode Forge`, `Any Lunar Pickaxe` *(+ Genesis Pickaxe)*, `Any Lunar Hamaxe`, `Any Food Item` *(incl. Baguette, Blasphemous Donut, Delicious Meat, Hadal Stew, Barberry, Cometfruit, Jackfruit, Lotus, Mangosteen, Salak)*, `Any Gold Crown`, `Any Mana Flower`, `Any Quiver` *(+ Stalker's Quiver)*, `Any Wooden Sword` *(+ Acidwood/Driftwood Sword)*.

### 7.5 Shimmer Additions, Ore Chain & Locks (`Shimmer.wiki`)

- **250 total Cargo Shimmer entries:** `248` **Shimmer Transmutations** (incl. Music Box swaps) + `2` **Shimmer Proximity Crafting** recipes:
  - `1` Yharon Soul Fragment → **`10` Auric Ore**
  - `1` Magic Mirror/Ice Mirror + `8` Cosmilite Bar + `10` Divine Geode → **`1` Mirror of Kalandra**
- **Notable Non-Music-Box Transmutations:** `Enchanted Starfish` → `Arcane Crystal` · `Iron Boots` → `Anechoic Plating` · `Hel-Fire` → `Cascade` · `Enchanted Sword` ↔ `Terragrim` · `Orange Zapinator` → `Gray Zapinator` · `Necroplasm` → `Ectoplasm` · `Rogue Emblem` → `Warrior Emblem` ← `Summoner Emblem` · `Rock` → `Boss Rush Monolith` · `Astral`/`Brimstone`/`Hydrothermal` Crates ↔ `Monolith`/`Slag`/`Sulphurous` Crates · `Sulphuric Treasure` ↔ `Abyssal Treasure` · **Exhumed reverts** (`Shattered Community` → `The Community`, `Metastasis` → `Void Eater Marionette`, `Rancor` → `Burning Sea`, etc.) · `Stress Pills` ↔ `Heart of Darkness` · `Vital Jelly` ↔ `Cleansing Jelly` · `DPS Meter` → `Lifeform Analyzer` → `Stopwatch` · `Acidwood`/`Astral Monolith`/`Driftwood` → `Wood` · 11 Calamity Torches → `Aether Torch`.
- **Extended 23-Ore Shimmer Chain (downward):**  
  `Auric` → `Uelibloom` → `Exodium Cluster` → `Luminite` → `Scoria` → `Perennial` → `Chlorophyte` → `Hallowed` → `Titanium` → `Adamantite` → `Orichalcum` → `Mythril` → `Palladium` → `Cobalt` → `Aerialite` → `Platinum` → `Gold` → `Tungsten` → `Silver` → `Lead` → `Iron` → `Tin` → `Copper`.  
  *(Excluded from receiving: `Sea Prism`, `Infernal Suevite`, `Cryonic`, `Astral` [Astral can shimmer DOWN into Scoria], `Demonite`, `Crimtane`, `Hellstone`.)*
- **8 Decrafting Progression Locks:** `Tesla's Amulet` (post-Hive/Perf) · `Bloody Worm Food` (post-Perf) · `Teratoma` (post-Hive) · `Photosynthesis Potion` (HM) · `Ashen Altar`/`Ashen Basin` (post-1 Mech) · `Plagued Containment Brick` (post-Golem) · `Profaned Soul Crystal` (post-SCal+Exo) · **`Rod of Discord` → `Rod of Harmony`** (post-**SCal + Exo Mechs**, not Moon Lord!).
- **102 Decrafting Exceptions** (103 incl. `Any Tombstone`): Blocks infinite loops on newly craftable vanilla items (`Aglet`, `Hermes Boots`, `Lava Charm`, `Cobalt Shield`, `Muramasa`, `Starfury`, `Slime Staff`, `Finch Staff`, `Water Bolt`, `Shiny Red Balloon`, `Blood Orb`, `Bloody Tear`, `Omega Healing Potion`, `Supreme Healing/Mana Potion`, etc. — full list on `Shimmer#Decrafting Exceptions`).

---

## 8. Special Acquisition & Fallback Rules for the Scraper

### 8.1 Critical `calamitymod.wiki.gg` API & Cargo Constraints

1. **NO `Items` Cargo table!** Only **11** Cargo tables exist on `calamitymod.wiki.gg`: `ClassSetups`, `DebuffResistances`, `Debuffs`, `Dedicated`, `Drops`, `Imageinfo`, `Immunities`, `ItemImmunities`, `NpcDebuffs`, `Recipes`, `Summoned`. Item stats/rarity/sell/tooltips MUST be parsed from `action=query&prop=revisions` wikitext (`{{item infobox}}`).
2. **Cargo `Recipes.args` delimiter:** Ingredients use `‡` (U+2021) between name & amount and **`^` (caret)** between entries (e.g., `Auric Bar‡5^Exo Prism‡5^Life Alloy‡1`). Normalize carefully.
3. **Deduplicate Historical Recipes!** Cargo `Recipes` returns **legacy rows** mixed with live rows.
   - **Primary filter:** Select only rows where **`version` is empty** (`version IS NULL` or `""` = live v2.2.4; legacy rows carry `version="2.2.0"`, `"2.1.0"`, etc.).
   - **Backup hard-filters:** Drop any row where `station == "Particle Accelerator"`, drop rows containing removed items (`Bloodstone Core`, `Tenebris`, `Core of Sunlight`, `Core of Eleum`, `Core of Havoc`, `Meld Construct`, `Galactica Singularity`, `Crystallite`, `Trapper Bulb`, `Chaos Serpent Shard`, `Energy Orb`, `Ancient Feather`, `Ectoblood`, `Enchanted Metal`, `Auric Soul`), and cross-check against live wikitext `{{recipes/extract|result=...}}`.
4. **Category naming:** Use `Category:* items` (e.g. `Category:Weapon items`, `Category:Accessory items`), NOT bare `Category:Weapons` (which returns 0 pages).

### 8.2 Ten Special Acquisition Fallback Rules (Zero Generic Placeholders!)

When Cargo `Drops` or `Recipes` returns empty for a Calamity item, match against these 10 structured rules in priority order:

| # | Acquisition Type | Items / Examples | Exact Fallback `src[]` Template |
| --- | --- | --- | --- |
| 1 | **Biome Shrines (11 total)** | `Trinket of Chi` (Surface Bamboo Chest), `Luxor's Gift` (+Desert Key), `Frozen Cube` (+Frozen Key), `Gladiator's Locket` (Marble), `Unstable Granite Core` (Granite), `Fungal Symbiote` (+3 Truffle Worms, Mushroom), `Crimson Effigy` (+Crimson Key), `Corruption Effigy` (+Corruption Key), `Terminus` + `Abyss Shocker`/`Depth Crusher`/`Ink Bomb` (Abyss Void Chest), `Roxcalibur` (Cavern Shrine stone) | `"Found in the <Biome> Shrine's <Chest Type>."` |
| 2 | **Arsenal Labs & Schematics** | 6 Bio-center Labs (`Sunken Sea`, `Space/Planetoid`, `Jungle`, `Underworld`, `Ice`, `Cavern`) + 2 Abandoned (`Workshop`, `Research Facility`): `Murasama` (Underworld Lab chest), `Onyx Excavator Key` (Cavern Lab breakable), `Prototype Plasma Drive` (Space Lab), `Encrypted Schematic` (×5), `Draedon's Logs`, `Power Cell Factory`, `Charging Station`, `Suspicious Scrap` | `"Found in the <Lab Name> (Security Chest / terrain); locate with <Color> Seeking Mechanism."` |
| 3 | **Abyss Chests (`Ancient Treasure` & `Void`)** | Layer 2 **`Ancient Treasure Chest`s** (post-Skeletron — 10 primary items: `Archerfish`, `Anechoic Plating`, `Ball O' Fugu`, `Black Anurian`, `Depths Charm`, `Herring Staff`, `Iron Boots`, `Lionfish`, `Strange Orb`, `Torrential Tear`); Layer 4 Abyss Shrine **`Void Chest`** (`Terminus`, `Abyss Shocker`, `Depth Crusher`, `Ink Bomb`) | `"Found in Ancient Treasure Chests (Abyss Layer 2, post-Skeletron)."` / `"Found in the Void Chest (Abyss Layer 4 Shrine)."` |
| 4 | **Blood Orb Alchemy (93 unique results)** | `94` Cargo rows using `Blood Orb` @ `Alchemy Table` | Collapse redundant Blood Orb alternate recipe into a clean badge `"Also brewable with Blood Orbs @ Alchemy Table"` so potion pages show both herb AND Blood Orb recipes cleanly. |
| 5 | **Enchantments & Exhume (12 + 1)** | 12 regular enchantments (`Aflame`, `Ephemeral`, `Withering`, `Resentful`, `Bloodthirsty`, `Persecuted`, `Lecherous`, `Tainted`, `Oblatory`, `Traitorous`, `Indignant`, `Hellbound`) + **`Exhume`** transforms: `Burning Sea`→`Rancor`, `The Community`→`Shattered Community`, `Entropy's Vigil`→`Cinders of Lament`, `Ghastly Visage`→`Gruesome Eminence`, `Void Eater Marionette`→`Metastasis` | `"Exhumed from <Original Item> by the Brimstone Witch (post-Supreme Witch, Calamitas); max cost 10p before discounts."` |
| 6 | **Bandit NPC Shop & Refund** | 15+ Rogue items (`Cinquedea`, `Glaive`, `Old Die`, `Thief's Dime`, `Momentum Capacitor`, `Glove of Precision/Recklessness`, `Ethereal Extorter`, `Venerated Locket`, `Dragon Scales`, etc.) | `"Sold by the Bandit (<price>, <progression unlock>)."` + note 1/5 Goblin Tinkerer reforge refund service on NPC page. |
| 7 | **Planetoids & Evil Island** | `Space Bio-center Lab`, `Exodium Cluster` (post-ML), opposite-evil `Biome Chest` on floating `Evil Island`, `Enchanted Sword`/sky chests | `"Generated on Planetoids in Space"` / `"Found in the opposite-evil Biome Chest on the Space Evil Island."` |
| 8 | **Permanent Power-Ups** | 15 items (§6.1) — note Revengeance/Death-only Rage & Adrenaline drops | `"<Recipe / Boss Drop> — Permanent <Stat> upgrade (<condition>)."` |
| 9 | **Lore Items (54 total)** | `*(Lore)` pages | `"Dropped on first kill of <Boss> (also craftable from its Trophy). Pure lore — no buffs."` |
| 10 | **Non-Consumable Boss Summons** | All vanilla & Calamity boss summons | Tag with `nonConsumable: 1` and note `"Not consumed on use."` in `fx[]`. |
