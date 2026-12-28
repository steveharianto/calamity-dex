# 03 — Bosses, Progression Tiers & 5-Class Progression Grid Specification

> **Target Mod Version:** Calamity Mod **v2.2.4** ("Maintenance's Harbinger", 2026-08-09) — live baseline verified directly from `calamitymod.wiki.gg/api.php` (including `v2.0.5` Drunk Princess removal, `v2.1.0` difficulty split, and `v2.2.0` "Hog Wild" renames).
>
> **Important v2.2.4 Mode & Value Convention:**
> - **Standalone Malice Mode (1.5/2.0.0) is removed** (in v2.2.4, `Malice` exists only as a Legendary-mode [FTW/GFB + Master] Difficulty Indicator toggle combining Death + FTW behavior).
> - **Revengeance Mode** is **Expert-only**; **Death Mode** is **Master-only**.
> - On `calamitymod.wiki.gg`, `{{dv|C|E|Rev|M|D}}` always orders stats as: **Classic / Expert / Revengeance (Exp) / Master / Death (Mst)**. This spec preserves that exact 5-value ordering (`C / E / Rev / M / D`) everywhere.
> - **Relic Drop Rule (v2.2.4):** All Calamity Boss Relics (and mini-boss Relics) drop at **100% in Master Mode OR Revengeance Mode** (not Death-only).
> - **Non-Consumable Boss Summons:** All Calamity boss summons and most vanilla boss summons are **non-consumable** (`Slime Crown`, `Suspicious Looking Eye`, `Worm Food`, `Bloody Spine`, `Abeemination`, `Deer Thing`, `Gelatin Crystal`, `Mechanical Eye`, `Mechanical Worm`, `Mechanical Skull`, `Celestial Sigil`, plus Calamity's summons; exceptions: `Titan Heart` [early Deus], `Ashes of Calamity` [first SCal], `Bloodworm` [bait], `Guide Voodoo Doll`, `Lihzahrd Power Cell`, `Truffle Worm`, `Delicious Meat` [Permafrost], `Bloody Vein` [Hekate]).
> - **Boss Count Note:** `DATA.bosses` contains **69 entries total**: **34 vanilla** (18 main + 12 event + 4 pillars) + **26 main Calamity** (5 Pre-HM, 9 Hardmode, 12 Post-ML; note wiki intro text says "27" while the actual listed roster & Boss Checklist contain 26) + **4 hidden Calamity** (`Primordial Wyrm`, `XB-∞ Hekate`, `Supreme Ultramage, Permafrost`, `THE LORDE`) + **5 official Calamity mini-bosses** (`Giant Clam`, `Cragmaw Mire`, `Great Sand Shark`, `Mauler`, `Nuclear Terror`). Six additional mini-boss-tier rare enemies (`Cnidrion`, `Earth Elemental`, `Cloud Elemental`, `Colossal Squid`, `Reaper Shark`, `Eidolon Wyrm`) are included in Section 2.4 as cross-references to `04-world-npcs-events-bestiary.md` (`Armored Digger` is historical/removed in v2.2.4).
> - **Lore Item Naming Note (v2.2.0+):** `Signus` dropped the "Envoy of the Devourer" suffix; `Rune of Kos` was renamed to **`Mark of Providence`**; `The Dragonfolly` is **`Dragonfolly`**.

---

## 0. `DATA.bosses` Schema Extension (vs. `terraria-dex`)

`terraria-dex` (`data/terraria-data.js` & `js/wiki.js`) renders each boss from `DATA.bosses[]` with `name`, `tier`, `order`, `hm`, `img`, `hp`, `dmg`, `def`, `biome`, `time`, `prereq`, `summonItems`, `shortSpawn`, `methods`, `bag`, and optional `parts[]`/`aliases[]`.

For **CalamityDex**, extend each entry with the following optional fields while keeping all existing fields backwards-compatible:

```ts
interface BossEntry {
  // Existing terraria-dex fields
  name: string;
  tier: "Pre-HM" | "Hardmode" | "Post-ML" | "Endgame" | "Hidden" | "Mini-Boss" | "Event" | "Lunar";
  order: number;             // 1..69 integrated progression order
  hm: 0 | 1 | 2;             // 0 = Pre-HM, 1 = Hardmode, 2 = Post-Moon Lord
  img: string;               // Exact wiki filename (calamitymod.wiki.gg / terraria.wiki.gg)
  hp: string;                // "Classic / Expert / Rev / Master / Death"
  dmg: string;               // Key damage summary ("Classic / Expert / Rev / Master / Death" or attack-tagged)
  def: string;               // Base defense (or phase breakdown)
  biome: string;
  time: string;
  prereq: string;
  summonItems: string[];
  shortSpawn: string;
  methods: string[];
  bag?: string;              // e.g. "Treasure Bag (Desert Scourge)", "Treasure Coffer (Calamitas)", "Treasure Box (Exo Mechs)", "Treasure Cache (Yharon)"
  aliases?: string[];
  parts?: Array<{ name: string; hp: string; dmg: string; def: string; dr?: string; note?: string }>;

  // CalamityDex extensions
  mod: "vanilla" | "calamity";
  dr?: string;               // Damage Reduction % (post-hyperbolic base stat)
  bcValue?: number;          // Official Boss Checklist difficulty value
  trophy?: string | string[];
  relic?: string;            // 100% in Master OR Revengeance
  mask?: string | string[];
  loreItem?: string | string[];
  enrage?: string;           // Concise enrage condition
  revAi?: string;            // Vanilla bosses: concise Revengeance/Death AI summary
  unlocks?: string[];        // First-kill world progression unlocks
  resistances?: string[];    // Notable projectile/damage-type resistances from Bosses#Resistances
}
```

### UI Extensions for `js/wiki.js` & `js/store.js`
- **`SECTION_SUBFILTERS.bosses`:** Extend to `[["all","All"],["Pre-HM","Pre-HM"],["Hardmode","Hardmode"],["Post-ML","Post-ML"],["Hidden","Hidden"],["Mini-Boss","Mini-Boss"],["Event","Events & Pillars"]]`.
- **`renderBossDetail`:**
  - Relabel HP hero chip from `HP (Classic/Exp/Mst)` → `HP (C/E/Rev/M/D)`.
  - Add optional `DR` hero chip next to `Defense`.
  - Render `First-Kill World Unlocks` card when `boss.unlocks?.length`.
  - Render `Collectibles` row (`Bag`, `Relic`, `Trophy`, `Mask`, `Lore`) under Drops.
  - Render `Enrage` and `Damage Resistances` pills inside the Spawn/Stats cards when present.
  - Expand `MAIN_BOSS_CHAIN` in `js/wiki.js` from 18 vanilla bosses to the **44 main integrated bosses** (matching Section 1 below, excluding events/mini-bosses/hidden).
- **`KEY_BOSSES` quick-strip:** `["Desert Scourge","Wall of Flesh","Cryogen","Plantera","Moon Lord","Providence, the Profaned Goddess","The Devourer of Gods","Yharon, Dragon of Rebirth","Exo Mechs","Supreme Witch, Calamitas"]`.

---

## 1. Complete Integrated Boss Progression Order (Vanilla + Calamity Combined)

Ordered by official **Boss Checklist Difficulty Value** (`calamitymod.wiki.gg/wiki/Bosses#Boss_Checklist_Difficulty`). Includes all **34 vanilla bosses**, **26 main Calamity bosses**, **5 official Calamity mini-bosses**, and **4 hidden Calamity bosses** (**69 total**).

| Order | Name | Mod | Tier | `hm` | BC Value | Progression Role |
| ---: | :--- | :--- | :--- | :---: | :---: | :--- |
| 1 | King Slime | Vanilla | Pre-HM | 0 | 1.00 | Optional starter boss |
| 2 | **Desert Scourge** | Calamity | Pre-HM | 0 | 1.60 | First Calamity boss; unlocks Sunken Sea progression & Sandstorms |
| 3 | *Giant Clam* | Calamity | Mini-Boss | 0 | 1.61 | Optional Sunken Sea mini-boss (scales in Hardmode); frees Sea King |
| 4 | Eye of Cthulhu | Vanilla | Pre-HM | 0 | 2.00 | Unlocks Acid Rain Tier 1 & Dryad |
| 5 | **Crabulon** | Calamity | Pre-HM | 0 | 2.70 | Mushroom boss; drops `Mushroom Plasma Root` (Rev+) & triggers Goblin Army |
| 6 | Eater of Worlds | Vanilla | Pre-HM | 0 | 3.00 | Corruption evil boss; unlocks Meteorite & OOA T1 |
| 7 | Brain of Cthulhu | Vanilla | Pre-HM | 0 | 3.00 | Crimson evil boss; unlocks Meteorite & OOA T1 |
| 8 | Dark Mage | Vanilla | Event | 0 | 3.67 | OOA Tier 1 (Wave 5) & Tier 3 (Waves 4–6) |
| 9 | **The Hive Mind** | Calamity | Pre-HM | 0 | 3.98 | Corruption Calamity boss; unlocks Aerialite Ore |
| 10 | **The Perforators** | Calamity | Pre-HM | 0 | 3.99 | Crimson Calamity boss; unlocks Aerialite Ore |
| 11 | Queen Bee | Vanilla | Pre-HM | 0 | 4.00 | Unlocks Witch Doctor & Jungle gear |
| 12 | Skeletron | Vanilla | Pre-HM | 0 | 5.00 | Unlocks Dungeon, Abyss Ancient Treasure Chests & Shadow Chests |
| 13 | Deerclops | Vanilla | Pre-HM | 0 | 6.00 | Optional Snow boss |
| 14 | **The Slime God** | Calamity | Pre-HM | 0 | 6.70 | Final Pre-HM Calamity boss; drops `Electrolyte Gel Pack` (Rev+) |
| 15 | Wall of Flesh | Vanilla | Pre-HM | 0 | 7.00 | **Unlocks Hardmode**, Hallow, Astral Infection, Cobalt/Palladium Ore |
| 16 | Flying Dutchman | Vanilla | Event | 1 | 7.67 | Pirate Invasion mini-boss (Hardmode) |
| 17 | Dreadnautilus | Vanilla | Event | 1 | — | Hardmode Blood Moon fishing boss; drops `Blood Moon (Lore)` |
| 18 | Queen Slime | Vanilla | Hardmode | 1 | 8.00 | Optional early Hardmode Hallow boss |
| 19 | **Cryogen** | Calamity | Hardmode | 1 | 8.50 | First HM Calamity boss; unlocks Cryonic Ore & Archmage NPC |
| 20 | The Twins | Vanilla | Hardmode | 1 | 9.00 | Mechanical Boss (1st/2nd/3rd triggers ore progression) |
| 21 | **Aquatic Scourge** | Calamity | Hardmode | 1 | 9.50 | Sulphurous Sea boss; unlocks Acid Rain Tier 2 |
| 22 | The Destroyer | Vanilla | Hardmode | 1 | 10.00 | Mechanical Boss |
| 23 | **Brimstone Elemental** | Calamity | Hardmode | 1 | 10.50 | Brimstone Crag boss; unlocks Brimlish fishing & Infernal Congealments |
| 24 | Skeletron Prime | Vanilla | Hardmode | 1 | 11.00 | Mechanical Boss |
| 25 | Ogre | Vanilla | Event | 1 | 11.01 | OOA Tier 2 (Wave 7) & Tier 3 (Waves 5–6) |
| 26 | Mothron | Vanilla | Event | 1 | 11.50 | Post-3-Mech Solar Eclipse mini-boss |
| 27 | **Calamitas Clone** | Calamity | Hardmode | 1 | 11.70 | Unlocks `Ashes of Calamity` & Solar Veil drops (Solar Eclipse) |
| 28 | Plantera | Vanilla | Hardmode | 1 | 12.00 | Unlocks Perennial Ore, post-Plantera Dungeon & Jungle Temple |
| 29 | *Great Sand Shark* | Calamity | Mini-Boss | 1 | 12.09 | Post-Plantera Sandstorm mini-boss (`Sandstorm's Core`) |
| 30 | **Leviathan and Anahita** | Calamity | Hardmode | 1 | 12.80 | Ocean duo; unlocks Abyss `Depth Cells` & `Lumenyl` drops |
| 31 | **Astrum Aureus** | Calamity | Hardmode | 1 | 12.81 | Astral boss; unlocks Astral Chest, `Starlight Fuel Cell` (Rev+), Astral drops |
| 32 | Golem | Vanilla | Hardmode | 1 | 13.00 | Unlocks Scoria Ore (Abyss L3), Plague enemies, `Miracle Fruit`, Martian Madness |
| 33 | Mourning Wood | Vanilla | Event | 1 | 13.26 | Pumpkin Moon (Waves 4–15+); buffed post-DoG (`Nightmare Fuel`) |
| 34 | Pumpking | Vanilla | Event | 1 | 13.27 | Pumpkin Moon (Waves 7–15+); buffed post-DoG (`Nightmare Fuel`) |
| 35 | Everscream | Vanilla | Event | 1 | 13.51 | Frost Moon (Waves 4–20); buffed post-DoG (`Endothermic Energy`) |
| 36 | Santa-NK1 | Vanilla | Event | 1 | 13.52 | Frost Moon (Waves 7–20); buffed post-DoG (`Endothermic Energy`) |
| 37 | Ice Queen | Vanilla | Event | 1 | 13.53 | Frost Moon (Waves 11–20); buffed post-DoG (`Endothermic Energy`) |
| 38 | Martian Saucer | Vanilla | Event | 1 | 13.76 | Martian Madness boss |
| 39 | Duke Fishron | Vanilla | Hardmode | 1 | 14.00 | Optional Ocean boss (fightable anytime in HM) |
| 40 | **The Plaguebringer Goliath** | Calamity | Hardmode | 1 | 14.50 | Post-Golem Jungle plague boss |
| 41 | Empress of Light | Vanilla | Hardmode | 1 | 15.00 | Fightable from HM start in Calamity (`Terraprisma` drops anytime) |
| 42 | Betsy | Vanilla | Event | 1 | 16.00 | OOA Tier 3 final boss (Wave 7, post-Golem) |
| 43 | **Ravager** | Calamity | Hardmode | 1 | 16.50 | Pre-Providence & buffed Post-Providence (`Bloodflare Core`!) |
| 44 | Lunatic Cultist | Vanilla | Hardmode | 1 | 17.00 | Starts Lunar Events; also summonable early via `Eidolon Tablet` |
| 45 | Solar Pillar | Vanilla | Lunar | 1 | 17.01 | Lunar Event pillar (drops Solar Fragments + `Meld Blob`) |
| 46 | Vortex Pillar | Vanilla | Lunar | 1 | 17.01 | Lunar Event pillar (drops Vortex Fragments + `Meld Blob`) |
| 47 | Nebula Pillar | Vanilla | Lunar | 1 | 17.01 | Lunar Event pillar (drops Nebula Fragments + `Meld Blob`) |
| 48 | Stardust Pillar | Vanilla | Lunar | 1 | 17.01 | Lunar Event pillar (drops Stardust Fragments + `Meld Blob`) |
| 49 | **Astrum Deus** | Calamity | Hardmode | 1 | 17.50 | Unlocks mining `Astral Ore` / `Astral Bar` crafting |
| 50 | Moon Lord | Vanilla | Hardmode | 1 | 18.00 | **Unlocks Post-Moon Lord**, Phantom Spirits, `Luminite`, `Celestial Onion` |
| 51 | **Profaned Guardians** | Calamity | Post-ML | 2 | 18.50 | Drops `Profaned Core` to summon Providence |
| 52 | **Dragonfolly** | Calamity | Post-ML | 2 | 18.60 | Drops `Effulgent Feather`, `Red Lightning Container` (Rev+) |
| 53 | **Providence, the Profaned Goddess** | Calamity | Post-ML | 2 | 19.00 | Unlocks `Uelibloom Ore`, `Bloodstone`, buffed Ravager, `Mark of Providence` |
| 54 | **Ceaseless Void** | Calamity | Post-ML | 2 | 19.60 | `Mark of Providence` (Dungeon); drops `Dark Plasma` |
| 55 | **Storm Weaver** | Calamity | Post-ML | 2 | 19.61 | `Mark of Providence` (Space); drops `Armored Shell` |
| 56 | **Signus** | Calamity | Post-ML | 2 | 19.62 | `Mark of Providence` (Underworld); drops `Twisting Nether` |
| 57 | **Polterghast** | Calamity | Post-ML | 2 | 20.00 | Unlocks Acid Rain Tier 3 & Abyss Layer 4 rare mini-boss drops |
| 58 | *Cragmaw Mire* | Calamity | Mini-Boss | 1/2 | — | Acid Rain Tier 2 (HM) & Tier 3 (Post-Polterghast) mini-boss |
| 59 | *Mauler* | Calamity | Mini-Boss | 2 | — | Acid Rain Tier 3 (Post-Polterghast) mini-boss |
| 60 | *Nuclear Terror* | Calamity | Mini-Boss | 2 | — | Acid Rain Tier 3 (Post-Polterghast) mini-boss |
| 61 | **The Old Duke** | Calamity | Post-ML | 2 | 20.50 | End of Acid Rain Tier 3 or `Bloodworm` fishing in Sulphurous Sea |
| 62 | **The Devourer of Gods** | Calamity | Post-ML | 2 | 21.00 | Unlocks `Cosmilite Bar`, `Cosmic Anvil`, `Murasama`, buffed Moons/Eclipse |
| 63 | **Yharon, Dragon of Rebirth** | Calamity | Endgame | 2 | 22.00 | Unlocks `Auric Ore`, `Lilies of Finality`, `Sacred Strawberry` |
| 64 | **Exo Mechs** | Calamity | Endgame | 2 | 22.99 | Summoned via `The Codebreaker`; drops `Exo Prism` (can swap order w/ SCal) |
| 65 | **Supreme Witch, Calamitas** | Calamity | Endgame | 2 | 23.00 | Summoned via `Altar of the Accursed`; drops `Ashes of Annihilation`, unlocks Brimstone Witch |
| 66 | **Primordial Wyrm** | Calamity | Hidden | 2 | — | Secret Abyss superboss (triggered by Chaos State in Abyss); drops `Halibut Cannon` |
| 67 | **XB-∞ Hekate** | Calamity | Hidden | 2 | — | `Get fixed boi` secret Exo Mech fusion (insert `Bloody Vein` into Codebreaker) |
| 68 | **Supreme Ultramage, Permafrost** | Calamity | Hidden | 2 | — | `Get fixed boi` secret Archmage fight (use `Delicious Meat` at Altar of the Accursed) |
| 69 | **THE LORDE** | Calamity | Hidden | 2 | — | `Get fixed boi` secret boss (Bohldohr 1/42 or `NO` item) |

> **Boss Rush Note (Event, BC 25.99):** Initiated with **`Terminus`** (Abyss Layer 4). Gauntlet of **44 bosses** in 5 Tiers (**Tier 1:** King Slime → Desert Scourge → Eye of Cthulhu → Crabulon → EoW → BoC → Hive Mind → Perforators → Queen Bee → Deerclops → Skeletron → Slime God → Wall of Flesh; **Tier 2:** Queen Slime → Cryogen → Twins → Aquatic Scourge → Destroyer → Brimstone Elemental → Skeletron Prime → Calamitas Clone → Plantera; **Tier 3:** Leviathan & Anahita → Astrum Aureus → Golem → PBG → Empress of Light → Duke Fishron → Ravager → Lunatic Cultist → Astrum Deus → Moon Lord; **Tier 4:** Profaned Guardians → Dragonfolly → Providence → Ceaseless Void → Storm Weaver → Signus → Polterghast → Old Duke → DoG; **Tier 5:** Yharon → Exo Mechs → Supreme Witch, Calamitas). Rewards **`Rock`**.

---

## 2. Full `DATA.bosses` Entries for Every Calamity Boss

### 2.1 Pre-Hardmode Calamity Bosses (5)

---

#### `Desert Scourge` (`order: 2`, `tier: "Pre-HM"`, `hm: 0`, `bcValue: 1.6`)
- **Meta:** `mod: "calamity"`, `img: "Desert_Scourge.png"`, `biome: "Desert / Underground Desert"`, `time: "Anytime"`, `prereq: "None"`, `enrage: "Outside Desert"`, `bag: "Treasure Bag (Desert Scourge)"`, `relic: "Desert Scourge Relic"`, `trophy: "Desert Scourge Trophy"`, `mask: "Desert Scourge Mask"`, `loreItem: "Desert Scourge (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `4,000 / 6,400 / 8,000 / 8,160 / 10,200` (shared worm HP)
  - `dmg`: `40 / 64 / — / 96` (Head, DefDmg); `20 / 40 / — / 60` (Sand Blast); `16 / 32 / — / 48` (Body); `14 / 28 / — / 42` (Tail)
  - `def`: `4 (Head) · 6 (Body) · 9 (Tail)` | `dr`: `0%` | `segments`: `16 / 19 / 22 / — / 25`
- **Parts:**
  - `Desert Scourge Head` — HP shared, DMG `40/64/—/96` contact / `20/40/—/60` Sand Blast, DEF `4`
  - `Desert Scourge Body` — HP shared, DMG `16/32/—/48`, DEF `6`
  - `Desert Scourge Tail` — HP shared, DMG `14/28/—/42`, DEF `9`
  - `Desert Nuisance` (Expert+) — HP `1,500 / 2,100 / 2,520 / 3,150 / 3,780`, Head DMG `25/40/—/60`, DEF `3/5/8`
  - `Desert Nuisance (Young)` — HP `1,300 / 1,820 / 2,184 / 2,730 / 3,276`, Head DMG `25/40/—/60`, DEF `2/4/7`
- **Summon (`summonItems: ["Desert Medallion"]`, non-consumable):**
  - Recipe: `40 Any Sand Block + 4 Antlion Mandible + 2 Stormlion Mandible` @ **Demon / Crimson Altar** (also 20% in Sandstone Chests).
  - `shortSpawn`: "Use Desert Medallion in Desert or Underground Desert"
  - `methods`: ["Use the non-consumable Desert Medallion inside the Desert or Underground Desert at any time."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed):* `Sahara Slicers` (**True melee**), `Barinade` (**Ranged**), `Sandstream Scepter` (**Magic**), `Brittle Star Staff` (**Summon**), `Scourge of the Desert` (**Rogue**) — `25% / 33.33%` each
  - *Accessories:* `Sand Cloak` (`25% / 33.33%`), **`Ocean Crest`** (Treasure Bag `100%` Expert+)
  - *Materials:* `Pearl Shard` (`25–30 / 30–40`, `100%`), `Coral` (`25–30 / 30–40`, `100%`), `Seashell` (`25–30 / 30–40`, `100%`), `Starfish` (`25–30 / 30–40`, `100%`), `Sand Block` (`5–15`, `100%`), `Lesser Healing Potion` (`5–15`, `100%`)
  - *Collectibles / Rev+:* `Desert Scourge Mask` (`14.29%`), `Desert Scourge Trophy` (`10%`), `Desert Scourge (Lore)` (`100%` first kill), `Desert Scourge Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Starts a **Sandstorm** and enables natural Pre-HM Sandstorms.
  - Allows the **`Giant Clam`** mini-boss to spawn in the Sunken Sea.
  - Prism-Backs begin dropping `Prism Shard`s; Ghost Bells begin dropping `Voltaic Jelly`.
  - `Sparkling Empress` and `Sea Spirit Amulet` become obtainable by fishing in the Sunken Sea.

---

#### `Crabulon` (`order: 5`, `tier: "Pre-HM"`, `hm: 0`, `bcValue: 2.7`)
- **Meta:** `mod: "calamity"`, `img: "Crabulon.png"`, `biome: "Glowing Mushroom biome (Underground)"`, `time: "Anytime"`, `prereq: "None"`, `enrage: "Leaves Mushroom biome"`, `bag: "Treasure Bag (Crabulon)"`, `relic: "Crabulon Relic"`, `trophy: "Crabulon Trophy"`, `mask: "Crabulon Mask"`, `loreItem: "Crabulon (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `3,500 / 5,600 / 7,040 / 7,140 / 8,976`
  - `dmg`: `0` (Contact); `40 / 64 / — / 96` (Jump, DefDmg); `18 / 36 / — / 54` (Mushroom Projectiles)
  - `def`: `8` | `dr`: `0%`
- **Resistances:** Takes `80%` damage from true melee attacks.
- **Parts:** `Crab Shroom` (minion) — HP `15 / 30 / — / 45`, DMG `18/36/—/54`, DEF `0`
- **Summon (`summonItems: ["Decapodita Sprout"]`, non-consumable):**
  - Recipe: `50 Glowing Mushroom` @ **Demon / Crimson Altar**.
  - `shortSpawn`: "Use Decapodita Sprout in Underground Glowing Mushroom biome"
  - `methods`: ["Use the non-consumable Decapodita Sprout inside an Underground Glowing Mushroom biome (or Mushroom Planetoid) at any time."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed):* `Mycelial Claws` (**True melee**), `Fungicide` (**Ranged**), `Hyphae Rod` (**Magic**), `Infested Clawmerang` (**Rogue**), `Mycoroot` (**Rogue**), `Puff Shroom` (**Summon**) — `25% / 33.33%` each
  - *Accessories / Rev+:* **`Fungal Clump`** (Treasure Bag `100%` Expert+), **`Mushroom Plasma Root`** (Treasure Bag `100%` Rev/Expert — +1s Rage duration permanent upgrade)
  - *Materials:* `Glowing Mushroom` (`20–30 / 25–35`, `100%`), `Mushroom Grass Seeds` (`3–6 / 5–10`, `100%`), `Lesser Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Crabulon Mask` (`14.29%`), `Crabulon Trophy` (`10%`), `Crabulon (Lore)` (`100%` first kill), `Crabulon Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Starts a **Goblin Army** immediately if one has not yet been defeated (bypasses 200 HP & Shadow Orb/Crimson Heart prerequisites).

---

#### `The Hive Mind` (`order: 9`, `tier: "Pre-HM"`, `hm: 0`, `bcValue: 3.98`)
- **Meta:** `mod: "calamity"`, `img: "The_Hive_Mind_(Phase_1).png"`, `biome: "The Corruption / Underground Corruption"`, `time: "Anytime"`, `prereq: "Corruption world (or artificial)"`, `enrage: "Despawns outside Corruption"`, `bag: "Treasure Bag (The Hive Mind)"`, `relic: "Hive Mind Relic"`, `trophy: "Hive Mind Trophy"`, `mask: "Hive Mind Mask"`, `loreItem: "The Hive Mind (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `5,000 / 8,000 / 11,200 / 10,200 / 14,280` (Phase 2 starts at 80%: `4,000/5,000`, `6,400/8,000` Exp, `8,160/10,200` Mst)
  - `dmg`: `0` (Phase 1 Contact); `40 / 64 / — / 96` (Phase 2 Contact, DefDmg); `24 / 48 / — / 72` (Shaderain)
  - `def`: `8` | `dr`: `0%`
- **Parts:**
  - `Hive Blob` — HP `50`, DMG `16/32/—/48` (Vile Clot), DEF `0`
  - `Dank Creeper` — HP `120 / 240 / — / 360`, DMG `24/48/—/72` (Charge, DefDmg), DEF `6`
  - `Dark Heart` — HP `75`, DMG `—/—/48/—/72` (Shaderain), DEF `2`
- **Summon (`summonItems: ["Teratoma"]`, non-consumable):**
  - Natural: Kill a **Hive Tumor** in The Corruption.
  - Recipe: `13 Rotten Chunk + 7 Aerialite Bar + 3 Demonite Bar` @ **Demon / Crimson Altar** *(note: `Aerialite Bar` unlocks post-Hive Mind/Perforators; kill a Hive Tumor first)*.
  - `shortSpawn`: "Kill a Hive Tumor in Corruption, or use Teratoma"
  - `methods`: ["Destroy a Hive Tumor spawning naturally in The Corruption.", "Use the non-consumable Teratoma anywhere in The Corruption or Underground Corruption."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed):* `Perfect Dark` (**Melee**), `Shadethrower` (**Ranged**), `Shaderain Staff` (**Magic**), `Dank Staff` (**Summon**), `Rot Ball` (**Rogue**) — `25% / 33.33%` each
  - *Accessories:* `Filthy Glove` (`25% / 33.33%`), **`Rotten Brain`** (Treasure Bag `100%` Expert+)
  - *Vanity / Pet:* `Rotting Eyeball` (`10%`, pet), `Hive Mind Mask` (`14.29%`), `Hive Mind Trophy` (`10%`)
  - *Materials:* `Demonite Bar` (`10–15 / 15–20`, `100%`), `Rotten Chunk` (`10–15 / 15–20`, `100%`), `Corrupt Seeds` (`10–15`, `100%`), `Cursed Flame` (`10–20 / 25–30`, `100%`), `Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `The Hive Mind (Lore)` (`100%` first kill), `Hive Mind Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Converts Disenchanted Aerialite Ore on Floating Islands into mineable **`Aerialite Ore`** (*"The sky is glittering with cyan light"*).
  - **Aero Slimes** begin spawning in Space.

---

#### `The Perforators` (`order: 10`, `tier: "Pre-HM"`, `hm: 0`, `bcValue: 3.99`)
- **Meta:** `mod: "calamity"`, `img: "The_Perforators.png"`, `biome: "The Crimson / Underground Crimson"`, `time: "Anytime"`, `prereq: "Crimson world (or artificial)"`, `enrage: "Despawns outside Crimson"`, `bag: "Treasure Bag (The Perforators)"`, `relic: "Perforators Relic"`, `trophy: "Perforator Trophy"`, `mask: "Perforator Mask"`, `loreItem: "The Perforators and Their Hive (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: **`8,340 / 15,560 / 20,900 / 21,900 / 30,180`** (Total across Hive + 3 Worms)
  - `dmg`: Hive `—/—/48/—/72` contact (DefDmg), `24/48/—/72` Blood Geyser / Ichor Shot / Ichor Glob
  - `def`: `4 (Hive)` | `dr`: `0%`
- **Resistances:** Takes `50%` damage from true melee attacks.
- **Parts (Hive + 3 Worms):**
  - `The Perforator Hive` — HP `4,000 / 6,400 / 9,200 / 8,160 / 11,730`, DMG `24/48/—/72`, DEF `4`
  - `Small Perforator` — HP `900 / 1,800 / 2,300 / 2,700 / 3,450`, Head/Body/Tail DMG `22/12/10` (C), DEF `0/4/8`
  - `Medium Perforator` — HP `1,440 / 3,360 / 4,200 / 5,040 / 7,200`, Head/Body/Tail DMG `24/14/12` (C), DEF `2/6/10`
  - `Large Perforator` — HP `2,000 / 4,000 / 5,200 / 6,000 / 7,800`, Head/Body/Tail DMG `40/20/16` (C), DEF `4/8/12`
- **Summon (`summonItems: ["Bloody Worm Food"]`, non-consumable):**
  - Natural: Kill a **Perforator Cyst** in The Crimson.
  - Recipe: `13 Vertebra + 7 Aerialite Bar + 3 Crimtane Bar` @ **Demon / Crimson Altar**.
  - `shortSpawn`: "Kill a Perforator Cyst in Crimson, or use Bloody Worm Food"
  - `methods`: ["Destroy a Perforator Cyst spawning naturally in The Crimson.", "Use the non-consumable Bloody Worm Food anywhere in The Crimson or Underground Crimson."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed):* `Aorta` (**Melee**), `Sausage Maker` (**True melee**), `Vein Burster` (**Melee**), `Eviscerator` (**Ranged**), `Blood Bath` (**Magic**), `Flesh of Infidelity` (**Summon**), `Tooth Ball` (**Rogue**) — `25% / 33.33%` each
  - *Accessories:* `Bloodstained Glove` (`25% / 33.33%`), **`Bloody Worm Tooth`** (Treasure Bag `100%` Expert+)
  - *Vanity / Pet:* `Bloody Vein` (`10%`, pet — also used to summon `XB-∞ Hekate` in *Get fixed boi*!), `Perforator Mask` (`14.29%`), `Perforator Trophy` (`10%`)
  - *Materials:* `Crimtane Bar` (`10–15 / 15–20`, `100%`), `Vertebra` (`10–15 / 15–20`, `100%`), `Crimson Seeds` (`10–15`, `100%`), `Ichor` (`10–20 / 25–30`, `100%`), `Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `The Perforators and Their Hive (Lore)` (`100%` first kill), `Perforators Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Converts Disenchanted Aerialite Ore on Floating Islands into mineable **`Aerialite Ore`** (*"The sky is glittering with cyan light"*).
  - **Aero Slimes** begin spawning in Space.

---

#### `The Slime God` (`order: 14`, `tier: "Pre-HM"`, `hm: 0`, `bcValue: 6.7`)
- **Meta:** `mod: "calamity"`, `img: "Slime_God_Core.png"`, `biome: "Any"`, `time: "Anytime"`, `prereq: "EoW/BoC (Blighted Gel)"`, `enrage: "None"`, `bag: "Treasure Bag (The Slime God)"`, `relic: "Slime God Relic"`, `trophy: "Slime God Trophy"`, `mask: ["Slime God Mask (Corruption)", "Slime God Mask (Crimson)"]`, `loreItem: "The Slime God (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: **`15,920 / 25,640 / 29,760 / 32,880 / 37,944`** (Total: Crimulan + Ebonian + Core)
  - `def`: `12 (Crimulan) · 10 (Ebonian) · 6 (Core)` | `dr`: `0%`
- **Parts:**
  - `Crimulan Paladin` — HP `7,500 / 12,000 / 14,400 / 15,300 / 18,360` (splits at 50% Exp+: `3,000 / 3,600 / 3,825 / 4,590`), DMG `42/84/—/126` jump (DefDmg) / `30/60/—/90` glob, DEF `12` (`10` split)
  - `Ebonian Paladin` — HP `8,000 / 12,800 / 15,360 / 16,320 / 19,584` (splits at 50% Exp+: `3,200 / 3,840 / 4,080 / 4,896`), DMG `40/80/—/120` jump (DefDmg) / `30/60/—/90` glob, DEF `10` (`8` split)
  - `The Slime God Core` — HP `420` (all modes), DMG `40/80/—/120` spin (DefDmg) / `30/60/—/90` glob, DEF `6`
- **Summon (`summonItems: ["Overloaded Sludge"]`, non-consumable):**
  - Recipe: `40 Blighted Gel + 40 Any Evil Block` @ **Demon / Crimson Altar**.
  - `shortSpawn`: "Use Overloaded Sludge anywhere anytime"
  - `methods`: ["Use the non-consumable Overloaded Sludge in any biome at any time. Defeat both Paladins and the Core (last killed drops loot)."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed):* `Overloaded Blaster` (**Ranged**), `Abyssal Tome` (**Magic**), `Eldritch Tome` (**Magic**), `Blighted Slime Staff` (**Summon**) — `25% / 33.33%` each
  - *Accessories / Rev+:* **`Mana Polarizer`** (Treasure Bag `100%` Expert+), **`Electrolyte Gel Pack`** (Treasure Bag `100%` Rev/Expert — +20% Adrenaline DMG / +5% DR permanent upgrade)
  - *Materials:* `Purified Gel` (`30–45 / 40–52`, `100%`), `Gel` (`180–250`, `100%`), `Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Slime God Mask (Corruption)` (`7.14%`), `Slime God Mask (Crimson)` (`7.14%`), `Slime God Trophy` (`10%`), `The Slime God (Lore)` (`100%` first kill), `Slime God Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:** None directly (crafts `Statigel armor` via `Purified Gel`).

---

### 2.2 Hardmode Calamity Bosses (9)

---

#### `Cryogen` (`order: 19`, `tier: "Hardmode"`, `hm: 1`, `bcValue: 8.5`)
- **Meta:** `mod: "calamity"`, `img: "Cryogen.png"`, `biome: "Snow / Ice biome"`, `time: "Anytime"`, `prereq: "Hardmode"`, `enrage: "Outside Snow/Ice biome"`, `bag: "Treasure Bag (Cryogen)"`, `relic: "Cryogen Relic"`, `trophy: "Cryogen Trophy"`, `mask: "Cryogen Mask"`, `loreItem: "The Archmage (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `25,000 / 40,000 / 76,800 / 51,000 / 97,920`
  - `dmg`: `69 / 138 / — / 207` (Charge, DefDmg); `46 / 92 / — / 138` (Ice Blast/Shard); `— / 112 / — / 168` (Ice Bomb, DefDmg)
  - `def`: `15 (P1) → 13 (P2) → 10 (P3) → 6 (P4) → 0 (P5–6)` | `dr`: `30% → 27% → 21% → 12% → 0%`
- **Parts:** `Cryogen's Shield` — HP `2,500 / — / 3,000 / 3,750 / 4,500`, DMG `60/120/—/180` (DefDmg), DEF `0`, DR `25%`
- **Summon (`summonItems: ["Cryo Key"]`, non-consumable):**
  - Recipe: `50 Any Ice Block + 5 Soul of Light + 5 Soul of Night + 8 Essence of Eleum` @ **Iron / Lead Anvil**. *(Renamed `Pyro Key` in Get fixed boi).*
  - `shortSpawn`: "Use Cryo Key in Snow or Ice biome"
  - `methods`: ["Use the non-consumable Cryo Key in the Snow or Ice biome at any time."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed):* `Avalanche` (**True melee**), `Hoarfrost Bow` (**Ranged**), `Snowstorm Staff` (**Magic**), `Icebreaker` (**Rogue**) — `25% / 33.33%` each
  - *Accessories:* `Cryo Stone` (`25% / 33.33%`), `Frost Flare` (`25% / 33.33%`), `Glacial Embrace` (`10%`), **`Soul of Cryogen`** (Treasure Bag `100%` Expert+)
  - *Materials:* `Essence of Eleum` (`8–10 / 10–12`, `100%`), `Greater Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Cryogen Mask` (`14.29%`), `Cryogen Trophy` (`10%`), `The Archmage (Lore)` (`100%` first kill), `Cryogen Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Generates **`Cryonic Ore`** in the Ice biome (mineable post-2nd Mech boss with Adamantite/Titanium pickaxe).
  - Spawns **`Archmage` (Permafrost)** Town NPC directly beside loot on first defeat.
  - **Cryo Slimes** spawn in Ice biome once ≥2 Mech bosses are defeated.
  - **Rimehounds** buffed and start dropping `Essence of Eleum`.

---

#### `Aquatic Scourge` (`order: 21`, `tier: "Hardmode"`, `hm: 1`, `bcValue: 9.5`)
- **Meta:** `mod: "calamity"`, `img: "Aquatic_Scourge.png"`, `biome: "Sulphurous Sea"`, `time: "Anytime"`, `prereq: "Hardmode (or natural anytime)"`, `enrage: "Outside Sulphurous Sea"`, `bag: "Treasure Bag (Aquatic Scourge)"`, `relic: "Aquatic Scourge Relic"`, `trophy: "Aquatic Scourge Trophy"`, `mask: "Aquatic Scourge Mask"`, `loreItem: ["Aquatic Scourge (Lore)", "Sulphur Sea (Lore)"]`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `80,000 / 128,000 / 153,600 / 192,000 / 230,400`
  - `dmg`: `0` (passive until attacked); `85/170/—/255` Head (DefDmg); `52/104/—/156` Body/Clouds (DefDmg); `48/96/—/144` Alt Body; `36/72/—/108` Tail
  - `def`: `10 (Head) · 20 (Body) · 15 (Alt) · 25 (Tail)` | `dr`: `5% / 10% / 10% / 15%`
- **Resistances:** `50%` from true melee, Adamantite Throwing Axe lightning, Dormant Brimseeker, Mounted Scanner; `60%` Cryophobia; `70%` Meowthrower; `75%` Snowstorm Staff.
- **Summon (`summonItems: ["Seafood"]`, non-consumable):**
  - Recipe: `20 Sulphurous Sand + 10 Starfish + 5 Shark Fin` @ **Iron / Lead Anvil**.
  - Natural: Rarely spawns passively in the Sulphurous Sea (prevent with `Bleach Ball`).
  - `shortSpawn`: "Use Seafood in Sulphurous Sea, or rare natural spawn"
  - `methods`: ["Use the non-consumable Seafood inside the Sulphurous Sea (spawns passive until attacked).", "Rarely spawns naturally in the Sulphurous Sea (disable with Bleach Ball)."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed + bonus):* `Submarine Shocker` (**True melee**), `Barinautical` (**Ranged**), `Downpour` (**Magic**), `Deepsea Staff` (**Summon**), `Scourge of the Seas` (**Rogue**) — `25% / 33.33%` each; `Sea's Searing` (**Ranged**, `10%`)
  - *Accessories:* `Corrosive Spine` (`25% / 33.33%`), **`Aquatic Emblem`** (Treasure Bag `100%` Expert+)
  - *Materials:* `Sulphurous Sand` (`5–15`, `100%`), `Greater Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Aquatic Scourge Mask` (`14.29%`), `Aquatic Scourge Trophy` (`10%`), `Aquatic Scourge (Lore)` + `Sulphur Sea (Lore)` (`100%` first kill), `Aquatic Scourge Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Unlocks **Acid Rain Tier 2** (`Cragmaw Mire` + stronger enemies; Acid Eels drop `Slithering Eels`).
  - `Anthozoan Crab` and `Belching Coral` begin spawning in the Sulphurous Sea.

---

#### `Brimstone Elemental` (`order: 23`, `tier: "Hardmode"`, `hm: 1`, `bcValue: 10.5`)
- **Meta:** `mod: "calamity"`, `img: "Brimstone_Elemental.png"`, `biome: "Brimstone Crag"`, `time: "Anytime"`, `prereq: "Hardmode"`, `enrage: "Outside Brimstone Crag"`, `bag: "Treasure Bag (Brimstone Elemental)"`, `relic: "Brimstone Elemental Relic"`, `trophy: "Brimstone Elemental Trophy"`, `mask: "Brimstone Elemental Mask"`, `loreItem: ["Azafure (Lore)", "Brimstone Elemental (Lore)"]`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `30,000 / 48,000 / 78,720 / 61,200 / 100,368`
  - `dmg`: `56 / 112 / — / 168` Contact; `70 / 140 / — / 210` Brimstone Ray (DefDmg); `38 / 76 / — / 114` Dart; `48 / 96 / — / 144` Hellfireball / Hellblast (DefDmg)
  - `def`: `15 (P1/P2) · 30 (Ray) · 60 (Cocoon P3)` | `dr`: `20%` (`15%` in phase infobox)
- **Summon (`summonItems: ["Charred Idol"]`, non-consumable):**
  - Recipe: `5 Unholy Core + 7 Essence of Havoc + 5 Soul of Night` @ **Hellforge**.
  - `shortSpawn`: "Use Charred Idol in Brimstone Crag"
  - `methods`: ["Use the non-consumable Charred Idol inside the Brimstone Crag at any time."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed):* `Brimlance` (**True melee**), `Seething Discharge` (**Magic**), `Dormant Brimseeker` (**Summon**), `Hellborn` (**Ranged**) — `25% / 33.33%` each
  - *Accessories / Pet:* `Rose Stone` (`25% / 33.33%`), **`Flame-Licked Shell`** (Treasure Bag `100%` Expert+), **`Charred Relic`** (pet, Treasure Bag `100%` Expert+)
  - *Materials:* `Essence of Havoc` (`8–10 / 10–12`, `100%`), `Greater Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Brimstone Elemental Mask` (`14.29%`), `Brimstone Elemental Trophy` (`10%`), `Azafure (Lore)` + `Brimstone Elemental (Lore)` (`100%` first kill), `Brimstone Elemental Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - **`Brimlish`** fish becomes catchable in the Brimstone Crag.
  - **`Infernal Congealment`** enemies begin spawning in the Brimstone Crag.

---

#### `Calamitas Clone` (`order: 27`, `tier: "Hardmode"`, `hm: 1`, `bcValue: 11.7`)
- **Meta:** `mod: "calamity"`, `img: "Calamitas_Clone.png"`, `biome: "Any"`, `time: "Anytime"`, `prereq: "Hardmode"`, `enrage: "Spawns square arena in Rev+"`, `bag: "Treasure Bag (Calamitas Clone)"`, `relic: "Calamitas Clone Relic"`, `trophy: ["Calamitas Clone Trophy", "Catastrophic Construct Trophy", "Cataclysmic Construct Trophy"]`, `mask: "Calamitas Clone Mask"`, `loreItem: "Calamitas Clone (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `30,000 / 48,000 / 75,000 / 61,200 / 112,500`
  - `dmg`: `70/140/—/210` Contact & Fireblast (DefDmg); `50/100/—/150` Hellblast (DefDmg) / Hellfireball; `44/88/—/132` Dart
  - `def`: `25` | `dr`: `0%`
- **Parts:**
  - `Catastrophic Construct` — HP `7,000 / 14,000 / 20,000 / 21,000 / 30,000`, DMG `54/108/—/162` contact / `44/88/—/132` fireball, DEF `10` (if last killed: `Crushsaw Crasher` 100%, Trophy 20%)
  - `Cataclysmic Construct` — HP `7,000 / 14,000 / 20,000 / 21,000 / 30,000`, DMG `54/108/—/162` contact / `60/120/—/180` flamethrower, DEF `10` (if last killed: `Havoc's Breath` 100%, Trophy 20%)
- **Summon (`summonItems: ["Eye of Desolation"]`, non-consumable):**
  - Recipe: `10 Hellstone Bar + 5 Essence of Havoc` @ **Iron / Lead Anvil**.
  - `shortSpawn`: "Use Eye of Desolation anywhere anytime"
  - `methods`: ["Use the non-consumable Eye of Desolation in any biome at any time. Creates a square arena in Revengeance+."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed + constructs):* `Oblivion` (**Melee**), `Animosity` (**Ranged**), `Lashes of Chaos` (**Magic**), `Entropy's Vigil` (**Summon**) — `25% / 33.33%` each; `Crushsaw Crasher` (**Rogue**, `100%` Catastrophic last); `Havoc's Breath` (**Ranged**, `100%` Cataclysmic last)
  - *Accessories:* `Chaos Stone` (`25% / 33.33%`), `Regenerator` (`25% / 33.33%`), **`Void of Calamity`** (Treasure Bag `100%` Expert+)
  - *Vanity:* `Hood of Calamity` + `Robes of Calamity` (`10%` pair)
  - *Materials:* `Ashes of Calamity` (`25–30 / 30–35`, `100%`), `Essence of Havoc` (`8–10 / 10–12`, `100%`), `Greater Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Calamitas Clone Mask` (`14.29%`), `Calamitas Clone Trophy` (`10%`), `Calamitas Clone (Lore)` (`100%` first kill), `Calamitas Clone Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - **Psychos, Reapers, and Vampires** (Solar Eclipse) begin dropping **`Solar Veil`**s.
  - **Bandit** begins selling `Deep Wounder`; **Princess** sells `Music Box (Interlude 1)`.
  - Plays *"Silence before the storms"* after first defeat; also unlocks **Eidolists** in Abyss if WoF wasn't counted.

---

#### `Leviathan and Anahita` (`order: 30`, `tier: "Hardmode"`, `hm: 1`, `bcValue: 12.8`)
- **Meta:** `mod: "calamity"`, `img: "Leviathan_and_Anahita.png"`, `biome: "Ocean"`, `time: "Anytime"`, `prereq: "Hardmode (recommended post-Plantera)"`, `enrage: "Outside Ocean"`, `bag: "Treasure Bag (Leviathan and Anahita)"`, `relic: "Leviathan and Anahita Relic"`, `trophy: ["Anahita Trophy", "Leviathan Trophy"]`, `mask: ["Anahita Mask", "Leviathan Mask"]`, `loreItem: ["The Abyss (Lore)", "Leviathan and Anahita (Lore)"]`
- **Stats (C / E / Rev / M / D):**
  - `hp`: **`77,250 / 124,500 / 179,700 / 159,750 / 230,130`** (Total: Leviathan + Anahita + Ice Shields)
  - `def`: `40 (Leviathan, 80 enraged) · 25 (Anahita, 37–50 enraged)` | `dr`: `10% (Leviathan)`
- **Parts:**
  - `The Leviathan` (spawns at Anahita 40% HP) — HP `50,000 / 80,000 / 108,000 / 102,000 / 137,700`, DMG `100/200/—/300` charge / `80/160/—/240` meteor (DefDmg), DEF `40`, DR `10%`
  - `Anahita` — HP `25,000 / 40,000 / 67,200 / 51,000 / 85,680`, DMG `75/150/—/225` charge (DefDmg) / `54/108/—/162` Water Spear / `60/120/—/180` Treble Clef, DEF `25`
  - `Ice Shield` — HP `750 / 1,500 / — / 2,250`, DMG `50/100/—/150`, DEF `10`, DR `25%`
- **Summon (`summonItems: ["Naiad's Warhorn"]`, non-consumable):**
  - Natural: Kill **`???`** spawning passively in the Ocean.
  - Recipe: `10 Driftwood + 15 Abyss Gravel + 10 Lumenyl` @ **Mythril / Orichalcum Anvil**.
  - `shortSpawn`: "Kill ??? in Ocean, or use Naiad's Warhorn"
  - `methods`: ["Kill the rare passive ??? NPC floating at the Ocean.", "Use the non-consumable Naiad's Warhorn in the Ocean."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed):* `Greentide` (**Melee**), `Leviatitan` (**Ranged**), `Anahita's Arpeggio` (**Magic**), `Atlantis` (**Magic**), `Gastric Belcher Staff` (**Summon**), `Whitewater` (**Rogue**), `Leviathan Teeth` (**Rogue**) — `25% / 33.33%` each
  - *Accessories / Pets:* `Pearl of Enthrallment` (`25% / 33.33%`), **`The Community`** (`10%`), `Deep Sea Anchor` (`10%`), **`Leviathan Ambergris`** (Treasure Bag `100%` Expert+)
  - *Consumables:* `Greater Healing Potion` (`10–30`, `100%`)
  - *Collectibles:* `Anahita Mask` / `Leviathan Mask` (`14.29%` each), `Anahita Trophy` / `Leviathan Trophy` (`10%` each), `The Abyss (Lore)` + `Leviathan and Anahita (Lore)` (`100%` first kill), `Leviathan and Anahita Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Abyss enemies begin dropping **`Depth Cells`** and **`Lumenyl`**.
  - Giant Cursed Skulls begin dropping `Keelhaul`.
  - `Floodtide` becomes obtainable via fishing.
  - `???`'s Bestiary entry auto-completes.

---

#### `Astrum Aureus` (`order: 31`, `tier: "Hardmode"`, `hm: 1`, `bcValue: 12.81`)
- **Meta:** `mod: "calamity"`, `img: "Astrum_Aureus.png"`, `biome: "Astral Infection"`, `time: "Anytime"`, `prereq: "Decrypt Encrypted Schematic (Planetoid)"`, `enrage: "Outside Astral Infection"`, `bag: "Treasure Bag (Astrum Aureus)"`, `relic: "Astrum Aureus Relic"`, `trophy: "Astrum Aureus Trophy"`, `mask: "Astrum Aureus Mask"`, `loreItem: "Astrum Aureus (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `75,000 / 120,000 / 192,000 / 153,000 / 244,800`
  - `dmg`: `0` (Contact); `80 / 160 / — / 240` Jump (DefDmg); `50 / 100 / — / 150` Laser; `60 / 120 / — / 180` Crystal
  - `def`: `40` | `dr`: `10%`
- **Resistances:** Takes `75%` damage from true melee & The Ballista Greatarrows.
- **Summon (`summonItems: ["Astral Chunk"]`, non-consumable):**
  - Recipe: `8 Dubious Plating + 20 Fallen Star + 30 Starblight Soot` @ **Mythril / Orichalcum Anvil** *(requires Tier 2 Schematic decrypted at Codebreaker)*.
  - `shortSpawn`: "Use Astral Chunk in Astral Infection (post-Schematic Tier 2)"
  - `methods`: ["Decrypt Encrypted Schematic (Planetoid) at The Codebreaker, craft Astral Chunk, and use it in the Astral Infection."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed + bonus):* `Nebulash` (**Melee**), `Aurora Blazer` (**Ranged**), `Alula Australis` (**Magic**), `Borealis Bomber` (**Summon**), `Auroradical Throw` (**Rogue**) — `25% / 33.33%` each; `Leonid Progenitor` (**Rogue**, `10%`)
  - *Accessories / Mount / Rev+:* **`Suspicious Looking Jelly Bean`** (`100%` — `Squishy Bean` mount summon, rarity `8`), **`Interstellar Stompers`** (Treasure Bag `100%` Expert+), **`Starlight Fuel Cell`** (Treasure Bag `100%` Rev/Expert — +20% Adrenaline DMG / +5% DR permanent upgrade)
  - *Materials:* `Aureus Cell` (`9–12 / 12–16`, `100%`), `Fallen Star` (`18–24 / 20–30`, `100%`), `Starblight Soot` (`20–30 / 30–40`, `100%`), `Greater Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Astrum Aureus Mask` (`14.29%`), `Astrum Aureus Trophy` (`10%`), `Astrum Aureus (Lore)` (`100%` first kill), `Astrum Aureus Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Drops a **second Astral Meteor** (if conditions met).
  - Unlocks the **Astral Chest** in the Dungeon.
  - Buffs Astral Infection enemies & unlocks their unique drops: Mantis → `Astral Scythe`, Atlas → `Titan Arm`, Nova → `Stellar Cannon`, Aries → `Stellar Knife`, Astralachnea → `Astralachnea Staff`, Astral Slime → `Abandoned Slime Staff`, Astraglomerate → `Hive Pod`, Hadarian → `Hadarian Wings`, Stellar Culex → `Starbuster Core`.

---

#### `The Plaguebringer Goliath` (`order: 40`, `tier: "Hardmode"`, `hm: 1`, `bcValue: 14.5`)
- **Meta:** `mod: "calamity"`, `img: "The_Plaguebringer_Goliath.png"`, `biome: "Jungle / Underground Jungle"`, `time: "Anytime"`, `prereq: "Golem + Decrypt Encrypted Schematic (Jungle)"`, `enrage: "Outside Jungle"`, `bag: "Treasure Bag (The Plaguebringer Goliath)"`, `relic: "Plaguebringer Goliath Relic"`, `trophy: "Plaguebringer Goliath Trophy"`, `mask: "Plaguebringer Goliath Mask"`, `loreItem: "Plaguebringer Goliath (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `70,000 / 112,000 / 168,000 / 142,800 / 214,200`
  - `dmg`: `75` Contact (DefDmg); `50` Stinger/Missile; `60` Nuke Barrage (DefDmg)
  - `def`: `50` | `dr`: `30%`
- **Parts:**
  - `Plague Homing Missile` — HP `500 / 1,000 / — / 1,500`, DMG `60`, DEF `20`
  - `Plague Mine` — HP `1,000 / 2,000 / — / 3,000`, DMG `—/140` (DefDmg), DEF `20`
- **Summon (`summonItems: ["Abombination"]`, non-consumable):**
  - Recipe: `20 Plague Cell Canister + 12 Mysterious Circuitry` @ **Mythril / Orichalcum Anvil** *(requires Tier 3 Schematic decrypted at Codebreaker)*.
  - `shortSpawn`: "Use Abombination in Jungle (post-Golem + Schematic Tier 3)"
  - `methods`: ["Decrypt Encrypted Schematic (Jungle) at The Codebreaker, craft Abombination, and use it in the Jungle or Underground Jungle."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed + bonus):* `Virulence` (**Melee**), `Malevolence` (**Ranged**), `Plague Staff` (**Magic**), `Fuel Cell Bundle` (**Summon**), `Infected Remote` (**Summon**), `The Syringe` (**Rogue**) — `25% / 33.33%` each; `Malachite` (**Rogue**, `10%`)
  - *Accessories / Pet:* `Plague Caller` (`10%`, pet), **`Toxic Heart`** (Treasure Bag `100%` Expert+)
  - *Materials:* `Infected Armor Plating` (`30–40 / 40–50`, `100%`), `Plague Cell Canister` (`15–20 / 25–30`, `100%`), `Stinger` (`3–5 / 4–8`, `100%`), `Greater Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Plaguebringer Goliath Mask` (`14.29%`), `Plaguebringer Goliath Trophy` (`10%`), `Plaguebringer Goliath (Lore)` (`100%` first kill), `Plaguebringer Goliath Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:** None directly (major source of `Infected Armor Plating` & `Plague Cell Canister`).

---

#### `Ravager` (`order: 43`, `tier: "Hardmode"`, `hm: 1`, `bcValue: 16.5`)
- **Meta:** `mod: "calamity"`, `img: "Ravager.png"`, `biome: "Surface"`, `time: "Anytime"`, `prereq: "Golem (Lihzahrd Bricks / Solar Tablet Fragments)"`, `enrage: "None"`, `bag: "Treasure Bag (Ravager)"`, `relic: "Ravager Relic"`, `trophy: "Ravager Trophy"`, `mask: "Ravager Mask"`, `loreItem: "The Ravager (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp` (Pre-Providence Total): `100,000 / 188,000 / 226,400 / 287,400 / 339,600`
  - `hp` (Post-Providence Total): **`400,000 / 752,000 / 905,600 / 1,149,600 / 1,358,400`**
  - `def`: `55 Body / 40 Limbs` (Pre-Prov) · `110 Body / 80 Limbs` (Post-Prov) | `dr`: `35% (Body) · 15% (Limbs)`
- **Resistances:** `50%` true melee & Aegis Blade explosions; `60%` Icicle Arrows; `65%` Flying Dragon; `80%` Aurora Blazer & The Hive.
- **Parts (Pre-Prov / Post-Prov):**
  - `Ravager Body` — HP `30k/48k/86.4k/61.2k/110.2k` (`×4` Post-Prov), DMG `90/180/—/270` (`135/270/—/405` Post-Prov), DEF `55/110`, DR `35%`
  - `Ravager Head` — HP `20k/40k/—/45k` (`×4` Post-Prov), DMG `70/140/—/210` Nuke (`120/240/—/360` Post-Prov), DEF `40/80`, DR `15%`
  - `Ravager Claw (×2)` — HP `12.5k/25k/—/28.1k` (`×4` Post-Prov), DMG `75/150/—/225` Punch (`112/225/—/337` Post-Prov), DEF `40/80`, DR `15%`
  - `Ravager Leg (×2)` — HP `12.5k/25k/—/28.1k` (`×4` Post-Prov), DEF `40/80`, DR `15%`
  - `Rock Pillar` / `Flame Pillar` — summons (`5k/20k` & `3.5k/14k` C HP)
- **Summon (`summonItems: ["Death Whistle"]`, non-consumable):**
  - Recipe: `15 Solar Tablet Fragment + 25 Lihzahrd Brick` @ **Demon / Crimson Altar**.
  - `shortSpawn`: "Use Death Whistle on Surface anytime"
  - `methods`: ["Use the non-consumable Death Whistle anywhere on the Surface with vertical clearance."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed + bonuses):* `Ultimus Cleaver` (**Melee**), `Realm Ravager` (**Ranged**), `Hematemesis` (**Magic**), `Spikecrag Staff` (**Summon**), `Cranium Smasher` (**Rogue**) — `25% / 33.33%` each; `Vesuvius` (**Magic**, `10%`); `Corpus Avertor` (**Rogue**, `5%`)
  - *Accessories / Rev+:* `Flesh Totem` (`33.33% / 50%`), **`Blood Pact`** (Treasure Bag `100%` Expert+), **`Bloodflare Core`** (Post-Prov `100%` — KB immunity + heals 1 HP per defense damage recovered), **`Infernal Blood`** (Treasure Bag `100%` Rev/Expert — +1s Rage duration permanent upgrade)
  - *Materials:* **`Fleshy Geode`** (Pre-Prov `100%`), **`Necromantic Geode`** (Post-Prov `100%`), `Greater Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Ravager Mask` (`14.29%`), `Ravager Trophy` (`10%`), `The Ravager (Lore)` (`100%` first kill), `Ravager Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:** None directly (major source of `Core of Calamity`, `Life Alloy`, and post-Providence `Bloodflare Core`).

---

#### `Astrum Deus` (`order: 49`, `tier: "Hardmode"`, `hm: 1`, `bcValue: 17.5`)
- **Meta:** `mod: "calamity"`, `img: "Astrum_Deus.png"`, `biome: "Astral Infection (Astral Beacon)"`, `time: "Night (7:30 PM – 4:30 AM)"`, `prereq: "Astral Infection (intended post-Lunatic Cultist)"`, `enrage: "Spawns with 10s high DR shield"`, `bag: "Treasure Bag (Astrum Deus)"`, `relic: "Astrum Deus Relic"`, `trophy: "Astrum Deus Trophy"`, `mask: "Astrum Deus Mask"`, `loreItem: ["Astral Infection (Lore)", "Astrum Deus (Lore)"]`
- **Stats (C / E / Rev / M / D):**
  - `hp`: **`375,000 / 600,000 / 960,000 / 765,000 / 1,224,000`** (total across splitting worms)
  - `dmg`: `120/240/—/360` Head (DefDmg); `70/140/—/210` Body contact; `60/120/—/180` Laser; `80/160/—/240` Mine (DefDmg) / God Ray
  - `def`: `35 (Head) · 20 (Body) · 50 (Tail)` | `dr`: `20% / 25% / 40%`
- **Resistances:** `25%` Plaguenades; `30%` Stardust Dragon; `50%` true melee, Charged Blaster Cannon, Atlantis; `65%` Aerial Bane, Icicle Arrows; `70%` Aurora Blazer, Flak Kraken; `80%` Ballistic Poison Bomb clouds, Cluster Rockets.
- **Summon (`summonItems: ["Titan Heart", "Starcore"]`):**
  - Pre-kill (consumable): Offer **`Titan Heart`** (100% drop from Atlas) at **Astral Beacon** at night.
  - Post-kill (non-consumable): **`Starcore`** (`8 Astral Bar + 8 Aureus Cell + 25 Starblight Soot` @ **Ancient Manipulator**) at Astral Beacon at night.
  - `shortSpawn`: "Use Titan Heart (consumable) or Starcore at Astral Beacon at night"
  - `methods`: ["Interact with the Astral Beacon in the Astral Infection at night while holding a Titan Heart (consumable) or Starcore (non-consumable)."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed):* `The Microwave` (**Melee**), `Star Sputter` (**Ranged**), `Star Shower` (**Magic**), `Starspawn Helix Staff` (**Summon**), `Regulus Riot` (**Rogue**) — `25% / 33.33%` each
  - *Accessories / Vanity:* `Chromatic Orb` (`20%`, pet), **`Hide of Astrum Deus`** (Treasure Bag `100%` Expert+)
  - *Materials:* `Solar / Vortex / Nebula / Stardust Fragment` (`16–24 / 20–32` each, `100%`), `Meld Blob` (`16–24 / 20–32`, `100%`), `Fallen Star` (`25–40 / 30–50`, `100%`), `Starblight Soot` (`55–95 / 65–105`, `100%`), `Super Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Astrum Deus Mask` (`14.29%`), `Astrum Deus Trophy` (`10%`), `Astral Infection (Lore)` + `Astrum Deus (Lore)` (`100%` first kill), `Astrum Deus Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Unlocks mining **`Astral Ore`** in the Astral Infection.
  - Astral Slimes begin dropping `Astral Ore`.
  - Extractinating `Novae Slag` or `Celestial Remains` yields `Astral Ore`.

---

### 2.3 Post-Moon Lord & Endgame Calamity Bosses (12)

---

#### `Profaned Guardians` (`order: 51`, `tier: "Post-ML"`, `hm: 2`, `bcValue: 18.5`)
- **Meta:** `mod: "calamity"`, `img: "Profaned_Guardians.png"`, `biome: "The Hallow / The Underworld"`, `time: "Anytime"`, `prereq: "Moon Lord (Luminite Bar)"`, `enrage: "Outside Hallow/Underworld"`, `bag: null`, `relic: "Profaned Guardians Relic"`, `trophy: "Profaned Guardian Trophy"`, `mask: "Profaned Guardian Mask"`, `loreItem: "The Profaned Guardians (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: **`160,000 / 288,000 / 432,000 / 367,200 / 550,800`** (Total)
  - `def`: `40 (Commander) · 50 (Defender) · 30 (Healer)` | `dr`: `30% / 40% / 20%`
- **Resistances:** Defender's Rocks take `50%` from true melee attacks.
- **Parts:**
  - `Guardian Commander` — HP `80,000 / 128,000 / 192,000 / 163,200 / 244,800`, DMG `160/320/—/480` Holy Ray (DefDmg), DEF `40`, DR `30%`
  - `Guardian Defender` — HP `32,000 / 64,000 / 96,000 / 81,600 / 122,400`, DMG `108/216/—/324` (DefDmg), DEF `50`, DR `40%`
  - `Guardian Healer` — HP `48,000 / 96,000 / 144,000 / 122,400 / 183,600`, DMG `108/216/—/324` star, DEF `30`, DR `20%`
  - `Profaned Rocks` — HP `8,000 / — / — / 12,000`, DMG `100/200/—/300`, DEF `100`
- **Summon (`summonItems: ["Profaned Shard"]`, non-consumable):**
  - Recipe: `5 Luminite Bar + 25 Unholy Essence` @ **Mythril / Orichalcum Anvil**.
  - `shortSpawn`: "Use Profaned Shard in Hallow or Underworld"
  - `methods`: ["Use the non-consumable Profaned Shard inside The Hallow or The Underworld at any time."]
- **Complete Drop Table:**
  - *Key / Progression:* **`Profaned Core`** (`100%` — summons Providence)
  - *Accessories:* **`Warbanner of the Righteous`** (`100%` Expert+); `Relic of Deliverance` (`25%` Commander), `Relic of Resilience` (`25%` Defender), `Relic of Convergence` (`25%` Healer)
  - *Materials:* `Unholy Essence` (`15–20 / 20–25`, `100%`), `Super Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Profaned Guardian Mask` (`14.29%`), `Profaned Guardian Trophy` (`10%`), `The Profaned Guardians (Lore)` (`100%` first kill), `Profaned Guardians Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:** Grants `Profaned Core` to fight Providence.

---

#### `Dragonfolly` (`order: 52`, `tier: "Post-ML"`, `hm: 2`, `bcValue: 18.6`)
- **Meta:** `mod: "calamity"`, `img: "Dragonfolly.png"`, `biome: "Jungle / Underground Jungle"`, `time: "Anytime"`, `prereq: "Lunatic Cultist (intended post-Moon Lord)"`, `enrage: "Outside Jungle"`, `bag: "Treasure Bag (The Dragonfolly)"`, `relic: "Dragonfolly Relic"`, `trophy: "Dragonfolly Trophy"`, `mask: "Dragonfolly Mask"`, `loreItem: "Dragonfolly (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `150,000 / 240,000 / 360,000 / 306,000 / 459,000`
  - `dmg`: `80/160/—/240` Contact (DefDmg); `120/240/—/360` Charge (DefDmg); `72/144/—/216` Feather; `128/256/—/384` Aura (DefDmg)
  - `def`: `40` | `dr`: `10%`
- **Summon (`summonItems: ["Exotic Pheromones"]`, non-consumable):**
  - Recipe: `5 Life Alloy + 20 Solar Fragment` @ **Ancient Manipulator**.
  - `shortSpawn`: "Use Exotic Pheromones in Jungle"
  - `methods`: ["Use the non-consumable Exotic Pheromones in the Jungle or Underground Jungle at any time."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed):* `Gilded Proboscis` (**True melee**), `Golden Eagle` (**Ranged**), `Rouge Slash` (**Magic**) — `25% / 33.33%` each
  - *Accessories / Mount / Rev+:* `Folly Feed` (`25% / 33.33%`, mount), **`Dynamo Stem Cells`** (Treasure Bag `100%` Expert+), **`Red Lightning Container`** (Treasure Bag `100%` Rev/Expert — +1s Rage duration permanent upgrade)
  - *Materials:* **`Effulgent Feather`** (`25–30 / 30–35`, `100%` — used for `Blessed Phoenix Egg`!), `Super Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Dragonfolly Mask` (`14.29%`), `Dragonfolly Trophy` (`10%`), `Dragonfolly (Lore)` (`100%` first kill), `Dragonfolly Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:** Supplies `Effulgent Feather`s for Yharon summon & post-ML gear.

---

#### `Providence, the Profaned Goddess` (`order: 53`, `tier: "Post-ML"`, `hm: 2`, `bcValue: 19.0`)
- **Meta:** `mod: "calamity"`, `img: "Providence,_the_Profaned_Goddess.png"`, `biome: "The Hallow / The Underworld"`, `time: "Day (Holy Flames) / Night (Nightwither, harder)"`, `prereq: "Profaned Guardians"`, `enrage: "Outside Hallow/Underworld (2× DMG)"`, `bag: "Treasure Bag (Providence, the Profaned Goddess)"`, `relic: "Providence Relic"`, `trophy: "Providence Trophy"`, `mask: "Providence Mask"`, `loreItem: "Providence, the Profaned Goddess (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `250,000 / 400,000 / 600,000 / 510,000 / 765,000`
  - `dmg`: `200/400/—/600` Holy Ray (DefDmg); `120/240/—/360` Holy Blast (DefDmg); `108/216/—/324` Bomb/Star; `80–96` Fire/Shard (`×2` enraged)
  - `def`: `50` | `dr`: `30%`
- **Resistances:** Takes `65%` damage from `Vanishing Point`.
- **Parts (summoned Guardians):** `Providence Offense` (`31,875` C, DEF 40, DR 30%), `Providence Defender` (`18,750` C, DEF 50, DR 40%), `Providence Healer` (`15,000` C, DEF 30, DR 20%).
- **Summon (`summonItems: ["Profaned Core"]`, non-consumable):**
  - Dropped `100%` by Profaned Guardians (not craftable).
  - `shortSpawn`: "Use Profaned Core in Hallow or Underworld"
  - `methods`: ["Use the non-consumable Profaned Core inside The Hallow or The Underworld. Nighttime fight inflicts Nightwither instead of Holy Flames. Both `Elysian Aegis` and `Elysian Wings` drop at 100% regardless of biome."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed + bonus):* `Burning Revelation` (**Melee**), `Holy Collider` (**True melee**), `Blissful Bombardier` (**Ranged**), `Telluric Glare` (**Ranged**), `Purge Guzzler` (**Magic**), `Dazzling Stabber Staff` (**Summon**), `Molten Amputator` (**Rogue**) — `25% / 33.33%` each; `Pristine Fury` (**Ranged**, `10%`)
  - *Accessories / Wings:* **`Elysian Aegis`** (`100%`), **`Elysian Wings`** (`100%`), **`Profaned Soul Crystal`** (`100%` Expert+ only when defeated using only the `Profaned Soul Artifact` in singleplayer), **`Divine Providence`** (Treasure Bag `100%` Expert+ — Accessory, KB immunity + active parry crystal shield, `rainbow` rarity, `30g` sell)
  - *Key / Materials:* **`Mark of Providence`** (`100%` — also craftable), **`Divine Geode`** (`50–60 / 60–70`, `+75–90` enraged, `100%`), `Unholy Essence` (`30–40 / 40–50`, `100%`), `Supreme Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Providence Mask` (`14.29%`), `Providence Trophy` (`10%`), `Providence, the Profaned Goddess (Lore)` (`100%` first kill), `Providence Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Generates **`Uelibloom Ore`** in Mud Blocks throughout the Jungle/world.
  - Buffs **Brimstone Crag** enemies; they begin dropping **`Bloodstone`**.
  - Scryllars begin dropping `Guidelight of Oblivion`.
  - **Ravager** permanently buffs (4× HP) and begins dropping **`Necromantic Geodes`** + **`Bloodflare Cores`**.
  - **`Bloodfin`** fish becomes catchable in the Brimstone Crag.

---

#### `Ceaseless Void` (`order: 54`, `tier: "Post-ML"`, `hm: 2`, `bcValue: 19.6`)
- **Meta:** `mod: "calamity"`, `img: "Ceaseless_Void.png"`, `biome: "Dungeon"`, `time: "Anytime"`, `prereq: "Mark of Providence"`, `enrage: "Despawns on Surface"`, `bag: "Treasure Bag (Ceaseless Void)"`, `relic: "Ceaseless Void Relic"`, `trophy: "Ceaseless Void Trophy"`, `mask: "Ceaseless Void Mask"`, `loreItem: "Ceaseless Void (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `50,000 / 80,000 / 124,800 / 102,000 / 159,120` (invulnerable while Dark Energies live)
  - `dmg`: `180/360/—/540` Contact (DefDmg); `120/240/—/360` Dark Energy / Portal
  - `def`: `0` | `dr`: `50%`
- **Resistances:** Dark Energies take `50%` from true melee & Galactus Blade; `60%` Pristine Fury alt-fire & Stellar Torus Staff.
- **Parts:** `Dark Energy` — HP `6,000 / 12,000 / — / 13,500`, DMG `120/240/—/360` (DefDmg), DEF `50`
- **Summon (`summonItems: ["Mark of Providence"]`, non-consumable):**
  - Recipe: `3 Luminite Bar + 40 Unholy Essence + 5 Solar Fragment` @ **Mythril / Orichalcum Anvil** (also 100% from Providence).
  - `shortSpawn`: "Use Mark of Providence in the Dungeon"
  - `methods`: ["Use the non-consumable Mark of Providence inside the Dungeon (Forsaken Archive arena recommended)."]
- **Complete Drop Table:**
  - *Weapons:* `Mirror Blade` (**True melee**, `25% / 33.33%`), `Void Concentration Staff` (**Summon**, `25% / 33.33%`)
  - *Accessories:* **`The Evolution`** (Treasure Bag `100%` Expert+)
  - *Vanity:* `Ancient God Slayer` armor set (`5%` full set)
  - *Materials:* **`Dark Plasma`** (`10–12 / 12–16`, `100%`), `Super Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Ceaseless Void Mask` (`14.29%`), `Ceaseless Void Trophy` (`10%`), `Ceaseless Void (Lore)` (`100%` first kill), `Ceaseless Void Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:** Grants `Dark Plasma` for `Cosmic Worm` (DoG summon).

---

#### `Storm Weaver` (`order: 55`, `tier: "Post-ML"`, `hm: 2`, `bcValue: 19.61`)
- **Meta:** `mod: "calamity"`, `img: "Storm_Weaver_(Naked).png"`, `biome: "Space"`, `time: "Anytime (causes rain)"`, `prereq: "Mark of Providence"`, `enrage: "Armored phase takes negligible dmg except Tail"`, `bag: "Treasure Bag (Storm Weaver)"`, `relic: "Storm Weaver Relic"`, `trophy: "Storm Weaver Trophy"`, `mask: "Storm Weaver Mask"`, `loreItem: "Storm Weaver (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `825,000 / 1,320,000 / — / 1,683,000` (Phase 2 Unarmored starts at 90%: `742,500` C)
  - `def`: Armored `150` Head/Body, `0` Tail (`DR 99.99%` Head/Body); Unarmored `20 / 30 / 40` (`DR 20% / 30% / 40%`)
  - `dmg`: `180/360/—/540` Head (DefDmg); `128/256/—/384` Lightning / Frost Wave (DefDmg); `144/288/—/432` Tornado
- **Resistances:** Takes `50%` from Last Prism, Legion of Celestia, Pristine Fury alt-fire, Tactician's Trump Card explosions, true melee; `60%` Devil's Sunrise slashes; `65%` Event Horizon.
- **Summon (`summonItems: ["Mark of Providence"]`, non-consumable):**
  - `shortSpawn`: "Use Mark of Providence in Space"
  - `methods`: ["Use the non-consumable Mark of Providence in the Space layer (causes rain)."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed + bonus):* `Skytide Dragoon` (**Melee**), `The Storm` (**Ranged**), `Volterion` (**Magic**) — `25% / 33.33%` each; `Little Light` (pet, `10% / 12.5%`)
  - *Accessories:* **`Arc Flash Ring`** (Treasure Bag `100%` Expert+)
  - *Vanity:* `Ancient God Slayer` armor set (`5%` full set)
  - *Materials:* **`Armored Shell`** (`10–12 / 12–16`, `100%`), `Super Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Storm Weaver Mask` (`14.29%`), `Storm Weaver Trophy` (`10%`), `Storm Weaver (Lore)` (`100%` first kill), `Storm Weaver Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:** Grants `Armored Shell` for `Cosmic Worm` (DoG summon).

---

#### `Signus` (`order: 56`, `tier: "Post-ML"`, `hm: 2`, `bcValue: 19.62`)
- **Meta:** `mod: "calamity"`, `img: "Signus.png"`, `biome: "The Underworld"`, `time: "Anytime"`, `prereq: "Mark of Providence"`, `enrage: "None"`, `bag: "Treasure Bag (Signus)"`, `relic: "Signus Relic"`, `trophy: "Signus Trophy"`, `mask: "Signus Mask"`, `loreItem: "Signus (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `250,000 / 400,000 / 600,000 / 510,000 / 765,000`
  - `dmg`: `160/320/—/480` Contact (DefDmg); `120/240/—/360` Homing Scythe / Essence Dust
  - `def`: `60` | `dr`: `0%`
- **Parts:** `Cosmic Lantern` (HP `3`, DMG `120/240/—/360`, DEF `50`), `Cosmic Mine` (HP `4,800/9,600/—/10,800`, DMG `280` Rev / `420` D DefDmg)
- **Summon (`summonItems: ["Mark of Providence"]`, non-consumable):**
  - `shortSpawn`: "Use Mark of Providence in The Underworld"
  - `methods`: ["Use the non-consumable Mark of Providence anywhere in The Underworld."]
- **Complete Drop Table:**
  - *Weapons:* `Cosmilamp` (**Summon**, `25% / 33.33%`), `Cosmic Kunai` (**Rogue**, `25% / 33.33%`)
  - *Accessories:* **`Spectral Veil`** (Treasure Bag `100%` Expert+)
  - *Vanity:* `Ancient God Slayer` armor set (`5%` full set)
  - *Materials:* **`Twisting Nether`** (`10–12 / 12–16`, `100%`), `Super Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Signus Mask` (`14.29%`), `Signus Trophy` (`10%`), `Signus (Lore)` (`100%` first kill), `Signus Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:** Grants `Twisting Nether` for `Cosmic Worm` (DoG summon).

---

#### `Polterghast` (`order: 57`, `tier: "Post-ML"`, `hm: 2`, `bcValue: 20.0`)
- **Meta:** `mod: "calamity"`, `img: "Polterghast.png"`, `biome: "Dungeon"`, `time: "Anytime"`, `prereq: "Moon Lord (Phantom Spirits)"`, `enrage: "Despawns on Surface; faster in big arenas"`, `bag: "Treasure Bag (Polterghast)"`, `relic: "Polterghast Relic"`, `trophy: "Polterghast Trophy"`, `mask: "Polterghast Mask"`, `loreItem: "Polterghast (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `280,000 / 448,000 / 672,000 / 571,200 / 856,800` (P2 @ 50–65%; P3 @ 20–35%)
  - `dmg`: `120→150→168` C Contact (`240→300→336` E, `360→450→504` M, DefDmg); `120–140` C Phantom Shot/Blast
  - `def`: `90 (P1) → 72 (P2) → 45 (P3)` | `dr`: `20%`
- **Parts:** `Polterghast Hook` (HP `50,000`, DEF `50`), `Polterghast (Clone)` (HP `62.5k/100k/120k/150k/180k`, DEF `45`, DR `10%`), `Phantom` (HP `20k/40k/60k`, DEF `45`, DR `10%`)
- **Summon (`summonItems: ["Necroplasmic Beacon"]`, non-consumable):**
  - First kill natural: Slay **30 Phantom Spirits** in the post-Moon Lord Dungeon (messages at 10 & 20 kills).
  - Recipe: `25 Any Wood + 50 Necroplasm` @ **Mythril / Orichalcum Anvil** (only way to re-summon after first kill).
  - `shortSpawn`: "Kill 30 Phantom Spirits (1st kill) or use Necroplasmic Beacon in Dungeon"
  - `methods`: ["Kill 30 Phantom Spirits in the post-Moon Lord Dungeon (first kill only).", "Use the non-consumable Necroplasmic Beacon inside the Dungeon."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed):* `Banshee Hook` (**Melee**), `Terror Blade` (**Melee**), `Daemon's Flame` (**Ranged**), `Fate's Reveal` (**Magic**), `Ghastly Visage` (**Magic**), `Ethereal Subjugator` (**Summon**), `Ghoulish Gouger` (**Rogue**) — `25% / 33.33%` each
  - *Accessories / Rev+:* **`Affliction`** (Treasure Bag `100%` Expert+), **`Ectoheart`** (Treasure Bag `100%` Rev/Expert — +20% Adrenaline DMG / +5% DR permanent upgrade)
  - *Materials:* **`Ruinous Soul`** (`20–25 / 25–30`, `100%`), **`Necroplasm`** (`30–40 / 40–50`, `100%`), `Super Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Polterghast Mask` (`14.29%`), `Polterghast Trophy` (`10%`), `Polterghast (Lore)` (`100%` first kill), `Polterghast Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Disturbs **Abyss Layer 4** (*"The abyssal spirits have been disturbed."*): Reaper Shark → `Reaper Tooth`, `Valediction`, `Deep Sea Dumbbell`; Eidolon Wyrm → `Eidolic Wail`, `Void Edge`, `Eidolon Staff`; Colossal Squid → `Calamari's Lament`; Bobbit Worm → `Bobbit Hook`.
  - Unlocks **Acid Rain Tier 3** (*"The souls released stir the acidic storms..."*) → enables `Mauler`, `Nuclear Terror`, buffed `Cragmaw Mire`, and **`The Old Duke`**.
  - **Cyborg** begins selling `Lion Heart`.

---

#### `The Old Duke` (`order: 61`, `tier: "Post-ML"`, `hm: 2`, `bcValue: 20.5`)
- **Meta:** `mod: "calamity"`, `img: "The_Old_Duke.png"`, `biome: "Sulphurous Sea"`, `time: "Anytime"`, `prereq: "Polterghast (Acid Rain T3) or Moon Lord (Bloodworm)"`, `enrage: "Outside Sulphurous Sea"`, `bag: "Treasure Bag (The Old Duke)"`, `relic: "Old Duke Relic"`, `trophy: "Old Duke Trophy"`, `mask: "Old Duke Mask"`, `loreItem: "The Old Duke (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: `400,000 / 640,000 / 960,000 / 816,000 / 1,224,000`
  - `dmg`: `140→154→168` C Contact (`280→308→336` E, `420→462→504` M, DefDmg); `110/220/—/330` Gore; `210/420/—/630` Vortex (DefDmg)
  - `def`: `90 (P1) → 70 (P2) → 50 (P3) → 0 (exhausted)` | `dr`: `50% (attacking) / 0% (exhausted)`
- **Resistances:** Takes `80%` damage from `Time Bolt`.
- **Parts:** `Sulphurous Sharkron` (HP `8k/16k/—/24k`, DEF `100`), `Tooth Ball` (HP `5k/10k/—/15k`, DEF `0`)
- **Summon (`summonItems: ["Bloodworm"]`, consumable bait; or Acid Rain Tier 3):**
  - `shortSpawn`: "Complete post-Polterghast Acid Rain, or fish with Bloodworm in Sulphurous Sea"
  - `methods`: ["Finish Tier 3 Acid Rain (post-Polterghast); The Old Duke spawns from a sulphurous tornado.", "Fish in the Sulphurous Sea using a Bloodworm bait (caught in Sulphurous Sea post-ML; sold by Sea King post-kill for 1 Platinum)."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed + bonus):* `Mutated Truffle` (**Summon**), `Insidious Impaler` (**Melee**), `Fetid Emesis` (**Ranged**), `Septic Skewer` (**Ranged**), `Vitriolic Viper` (**Magic**), `Cadaverous Carrion` (**Summon**), `Toxicant Twister` (**Rogue**) — `25% / 33.33%` each; **`The Old Reaper`** (**Rogue**, `10%`)
  - *Accessories:* **`Old Duke's Scales`** (Treasure Bag `100%` Expert+)
  - *Consumables / Furniture:* `Elden Diorama` (`10%`), `Super Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Old Duke Mask` (`14.29%`), `Old Duke Trophy` (`10%`), `The Old Duke (Lore)` (`100%` first kill), `Old Duke Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - **Sea King** begins selling **`Bloodworm`**s for `1 Platinum` *(v2.1.0+; `Bosses.wiki` table still cites legacy `2p`)*.

---

#### `The Devourer of Gods` (`order: 62`, `tier: "Post-ML"`, `hm: 2`, `bcValue: 21.0`)
- **Meta:** `mod: "calamity"`, `img: "The_Devourer_of_Gods.png"`, `biome: "Any"`, `time: "Anytime"`, `prereq: "Polterghast / Ceaseless Void + Storm Weaver + Signus"`, `enrage: "None (inflicts Extreme Gravity)"`, `bag: "Treasure Bag (The Devourer of Gods)"`, `relic: "Devourer of Gods Relic"`, `trophy: "Devourer of Gods Trophy"`, `mask: "Devourer of Gods Mask"`, `loreItem: "The Devourer of Gods (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: **`750,000 / 1,200,000 / 1,440,000 / 1,530,000 / 1,836,000`** (Final Phase begins at 65% HP: `487,500 / 780,000 / 936,000 / 994,500 / 1,193,400`)
  - `dmg` (P1 / Final): Head `235 → 250/500/—/750` (DefDmg); Body `120 → 120/240/—/360`; Tail `100 → 100/200/—/300`; Laser Wall `150` / Purple `170/340/—/510`; Fireball `110 → 120/240/—/360`
  - `def`: `50 (Head/Tail) · 70 (Body)` | `dr`: `0% (Head/Tail) · 92.5% (Body)`
- **Resistances:** `35%` Wave Pounder; `40%` Corinth Prime Grenades; `65%` Sulphuric Acid Cannon explosions; `80%` Valediction Typhoons; **`115%` Time Bolt stealth strikes**.
- **Summon (`summonItems: ["Cosmic Worm"]`, non-consumable):**
  - Recipe A: `1 Armored Shell + 1 Twisting Nether + 1 Dark Plasma` @ **Mythril / Orichalcum Anvil**.
  - Recipe B (alt pre-Providence/Post-Polter): `40 Luminite Bar + 10 each Lunar Fragment + 10 Meld Blob + 40 Necroplasm` @ **Mythril / Orichalcum Anvil**.
  - `shortSpawn`: "Use Cosmic Worm anywhere anytime"
  - `methods`: ["Use the non-consumable Cosmic Worm in any biome at any time."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed + bonus):* `Maw of Infinity` (**Melee**), `The Obliterator` (**Melee**), `Thread of Eradication` (**Ranged**), `Hyperdeath Rift Scepter` (**Magic**), `Void Eater Marionette` (**Summon**), `Dimension-Tearing Disk` (**Rogue**) — `25% / 33.33%` each; **`Cosmic Discharge`** (**Melee**, `10%`)
  - *Accessories / Vanity / Rev+:* **`Nebulous Core`** (Treasure Bag `100%` Expert+), **`Cosmic Plushie`** (pet, Treasure Bag `100%` **Death Mode + Hardcore character only**)
  - *Materials:* **`Cosmilite Bar`** (`65–80 / 75–90`, `100%`), `Cosmilite Brick` (`155–265 / 205–335`, `100%`), `Omega Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Devourer of Gods Mask` (`14.29%`), `Devourer of Gods Trophy` (`10%`), `The Devourer of Gods (Lore)` (`100%` first kill), `Devourer of Gods Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Buffs **Pumpkin Moon** (`3.5×` HP, **`Nightmare Fuel`**), **Frost Moon** (`2.5×` HP, **`Endothermic Energy`**), and **Solar Eclipse** (`5×` HP, **`Darksun Fragment`**) → enables **`Ascendant Spirit Essence`**.
  - Unlocks **`Cosmic Anvil`** crafting tier.
  - **`Murasama`** can now be swung!
  - **Bandit** sells `Venerated Locket`; **Clothier** sells 5 Legacy vanity headpieces; **Princess** sells `Music Box (Devourer of Gods - Eulogy)`.

---

#### `Yharon, Dragon of Rebirth` (`order: 63`, `tier: "Endgame"`, `hm: 2`, `bcValue: 22.0`)
- **Meta:** `mod: "calamity"`, `img: "Yharon,_Dragon_of_Rebirth.png"`, `biome: "Any (spawns fire walls)"`, `time: "Anytime"`, `prereq: "Dragonfolly (Effulgent Feather) — intended post-DoG"`, `enrage: "Outside fire walls"`, `bag: "Treasure Cache (Yharon)"`, `relic: "Yharon Relic"`, `trophy: "Yharon Trophy"`, `mask: "Yharon Mask"`, `loreItem: "Yharon, Resplendent Phoenix (Lore)"`
- **Stats (C / E / Rev / M / D):**
  - `hp`: **`1,000,000 / 1,600,000 / 2,496,000 / 2,040,000 / 3,182,400`**
  - `dmg`: `210/420/—/630` Charge (DefDmg); `132/264/—/396` Flare Bomb/Dust/Fireball; `170/340/—/510` Flarenado/Infernado (DefDmg); `250/500/—/750` Border Pillar
  - `def`: `90` | `dr`: `0%`
- **Resistances:** Takes `85%` damage from `The Old Reaper` stealth strike rain and `Time Bolt`.
- **Summon (`summonItems: ["Blessed Phoenix Egg"]`, non-consumable):**
  - Recipe: `10 Life Alloy + 15 Effulgent Feather` @ **Mythril / Orichalcum Anvil**.
  - `shortSpawn`: "Use Blessed Phoenix Egg anywhere anytime"
  - `methods`: ["Use the non-consumable Blessed Phoenix Egg in any biome at any time. Stay inside the summoned fire wall arena."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed + bonus):* `Dragon Rage` (**True melee**), `The Burning Sky` (**Melee**), `Chicken Cannon` (**Ranged**), `Dragon's Breath` (**Ranged**), `Phoenix Flame Barrage` (**Magic**), `Yharon's Kindle Staff` (**Summon**), `The Final Dawn` (**Rogue**), `Wrathwing` (**Rogue**) — `25% / 33.33%` each; **`Yharim's Crystal`** (**Magic**, `10%`)
  - *Wings / Accessories / Pets:* **`Wings of Rebirth`** (`100%`), **`Yharim's Gift`** (Treasure Cache `100%` Expert+), `Forgotten Dragon Egg` (`10%`, pet), `McNuggets` (`10%`, pet), `Fox Drive` (pet, Treasure Cache `100%` Expert+)
  - *Materials:* **`Yharon Soul Fragment`** (`35–40 / 40–50`, `100%`), `Omega Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Yharon Mask` (`14.29%`), `Yharon Trophy` (`10%`), `Yharon, Resplendent Phoenix (Lore)` (`100%` first kill), `Yharon Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Generates **`Auric Ore`** in the Cavern layer (unlocks `Auric Bar`, `Auric Tesla armor`, `Sacred Strawberry`).
  - **Lilies of Finality** appear in the Brimstone Crags.
  - **Bandit** begins selling `Dragon Scales`; **Princess** sells `Music Box (Interlude 3)`.
  - Plays *"Catastrophes before the calamity"* after first defeat.

---

#### `Exo Mechs` (`order: 64`, `tier: "Endgame"`, `hm: 2`, `bcValue: 22.99`)
- **Meta:** `mod: "calamity"`, `img: "Exo_Mechs.png"`, `biome: "Any"`, `time: "Anytime"`, `prereq: "Yharon + Fully upgraded Codebreaker (Auric Quantum Cooling Cell)"`, `enrage: "None (multi-boss; choose starting mech)"`, `bag: "Treasure Box (Exo Mechs)"`, `relic: "Draedon Relic"`, `trophy: ["Ares Trophy", "Artemis Trophy", "Apollo Trophy", "Thanatos Trophy"]`, `mask: ["Draedon Mask", "Ares Mask", "Artemis Mask", "Apollo Mask", "Thanatos Mask"]`, `loreItem: ["The Exo Mechanical Trio (Lore)", "Cynosure (Lore)"]`
- **Stats (C / E / Rev / M / D):**
  - `hp`: **`2,800,000 / 4,480,000 / 6,624,000 / 5,712,000 / 8,445,600`** (Total: Ares + Artemis + Apollo + Thanatos)
- **Parts (All 4 Mechs + Ares' 4 Cannons):**
  - **`XF-09 Ares` (Body)** — HP `1,000,000 / 1,600,000 / 2,392,000 / 2,040,000 / 3,049,800`, DMG `210` Exo Overload Beam (DefDmg), DEF `100`, DR `35%`
    - *Gauss Nuke* (`270` DefDmg / `140` spark) · *Laser Cannon* (`210` Exothermal / `160` Red Pulse) · *Plasma Cannon* (`160` Blast / `140` Bolt) · *Tesla Cannon* (`160/320/—/480` Sphere)
  - **`XS-01 Artemis` (Twin 1)** — HP `1,000,000 / 1,600,000 / 2,392,000 / 2,040,000 / 3,049,800` (P2 @ 60%: `600k` C), DMG `190` Charge / `160` Pulse / `210` Exothermal Beam (DefDmg), DEF `100`, DR `25%`
  - **`XS-03 Apollo` (Twin 2)** — HP `1,000,000 / 1,600,000 / 2,392,000 / 2,040,000 / 3,049,800` (P2 @ 60%: `600k` C), DMG `240` Charge Combo / `190` Rocket / `160` Blast (DefDmg), DEF `100`, DR `25%`
  - **`XM-05 Thanatos` (Worm)** — HP `800,000 / 1,280,000 / 1,840,000 / 1,632,000 / 2,346,000`, DMG `240` Head / `270` Gamma Beam (DefDmg) / `160` Pulse Laser, DEF `100`, DR `99.99%` (closed) / `10%` (open)
- **Resistances:**
  - *Ares:* `65%` Devil's Devastation slash; `70%` Dynamic Pursuer; `75%` Aetherflux Cannon; `20%` Ark of the Cosmos spin throw, Dragon Rage projectiles, Rancor, Yharim's Crystal, Zenith.
  - *Thanatos:* `35%` Stellar Torus Staff, Final Dawn lunge, true melee; `40%` Dynamic Pursuer; `50%` Chicken Cannon, Rancor, Vehemence skulls, Yharim's Crystal; `55%` Wrathwing stealth fireballs; `60%` Omicron beams; `65%` Prismatic Breaker deathray; `70%` Dragon Scales, The Wand tornadoes; `75%` Ark of the Cosmos spin throw, Dragon Rage projectiles, Gael's Greatsword big skulls, Zenith; `80%` Lilies of Finality, Mirror of Kalandra, Voltaic Climax, Void Vortex; `85%` Final Dawn flames, Gruesome Eminence, Ultima rays.
- **Summon (`summonItems: ["The Codebreaker"]`, reusable station):**
  - Upgrade Codebreaker with **Decryption Computer** + **Auric Quantum Cooling Cell**, right-click → **`Contact`**. Choose which Exo Mech spawns first.
  - `shortSpawn`: "Right-click fully upgraded Codebreaker and select 'Contact'"
  - `methods`: ["Construct The Codebreaker with Decryption Computer + Auric Quantum Cooling Cell (requires Auric Bars post-Yharon), press 'Contact', and pick the first Exo Mech."]
- **Complete Drop Table:**
  - *Guaranteed Shared:* **`Exo Prism`** (`25–30 / 30–40`, `100%`), **`Exo Box`** (`100%`, mount), **`Draedon's Heart`** (Treasure Box `100%` Expert+), **`Exo Armaments Kit`** (`25%` Rev/Master), `Omega Healing Potion` (`5–15` from last mech, `100%`), `Draedon Mask` (`28.57%`)
  - *If **Ares** defeated last (100% each):* `Photon Ripper` (**Melee**), `The Jailor` (**Ranged**), `Ares' Exoskeleton` (**Summon**), `Ares Trophy` (`100%`), `Ares Mask` (`28.57%`)
  - *If **Artemis & Apollo** defeated last (100% each):* `Surge Driver` (**Ranged**), `The Atom Splitter` (**Rogue**), `Artemis Trophy` + `Apollo Trophy` (`100%`), `Artemis Mask` + `Apollo Mask` (`28.57%`)
  - *If **Thanatos** defeated last (100% each):* `Spine of Thanatos` (**Melee**), `Atlas Munitions Beacon` (**Summon**), `Refraction Rotor` (**Rogue**), `Thanatos Trophy` (`100%`), `Thanatos Mask` (`28.57%`)
  - *Collectibles:* `The Exo Mechanical Trio (Lore)` + `Cynosure (Lore)` (`100%` first kill), `Draedon Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - Enables **`Communicate`** option on The Codebreaker for Draedon lore dialogue.
  - Supplies **`Exo Prism`**s for **`Shadowspec Bar`** & **`Miracle Matter`** weapons.

---

#### `Supreme Witch, Calamitas` (`order: 65`, `tier: "Endgame"`, `hm: 2`, `bcValue: 23.0`)
- **Meta:** `mod: "calamity"`, `img: "Supreme_Witch,_Calamitas_Hooded.png"`, `biome: "Any (spawns 159×159 Brimstone Arena; 127×127 Death)"`, `time: "Anytime"`, `prereq: "Yharon (Auric Bar for Altar of the Accursed)"`, `enrage: "Leaving Brimstone Arena"`, `bag: "Treasure Coffer (Calamitas)"`, `relic: "Calamitas Relic"`, `trophy: ["Calamitas Trophy", "Supreme Catastrophe Trophy", "Supreme Cataclysm Trophy"]`, `mask: null`, `loreItem: ["Calamitas (Lore)", "Cynosure (Lore)"]`
- **Stats (C / E / Rev / M / D):**
  - `hp`: **`750,000 / 1,200,000 / 1,840,000 / 1,530,000 / 2,346,000`** (Phase 2 @ 45%: `337,500 / 540,000 / — / 688,500`)
  - `dmg`: `210/420/—/630` Charge & Gigablast (DefDmg); `190/380/—/570` Fireblast/Hellblast (DefDmg); `160/320/—/480` Dart; `170/340/—/510` Flame Skull (DefDmg); `4–14/frame` Whispering Maelstrom
  - `def`: `100` | `dr`: `25%`
- **Parts:** `Catastrophe` (HP `138k/276k/—/414k`, DEF `80`, DR `25%`, Trophy `10%`), `Cataclysm` (HP `138k/276k/—/414k`, DEF `80`, DR `25%`, Trophy `10%`)
- **Resistances:** Brimstone Hearts take `66%` from `Celestus` mini scythes.
- **Summon (`summonItems: ["Ashes of Calamity", "Ceremonial Urn"]`):**
  - First kill (consumable): Right-click **`Altar of the Accursed`** with **`Ashes of Calamity`**.
  - Rematch (non-consumable): **`Ceremonial Urn`** (`5 Ashes of Annihilation + 15 Ashes of Calamity` @ **Altar of the Accursed**).
  - `shortSpawn`: "Use Ashes of Calamity or Ceremonial Urn at Altar of the Accursed"
  - `methods`: ["Interact with the Altar of the Accursed holding Ashes of Calamity (consumed) or the non-consumable Ceremonial Urn (post-first kill)."]
- **Complete Drop Table:**
  - *Weapons (≥1 guaranteed + Death exclusives):* `Violence` (**Melee**), `Condemnation` (**Ranged**), `Heresy` (**Magic**), `Vehemence` (**Magic**), `Perdition` (**Summon**), `Vigilance` (**Summon**), `Sacrifice` (**Rogue**) — `25% / 33.33%` each; **`Gael's Greatsword`** (**Melee**, `100%` **Death Mode–exclusive**); **`Levi`** (pet summon, rarity `15`, `100%` **Death Mode–exclusive**)
  - *Accessories:* **`Calamity`** (Treasure Coffer `100%` Expert+), **`Brimstone Jewel`** (Treasure Coffer `100%` Expert+)
  - *Vanity:* `Ashen Horns` + `Calamitous Hood` + `Calamitous Robes` + `Calamitous Boots` (`14.29%` full set)
  - *Materials:* **`Ashes of Annihilation`** (`25–30 / 30–40`, `100%`), `Omega Healing Potion` (`5–15`, `100%`)
  - *Collectibles:* `Calamitas Trophy` (`10%`), `Calamitas (Lore)` + `Cynosure (Lore)` (`100%` first kill), `Calamitas Relic` (`100%` Master/Rev), `Thank You` (`1%`)
- **First-Kill World Unlocks:**
  - **Spawns `Brimstone Witch` (Calamitas) Town NPC**, unlocking the **Weapon Enchantment** & Exhumation system!
  - Plays *"Stained, Brutal Calamity (Acceptance)"* after first defeat. Rematches spawn her unhooded with new dialogue.
  - Supplies **`Ashes of Annihilation`** for **`Shadowspec Bar`** & **`Demonshade armor`**.

---

### 2.4 Hidden Bosses (4) & Official Mini-Bosses (5)

#### Hidden Bosses (4)

| # | Name | Trigger / Biome | HP (C / E / Rev / M / D) | Key Stats | Key Drops |
| ---: | :--- | :--- | :--- | :--- | :--- |
| 66 | **`Primordial Wyrm`** | Inflict **Chaos State** (Rod of Discord / Normality Relocator / Return Portal) inside **Abyss** (anywhere in *Get fixed boi*); or 1% w/ Trusty Old Rod in Sulphurous Sea | `2,500,000 / 4,000,000 / 4,800,000 / 6,000,000 / 7,200,000` | Head `300/600/—/900` DefDmg, DEF `100`, DR `40%`; Body `0` Def/`0` DR | **`Halibut Cannon`** (**Ranged**, `100%`), `Eidolic Wail` (**Magic**, `100%`), `Grand Dad` (**True melee**, `100%`), `Abyss Shell Fossil` (`100%`), `Voidstone` (`80–100`), `Lumenyl` (`50–108 / 65–135`), `Ectoplasm` (`21–32`), `Omega Healing Potion` (`5–15`) |
| 67 | **`XB-∞ Hekate`** *(Get fixed boi)* | Insert **`Bloody Vein`** into Codebreaker & press **`Evoke`** | `3,460,000 / 5,536,000 / 6,624,000 / 8,304,000` (total) | Buffed Ares (`1.25M` C) + Artemis/Apollo (`1.25M` C each) + Thanatos (`960k` C) | Full Exo Mechs loot pool (`Exo Prism` 25–30/30–40, `Draedon's Heart`, `Exo Box`, `Broken Water Filter`, `Lava Chicken Broth`, Ares/Artemis/Apollo/Thanatos weapons & masks) |
| 68 | **`Supreme Ultramage, Permafrost`** *(Get fixed boi; replaced Cirrus in v2.0.5)* | Use **`Delicious Meat`** at **Altar of the Accursed** | `960,000 / 1,536,000 / 1,840,000 / 2,304,000` | DEF `100`, DR `25%`, `Absolute Zero` `7,450` dmg | Full SCal loot pool (`Ashes of Annihilation`, 7 weapons, `Calamity`, `Brimstone Jewel`) + **`Coldheart Icicle`** (`100%`) + **`Slurper Pole`** (`100%`) |
| 69 | **`THE LORDE`** *(Get fixed boi)* | `1/42` from Bohldohr in Jungle Temple, or use **`NO`** (dropped post-Exo/SCal) | `2,500,000 / — / — / 3,750,000` | DMG `69 / — / — / 102`, DEF `100` | **`Suspicious Looking NO U`** (`100%`) |

#### Official Calamity Mini-Bosses (5)

| # | Name | Biome / Event | Spawn Trigger | HP (C / E / Rev / M / D) | DEF / DR | Key Drops (excl. Relics/Trophies) |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 3 | **`Giant Clam`** | Sunken Sea | Post-Desert Scourge (natural) | PHM: `1,250 / 2,500 / — / 2,810`<br>HM: `7,500 / 15,000 / — / 16,875` | `9999` closed; `10` (PHM) / `35` (HM) open | `Navystone` (30–40), `Mollusk Husk` (25–30), Pearls (W/B/P), `Amidias' Pendant` (33.33%), `Giant Pearl` (33.33%), **HM Weapons (25% ea):** `Poseidon` (**Magic**), `Clamor Rifle` (**Ranged**), `Shellfish Staff` (**Summon**), `Clam Crusher` (**Melee**). *Unlocks `Sea King` NPC on 1st kill.* |
| 29 | **`Great Sand Shark`** | Desert (Sandstorm) | Post-Plantera: **`Sandstorm's Core`** (`3 Forbidden Fragment + 1 Core of Calamity` @ Mythril Anvil) or 10 Sand Sharks | `9,200 / 14,720 / 17,600 / 22,080` | `40` / `0%` | `Grand Scale` (`100%`, +1 33.33% Exp), `Forbidden Fragment` (`100%`), `Light Shard` (`50%`), `Dark Shard` (`50%`) |
| 58 | **`Cragmaw Mire`** | Acid Rain (T2 & T3) | Post-Aquatic Scourge (T2) / Post-Polterghast (T3) | T2: `4,000 / 6,400`<br>T3: `80,630 / 129,008` | `25` (T2) / `80` (T3) | `Spent Fuel Container` (`100%`), `Nuclear Fuel Rod` (`100%`) |
| 59 | **`Mauler`** | Acid Rain (T3) | Post-Polterghast | `90,000 / 144,000 / — / 216,000` | `50` / `0%` | `Shark Fin` (2–4, `100%`), **`Sulphuric Acid Cannon`** (**Ranged**, `33.33%`) |
| 60 | **`Nuclear Terror`** | Acid Rain (T3) | Post-Polterghast | `90,000 / 144,000` | `50` / `30%` | **`Phosphorescent Gauntlet`** (**True melee**, `33.33%`), **`Gamma Heart`** (`33.33%`) |

*(Notable Mini-Boss-Tier Rare Enemies cross-referenced to `04-world-npcs-events-bestiary.md`: `Cnidrion` [Desert, PHM], `Earth Elemental` [Cavern, HM], `Cloud Elemental` [Space/Rain, HM], `Colossal Squid` [Abyss L3–4, Post-ML], `Reaper Shark` [Abyss L4, Post-ML], `Eidolon Wyrm` [Abyss L3–4, Post-ML]. Note: `Armored Digger` is historical/removed in v2.2.4.)*

---

## 3. Vanilla Boss Reworks & Calamity Additions (All 34 Vanilla Entries)

### 3.1 Hardmode Ore & Mechanical Boss Progression Rework
*(Default-on config: `Early Hardmode Progression Rework`)*

| Trigger | World / Ore / Stat Effect |
| :--- | :--- |
| **Wall of Flesh** defeated | Immediately spawns **Cobalt + Palladium Ore**; enables natural Mech spawns & Pirate Invasions. **Altars no longer spawn ore** — breaking one drops **4 Souls of Night**. **1st Mech boss** has **−20% (C/E) / −10% (M/Rev+)** base HP & DMG. |
| **1st Mechanical Boss** defeated | Immediately spawns **Mythril + Orichalcum Ore**. **2nd Mech boss** has **−10% (C/E) / −5% (M/Rev+)** base HP & DMG. |
| **2nd Mechanical Boss** defeated | Immediately spawns **Adamantite + Titanium Ore** (also unlocks mining **Cryonic Ore** if Cryogen defeated). **3rd Mech boss** has **100%** base HP & DMG. |
| **3rd Mechanical Boss** defeated | Immediately spawns **Hallowed Ore** in the Underground Hallow. **All Mech bosses** now drop **Hallowed Bars**. |

### 3.2 Vanilla Non-Linearity & Boss Summon Changes
- **Changed to Non-Consumable:** `Slime Crown`, `Suspicious Looking Eye`, `Worm Food`, `Bloody Spine`, `Abeemination`, `Deer Thing`, `Gelatin Crystal`, `Mechanical Eye`, `Mechanical Worm`, `Mechanical Skull`, `Celestial Sigil`.
- **New Calamity Summons for Vanilla Bosses:**
  - **`Portabulb`** (Plantera) — `20 Vernal Soil + 3 Living Shard + 5 Essence of Sunlight` @ Iron/Lead Anvil *(Plantera's Bulbs also spawn pre-Mech!)*
  - **`Eidolon Tablet`** (Lunatic Cultist) — dropped by `Eidolist` in the Abyss (spawns post-WoF or post-Calamitas Clone!).
  - **`Bloody Tear`** (Blood Moon) — `10 Blood Orb + 3 Any Copper Bar` @ Iron/Lead Anvil.
  - **`Arid Artifact`** (Sandstorm) — `50 Any Sand Block + 10 Any Adamantite Bar + 3 Ancient Cloth` @ Mythril/Orichalcum Anvil.
  - **`Martian Distress Remote`** (Martian Madness) — sold by the **Cyborg** post-Golem for **`50g`** (not craftable).
  - **`Sandstorm's Core`** (Great Sand Shark) — `3 Forbidden Fragment + 1 Core of Calamity` @ Mythril/Orichalcum Anvil.
  - **`Caustic Tear`** (Acid Rain) — `1 Sulphuric Scale` @ Water / Sink.
- **Shop-Sold Vanilla Summons:** **Sea King** sells `Truffle Worm` (`25g`, Hardmode) and `Bloodworm` (`1p`, Post-Old Duke) *(v2.1.0+ `Sea_King.wiki` prices; `Bosses.wiki` table still cites legacy `10g/2p`)*.
- **Early Access Unlocks:** `Life Fruit` grows from start of HM; 3 `Truffle Worm`s in Glowing Mushroom Shrine; `Prismatic Lacewing` spawns from start of HM; `Lihzahrd Power Cell` usable from start of HM; `Trusty Old Rod` can fish up Plantera/Golem in Pre-HM.

### 3.3 Complete Vanilla Boss Additions & Revengeance/Death AI Summary

| Boss | New Calamity Drops & Lore | Key Calamity / Revengeance / Death AI Notes |
| :--- | :--- | :--- |
| **King Slime** | `King Slime (Lore)`, `Crown Jewel` (**Acc**), `Gel` (72–100) | Jumps through blocks; contact DMG only while jumping/falling; summons firing **Ruby Jewel** at 50% HP (75% invulnerable & charges in Death); 3× larger in Death. |
| **Eye of Cthulhu** | `The Eye of Cthulhu (Lore)`, `Deathstare Rod` (**Summon**), `Teardrop Cleaver` (**True melee**) | P2 at 60% HP with 4 sub-phases, blood shot spreads, faster chain dashes & horizontal servant spawns (more frequent in Death). |
| **Eater of Worlds** | `The Eater of Worlds (Lore)`, `The Corruption (Lore)` | Brief spawn DR; 64 segments (59 in Death, spawns **4 worms**!), no segment drops, fires Vile Spit + Cursed/Shadowflame fireballs, enrages outside Underground Corruption. |
| **Brain of Cthulhu** | `The Brain of Cthulhu (Lore)`, `The Crimson (Lore)` | 2 reworked phases: Creeper lines/spins/ichor rain + stun on clear; P2 illusion swarm (wrong hit deals 50 undefended dmg + Burning Blood); 25% faster in Death. |
| **Queen Bee** | `Queen Bee (Lore)`, `Hardened Honeycomb`, `The Bee` (**Acc**) | Enrages outside Underground Jungle; speed/stingers scale at 85/70/30/10% HP; fires beehives pre-50%, diagonal charges & spreads below 50%; tighter Death timing. |
| **Skeletron** | `Skeletron (Lore)`, `Bone` (70–100) | Head immune to all debuffs; hands give head max DR & block homing; skulls at 75% (0.67s w/o hands), teleports w/ bolts; hands respawn at 33%. **Death: 4 hands!** |
| **Deerclops** | *(No new Calamity drops)* | Scales shadow hands (5–16 Rev / 7–20 Death) & ground debris; takes reduced DMG if player is too far away (opaque aura). |
| **Wall of Flesh** | `The Wall of Flesh (Lore)`, `Hermit's Box of One Hundred Medicines` (1st), `Corruption Key`, `Crimson Key`, `Carnage` (**True melee**), `Black Hawk Remote` (**Summon**), `Blast Barrel` (**Rogue**), `Meowthrower` (**Ranged**), `Rogue Emblem` | Fires homing sickles at 66%/33% (immediately + bouncing fireballs in Death), ramps speed to 41 mph (75% faster base in Death), **eyes detach at 40% in Death**. |
| **Queen Slime** | `Queen Slime (Lore)`, `Soul of Light`, `Hallowed Key` | Jumps through blocks; straight-line Regal Gel; P2 Crystal Spike slams (`V2/V3` <40% HP); Death teleports before 3–4 chained specials & slam shockwaves. |
| **The Twins** | `The Twins (Lore)`, `The Mechanical Trio (Lore)` (1st mech), `Arbalest` (**Ranged**) | 3 phases (P2 @ 70% Rev / 85% Death; P3 @ 25%/40%); Retinazer fires homing missiles, Spazmatism mixes Shadowflame + Cursed Flame; non-desync guard. |
| **The Destroyer** | `The Destroyer (Lore)`, `The Mechanical Trio (Lore)` (1st mech) | **50% piercing resistance**; 150% larger segments; red/green/cyan lasers (On Fire!/Cursed/Electrified); **flies through air <50% HP**; Death fires 3 staggered Probe lasers & all colors immediately. |
| **Skeletron Prime** | `Skeletron Prime (Lore)`, `The Mechanical Trio (Lore)` (1st mech) | Head +8 DEF/arm; won't spin while arms live; laser circles @ 40% + 10–12 homing missiles; rockets replace bombs; Prime Laser accelerates & shoots rings (24 in Death). |
| **Plantera** | `Plantera (Lore)`, `Jungle Key`, `Living Shard`, `Bloom Stone`, `Blossom Flux` (**Ranged**) | Enrages only on Surface (regens 1,259 HP/0.5s, no DMG/DEF boost); 20s seed/bulb cycle; P2 spawns **8 tentacles** (15 in Death) that detach & chase; charges w/ spore gas. |
| **Golem** | `Golem (Lore)`, `Picksaw` (1st), `Essence of Sunlight`, `Aegis Blade` (**True melee**) | All parts inflict **Armor Crunch**; free head has no contact DMG; **enrages outside Temple**; 3 strict phases (Fists → Head → Body + orbiting laser head & lingering fireballs). |
| **Duke Fishron** | `Duke Fishron (Lore)`, `Duke's Decapitator` (**Rogue**), `Briny Baron` (**Melee**) | 1s grace delay on Sharknados/Cthulhunados; P2 @ 70%, P3 invisible @ 40% (teleport-charge combo). **Death: P4 endless charges <20% HP** & invulnerable bubbles. |
| **Empress of Light** | `Empress of Light (Lore)`, **`Terraprisma`** *(drops anytime!)* | Prismatic Bolts only hurt until homing; Rainbow 1s delay; **new P3 @ 15% (30% Death)** w/ erratic movement & **Ethereal Lance V3 screen-wide walls**. |
| **Lunatic Cultist** | `Prelude (Lore)` | HP buffed to `38,400 / 48,000`; no contact DMG; homing blocked in Ritual; clones persist if hit; Daybroken 3-fireball spreads, 2–3 Ice Mists (Frozen/Chilled), Electrified lightning. |
| **Moon Lord** | `Requiem (Lore)`, **`Celestial Onion`** (+1 Acc slot!), `Utensil Poker` (**Rogue**) | True Eyes deal no contact DMG & skip deathrays in Rev+; P1 eyes keep attacking; **P2 core grants +10% dmg taken & block-piercing Phantasmal Deathray**. |

### 3.4 Vanilla Event Bosses & Upgraded Events (16 Entries)
- **Blood Moon (`Dreadnautilus`):** Drops **`Blood Moon (Lore)`**; HM Blood Moon fishing enemies inflict `Burning Blood`; all Blood Moon enemies drop **`Blood Orb`**s (brewing currency); Death boosts spawn rate `+300%` / max `+400%`.
- **Goblin Army:** New enemy drops; HM Rev+ `Goblin Sorcerer`, `Goblin Warlock`, and `Shadowflame Apparition` inflict `Shadowflame`.
- **Pirate Invasion (`Flying Dutchman`):** Pirate Deadeyes drop **`Midas Prime`** (**Rogue**).
- **Old One's Army (`Dark Mage`, `Ogre`, `Betsy`):** Right-click Eternia Crystal to skip waves & boost spawns; enemies immune to Glacial State, Temporal Sadness, Time Distortion, Webbed. Summoner 0.75× penalty disabled during OOA.
- **Solar Eclipse (`Mothron`):** Post-Calamitas Clone drops **`Solar Veil`** (Psycho/Reaper/Vampire). **Post-DoG Buff:** `5×` HP, `+30/60` DMG, drops **`Darksun Fragment`**.
- **Pumpkin Moon (`Mourning Wood`, `Pumpking`):** **Post-DoG Buff:** `3.5×` HP, `+30/60` DMG, tougher Pumpking AI, drops **`Nightmare Fuel`**.
- **Frost Moon (`Everscream`, `Santa-NK1`, `Ice Queen`):** **Post-DoG Buff:** `2.5×` HP, `+30/60` DMG, tougher Ice Queen AI, drops **`Endothermic Energy`**.
- **Martian Madness (`Martian Saucer`):** Summonable via `Martian Distress Remote`; uses independent equal-chance Treasure Bag drop rule; new magic gun, rogue bomb & ranged weapon drops.
- **Lunar Events (`Solar/Vortex/Nebula/Stardust Pillars`):** All pillar enemies drop **`Meld Blob`**s (used directly in recipes such as `Empyrean armor` and `Miracle Matter`; `Meld Construct` is removed/historical).

---

## 4. Complete 5-Class Progression Grid Spec (`js/grid.js`)

### 4.1 Architecture Change (`js/store.js` & `js/grid.js`)
- Expand `PG_COLS` from `["Melee", "Ranged", "Magic", "Summon", "Armor", "Acc"]` → **`["Melee", "Ranged", "Magic", "Summon", "Rogue", "Armor", "Acc"]`** (plus mobile filter pills in `pgMobileClassBar`).
- Replace `BANDS` (10 vanilla rarity bands) with **19 explicit progression stages** matching `calamitymod.wiki.gg/wiki/Guide:Class_setups` (**v2.2.4** Cargo table, 2,010 verified rows). Each row exposes canonical curated picks (`Weapons`, `Armor`, `Acc` + `Mobility/Wings`) for immediate drop-in into `js/grid.js`, while keeping the `+rem` drawer expansion for full band items!

### 4.2 Exact 19-Stage × 5-Class Progression Matrix (`BANDS`)

*(Canonical exact item names from `calamitymod.wiki.gg` Cargo `ClassSetups` — Revengeance/Expert assumption. Note: Rogue lists top Spam/Stealth picks; `Armor` lists primary sets; `Acc` lists shared + top class picks. For `Stage 17`, sub-rows distinguish Pre-Both, Post-Calamitas, and Post-Exo Mechs.)*

| ID | Stage Label (`bosses`) | Melee | Ranged | Magic | Summon | Rogue | Armor Sets | Key Accessories & Wings |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **0** | **Pre-Boss**<br>*(King Slime, Desert Scourge)* | `Burnt Sienna`, `Enchanted Boomerang`, `Monstrous Knives`, `Starfury`, `Terragrim` | `Demon Bow`, `Flintlock Pistol`, `Molotov Cocktail`, `Paintball Gun`, `Spark Spreader` | `Amber Staff`, `Crimson Rod`, `Thunder Zapper`, `Veering Wind`, `Vilethorn` | `Enchanted Knife Staff`, `Stormjaw Staff`, `Sun Spirit Staff`, `Rusty Beacon Prototype`, `Leather Whip` | `Wulfrum Knife`, `Gilded Dagger`, `Contaminated Bile`, `Antlion Skewer`, `Urchin Stinger`, `Iron Francisca` | `Wulfrum armor`, `Desert Prowler armor`, `Snow Ruffian armor`, `Fossil armor`, `Gladiator armor`, `Gold armor`, `Diamond Robe` + `Magic Hat` | `Hermes Boots`, `Frog Leg`, `Magiluminescence`, `Rover Drive`, `Gladiator's Locket`, `Ilmeris' Spark`, `Feral Claws`, `Scions Curio`, `Band of Starpower`, `Spirit Glyph`, `Wulfrum Battery`, `Coin of Deceit`, `Scuttler's Jewel` |
| **1** | **Pre-EoW / BoC**<br>*(EoC, Giant Clam, Crabulon, Acid Rain T1)* | `Basher`, `Sahara Slicers`, `Seashine Sword`, `Trimarang`, `Urchin Mace` | `Blood Rain Bow`, `Boomstick`, `Fungicide`, `Spark Spreader`, `Spiky Ball` | `Acid Gun`, `Crimson Rod`, `Gray Zapinator`, `Sparkling Empress`, `Thunder Zapper` | `Brittle Star Staff`, `Deathstare Rod`, `Enchanted Conch`, `Polyp Launcher`, `Snapthorn` | `Scourge of the Desert`, `Spore Knife`, `Pumpkaboom`, `Sand Dollar`, `Seafoam Bomb`, `Contaminated Bile` | `Victide armor`, `Sulphurous armor`, `Jungle armor`, `Fossil armor`, `Snow Ruffian armor`, `Flinx Fur Coat`, `Wulfrum armor` | `Lightning Boots`, `Shield of Cthulhu`, `Fledgling Wings`, `Crown Jewel`, `Fungal Clump`, `Unholy Tonic`, `Amidias' Pendant`, `Mana Flower`, `Voltaic Jelly`, `Coin of Deceit`, `Scuttler's Jewel` |
| **2** | **Pre-Hive Mind / Perforators**<br>*(EoW, BoC)* | `Old Lord Claymore`, `Seashine Sword`, `Smoking Comet`, `The Meatball`, `Urchin Mace` | `Boomstick`, `Firestorm Cannon`, `Magna Cannon`, `Molten Fury`, `Spiky Ball` | `Demon Scythe`, `Flare Bolt`, `Hellwing Staff`, `Space Gun`, `The Cauldron` | `Imp Staff`, `Scab Ripper`, `Vile Feeder`, `Polyp Launcher`, `Snapthorn` | `Ashen Stalactite`, `Infernal Kris`, `Meteor Fist`, `Sludge Splotch` | `Molten armor`, `Crimson armor`, `Shadow armor`, `Meteor armor`, `Jungle armor`, `Obsidian armor`, `Sulphurous armor`, `Victide armor` | `Worm Scarf`, `Brain of Confusion`, `Lightning Boots`, `Shield of Cthulhu`, `Feral Claws`, `Magma Stone`, `Protolith Bangle`, `Batholith Bangle`, `Mana Flower`, `Voltaic Jelly`, `Silencing Sheath`, `Black Glass Band` |
| **3** | **Pre-Skeletron**<br>*(Hive Mind, Perforators, Queen Bee, Deerclops)* | `Aorta`, `Bladecrest Oathsword`, `Goldplume Spear`, `Perfect Dark`, `Wind Blade` | `Aquashard Shotgun`, `Firestorm Cannon`, `Galeforce`, `P-TSL: Short Circuit`, `Shadethrower` | `Blood Bath`, `Shaderain Staff`, `Space Gun`, `Tradewinds` | `Dank Staff`, `Hornet Staff`, `Imp Staff`, `P-PMA: Aqueous Hunter Drone`, `Houndius Shootius`, `Snapthorn` | `Feather Knife`, `Hardened Honeycomb`, `Meteor Fist`, `P-LSR: Aerial Tracker`, `Rot Ball` | `Aerospec armor`, `Molten armor`, `Meteor armor`, `Bee armor`, `Obsidian armor`, `Crimson armor`, `Shadow armor` | `Skyline Wings`, `Bundle of Horseshoe Balloons`, `Lightning Boots`, `Bloody Worm Tooth`, `Protolith Bangle`, `Batholith Bangle`, `Hive Pack`, `Pygmy Necklace`, `Bloodstained Glove`, `Filthy Glove`, `Silencing Sheath` |
| **4** | **Pre-Wall of Flesh**<br>*(Skeletron, The Slime God, Wall of Flesh)* | `Dark Lance`, `Fractured Ark`, `Goldplume Spear`, `Wind Blade` | `Archerfish`, `Flurrystorm Cannon`, `Gunk Shot`, `Lunarian Bow`, `Shadethrower` | `Abyssal Tome`, `Aqua Scepter`, `Blood Bath`, `Demon Scythe`, `Eldritch Tome`, `Night's Ray` | `Dank Staff`, `Flesh of Infidelity`, `Imp Staff`, `Staff of Necrosteocytes`, `Houndius Shootius`, `Spinal Tap` | `Feather Knife`, `Gel Dart`, `Glaive`, `Lionfish`, `Shinobi Blade`, `Walking Cane` | `Statigel armor`, `Molten armor`, `Necro armor`, `Obsidian armor`, `Bee armor`, `Aerospec armor` | `Terraspark Boots`, `Counter Scarf`, `Skyline Wings`, `Obsidian Shield`, `Radiant Ooze`, `Craw Carapace`, `Mana Polarizer`, `Jelly-Charged Battery`, `Mirage Mirror`, `Filthy Glove`, `Bloodstained Glove` |
| **5** | **Pre-Mechanical Bosses**<br>*(Queen Slime, Cryogen, Flying Dutchman, Dreadnautilus)* | `Bananarang`, `Chain Guillotines`, `Clam Crusher`, `Comet Quasher`, `Shadowflame Knife`, `Storm Saber` | `Daedalus Stormbow`, `Dart Pistol`, `Needler`, `Polaris Parrotfish`, `Uzi` | `Blood Thorn`, `Death Valley Duster`, `Meteor Staff`, `Nimbus Rod`, `Poseidon`, `Shadowflame Hex Doll` | `Ancient Ice Chunk`, `Black Hawk Remote`, `Caustic Staff`, `Spider Staff`, `Queen Spider Staff`, `Cool Whip` | `Cobalt Kunai`, `Cursed Dagger`, `Equanimity`, `Ice Star`, `Palladium Javelin`, `Prismalline` | `Palladium armor`, `Cobalt armor`, `Crystal Assassin armor`, `Spider armor`, `Titan Heart armor` | `Angel / Demon Wings`, `Fairy Boots`, `Counter Scarf`, `Amalgamated Brain`, `Bloody Worm Scarf`, `Power Glove`, `Frost Barrier`, `Giant Tortoise Shell`, `Honey Dew`, `Star Veil`, `Permafrost's Concoction`, `The First Shadowflame`, `Warrior / Ranger / Sorcerer / Rogue Emblem`, `Mirage Mirror` |
| **6** | **Post-Mech Boss 1**<br>*(1st Mech, Aquatic Scourge, Acid Rain T2)* | `Chain Guillotines`, `Clam Crusher`, `Inferna Cutter`, `Majestic Guard`, `Shadowflame Knife`, `Storm Saber` | `Buzzkill`, `Daedalus Stormbow`, `Dart Pistol`, `Megashark`, `Polaris Parrotfish` | `Blood Thorn`, `Brimrose Staff`, `Nimbus Rod`, `R-GSS: Vulcan`, `Snowstorm Staff`, `Unholy Trident` | `Deepsea Staff`, `Igneous Exaltation`, `Spider Staff`, `Orthocera Shell`, `Cool Whip` | `Blazing Star`, `Cobalt Kunai`, `Equanimity`, `Ice Star`, `Palladium Javelin`, `Prismalline`, `Scourge of the Seas` | `Orichalcum armor`, `Mythril armor`, `Crystal Assassin armor`, `Apprentice armor`, `Squire armor`, `Monk armor`, `Titan Heart armor` | `Butterfly / Flame Wings`, `Evasion Scarf`, `Fairy Boots`, `Moon Stone`, `Frost Flare`, `Amalgamated Brain`, `Magic Quiver`, `Arcane Flower`, `Nuclear Fuel Rod`, `Ruin Medallion`, `Electrician's Glove`, `Rod of Discord` |
| **7** | **Post-Mech Boss 2**<br>*(2nd Mech, Brimstone Elemental)* | `Chain Guillotines`, `Darklight Greatsword`, `Inferna Cutter`, `Majestic Guard`, `Starnight Lance` | `Buzzkill`, `Flak Toxicannon`, `Hellborn`, `Megashark`, `Phantom Phoenix` | `Brimrose Staff`, `Frigidflash Bolt`, `Ion Blaster`, `Nimbus Rod`, `R-GSS: Vulcan`, `Unholy Trident` | `Daedalus Golem Staff`, `Deepsea Staff`, `Dormant Brimseeker`, `Orthocera Shell`, `Cool Whip` | `Adamantite Throwing Axe`, `Blazing Star`, `Consecrated Water`, `Crystal Piercer`, `Desecrated Water`, `Ice Star` | `Adamantite armor`, `Orichalcum armor`, `Daedalus armor`, `Monk armor`, `Squire armor` | `Butterfly / Flame Wings`, `Evasion Scarf`, `Moon Stone`, `Frost Flare`, `Bloody Worm Scarf`, `Magic Quiver`, `Arcane Flower`, `Nuclear Fuel Rod`, `Ruin Medallion`, `Electrician's Glove`, `Rod of Discord` |
| **8** | **Pre-Plantera**<br>*(3rd Mech, Calamitas Clone, Mothron, Plantera)* | `Biome Blade`, `Chlorophyte Partisan`, `Darklight Greatsword`, `Pwnagehammer`, `True Excalibur` | `Animosity`, `Chlorophyte Shotbow`, `Hellborn`, `Pulse Bow` | `Gleaming Magnolia`, `Shadecrystal Barrage`, `SHPC`, `Venom Staff` | `Daedalus Golem Staff`, `Dormant Brimseeker`, `Vengeful Sun Staff`, `Cryogenic Staff`, `Orthocera Shell`, `Durendal` | `Blazing Star`, `Crushsaw Crasher`, `Deep Wounder`, `Desecrated Water`, `Ice Star`, `Skyfin Bombers`, `Totality Breakers` | `Hallowed armor`, `Chlorophyte armor`, `Turtle armor`, `Brimflame armor`, `Daedalus armor`, `Umbraphile armor`, `Monk armor` | `Angel Treads`, `Evasion Scarf`, `Butterfly / Flame Wings`, `Mechanical Glove`, `Celestial Emblem`, `Hallowed Rune`, `Vampiric Talisman`, `Ruin Medallion`, `Electrician's Glove`, `Lunic Eye`, `Rod of Discord` |
| **9** | **Pre-Golem**<br>*(Great Sand Shark, Leviathan & Anahita, Astrum Aureus, Golem)* | `Ark of the Ancients`, `Blighted Cleaver`, `Botanic Piercer`, `Hellkite`, `Vampire Knives` | `Bladedge Railbow`, `Blossom Flux`, `Hydra`, `Megalodon`, `Wildfire Bloom` | `Alula Australis`, `Primordial Earth`, `Rainbow Gun`, `SHPC`, `Undine's Retribution`, `Wasp Gun` | `Desert Tiger Staff`, `Plantation Staff`, `Sand Sharknado Staff`, `Viral Sprout`, `Dreadmine Staff`, `Hive Pod`, `Morning Star` | `Defective Sphere`, `Duststorm in a Bottle`, `Fantasy Talisman`, `Leviathan Teeth`, `Phantasmal Ruin`, `Samsara Slicer`, `Stellar Knife` | `Reaver armor`, `Hallowed armor`, `Chlorophyte armor`, `Shroomite armor`, `Spectre armor`, `Brimflame armor`, `Fathom Swarmer armor`, `Tiki armor`, `Umbraphile armor` | `Spectre Wings`, `Angel Treads`, `Asgard's Valor`, `Frozen Shield`, `Bloom Stone`, `Living Dew`, `Deadshot Brooch`, `Starbuster Core`, `Abyssal Mirror`, `Glove of Precision`, `Vampiric Talisman`, `Rod of Discord` |
| **10** | **Post-Golem**<br>*(Martian Saucer, Pumpkin Moon, Frost Moon, OOA T3)* | `Aegis Blade`, `Christmas Tree Sword`, `Fallen Paladin's Hammer`, `Lucrecia`, `Omniblade` | `Electrosphere Launcher`, `Nullification Pistol`, `Snowman Cannon`, `Stynger`, `Xenopopper` | `Alula Australis`, `Bat Scepter`, `Charged Blaster Cannon`, `Rainbow Gun`, `Razorpine`, `Wingman` | `Raven Staff`, `Resurrection Butterfly`, `Sand Sharknado Staff`, `Wither Blossoms Staff`, `Xeno Staff`, `Dreadmine Staff`, `Dark Harvest` | `Doomsday Device`, `Epidemic Shredder`, `Leviathan Teeth`, `Plaguenade`, `Samsara Slicer`, `Stellar Knife` | `Hydrothermic armor`, `Beetle armor`, `Shroomite armor`, `Plague Reaper armor`, `Brimflame armor`, `Valhalla Knight armor`, `Shinobi Infiltrator armor`, `Reaver armor` | `Hadal Mantle`, `Spectre Wings`, `Celestial Shell`, `Interstellar Stompers`, `Leviathan Ambergris`, `Fire Gauntlet`, `Eye of the Golem`, `Recon Scope`, `Sniper Scope`, `Sigil of Calamitas`, `Destroyer Emblem`, `Papyrus Scarab`, `Star-Tainted Generator`, `Statis' Blessing` |
| **11** | **Pre-Lunar Events**<br>*(Plaguebringer Goliath, Duke Fishron, Empress of Light, Betsy, Ravager, Lunatic Cultist)* | `Briny Baron`, `Exalted Oathblade`, `Flying Dragon`, `Galvanizing Glaive`, `Lucrecia` | `Aerial Bane`, `B-GSS: Nidhogg`, `Nullification Pistol`, `Stynger`, `The Hive` | `Bubble Gun`, `Hematemesis`, `Plague Staff`, `Rainbow Gun`, `Stellar Tune`, `Wingman` | `Fuel Cell Bundle`, `Infected Remote`, `Resurrection Butterfly`, `Wither Blossoms Staff`, `Xeno Staff`, `Spikecrag Staff`, `Dark Harvest` | `Corpus Avertor`, `Cranium Smasher`, `Duke's Decapitator`, `Plaguenade`, `Stellar Knife`, `System Bane`, `The Syringe` | `Hydrothermic armor`, `Beetle armor`, `Shroomite armor`, `Plague Reaper armor`, `Plaguebringer armor`, `Valhalla Knight armor`, `Shinobi Infiltrator armor`, `Reaver armor` | `Betsy's / Empress / Fishron Wings`, `Soaring Insignia`, `Blood Pact`, `Alchemical Decanter`, `Deadshot Brooch`, `Recon Scope`, `Sigil of Calamitas`, `Star-Tainted Generator`, `Statis' Blessing`, `Abyssal Mirror`, `Glove of Precision`, `Betsy's Wrath` |
| **12** | **Pre-Moon Lord**<br>*(4 Celestial Pillars, Astrum Deus, Moon Lord)* | `Entropic Claymore`, `Grand Guardian`, `Lucrecia`, `Storm Ruler` | `B-GSS: Nidhogg`, `Dead Sun's Wind`, `Plague Tainted SMG`, `Vortexpopper` | `Apoctosis Array`, `Nebula Arcanum`, `Nebula Blaze`, `Star Shower`, `The Swarmer` | `Fuel Cell Bundle`, `Stardust Cell Staff`, `Wither Blossoms Staff`, `Spikecrag Staff`, `Kaleidoscope` | `Duke's Decapitator`, `Leviathan Teeth`, `Plaguenade`, `Radiant Star`, `Regulus Riot`, `Shard of Antumbra`, `Star of Destruction` | `Astral armor`, `Hydrothermic armor`, `Beetle armor`, `Lunic Corps armor`, `Plague Reaper armor`, `Plaguebringer armor`, `Reaver armor` | `Betsy's / Empress / Fishron Wings`, `Ambrosial Ampoule`, `Deific Amulet`, `Infected Jewel`, `The Absorber`, `Hide of Astrum Deus`, `Heart of the Elements`, `Statis' Curse`, `Dark Matter Sheath`, `Eye of Magnus` |
| **13** | **Pre-Providence**<br>*(Profaned Guardians, Dragonfolly, Providence)* | `Ark of the Elements`, `Greatsword of Judgement`, `Lightspeed`, `Meowmere`, `Stellar Contempt` | `Barracuda Gun`, `Clockwork Bow`, `Planetary Annihilation`, `Prideful Hunter's Planar Ripper`, `Superradiant Slaughterer` | `Chronomancer's Scythe`, `Genesis`, `Nuclear Fury`, `Nucleosynthesis`, `Rouge Slash` | `Flowers of Mortality`, `Legion of Celestia`, `Tactical Plague Engine`, `Lunar Portal Staff`, `Sanctified Spark`, `Kaleidoscope` | `Celestial Reaper`, `Lunar Kunai`, `Profaned Partisan`, `Rebounding Rainbow`, `Utensil Poker` | `Solar Flare armor`, `Vortex armor`, `Nebula armor`, `Stardust armor`, `Empyrean armor`, `Lunic Corps armor`, `Valhalla Knight armor`, `Astral armor` | `Celestial Starboard`, `Moon Walkers`, `Solar / Vortex / Nebula / Stardust / Exodus Wings`, `The Community`, `Warbanner of the Righteous`, `Daawnlight Spirit Origin`, `Dynamo Stem Cells`, `Blunder Booster`, `Dark Matter Sheath`, `Relic of Deliverance` |
| **14** | **Pre-Polterghast**<br>*(Ceaseless Void, Storm Weaver, Signus, Polterghast)* | `Empyrean Knives`, `Holy Collider`, `Meowmere`, `Pulse Dragon`, `Stellar Contempt`, `Terratomere` | `Angelic Shotgun`, `Blood Boiler`, `Ontological Despoiler`, `Spyker`, `Telluric Glare` | `Nano Purge`, `Plasma Caster`, `Purge Guzzler`, `Thorn Blossom`, `Volterion` | `Dragonblood Disgorger`, `King of Constellations, Tenryū`, `Snake Eyes`, `Virid Vanguard`, `Sanctified Spark`, `Kaleidoscope` | `Cosmic Kunai`, `Molten Amputator`, `Profaned Partisan`, `Reality Rupture`, `Tarragon Throwing Dart`, `Twisting Thunder`, `Wave Pounder` | `Tarragon armor`, `Prismatic armor`, `Empyrean armor`, `Stardust armor`, `Valhalla Knight armor` | `Elysian Wings`, `Tarragon Wings`, `Ascendant Insignia`, `Elysian Aegis`, `The Evolution`, `Arc Flash Ring`, `Badge of Bravery`, `Profaned Soul Artifact`, `Spectral Veil`, `Claret Cannon` |
| **15** | **Pre-Devourer of Gods**<br>*(Acid Rain T3, The Old Duke, DoG)* | `Banshee Hook`, `Crescent Moon`, `Death's Ascension`, `Galileo Gladius`, `Neptune's Bounty` | `Fetid Emesis`, `Halley's Inferno`, `Monsoon`, `Sulphuric Acid Cannon`, `Tau Cannon` | `Dark Spark`, `Phantasmal Fury`, `Shadowbolt Staff`, `Venusian Trident`, `Vitriolic Viper` | `Dragonblood Disgorger`, `Ethereal Subjugator`, `King of Constellations, Tenryū`, `Mutated Truffle`, `Virid Vanguard`, `Cadaverous Carrion`, `Kaleidoscope` | `Deep Sea Dumbbell`, `Jaws of Oblivion`, `Molten Amputator`, `Sealed Singularity`, `The Old Reaper`, `Toxicant Twister`, `Twisting Thunder`, `Vega` | `Bloodflare armor`, `Omega Blue armor`, `Prismatic armor`, `Stardust armor`, `Tarragon armor` | `Void Striders`, `Elysian Wings`, `Affliction`, `Ascendant Insignia`, `Elysian Aegis`, `The Evolution`, `Quiver of Nihility`, `Profaned Soul Artifact`, `Spectral Veil`, `Stratus Sphere` |
| **16** | **Pre-Yharon**<br>*(Post-DoG Moons & Eclipse, Yharon)* | `Cosmic Discharge`, `Devil's Devastation`, `Galaxy Smasher`, `Murasama`, `The Obliterator` | `Cleansing Blaze`, `Onyxia`, `Scorched Earth`, `Thread of Eradication`, `Universal Genesis` | `Hyperdeath Rift Scepter`, `Omicron`, `Primordial Ancient`, `Tesla Cannon`, `Voltaic Climax` | `Corvid Harbinger Staff`, `Ethereal Subjugator`, `Mirror of Kalandra`, `Sirius`, `Void Eater Marionette`, `Cadaverous Carrion`, `Kaleidoscope` | `Dimension-Tearing Disk`, `Executioner's Blade`, `Plasma Grenade`, `The Old Reaper`, `Toxicant Twister` | `God Slayer armor`, `Silva armor`, `Fearmonger armor`, `Omega Blue armor` | `Silva Wings`, `Void Striders`, `Asgardian Aegis`, `Chalice of the Blood God`, `The Sponge`, `Dark Sun Ring`, `The Amalgam`, `Elemental Gauntlet`, `Planebreaker's Pouch`, `Ethereal Talisman`, `Nucleogenesis`, `Eclipse Mirror`, `Nanotech` |
| **17** | **Pre-Exo Mechs / SCal**<br>*(Exo Mechs, Supreme Witch, Calamitas)* | `Ark of the Cosmos`, `Dragon Pow`, `Orderbringer`, `The Burning Sky`, `Zenith`<br>*(Post-SCal: `Violence`)*<br>*(Post-Exo: `Exoblade`, `Photon Ripper`)* | `Ace's High`, `Chicken Cannon`, `Dragon's Breath`, `Starmada`, `Tyranny's End`<br>*(Post-Exo: `Photoviscerator`, `Surge Driver`)* | `Aetherflux Cannon`, `Hyperdeath Rift Scepter`, `Primordial Ancient`, `Void Vortex`, `Yharim's Crystal`<br>*(Post-SCal: `Vehemence`)* | `Lilies of Finality`, `Midnight Sun Beacon`, `Mirror of Kalandra`, `Saros Possession`, `Kaleidoscope`<br>*(Post-SCal: `Metastasis`, `Perdition`, `Cinders of Lament`)*<br>*(Post-Exo: `Ares' Exoskeleton`, `Cosmic Immaterializer`)* | `Dimension-Tearing Disk`, `Dynamic Pursuer`, `The Old Reaper`, `Seraphim`, `Wrathwing`<br>*(Post-SCal: `Sacrifice`)*<br>*(Post-Exo: `Celestus`, `Refraction Rotor`, `Supernova`)* | `Auric Tesla armor`<br>*(Post-Exo: `Gem Tech armor`)* | `Seraph Tracers`, `Wings of Rebirth`, `Asgardian Aegis`, `Ascendant Insignia`, `Chalice of the Blood God`, `Radiance`, `Rampart of Deities`, `The Sponge`, `Dark Sun Ring`, `The Amalgam` *(Post-SCal: `Shattered Community`, `Calamity` · Post-Exo: `Draedon's Heart`)* |
| **18** | **Endgame / Boss Rush**<br>*(Primordial Wyrm, Boss Rush, Secret Bosses)* | `Draconic Destruction`, `Earth`, `Illustrious Knives`, `Red Sun`, `Triactis' True Paladinian Mage-Hammer of Might` | `Contagion`, `Halibut Cannon`, `Soma Prime`, `Svantechnical`, `Voidragon` | `Apotheosis`, `Eternity`, `Rainbow Party Cannon`, `Staff of Blushie`, `Sylvestaff`, `The Dance of Light` | `Endogenesis`, `Saros Possession`, `Temporal Umbrella`, `Cadaverous Carrion`, `Perdition`, `Flamsteed Ring`, `Universe Splitter` | `Celestus`, `Sacrifice`, `Scarlet Devil` | `Demonshade armor`, `Gem Tech armor`, `Auric Tesla armor` | `Seraph Tracers`, `Wings of Rebirth`, `Draedon's Heart`, `Calamity`, `Chalice of the Blood God`, `Radiance`, `Rampart of Deities`, `The Sponge`, `Profaned Soul Crystal`, `Angelic Alliance`, `Elemental Gauntlet`, `Planebreaker's Pouch`, `Ethereal Talisman`, `Eclipse Mirror`, `Nanotech`, `Rod of Harmony` |

### 4.3 `js/grid.js` Mapping Rules for Auto-Populating Remaining Items
When `grid.js` expands a cell beyond the curated picks (via `+rem` button), map every item in `ITEMS` to its stage using:
1. If `it.name` appears in a curated `BANDS[id]` pick array, pin it to that band (sorted first).
2. Else if item has a boss drop/bag source in `bossByAlias` / `bagToBoss`, inherit that boss's `bandId`.
3. Else fall back to Calamity rarity band: `r ≤ 1 → 0`, `r 2 → 1–2`, `r 3 → 3`, `r 4 → 4–5`, `r 5 → 5–6`, `r 6 → 7–8`, `r 7 → 8–9`, `r 8 → 10–11`, `r 9 → 12`, `r 10–11 → 13`, `r 12 → 14`, `r 13 → 15`, `r 14 → 16`, `r 15 → 17`, `r 16–18 → 18`.
4. Note for **Rogue** column: map `cls === "Rogue"` to `grid[b].Rogue` (base Calamity v2.2.4 converts **0** vanilla weapons to Rogue).
5. Note for **Support/Buffs**: keep the `js/grid.js` matrix at 7 clean columns (`Melee`, `Ranged`, `Magic`, `Summon`, `Rogue`, `Armor`, `Acc`), and show stage-specific Ammo/Buff/Potion tips inside the slide-over stage header drawer.

---

## 5. Verification Checklist for Future Build Swarm
- [x] **All 34 vanilla bosses** accounted for (`King Slime` → `Moon Lord`, 12 event bosses, 4 Lunar Pillars).
- [x] **All 26 main Calamity bosses** fully populated with live v2.2.4 stats (`C/E/Rev/M/D`), parts/segments, DR, non-consumable summon recipes, complete class-tagged drop tables, Treasure Bag/Relic/Trophy/Mask/Lore names, resistances, and first-kill unlocks.
- [x] **All 4 hidden Calamity bosses** (`Primordial Wyrm`, `XB-∞ Hekate`, `Supreme Ultramage, Permafrost`, `THE LORDE`) and **5 official mini-bosses** (`Giant Clam`, `Great Sand Shark`, `Cragmaw Mire`, `Mauler`, `Nuclear Terror`) included with live stats & drops.
- [x] **Hardmode Ore progression rework**, **non-consumable vanilla summons**, **vanilla boss additions & AI reworks**, and **44-boss Boss Rush order** verified against live `calamitymod.wiki.gg`.
- [x] **All 19 Progression Grid stages × 5 classes** populated directly from live `calamitymod.wiki.gg` Cargo `ClassSetups` (v2.2.4).
- [x] All boss-drop item types, drop conditions & prices verified (`Divine Providence`, `Suspicious Looking Jelly Bean`, `Gael's Greatsword`, `Levi`, `Cosmic Plushie`, `Bloodflare Core`, `Sea King` `25g/1p`, `Martian Distress Remote` `50g` Cyborg).
