# CalamityDex Spec 04 — Town NPCs, Events, Biomes, Fishing & Bestiary

> **Baseline Version:** **Calamity Mod v2.2.4** (*"Maintenance's Harbinger"*, 2026-08-09 — final patch following v2.2.0 *"Hog Wild"*, 2026-06-11; v2.1.0 *"The Brainstorm"*; and v2.0.5, 2025-06-01).
> **Authoritative Source:** Verified directly against live `https://calamitymod.wiki.gg/api.php` (MediaWiki/Cargo API).
> **Target Compatibility:** Plugs directly into `terraria-dex` schemas (`DATA.npcs`, `DATA.events`, `DATA.biomes`, `DATA.fishingGuide`, `DATA.enemies`) inside `data/terraria-data.js` / `data/calamity-data.js`.

---

## Quick Verification Summary & Critical v2.2.4 Corrections

| Area | Count / Status | Key Live v2.2.4 Correction vs Older 2.0.4 Guides |
| :--- | :--- | :--- |
| **Calamity Town NPCs & Pets** | **5 Town NPCs + 1 Town Pet** *(+ 2 Misc NPCs)* | **Drunk Princess was REMOVED in v2.0.5.** **`Shady Salesman`** & **`Town Piggy`** were ADDED in **v2.2.0** (*"Hog Wild"*). |
| **Vanilla NPC Shop Additions** | **18 Vanilla NPCs** modified/expanded | **4 Candles** moved to **Wizard** (post-ML, 25g). **`Odd Mushroom`** moved to **Truffle** (5g). **Interlude Music Boxes**, **`Lantern Center`**, **`Forgiveness`** sold by **Princess**. |
| **Calamity Pylons** | **4 Pylons** | Exact names: **`Astral Pylon`**, **`Crags Pylon`** *(NO villagers required!)*, **`Sulphur Pylon`**, **`Sunken Pylon`**. |
| **Calamity Events** | **2 New Events** + **14 Upgraded Vanilla Events** | **Acid Rain** (3 Tiers, point-based) & **Boss Rush** (**5 Tiers, 44 bosses**). Post-DoG buffs for **Solar Eclipse (5× HP)**, **Pumpkin Moon (3.5× HP)**, **Frost Moon (2.5× HP)** *(plus VCMM music box note on `Slime Rain`)*. |
| **Biomes & Structures** | **5 Biomes** + **4 Abyss Layers** + **6 Bio-center Labs** + **9 Biome Shrines (+2 Other)** + **6 World Structures** | **6** Bio-center Labs (now includes **Cavern Bio-center Lab** with `Onyx Excavator Key`). **`Profaned Garden` is NOT base Calamity** (it is from the Infernum Mode addon). |
| **Fishing & Crates** | **8 Crates (4 pairs)** + **9 Accessories** + **9 Fishing Poles** + **7 Baits** + **8 Quest Fish** + **18 Fish** + **10 Gear Catches** | Sunken Sea Hardmode crate is **`Prism Crate`** (pre-HM `Eutrophic Crate`). **`Monolith Crate`** is pre-HM Astral (obtainable via Shimmer). |
| **Bestiary / Enemies** | **201 new Bestiary entries** (`123` regular/event + `5` official mini-bosses + `33` boss servants + `5` other + `13` critters + `30` bosses incl. 4 hidden) | **`Armored Digger` was REMOVED** (`{{historical content}}`). **`Horrible Hog`**, **`Burrower`**, **`Divine Swine`**, **`Piggy`**, **`Gold Piggy`**, **`Shroomble`**, **`Androomba Pal`** are active v2.2.4 additions. |

---

## 1. Town NPCs, Town Pets & Vanilla NPC Shop Additions (`DATA.npcs`)

### 1.1 Exact `terraria-dex` `DATA.npcs` Schema + Calamity Extensions

Existing `terraria-dex` baseline keys (39 vanilla entries, `order: 1..39`):
```json
{
  "name": "string",
  "order": 40,
  "tier": "Pre-Hardmode | Hardmode | Post-Moon Lord | Wandering | Town Pet | Town Slime | Misc NPC",
  "hm": 0,
  "img": "Exact_Wiki_Filename.png",
  "role": "short role string",
  "shortUnlock": "1-line unlock summary",
  "unlock": ["step 1", "step 2"],
  "services": ["service 1", "service 2"],
  "prefs": {
    "biome": { "love": [], "like": [], "dislike": [], "hate": [] },
    "npc":   { "love": [], "like": [], "dislike": [], "hate": [] }
  },
  "bestSetup": "string"
}
```
Recommended Calamity extension fields (ignored safely by existing renderers, read by CalamityDex enhancements):
- `"mod": "calamity"` (for new NPCs) or `"mod": "modified"` (for vanilla NPCs with added shops/mechanics)
- `"hm": 0 | 1 | 2` (`2` = Post-Moon Lord)
- `"hp"`, `"def"`, `"kb"`, `"defendWeapon"` (NPC combat stats)
- `"imgSrc": "c" | "v"`, `"wiki": "c" | "v"`
- `"shop": [{ "item": "string", "price": "string", "copper": 0, "cond": "string" }]` *(mirrors `item.buy` for quick NPC page display without scanning all items)*

---

### 1.2 Complete Calamity Town NPC & Pet Roster (v2.2.4)

> [!WARNING]
> **Drunk Princess (Cirrus) — REMOVED in v2.0.5 (2025-06-01).** Do NOT include her in active `DATA.npcs`. All content formerly sold by her was redistributed:
> - **`Fabsol's Vodka`** → renamed **`Purple Haze`** (buff renamed `Purple Haze`).
> - **All Alcohols** → now crafted at a **Keg** / Alchemy station (removed flavor tooltips).
> - **4 Candles** (`Weightless`, `Vigorous`, `Resilient`, `Spiteful`) → moved to the **Wizard** (post-Moon Lord, **25g** each).
> - **`Odd Mushroom`** → moved to the **Truffle** (**5g**, always available).
> - **`Music Box (Interlude 1/2)`** → moved to the **Princess** (**10g** each).
> - **`Prismatic Lacewing`** → moved to the **Zoologist** (**5g**, 40% Bestiary).
> - **Patreon Donor list button** → moved to the **Brimstone Witch**.
> - **Hidden Boss `Supreme Alchemist, Cirrus`** → replaced by **`Supreme Ultramage, Permafrost`** (summoned with `Delicious Meat`).

#### Summary Records (`order: 40..45`)

##### 40. `Sea King` *(Always named: **Amidias**)*
```json
{
  "name": "Sea King", "order": 40, "tier": "Pre-Hardmode", "hm": 0, "mod": "calamity",
  "img": "Sea_King.png", "imgSrc": "c", "wiki": "c",
  "hp": "7,500", "def": "25", "kb": "35%", "defendWeapon": "Snap Clam (inflicts Clammed for 4s)",
  "role": "Water gear vendor, Amidias' Blessing (infinite breath), lore & progression advisor",
  "shortUnlock": "Defeat the Giant Clam in the Sunken Sea (respawns post-Desert Scourge)",
  "unlock": [
    "Spawns immediately in the world upon defeating a Giant Clam in the Sunken Sea.",
    "If killed, only respawns once Desert Scourge has been defeated and a vacant valid house exists."
  ],
  "services": [
    "Grants Amidias' Blessing buff (10 min): unlimited underwater breathing (including ALL 4 Abyss layers) until taking 50+ damage in a single hit",
    "Contextual 'Help' progression hints & lore updated at Pre-HM, HM, Post-Golem, Post-ML, Post-Providence, Post-Polterghast, Post-DoG, and Post-Yharon",
    "Immune to drowning"
  ],
  "prefs": {
    "biome": { "love": [], "like": ["Ocean"], "dislike": ["Desert"], "hate": [] },
    "npc":   { "love": [], "like": ["Pirate"], "dislike": ["Demolitionist"], "hate": ["Angler"] }
  },
  "bestSetup": "Ocean with Pirate (keep far from Angler & Demolitionist)"
}
```
**Shop Inventory (`Sea King`):**
| Item | Price | Copper | Condition |
| :--- | :--- | ---: | :--- |
| `Shellshooter` | 2g | 20000 | Always |
| `Snap Clam` | 2g | 20000 | Always |
| `Sand Dollar` | 1g | 10000 | Always |
| `Waywasher` | 2g | 20000 | Always |
| `Amidias' Trident` | 2g | 20000 | Always |
| `Enchanted Conch` | 2g | 20000 | Always |
| `Polyp Launcher` | 2g | 20000 | Always |
| `Truffle Worm` | 25g | 250000 | Hardmode |
| `Bloodworm` | 1p | 1000000 | Post-The Old Duke |
| Any Pylon | 10g | 100000 | Happy enough in matching biome |

---

##### 41. `Shady Salesman` *(Added in v2.2.0 "Hog Wild"; wandering night vendor — transforms from `Town Piggy` at night!)*
```json
{
  "name": "Shady Salesman", "order": 41, "tier": "Wandering", "hm": 0, "mod": "calamity",
  "img": "Shady_Salesman.png", "imgSrc": "c", "wiki": "c",
  "hp": "250", "def": "15", "kb": "1%", "defendWeapon": "Elephant Killer (25% drop in Hardmode)",
  "role": "Night wandering vendor: tradeoff items, reforge Vouchers & discovered Shrine duplicates",
  "shortUnlock": "25% chance at 7:30 PM after defeating Horrible Hog (every night if Town Piggy is housed)",
  "unlock": [
    "Defeat the Horrible Hog (spawns on Surface during a Blood Moon post-EoC, or use Vile/Vicious Powder on a Piggy/Gold Piggy).",
    "Needs 2+ housed Town NPCs (Guide counts; Old Man & Skeleton Merchant do not).",
    "25% chance to appear at 7:30 PM (leaves at 4:30 AM off-screen). Skips Solar Eclipse, Goblin Army, Frost Legion, Pirate Invasion, Martian Madness.",
    "Once Town Piggy is housed (via The Housing Contract in Hardmode), Town Piggy transforms into Shady Salesman every night automatically."
  ],
  "services": [
    "Sells Tinkerer Vouchers (guarantee specific modifier pools at Goblin Tinkerer, post-Goblin Army)",
    "Resells Biome Shrine accessories after you have discovered each item once (rotated by Moon Phase)",
    "Sells The Housing Contract (adopts Town Piggy in Hardmode)"
  ],
  "prefs": null,
  "bestSetup": "Wandering night vendor — buy The Housing Contract in Hardmode to make him permanent via Town Piggy"
}
```
**Shop Inventory (`Shady Salesman`):**
| Item | Price | Copper | Condition |
| :--- | :--- | ---: | :--- |
| `The Concoction` | 1g | 10000 | Moon: Full, Third Quarter, New, First Quarter |
| `The Elixir` | 10s | 1000 | Moon: Waning Gibbous, Waning Crescent, Waxing Crescent, Waxing Gibbous |
| `Bacon Oil` | 30s | 3000 | Moon: Full, Waning Gibbous, Third Quarter, Waning Crescent |
| `The Sandwich` | 55s | 5500 | Moon: New, Waxing Crescent, First Quarter, Waxing Gibbous |
| `Rage Bait` | 15s | 1500 | Moon: Full, Third Quarter, New, First Quarter |
| `Combat Voucher` | 7g | 70000 | Post-Goblin Army |
| `Aggressive Voucher` | 7g | 70000 | Post-Goblin Army (Waning Gibbous / Waning Crescent / Waxing Crescent / Waxing Gibbous) |
| `Odd Voucher` | 7g | 70000 | Post-Goblin Army (Waning Gibbous / Waning Crescent / Waxing Crescent / Waxing Gibbous) |
| `Unbreakable Voucher` | 7g | 70000 | Post-Goblin Army (Full / Third Quarter / New / First Quarter) |
| `Hurried Voucher` | 7g | 70000 | Post-Goblin Army (Full / Third Quarter / New / First Quarter) |
| `Trusty Old Rod` | 35g | 350000 | Moon: Waning Gibbous, Waning Crescent, Waxing Crescent, Waxing Gibbous |
| `Gluttony Blender` | 10g | 100000 | Always |
| `Urn of Avarice` | 5g | 50000 | Always |
| `Fish Stocks` | 7g 77s | 77700 | Always |
| `The Gift` | 5g | 50000 | Always |
| `The Pact` | 10g | 100000 | Post-Dreadnautilus, during Blood Moon |
| `The Monument` | 1p | 1000000 | Hardmode |
| `The Housing Contract` | 5g | 50000 | Hardmode |
| `The Omnigun` | 1p | 1000000 | Post-Golem |
| `The Wand` | 15p | 15000000 | Post-Yharon, Dragon of Rebirth |
| `Gladiator's Locket` | 25g | 250000 | After found once · Full Moon |
| `Luxor's Gift` | 15g | 150000 | After found once · Waning Gibbous |
| `Crimson Effigy` | 10g | 100000 | After found once · Third Quarter |
| `Fungal Symbiote` | 15g | 150000 | After found once · Waning Crescent |
| `Unstable Granite Core` | 25g | 250000 | After found once · New Moon |
| `Frozen Cube` | 15g | 150000 | After found once · Waxing Crescent |
| `Corruption Effigy` | 10g | 100000 | After found once · First Quarter |
| `Trinket of Chi` | 10g | 100000 | After found once · Waxing Gibbous |
| `Heart of Darkness` | 5g | 50000 | Post-Skeletron · Revengeance Mode · Full / 3rd Qtr / New / 1st Qtr |
| `Stress Pills` | 5g | 50000 | Post-Skeletron · Revengeance Mode · Waning Gibbous / Waning Cres. / Waxing Cres. / Waxing Gibbous |

*(Note: `Elephant Killer` is a 25% death drop in Hardmode, not sold. `Shady Salesman` shares all 20 possible names with `Town Piggy`: Oolong, Napoleon, Waddles, Crenando, Olivia, Wilbur, Pumbaa, Peppa, Conan, Reuben, Porky, Hamm, Runt, Roko, Richard Ham, Curly, Techno, John Pork, Piglet, Poogie.)*

---

##### 42. `Bandit` *(31 possible names; teleports to BOTH King & Queen Statues)*
```json
{
  "name": "Bandit", "order": 42, "tier": "Pre-Hardmode", "hm": 0, "mod": "calamity",
  "img": "Bandit.png", "imgSrc": "c", "wiki": "c",
  "hp": "250", "def": "15", "kb": "50%", "defendWeapon": "Cinquedea",
  "role": "Rogue gear vendor & Goblin Tinkerer reforge cashback (20% refund)",
  "shortUnlock": "Defeat Skeletron & hold 1+ Platinum Coin (inventory or personal storage)",
  "unlock": [
    "Defeat Skeletron.",
    "Carry at least 1 Platinum Coin in your inventory or personal storage (Piggy Bank, etc. — NOT consumed; bypassed on respawn once moved in once).",
    "Have a vacant valid house."
  ],
  "services": [
    "Refund option: returns 1/5 (20%) of all coins spent reforging at the Goblin Tinkerer in this world",
    "Sells Rogue weapons & stealth accessories scaling from Pre-HM through Post-Yharon"
  ],
  "prefs": {
    "biome": { "love": [], "like": ["Desert"], "dislike": ["Jungle"], "hate": [] },
    "npc":   { "love": [], "like": ["Goblin Tinkerer"], "dislike": ["Dryad"], "hate": [] }
  },
  "bestSetup": "Desert with Goblin Tinkerer (great spot alongside Arms Dealer/Nurse or Cavern with Tinkerer)"
}
```
**Shop Inventory (`Bandit`):**
| Item | Price | Copper | Condition |
| :--- | :--- | ---: | :--- |
| `Cinquedea` | 10g | 100000 | Always |
| `Glaive` | 10g | 100000 | Always |
| `Old Die` | 20g | 200000 | Always |
| `Tiger Climbing Gear` | 5g | 50000 | Always |
| `IV Drip on the Rocks` | 5g | 50000 | Nurse present |
| `Bear's Eye` | 5p | 5000000 | Always |
| `Thief's Dime` | 1p | 1000000 | Post-Pirate Invasion |
| `Momentum Capacitor` | 50g | 500000 | Post-All 3 Mechanical Bosses |
| `Deep Wounder` | 45g | 450000 | Post-Calamitas Clone |
| `Glove of Precision` | 45g | 450000 | Post-Plantera |
| `Glove of Recklessness` | 45g | 450000 | Post-Plantera |
| `Ethereal Extorter` | 1p | 1000000 | Post-Golem |
| `Celestial Reaper` | 3p | 3000000 | Post-Moon Lord |
| `Venerated Locket` | 10p | 10000000 | Post-The Devourer of Gods |
| `Dragon Scales` | 15p | 15000000 | Post-Yharon, Dragon of Rebirth |
| Any Pylon | 10g | 100000 | Happy enough in matching biome |

---

##### 43. `Archmage` *(Always named: **Permafrost**)*
```json
{
  "name": "Archmage", "order": 43, "tier": "Hardmode", "hm": 1, "mod": "calamity",
  "img": "Archmage.png", "imgSrc": "c", "wiki": "c",
  "hp": "20,000", "def": "15", "kb": "20%", "defendWeapon": "Dark Ice Crystal (Frostburn 3s, Frozen 0.5s)",
  "role": "Cryo/Ice weapons, Permafrost's Concoction & Super Mana Potions vendor",
  "shortUnlock": "Defeat Cryogen in the Snow/Ice biome (Hardmode)",
  "unlock": [
    "Enter Hardmode and defeat Cryogen in the Snow/Ice biome (drops Permafrost out on first kill).",
    "Have a vacant valid house."
  ],
  "services": [
    "Sells ice-themed weapons across Early HM, Post-Mech, and Post-Frost Moon tiers",
    "Sells Permafrost's Concoction, Frigid Monolith, and Super Mana Potions"
  ],
  "prefs": {
    "biome": { "love": [], "like": ["Snow"], "dislike": ["Desert"], "hate": [] },
    "npc":   { "love": [], "like": ["Wizard"], "dislike": ["Cyborg"], "hate": [] }
  },
  "bestSetup": "Snow with Wizard (or Mechanic/Goblin Tinkerer for Snow Pylon)"
}
```
**Shop Inventory (`Archmage`):**
| Item | Price | Copper | Condition |
| :--- | :--- | ---: | :--- |
| `Frostbite Blaster` | 20g | 200000 | Always |
| `Icicle Trident` | 20g | 200000 | Always |
| `Ice Star` | 20g | 200000 | Always |
| `Permafrost's Concoction` | 20g | 200000 | Always |
| `Super Mana Potion` | 15s | 1500 | Always |
| `Magic Scarf and Hat` | 5p | 5000000 | Always |
| `Frigid Monolith` | 25g | 250000 | Always |
| `Blood Rune` | 1g | 10000 | Player possesses an `Ice Barrage` |
| `Arctic Bear Paw` | 35g | 350000 | Post-All 3 Mechanical Bosses |
| `Frosty Flare` | 35g | 350000 | Post-All 3 Mechanical Bosses |
| `Cryophobia` | 35g | 350000 | Post-All 3 Mechanical Bosses |
| `Cryogenic Staff` | 35g | 350000 | Post-All 3 Mechanical Bosses |
| `Absolute Zero` | 60g | 600000 | Post-All Frost Moon mini-bosses (Everscream, Santa-NK1, Ice Queen) |
| `Eternal Blizzard` | 60g | 600000 | Post-All Frost Moon mini-bosses |
| `Winter's Fury` | 60g | 600000 | Post-All Frost Moon mini-bosses |
| Any Pylon | 10g | 100000 | Happy enough in matching biome |

---

##### 44. `Brimstone Witch` *(Always named: **Calamitas**)*
```json
{
  "name": "Brimstone Witch", "order": 44, "tier": "Post-Moon Lord", "hm": 2, "mod": "calamity",
  "img": "Brimstone_Witch.png", "imgSrc": "c", "wiki": "c",
  "hp": "960,000", "def": "120", "kb": "20%", "defendWeapon": "Brimstone Hellblast (inflicts Vulnerability Hex on Get fixed boi)",
  "role": "Endgame Enchantment & Exhuming service (no standard item shop)",
  "shortUnlock": "Defeat Supreme Witch, Calamitas",
  "unlock": [
    "Defeat Supreme Witch, Calamitas (Post-Moon Lord endgame boss).",
    "Have a vacant valid house."
  ],
  "services": [
    "Enchant: Applies powerful endgame Weapon Enchantments (major upside + drawback) for coins (cross-ref Spec 05)",
    "Disenchant: Removes active Weapon Enchantments",
    "Exhume: Transforms 5 eligible items into upgraded variants — Burning Sea → Rancor, The Community → Shattered Community, Entropy's Vigil → Cinders of Lament, Ghastly Visage → Gruesome Eminence, Void Eater Marionette → Metastasis (revertible via Shimmer)",
    "Donors button: Displays rotating Patreon donor credits (moved here after Drunk Princess removal in v2.0.5)"
  ],
  "prefs": {
    "biome": { "love": [], "like": ["Forest"], "dislike": ["Brimstone Crag"], "hate": [] },
    "npc":   { "love": [], "like": ["Clothier"], "dislike": ["Party Girl"], "hate": [] }
  },
  "bestSetup": "Forest with Clothier (keep away from Party Girl and Brimstone Crag)"
}
```
*(No standard item shop — service-only NPC. Does NOT sell pylons.)*

---

##### 45. `Town Piggy` *(Added in v2.2.0 "Hog Wild" — Town Pet!)*
```json
{
  "name": "Town Piggy", "order": 45, "tier": "Town Pet", "hm": 0, "mod": "calamity",
  "img": "Town_Piggy.png", "imgSrc": "c", "wiki": "c",
  "hp": "250", "def": "0", "kb": "50%",
  "role": "Town Pet (counts for Pylons) & transforms into Shady Salesman every night",
  "shortUnlock": "Use The Housing Contract (bought from Shady Salesman in Hardmode for 5g)",
  "unlock": [
    "Enter Hardmode and buy The Housing Contract (5g) from the Shady Salesman.",
    "Use it while a vacant house is available (and Shady Salesman isn't currently spawned).",
    "Moves in the next morning; transforms into Shady Salesman at 7:30 PM every night and reverts at 4:30 AM."
  ],
  "services": [
    "Counts toward Pylon networks without triggering NPC crowding penalties",
    "Guarantees nightly access to Shady Salesman's rotating stock (replaces 25% random chance)",
    "If named 'Techno', wears a Gold Crown"
  ],
  "prefs": null,
  "bestSetup": "Share a house with any town NPC to activate a Pylon and keep permanent nightly Shady Salesman access"
}
```

*(Miscellaneous Non-Town Encounterable Friendly NPCs listed on `Template:Master Template Characters`: **`Burrower`** [Cavern passive NPC, 500 HP, 90% DR, drops `Dubious Plating`, `Mysterious Circuitry`, `Burrower Beacon` (10%), ores incl. Cobalt/Palladium post-Plantera] and **`Divine Swine`** [Space encounter NPC, 5 HP, 99,999,999 DEF, coin-offering mechanic]. Include these under `DATA.enemies` with `kind: "Friendly / Misc NPC"` rather than `DATA.npcs` so town housing lists stay clean!)*

---

### 1.3 Complete Vanilla Town NPC Shop Additions & Changes in Calamity (v2.2.4)

> Verbatim from `calamitymod.wiki.gg/wiki/NPCs/Items_sold` and `NPCs`. **All vanilla NPCs** sell `Astral Pylon`, `Sulphur Pylon`, or `Sunken Pylon` (10g) when happy enough in those biomes, and `Crags Pylon` (10g) in the Brimstone Crag.

| Vanilla NPC | Added / Changed Item | Price | Condition |
| :--- | :--- | ---: | :--- |
| **Arms Dealer** | `M1 Garand` | 20g | Post-Skeletron |
| | `P90` | 35g | Hardmode |
| | `Boomstick` | 25g | Post-Queen Bee |
| | `Uzi` | 50g | Post-Plantera |
| **Clothier** | `Counter Scarf` | 20g | Always |
| | `Golden Key` | 15g | Hardmode |
| | `God Slayer Horned Helm` | 10g | Post-The Devourer of Gods |
| | `God Slayer Visage` | 10g | Post-The Devourer of Gods |
| | `Silva Helm` | 10g | Post-The Devourer of Gods |
| | `Silva Horned Helm` | 10g | Post-The Devourer of Gods |
| | `Silva Mask` | 10g | Post-The Devourer of Gods |
| **Cyborg** | `Martian Distress Remote` | 50g | Post-Golem |
| | `Lion Heart` | 1p 75g | Post-Polterghast |
| **Demolitionist** | `Deepcore GK2` | 20g | Post-any Mechanical Boss |
| **Dryad** | `Cinder Blossom Seeds` | 1s 50c | Post-Skeletron |
| | `Corrupt Seeds` | 5s | Graveyard in Crimson world (**always**, not HM-only) |
| | `Crimson Seeds` | 5s | Graveyard in Corrupt world (**always**, not HM-only) |
| | `Astral Grass Seeds` | 20s | Hardmode (not during Blood Moon) |
| | `Jungle Rose` | 3g | Always |
| | `Nature's Gift` | 15g | Always |
| | `Romajeda Orchid` | 40g | Always |
| **Dye Trader** | `Defiled Flame Dye` | 7g 50s | Hardmode |
| | `Exotic Scimitar` | 15g | Always |
| **Goblin Tinkerer** | `Stat Meter` | 5g | Always |
| | `Toolbox` | 5g | If Mechanic is present |
| **Mechanic** | `Builder Potion` | 2g | When happy enough |
| | `Combat Wrench` | 15g | Always |
| **Merchant** | `Wormhole Potion` | 10s | When happy enough |
| | `Music Box` | 10g | Always |
| | `Flare` | 7c | Player possesses `Firestorm Cannon` or `Spectralstorm Cannon` |
| | `Blue Flare` | 7c | Player possesses `Firestorm Cannon` or `Spectralstorm Cannon` |
| | `Angel Statue` | 5g | If Bandit is present *(Easter egg: if named "Morshu", drops 20–30 Gel, 30–50 Rope, 10–15 Bombs)* |
| **Painter** | `Paintball Gun` | 15g | Always |
| | `Calamity Canvas 2023` | 2g | Always |
| | `Calamity Canvas 2024` | 2g | Always |
| **Party Girl** | `Gender Change Potion` | 10s | When happy enough |
| **Princess** | `Music Box (Interlude 1)` | 10g | Post-Calamitas Clone |
| | `Music Box (Interlude 2)` | 10g | Post-Moon Lord |
| | `Music Box (Interlude 3)` | 10g | Post-Yharon, Dragon of Rebirth |
| | `Music Box (Devourer of Gods - Eulogy)` | 10g | Post-The Devourer of Gods |
| | `Music Box (Hardmode Interlude)` | 10g | VCMM enabled + Hardmode |
| | `Music Box (False Epilogue)` | 10g | VCMM enabled + Post-Moon Lord |
| | `Resonance Scepter` | 1p | Hardmode |
| | `Forgiveness` | 15g | If Brimstone Witch is present |
| | `Lantern Center` | 20g | Always |
| **Skeleton Merchant** | `Calcium Potion` | 10s | Full, Waning Gibbous, 3rd Quarter, Waning Crescent |
| | `Spelunker Flare` | 1s 50c | Has Firestorm/Spectralstorm Cannon, OR Night, OR Full Moon |
| | `Marrow` | 25g | Hardmode · 3rd Quarter or 1st Quarter |
| | `Giant Shell` | 15g | Waning Gibbous or Waxing Gibbous |
| | `Craw Carapace` | 15g | Waning Crescent or Waxing Crescent |
| **Steampunker** | `Astral Solution` | 15s | Non-Don't dig up / non-Get fixed boi worlds |
| | `Purple Solution` | 15s | Graveyard in Crimson world (non-DDU/GFB) |
| | `Red Solution` | 15s | Graveyard in Corrupt world (non-DDU/GFB) |
| | `Luci's Hairstyle` / `Military Uniform` / `Boots` / `Sight` | 10g each | Always |
| **Stylist** | `Stealth Hair Dye` | 5g | Player max Rogue Stealth > 0 |
| | `Wing Time Hair Dye` | 5g | Player max flight time > 0 |
| | `Adrenaline Hair Dye` | 5g | Revengeance Mode |
| | `Rage Hair Dye` | 5g | Revengeance Mode |
| | `Stylish Scissors` | 15g | Always |
| **Truffle** | `Odd Mushroom` | 5g | Always *(moved from Drunk Princess in v2.0.5)* |
| **Witch Doctor** | `Sunken Water Fountain` | 4g | Always |
| | `Sulphuric Water Fountain` | 4g | Always |
| | `Abyss Water Fountain` | 4g | Always |
| | `Astral Water Fountain` | 4g | Always |
| | `Brimstone Lava Fountain` | 4g | Always |
| **Wizard** | `Howl's Heart` | 20g | Always |
| | `Magic Missile` | 25g | Always |
| | `Resilient Candle` | 25g | Post-Moon Lord *(moved from Drunk Princess in v2.0.5)* |
| | `Spiteful Candle` | 25g | Post-Moon Lord *(moved from Drunk Princess in v2.0.5)* |
| | `Vigorous Candle` | 25g | Post-Moon Lord *(moved from Drunk Princess in v2.0.5)* |
| | `Weightless Candle` | 25g | Post-Moon Lord *(moved from Drunk Princess in v2.0.5)* |
| **Zoologist** | `Prismatic Lacewing` | 5g | ≥ 40% Bestiary |

*(Vanilla NPCs with NO new shop items in Calamity v2.2.4: Guide, Nurse [price scaling reworked], Golfer, Pirate, Tavernkeep, Tax Collector [tax scaling reworked], Santa Claus, Angler [quest rewards reworked], Traveling Merchant.)*

#### Global Vanilla Town NPC System Changes in Calamity
1. **All NPCs + Eternia Crystal** are immune to ALL debuffs.
2. **New Shop Alert:** Exclamation mark (`NPC_Shop_Alert_Icon.gif`) appears when new stock unlocks (toggleable via `New Shop Inventory Alerts`).
3. **NPC Combat Stat Scaling:**
   | Boss Defeated | +Defense | +Damage |
   | :--- | :---: | :---: |
   | Moon Lord | +20 | +60% |
   | Providence, the Profaned Goddess | +12 | +20% |
   | Polterghast | +12 | +20% |
   | The Devourer of Gods | +12 | +20% |
   | Yharon, Dragon of Rebirth | +12 | +20% |
   | Exo Mechs | +20 | +60% |
   | Supreme Witch, Calamitas | +20 | +60% |
4. **Nurse Price Scaling:** Healing cost ×5 while any boss is alive; ×2 in Expert; ×2 more in Death (**4× base** in Death w/o boss!). Scales by progression multiplier: Pre-boss **1×**, EoC **3×**, EoW/BoC **10×**, Skeletron/Queen Bee **25×**, Hardmode **60×**, Mechs **100×**, Plantera **150×**, Golem **200×**, Moon Lord **250×**, Providence **300×**, DoG **400×**, Yharon **500×**, Exo Mechs / SCal **600×** (at 600× w/ boss alive in Expert = **60g per 100 HP**!).
5. **Tax Collector Scaling:**
   - Pre-Plantera: `1s`/NPC/min (cap **50g**) · Post-Plantera: `2s`/NPC/min (cap **1p**) · Post-ML: `8s`/NPC/min (cap **4p**) · Post-DoG: `10s`/NPC/min (cap **5p**).
6. **Angler Quest Rework:** Guaranteed rewards at Quest **#3** (`High Test Fishing Line`), **#6** (`Fisherman's Pocket Guide`), **#10** (`Angler armor`), **#11** (`Weather Radio`), **#14** (`Sextant`), **#15** (`Tackle Box`), **#20** (`Angler Earring`), **#26** (`Enchanted Sundial`), **#28** (`Golden Bug Net`), **#30** (`Grand Marquis Bait` ×2–5 + `Golden Fishing Rod`). Master Bait chance `1/15 → 1/10`; Grand Marquis Bait `1/15`; bait stack `1 → 2`; quest scaling `25/50/100/150/200/250 → 10/20/30/40/50`.
7. **Deterministic Reforge System (`Remove Reforge RNG` config):** 6-tier modifier ladder (no negative weapon rolls, 50% cheaper reforges, all weapons reach best class modifier except Flails/Spears/Yoyos) — full table specified in **Spec 05**.
8. **Princess** is automatically liked by all Calamity Town NPCs (`Sea King`, `Bandit`, `Archmage`, `Brimstone Witch`).

---

### 1.4 Calamity Pylons (4 Total)

All 4 Pylons cost **10g** (sell **2g**), require **100 tiles** of their biome nearby (no NPC explicitly prefers any Calamity biome — satisfy happiness via paired NPCs who like/love each other or an overlapping preferred vanilla biome).

| Pylon | Biome | Map Color | NPC Requirement | Notes |
| :--- | :--- | :---: | :--- | :--- |
| **`Astral Pylon`** | Astral Infection | `#FF7F50` | 2 villagers nearby | Overlays underlying vanilla biome (Snow/Desert/Forest). |
| **`Crags Pylon`** | Brimstone Crag | `#FF4500` | **NONE** *(unique!)* | Functions permanently with 0 nearby NPCs once placed! |
| **`Sulphur Pylon`** | Sulphurous Sea | `#9ACD32` | 2 villagers nearby | Counts as Ocean biome for housing/happiness (e.g., Sea King + Pirate). |
| **`Sunken Pylon`** | Sunken Sea | `#40E0D0` | 2 villagers nearby | Ensure house isn't flooded; pair high-affinity NPCs (e.g., Arms Dealer + Nurse). |

---

## 2. Calamity Events & Upgraded Vanilla Events (`DATA.events`)

### 2.1 New Calamity Events (2)

#### Event A: `Acid Rain` (`order: 20`, `tier: "Calamity"`, `hm: 0`, `mod: "calamity"`, `img: "Caustic_Tear.png"`)
- **Biome:** Sulphurous Sea *(while active, normal Rain plays across the rest of the world)*.
- **Trigger:** Natural `1/360,000` per tick (`1/6,000` per second) post-EoC or in Hardmode (guaranteed **once** on first visit to Sulphurous Sea post-EoC); manual via **`Caustic Tear`**; preventable with **`Broken Water Filter`**; ends early via **`Torrential Tear`** or 4 minutes without kills.
- **Completion Points:** Tier 1 = **90 pts** · Tier 2 = **115 pts** · Tier 3 = **140 pts** *(Multiplayer: `floor(base × ln(players + e - 1))`)*.
- **Aftermath:** Shaking **Acidwood Trees** drops **`Sulphuric Scale`** (any tier) and **`Corroded Fossil`** (Tier 2 or 3).
- **Music:** `Music Box (Acid Rain - Tiers 1 and 2)` / `Music Box (Acid Rain - Tier 3)`.
- **Boss:** **`The Old Duke`** (spawns naturally at end of Tier 3, or manually via `Bloodworm` fishing bait).

| Tier | Unlock | Enemy / Mini-Boss | Pts / Kill | Notable Unique Drops |
| :---: | :--- | :--- | :---: | :--- |
| **1** | Post-EoC (or HM) | `Acid Eel` | 1 | `Sulphuric Scale` |
| **1** | Post-EoC (or HM) | `Nuclear Toad` | 1 | `Sulphuric Scale`, `Caustic Croaker Staff` |
| **1** | Post-EoC (or HM) | `Radiator` | 1 | `Sulphuric Scale`, `Radiating Crystal` *(catch w/ Bug Net)* |
| **1** | Post-EoC (or HM) | `Skyfin` | 1 | `Sulphuric Scale` |
| **2** | Post-Aquatic Scourge | `Acid Eel` / `Nuclear Toad` / `Radiator` | 0 | Tier 2 adds: `Slithering Eels` (Acid Eel) |
| **2** | Post-Aquatic Scourge | `Skyfin` | 1 | `Skyfin Bombers` |
| **2** | Post-Aquatic Scourge | `Irradiated Slime` | 0 | — |
| **2** | Post-Aquatic Scourge | `Flak Crab` | 1 | `Corroded Fossil`, `Flak Toxicannon` |
| **2** | Post-Aquatic Scourge | `Orthocera` | 1 | `Corroded Fossil`, `Orthocera Shell` |
| **2** | Post-Aquatic Scourge | `Sulphurous Skater` | 1 | `Corroded Fossil`, `Sulphurous Grabber` |
| **2** | Post-Aquatic Scourge | `Trilobite` | 1 | `Corroded Fossil` |
| **2** | Post-Aquatic Scourge | **`Cragmaw Mire`** *(Mini-Boss)* | **5** (T3: **4**) | `Nuclear Fuel Rod`, `Spent Fuel Container`, Trophy, Relic |
| **3** | Post-Polterghast | `Gamma Slime` | 1 | — |
| **3** | Post-Polterghast | **`Mauler`** *(Mini-Boss)* | **4** | `Shark Fin`, `Sulphuric Acid Cannon`, Trophy, Relic |
| **3** | Post-Polterghast | **`Nuclear Terror`** *(Mini-Boss)* | **8** | `Gamma Heart`, `Phosphorescent Gauntlet`, Trophy, Relic |

---

#### Event B: `Boss Rush` (`order: 21`, `tier: "Post-Moon Lord"`, `hm: 2`, `mod: "calamity"`, `img: "Terminus.png"`)
- **Trigger:** Hold use on **`Terminus`** *(unique Abyss Layer 4 Void Chest shrine item; renamed `Ogscule` on Get fixed boi)*. Use again to cancel.
- **Reward:** **`Rock`** (plus coins/hearts/healing potions; first-time kills of undefeated bosses still trigger normal loot & world unlocks!).
- **Key Mechanics:**
  - **5 Tiers, 44 Bosses total** in fixed intended-progression order (1s delay between bosses in Tiers 1–3; 6s delay in Tiers 4–5).
  - Minimum damage floor: Contact `240` (Expert/Rev+ `400`), +2 per boss; Projectile `220` (`360`), +1 (`+2`) per boss.
  - Enrage-outside-biome disabled for bosses like Hive Mind & Providence; Providence/EoL use Night/Day movesets without reactive DR or enrage DMG; EoW immune to all debuffs except Enraged & Shellfish Claps (99.9% DR first 10s); Golem head immune once detached; Exo Mechs auto-pick after 20s; SCal always hooded and doesn't vanish at 1% (prompts finish-off); multiplayer HP only scales up to 2 players; old Boss Rush Curses were removed in v2.0.2.001.
  - Music Boxes: `Boss Rush - Tier 1` / `Tier 2` / `Tier 3` / `Tier 4`.

**Exact 44-Boss Gauntlet Order & HP (Classic / Expert / Master):**
- **Tier 1 (13):** `King Slime` (300k/420k/535.5k) → `Desert Scourge` (1.15M/1.84M/2.346M) → `Eye of Cthulhu` *(sets Night)* (450k/585k/745.9k) → `Crabulon` *(sets Day)* (500k/800k/1.02M) → `Eater of Worlds` (930k/1.302M/1.66M) → `Brain of Cthulhu` (100k/170k/216.8k) → `The Hive Mind` (350k/560k/840k) → `The Perforators` (270k/432k/648k) → `Queen Bee` (315k/441k/562.3k) → `Deerclops` (315k/535.5k/682.8k) → `Skeletron` *(sets Night)* (150k/300k/382.5k) → `The Slime God` *(sets Day)* (760k/1.216M/1.824M) → `Wall of Flesh` *(teleports to Underworld)* (450k/630k/803.3k)
- **Tier 2 (9):** `Queen Slime` *(teleports back)* (200k/320k/408k) → `Cryogen` (300k/480k/720k) → `The Twins` *(Night)* (275k/412.5k/525.9k) → `Aquatic Scourge` *(Day)* (1M/1.6M/2.4M) → `The Destroyer` *(Night)* (600k/960k/1.148M) → `Brimstone Elemental` *(Day)* (500k/800k/1.02M) → `Skeletron Prime` *(Night)* (160k/240k/306k) → `Calamitas Clone` *(Night)* (520k/832k/1.248M) → `Plantera` *(Day)* (160k/224k/285.6k)
- **Tier 3 (10):** `Leviathan and Anahita` (860k/1.376M/2.064M) → `Astrum Aureus` *(Night)* (740k/1.184M/1.776M) → `Golem` *(Day)* (230k/345k/439.9k) → `The Plaguebringer Goliath` (370k/592k/888k) → `Empress of Light` *(Night)* (200k/280k/357k) → `Duke Fishron` *(Day)* (290k/348k/443.7k) → `Ravager` (592k/1M/1.5M) → `Lunatic Cultist` (220k/275k/350.6k) → `Astrum Deus` *(Night)* (650k/1.04M/1.56M) → `Moon Lord` (310k/465k/592.9k)
- **Tier 4 (9):** `Profaned Guardians` *(Day)* (215k/364k/546k) → `Dragonfolly` (300k/480k/720k) → `Providence, the Profaned Goddess` *(Day)* (1.25M/2M/3M) → `Ceaseless Void` (72k/115.2k/172.8k) → `Storm Weaver` (500k/800k/1.2M) → `Signus` (380k/608k/775.2k) → `Polterghast` (325k/520k/780k) → `The Old Duke` (400k/640k/960k) → `The Devourer of Gods` (1.5M/2.4M/3.6M)
- **Tier 5 (3):** `Yharon, Dragon of Rebirth` (740k/1.184M/1.776M) → `Exo Mechs` (1.9M/3.04M/4.56M) → `Supreme Witch, Calamitas` (900k/1.44M/2.16M)

*(Exact boss count: 13 + 9 + 10 + 9 + 3 = **44**.)*

---

### 2.2 Upgraded Vanilla Events in Calamity (14)

Tag each corresponding record in `DATA.events` with `"mod": "modified"` and append `"calChanges": [...]`.

| Vanilla Event | Buffs / Mechanics Changes | New Calamity Enemies & Drops |
| :--- | :--- | :--- |
| **`Pumpkin Moon`** | **Post-DoG Buff:** All enemies **3.5× HP**, **+30/+60 DMG** (Classic/Expert+); harder **Pumpking** AI. | Most enemies drop **`Nightmare Fuel`** (post-DoG). |
| **`Frost Moon`** | **Post-DoG Buff:** All enemies **2.5× HP**, **+30/+60 DMG**; harder **Ice Queen** AI. | Most enemies drop **`Endothermic Energy`** (post-DoG). |
| **`Solar Eclipse`** | **Post-DoG Buff:** All enemies **5× HP**, **+30/+60 DMG**. | `Deadly Sphere` → **`Defective Sphere`**; `Psycho`/`Reaper`/`Vampire` (post-Calamitas Clone) → **`Solar Veil`**; ALL enemies (post-DoG) → **`Darksun Fragment`**. |
| **`Blood Moon`** | HM fishing enemies inflict **Burning Blood**; massive spawn increase in **Death Mode**. | **`Horrible Hog`** (post-EoC; drops `Disgusting Meat`, `Laudanum`, `Blood Orb` ×10–12, unlocks **Shady Salesman**); ALL Blood Moon enemies → **`Blood Orb`**; `Wandering Eye Fish` → **`Bouncing Eyeball`**; `Dreadnautilus` → **`Blood Moon (Lore)`**; Fishing → **`Gorecodile`** (Blood Orb bag). VCMM music boxes. |
| **`Goblin Army`** | HM Revengeance: Goblin Sorcerer, Warlock & Shadowflame Apparition inflict **Shadowflame**. | `Goblin Sorcerer` → **`Plasma Rod`**; `Goblin Warlock` → **`Burning Strife`**, **`The First Shadowflame`**. |
| **`Pirate Invasion`** | Standard waves preserved. | `Pirate Deadeye` → **`Midas Prime`**. |
| **`Martian Madness`** | Manually summonable with **`Martian Distress Remote`** (sold by Cyborg post-Golem, 50g). | `Officer`/`Scrambler`/`Grunt`/`Gigazapper`/`Ray Gunner`/`Scutlix Gunner` → **`Doomsday Device`**; `Engineer`/others → **`Wingman`**; `Walker`/others → **`Nullification Pistol`**. |
| **`Sandstorm`** | Pre-HM natural start gated behind **Desert Scourge**; summonable in HM with **`Arid Artifact`**; `Mighty Wind` disabled while any boss is alive. | **`Great Sand Shark`** *(Mini-Boss, post-Plantera via `Sandstorm's Core`)* → `Grand Scale`, `Forbidden Fragment`, `Light/Dark Shard`, Trophy, Relic; `Sand Elemental` → **`Elemental in a Bottle`**, **`Oasis Elemental in a Bottle`**. |
| **`Rain & Blizzard`** | Manually toggleable with **`Torrential Tear`**; Storm Weaver triggers rain. | **`Fearless Goldfish Warrior`** (`Tin Helmet`; HM: `Magic Dagger`); **`Cloud Elemental`** *(Space, HM Rain)* → `Essence of Sunlight` (8–12), `Storm Saber`, `Eye of the Storm`; `Angry Nimbus` → **`Essence of Sunlight`**. |
| **`Old One's Army`** | **Right-click `Eternia Crystal`** to skip waves & speed up spawns. Most enemies immune to `Glacial State`, `Temporal Sadness`, `Time Distortion`, `Webbed` (except Goblin, Bomber, Javelin Thrower, Lightning Bug). | Standard Defender Medal rewards (T1–T3 unchanged; no extra Calamity-exclusive enemies). |
| **`Lunar Events`** | Standard 4 Pillars + Moon Lord flow. | ALL exclusive Pillar enemies drop **`Meld Blob`** (used directly in crafting — e.g., `Empyrean armor`, `Miracle Matter`; legacy `Meld Construct` was removed) + their matching Lunar Fragment. |
| **`The Torch God`** | Torches deal **1 DMG** in all difficulties but inflict scaling debuffs: Classic (`Cursed Inferno`, `Frostburn`, `On Fire!`), Expert+ (`Brimstone Flames`, `Shadowflame`), Rev+ (`God Slayer Inferno`, `Holy Flames`), Death (`Dragonfire`, `Vulnerability Hex`). | VCMM music boxes (`Torch God`, `Torch God - Revengeance`). |
| **`Lantern Night`** | Manually toggleable with **`Lantern Center`** (Princess, 20g). | VCMM music box (`Lantern Festival`). |
| **`Slime Rain`** | Standard vanilla mechanics preserved. | VCMM music box (`Slime Rain`). |

---

## 3. Biomes, Abyss Layers, Arsenal Labs & Shrines (`DATA.biomes`)

> [!IMPORTANT]
> **`Profaned Garden` is NOT part of base Calamity Mod v2.2.4** — it is generated by the separate **Infernum Mode** addon! Do NOT add it as a base Calamity biome in `DATA.biomes`. Likewise, the **`Workshop`** entry listed on `Biomes.wiki` is from the optional **Vanilla Calamity Mod Music (VCMM)** addon (Tiers 1–6 crafting area), not base Calamity.

### 3.1 Core Calamity Biomes (5) — `order: 19..23`

| # | Biome | Tier | Location & Generation | Key Blocks / Ores | Pylon | Chests / Crates / Unique Loot | Bosses |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 19 | **`Sunken Sea`** | Pre-HM / HM | Directly beneath Underground Desert. Flooded peaceful cavern w/ floating prism geodes & Table/Fan/Brain Corals (bubbles give Gills). | `Navystone`, `Eutrophic Sand`, `Sea Prism`, `Prism Shard`, `Mollusk Husk` (HM enemies) | `Sunken Pylon` | `Eutrophic Crate` (Pre-HM) / `Prism Crate` (HM); **Sunken Sea Bio-center Lab** at bottom. | `Giant Clam` *(Mini-Boss, post-DS)* |
| 20 | **`Sulphurous Sea`** | Pre-HM / HM / Post-ML | Replaces Ocean on **Dungeon side** (above Abyss). Acidwater fills poison meter over 12s (deals 25% HP, max 150; halved by Sulphurous armor / Sulphurskin Potion; negated by `Effigy of Decay` / `Abyssal Diving Suit`). | `Sulphurous Sand`, `Sulphurous Sandstone`, `Hardened Sulphurous Sandstone`, `Acidwood` trees | `Sulphur Pylon` | **4 fixed `Rusty Chest`s:** `Effigy of Decay` (island depths), `Broken Water Filter` (upper air pockets), `Scions Curio` (seafloor), `Rusty Beacon Prototype` (scrap piles); `Sulphurous Pots` (`Sulphuric Treasure`); `Sulphurous Crate` / `Hydrothermal Crate`. | `Aquatic Scourge`, `The Old Duke` *(+ Acid Rain)* |
| 21 | **`Abyss`** | Pre-HM → Post-ML | Chasm below Sulphurous Sea (Dungeon side). **4 distinct layers** (full spec in §3.2). Uses custom darkness, breath drain, defense loss, bleeding, and stealth detection radius! | `Sulphurous Shale`, `Abyss Gravel`, `Planty Mush`, `Pyre Mantle`, `Molten Pyre Mantle`, `Scoria Ore` (post-Golem), `Voidstone`, `Abyss Shell Fossil` | — | `Ancient Treasure Chest` (Layer 2, post-Skeletron), `Void Chest` shrine (Layer 4: **`Terminus`**), `Pots` (`Abyssal Treasure`). | `Primordial Wyrm` *(Hidden Boss — Chaos State trigger)* |
| 22 | **`Brimstone Crag`** | Pre-HM / HM / Post-ML | **Underworld** on Dungeon side (beneath Abyss). Lava inflicts `Searing Lava`. Scales sharply post-Providence (`Bloodstone`). | `Brimstone Slag`, `Scorched Remains`, `Infernal Suevite`, `Cinder Blossom`, `Lava Lily`, `Ancient Altar` | `Crags Pylon` *(no NPCs needed!)* | **`Ashen Chest`s** (central ruined bridge & houses): `Coastal Demonfish`, `Hellfire Arrow`, `Hellstone Bar`, `Slagfire Douser`, `Slurper Pole`; `Slag Crate` / `Brimstone Crate`. | `Brimstone Elemental` |
| 23 | **`Astral Infection`** | Hardmode | Meteor crashes on **Dungeon side** when Wall of Flesh is defeated (does NOT spread after impact). `Astral Ore` mineable post-Astrum Deus. | `Astral Dirt/Stone/Sand/Ice`, `Astral Monolith`, `Astral Ore`, `Starblight Soot` (enemy drops) | `Astral Pylon` | `Astral Beacon` on central monolith; `Monolith Crate` (Pre-HM Shimmer) / `Astral Crate` (HM). | `Astrum Aureus`, `Astrum Deus` |

---

### 3.2 Complete 4-Layer `Abyss` Survival Matrix

> **Critical Abyss Global Rules:** Air pockets deal **60 DPS** (stops at ≤100 HP). `Gills Potion` / `Neptune's Shell` / `Ocean Crest` do NOT grant infinite breath — they only slow drain! **Do NOT use `Rod of Discord`, `Normality Relocator`, or `Potion of Return`** (`Chaos State` spawns the **Primordial Wyrm** regardless of progression!). Natural life regen is disabled in Layers 2–4 (`Depths Charm`/`Abyssal Diving Gear` stops bleed in L2; `Abyssal Diving Suit` stops bleed in L3; **unpreventable in L4**). Non-boss outsiders take **1,500 DPS** from `Crush Depth`. Abyss Gravel leaks water naturally to refill accidental drains.

| Layer | Name & Tile Check (200+ tiles) | Water Color | Light Req (Reduced / Blackened) | Breath Loss | Extra Drowning DPS | Defense Loss *(w/ Anechoic Plating or Diving Suit)* | Recommended Tier & Key Loot / Enemies |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **1** | **Sulphuric Depths** (`Sulphurous Shale`) | Teal-green | `< 1` reduced | **20 / sec** | +30 DPS | **-15** *(-5)* | Pre-HM safe entry. `Aquatic Urchin`, `Baby Cannonball Jellyfish`, `Box Jellyfish`, `Cannonball Jellyfish`, `Moray Eel`, `Slab Crab`, `Sulflounder`, `Toxicatfish`, `Toxic Minnow`. |
| **2** | **Murky Waters** (`Abyss Gravel` / `Planty Mush`) | Dark teal-green | `< 3` reduced · `< 1` black | **60 / sec** | +60 DPS | **-30** *(-10)* | Post-Skeletron. **`Ancient Treasure Chest`s** (`Anechoic Plating`, `Archerfish`, `Ball O' Fugu`, `Black Anurian`, `Depths Charm`, `Herring Staff`, `Iron Boots`, `Lionfish`, `Strange Orb`, `Torrential Tear`), `Planty Mush`, `Scoria Ore`, `Abyss Vent`s. `Cuttlefish`, `Luminous Corvina`, `Laserfish`, `Oarfish`, `Viperfish`, `Toxic Minnow`. |
| **3** | **Thermal Vents** (`Pyre Mantle` / `Molten Pyre Mantle`) | Dark brown | `< 5` reduced · `< 3` black | **180 / sec** | +120 DPS | **-60** *(-20)* | Post-Golem (Scoria) / Post-Polterghast. `Thermal Vent`s. `Chaotic Puffer`, `Devil Fish`, `Giant Squid`, `Mirage Jelly`, `Laserfish`, `Oarfish`, `Viperfish`, `Colossal Squid`, `Eidolist` (`Eidolon Tablet`), `Gulper Eel`. |
| **4** | **The Void** (`Voidstone`) | Dark blue | `< 7` reduced · `< 5` black | **540 / sec** | +240 DPS | **-120** *(-40)* | Post-Polterghast. **Abyss Shrine `Void Chest`** (**`Terminus`** + `Abyss Shocker`/`Depth Crusher`/`Ink Bomb` + Void Torches), `Abyss Shell Fossil`. `Bloatfish`, `Bobbit Worm`, `Colossal Squid`, `Eidolist`, `Eidolon Wyrm`, `Gulper Eel`, `Reaper Shark`, **`Primordial Wyrm`**. |

*(Enemy Detection Multipliers: `Fish Alert` ×3.0 · `Reaver Headgear` set ×0.9 · `Abyss Shell Fossil` ×0.85 · `Abyssal Mirror` ×0.65 · `Anechoic Coating` ×0.5 · `Anechoic Plating` ×0.5 · `Eclipse Mirror` ×0.3.)*

---

### 3.3 World Structures & Mini-Biomes (6) — `order: 24..29`

| # | Structure | Location | Key Contents & Purpose |
| :-: | :--- | :--- | :--- |
| 24 | **`Planetoids`** | Space (6 Pre-HM types + 1 Post-ML) | **Main Planetoid** (center; houses **Space Bio-center Lab**), **Life Crystal** (moss stone + Life Crystal in Gold/Platinum bricks), **Ore** (opposite Pre-HM ore), **Jungle** (Water Chest), **Beehive** (mini Bee Hive), **Mushroom**, and **Exodium Planetoids** *(spawn post-Moon Lord; `Exodium Cluster` + `Luminite`)*. |
| 25 | **`Evil Island`** | Space (opposite-evil side) | **Crimson Island** (in Corruption worlds, right half) / **Corruption Island** (in Crimson worlds, left half). Contains locked opposite-evil **Biome Chest** (**`Vampire Knives`** / **`Scourge of the Corruptor`**) + Demonite/Crimtane Ore. |
| 26 | **`Vernal Pass`** | Underground Jungle | Natural large **Plantera arena** lined with `Vernal Soil` (grows `Giant Plantera Bulb`s). 5 vine cabins contain `Ivy Chest`s (`Anklet of the Wind`, `Belladonna Spirit Staff`, `Feller of Evergreens`, `Feral Claws`, `Staff of Regrowth`). Generates above Jungle Temple. |
| 27 | **`Forsaken Archive`** | Bottom of Dungeon | Large natural arena for **Ceaseless Void** & **Polterghast**. Center island has 2 chests (**left chest always holds `Shadow Key`**), `Spell Tome`, `Tally Counter`, books, paintings, Water Bolt chance. |
| 28 | **`Mechanic's Abandoned Shed`** | Surface Snow biome | Small ruined house with `Frozen Chest` containing building accessories (`Brick Layer`, `Extendo Grip`, `Paint Sprayer`, `Portable Cement Mixer`, `Presserator`, `Toolbox`). |
| 29 | **`Giant Bee Hive`** | Surface Jungle (hollow Living Mahogany Tree) | Larger Bee Hive with **2 Queen Bee Larvae** and **2 `Honey Chest`s** (`Bee Minecart`, `Bezoar`, `Flower Boots`, `Nature's Gift`). |

---

### 3.4 All 6 Draedon Bio-center Labs (`Arsenal Labs`, `order: 30`)

Plus multiple generic **`Abandoned Workshop`** and **`Abandoned Research Facility`** structures scattered in Caverns (contain `Suspicious Scrap`, `Aged Security Chest`s, `Charging Station`, `Power Cell Factory`, `Lab Turret`s). All Bio-center Labs feature `Androomba`, `Nanodroid`, `Repair Unit` (drops `Draedon Power Cell`), `Charging Station`, `Power Cell Factory`, `Dubious Plating`, `Mysterious Circuitry`, and `Lab Hologram Projector`.

| Bio-center Lab | Location & Core Block | Seeking Mechanism | Schematic | Draedon's Log | Codebreaker Component & Power Cell Cost | Notable Lab Treasure |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Sunken Sea** | Bottom of Sunken Sea (`Navyplate`) | `Cyan Seeking Mechanism` | `Schematic (Sunken Sea)` *(unencrypted!)* | `Marine Biology Log` | Unlocks `Decryption Computer` (**0 cells**) | Early pulse/turret recipes (`P-PLS`, `P-GSS`, `P-PMA`, `P-TSL`, `P-LSR`) |
| **2. Space (Planetoid)** | Center Main Planetoid (`Cinderplate`) | `Yellow Seeking Mechanism` | `Encrypted Schematic (Planetoid)` | `Low Orbit Study Log` | Requires `Decryption Computer` (**500 cells**) → unlocks `Long Ranged Sensor Array` | `Herb Bag`, all 7 vanilla Planter Boxes, `Prototype Plasma Drive` |
| **3. Jungle** | Underground Jungle (`Plagueplate`) | `Green Seeking Mechanism` | `Encrypted Schematic (Jungle)` | `Plague Nanomachine Log` | Requires `Long Ranged Sensor Array` (**950 cells**) → unlocks `Advanced Display` | `Abombination`, plague turrets, `B-LSR`/`B-GSS` |
| **4. Underworld** | Far edge opp. Brimstone Crag (`Havocplate`) | `Red Seeking Mechanism` | `Encrypted Schematic (Underworld)` | `Environmental Pollution Log` | Requires `Advanced Display` (**1,750 cells**) → unlocks `Voltage Regulation System` | **`Murasama`** *(Security Chest!)*, `Hellforge`, `Lead Anvil`, 5 `Hellstone Bar`, `Extractinator` |
| **5. Ice** | Underground Snow/Ice (`Elumplate`) | `White Seeking Mechanism` | `Encrypted Schematic (Ice)` | `Cryonic Material Log` | Requires `Voltage Regulation System` (**5,000 cells**) → unlocks `Auric Quantum Cooling Cell` | Unlocked Ice Chest *(no Staff of the Frost Hydra)*, Endgame Arsenal (`Tesla Cannon`, `Phaseslayer`, `Anomaly's Nanogun`, `A-PLS`) |
| **6. Cavern** | Cavern layer (`Onyxplate`) | `Onyx Seeking Mechanism` | — *(No schematic)* | — | — | Breakable Onyx Excavator → **`Onyx Excavator Key`** mount *(replaced old Cavern Shrine)* |

*(Total Codebreaker decryption cost: **8,200 Draedon Power Cells** = 34h 10m real time from 1 Power Cell Factory. Completing with `Auric Quantum Cooling Cell` enables contacting **Draedon** & summoning **Exo Mechs**!)*

---

### 3.5 All 11 Dedicated World Shrines (`order: 31`)

**9 Biome Shrines + 2 Other Shrines** *(the old Cavern, Ice Tomb, Planetoid Lab, and Underworld Shrines were replaced by Bio-center Labs; Jungle uses vanilla Jungle Shrines)*.

| # | Shrine Biome | Chest Type | Guaranteed Unique Item | Notable Extra Chest Contents |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Surface / Underground** | `Bamboo Chest` | **`Trinket of Chi`** | Pink Gel (12–15), Torches, Gold (2–4), Recall/Calming/Swiftness Potions *(1-tile shaft to surface!)* |
| 2 | **Underground Desert** | `Sandstone Chest` | **`Luxor's Gift`** | `Prism Shard` (6–8), **`Desert Key`**, Gold (8–10), Shine/Mining/Builder Potions |
| 3 | **Snow / Ice** | `Frozen Chest` | **`Frozen Cube`** | `Flinx Fur` (6–8), **`Frozen Key`**, Gold (8–10), Ice Cream (10–12) |
| 4 | **Marble Cave** | `Marble Chest` | **`Gladiator's Locket`** | Alt. world Gold/Platinum Bars (12–15), Endurance/Heartreach/Lifeforce Potions |
| 5 | **Granite Cave** | `Granite Chest` | **`Unstable Granite Core`** | `Geode` (6–8), Endurance/Heartreach/Lifeforce Potions |
| 6 | **Glowing Mushroom** | `Mushroom Chest` | **`Fungal Symbiote`** | **`Truffle Worm` (×3)**, Shine/Mining/Builder Potions |
| 7 | **Crimson** | `Flesh Chest` | **`Crimson Effigy`** | `Vertebra` (24–28), **`Crimson Key`**, Battle/Hunter/Dangersense Potions |
| 8 | **Corruption** | `Lesion Chest` | **`Corruption Effigy`** | `Rotten Chunk` (24–28), **`Corruption Key`**, Battle/Hunter/Dangersense Potions |
| 9 | **Abyss (Layer 4)** | `Void Chest` | **`Terminus`** | `Abyss Shocker` / `Depth Crusher` / `Ink Bomb` *(or `Old Shoe` on Zenith)*, Void Torches, Return/Greater Luck Potions |
| 10 | **Shimmer Shrine** *(Other)* | `Gold Chest` | Surface landmark above **The Aether** | Angel Statue, Life/Mana Crystal, Gold/Platinum Bars, Can of Worms, Greater Luck Potion |
| 11 | **Roxcalibur Shrine** *(Other)* | *(Placed sword)* | **`Roxcalibur`** | Cavern layer directly above The Underworld (no chest) |

*(Note: Shady Salesman resells #1–#8 after you obtain each item once, rotating 1 per Moon Phase.)*

---

## 4. Calamity Fishing, Crates, Rods, Bait & Quest Fish (`DATA.fishingGuide`)

### 4.1 Exact Schema Extension on `DATA.fishingGuide`

Keep existing keys (`powerFactors[]`, `cratePairs[]`, `anglerMilestones[]`) and append:
- `cratePairs[]`: add **4 Calamity biome pairs** (total **17 pairs / 34 crates**).
- `anglerMilestones[]`: update with Calamity's guaranteed quests (**#3, #6, #10, #11, #14, #15, #20, #26, #28, #30** — see §1.3 #6).
- New keys: `augmentedVanillaCrates[]`, `fishingAccessories[]`, `fishingPoles[]`, `bait[]`, `questFish[]`, `biomeCatches[]`, `gearCatches[]`.

### 4.2 All 8 Calamity Crates (4 Pre-HM / HM Pairs — 10% base / 20% Crate Potion)

All crates: `sell: 1g`, `stack: 9999`, `research: 5`. **HM crates** share standard HM Ore/Bar rolls (Cobalt/Palladium unlocked HM; Mythril/Orichalcum post-1 Mech; Adamantite/Titanium post-2 Mechs) plus potions, coins, bait, and biome exclusives:

| Biome | Pre-HM Crate | HM Crate | Unique / Highlight Loot Pools |
| :--- | :--- | :--- | :--- |
| **Astral Infection** | **`Monolith Crate`** *(Shimmer only in Pre-HM)* | **`Astral Crate`** | `Astrophage` (1/20 pet); HM adds **`Starblight Soot`** (4–10, 1/2). |
| **Brimstone Crag** *(lava)* | **`Slag Crate`** | **`Brimstone Crate`** | `Slagfire Douser` (1/10), `Scorched Bone` (20–50, 1/3); HM adds **`Essence of Havoc`** (2–5, 1/2). |
| **Sulphurous Sea** | **`Sulphurous Crate`** | **`Hydrothermal Crate`** | 1 of 4 **Rusty Chest** items (`Broken Water Filter`, `Effigy of Decay`, `Rusty Beacon Prototype`, `Scions Curio`, 100%) + Sulphurous blocks (20–50); HM adds **1 of 10 Abyss Ancient Treasure Chest items** (`Ball O' Fugu`, `Archerfish`, `Black Anurian`, `Herring Staff`, `Lionfish`, `Anechoic Plating`, `Depths Charm`, `Iron Boots`, `Strange Orb`, `Torrential Tear`, 100%). |
| **Sunken Sea** | **`Eutrophic Crate`** | **`Prism Crate`** | **`Prism Shard`** (4–10, 1/2), `Navystone`/`Eutrophic Sand`/`Driftwood` (20–50), all 5 colored Corals (10–20). |

**Augmented Vanilla Crates:**
- `Golden Crate` / `Titanium Crate`: adds `Flare Gun`, `Shoe Spikes`, `Band of Regeneration`, `Mace`, `Enchanted Knife Staff` (1/4 each), **`Grand Marquis Bait`** (3–7, 1/6).
- `Wooden Crate` / `Pearlwood Crate`: adds **`Kylie`** (1/100).
- `Oasis Crate` / `Mirage Crate`: adds **`The Comb`** (1/8).
- `Boreal Crate`: adds **`Essence of Eleum`** (2–5, 1/2).
- `Azure Crate`: adds **`Essence of Sunlight`** (2–5, 1/2).

### 4.3 All 9 Calamity Fishing Accessories (`fishingAccessories[]`)

| Accessory | Tier | Rarity | Sell | Source | Effect |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **`Acrobatic Bobber`** | Pre-HM | 3 | 1g | Crafted | +10 fishing power; fishing minigame where moving shifts bobbers into surface rings to auto-hook & reel items. |
| **`Alluring Bait`** | Pre-HM | 2 | 40s | Fished (Sulphurous Sea) | +10 fishing power; increases yield of potion ingredient fish. |
| **`Enchanted Pearl`** | Pre-HM | 2 | 40s | Crafted | +10 fishing power; +15% crate & loot-fish catch chance; crates are 25% more likely to be higher quality. |
| **`Feral Bobber`** | HM | 7 | 9g | Crafted | +`10 + 0.25 × (Max HP − Current HP)` fishing power; hold Right-Click minigame drains HP to speed up catches & damage hooked enemies. |
| **`Fish Stocks`** | Pre-HM | 1 | 1g 55s 40c *(buy 7g 77s)* | `Shady Salesman` | Displays Fish Stocks UI; scales stats by stock state (effects persist when unequipped until stocks return to even or higher). |
| **`Sunken Sinker`** | Pre-HM | 2 | 40s | Crafted | +10 fishing power; allows fishing while submerged in liquid (bobber floats at player height; directional minigame). |
| **`Supreme Bait Tackle Box Fishing Station`** | HM | 4 | 2g | Crafted | **+50 fishing power**; line never breaks; reduced bait consumption; **allows fishing in lava**. |
| **`Volcanic Sinker`** | HM | 8 | 12g | Crafted | +10 fishing power; **allows fishing in lava**; move bobbers into liquid rifts to auto-reel contained items. |
| **`Wulfrum Bobber`** | Pre-HM | 1 | 20s | Crafted | Directional fishing minigame; consecutive hits empower and speed up the rod. |

### 4.4 All 9 Calamity Fishing Poles

| Fishing Pole | Power | Rarity | Sell | Source | Special Effect |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `Wulfrum Fishing Pole` | 10% | 1 | 20s | Crafted | Can fish up Wulfrum items |
| `Navy Fishing Rod` | 20% | 2 | 40s | Crafted | Damages nearby enemies when held |
| `Heron Rod` | 25% | 3 | 80s | Crafted | Increased fishing power in Space |
| `Slurper Pole` | 25% | 3 | 80s | `Soul Slurper` / Ashen Chest | **Can fish in lava** |
| `Verstaltite Fishing Rod` | 35% | 5 | 4g 80s | Crafted | Increased fishing power in Snow biome |
| `Feral Double Rod` | 40% | 7 | 9g 60s | Crafted | Fires **2 lines** at once |
| `Rift Reeler` | 45% | 8 | 12g | Crafted | Fires **3–5 lines** at once · **Can fish in lava** |
| `Early Bloom Rod` | 60% | 12 | 30g | Crafted | Fires **6 lines** · Line never snaps |
| `The Devourer of Cods` | 75% | 14 | 40g | Crafted | Fires **10 lines** · Line never snaps · **Can fish in lava** |

### 4.5 All 7 Calamity Baits

| Bait | Power | Rarity | Source / Special Effect |
| :--- | :---: | :---: | :--- |
| `Arcturus Astroidean` | 40% | 3 | Fished in Astral Infection (HM); **×1.1 fishing power** in Astral or Sulphurous Sea |
| `Baby Ghost Bell` | 20% | 2 | Sunken Sea critter (Bug Net) |
| `Bloodworm` | **4444%** | 13 | Abyss/Sulphurous critter (or Sea King, 1p post-Old Duke); **summons `The Old Duke`** in Sulphurous Sea |
| `Grand Marquis Bait` | **75%** | 4 | Angler 30th quest (2–5) / Golden & Titanium Crates (3–7, 1/6) |
| `Rage Bait` | **100%** | 1 | Shady Salesman (15s, Moon 1/3/5/7); Sonar effect, **66.67% junk chance** |
| `Sea Minnow` | 20% | 2 | Sunken Sea critter (Bug Net) |
| `Twinkler` | 40% | 2 | Astral Infection critter (Bug Net) |

### 4.6 All 8 Calamity Quest Fish *(vanilla 41 + 8 = **49 Quest Fish**)*

| Quest Fish | Height | Biome & Condition |
| :--- | :--- | :--- |
| `Brimlish` | Any | Brimstone Crag (post-Brimstone Elemental) |
| `Eutrophic Sandfish` | Any | Sunken Sea (post-Desert Scourge) |
| `Fish of Eleum` | Any | Snow biome (Hardmode) |
| `Havocfish` | Any | Brimstone Crag (Hardmode) |
| `Serpentuna` | Any | Sunken Sea (Hardmode) |
| `Slurpfish` | Any | Brimstone Crag (post-Skeletron) |
| `Sunbeam Fish` | Space / Sky | Any (Hardmode) |
| `Surf Clam` | Any | Sunken Sea (post-Desert Scourge) |

### 4.7 Biome Fish (18) & Gear Catches (10)

**Fish (18):**
- **Sunken Sea:** `Greenwave Loach` (sell), `Prismatic Guppy` (Cooked Fish), `Sunken Sailfish` (`Soaring Potion`, Seafood Dinner).
- **Sulphurous Sea:** `Planty Mush` (block / Life Fruit / Fathom Swarmer armor).
- **Brimstone Crag (lava):** `Crag Bullhead` (Sashimi), `Coastal Demonfish` (`Hadal Stew`), `Shadowfish` (`Shadow Potion`, also Surface Night), `Charred Lasher` (HM sell), `Bloodfin` (Post-Providence, heals 240 HP + regen!).
- **Astral Infection (HM):** `Twinkling Pollox` (Cooked Fish), `Aldebaran Alewife` (`Gravity Normalizer Potion`), `Procyonid Prawn` (Cooked Shrimp), `Arcturus Astroidean` (40% bait).
- **General / Events:** `Enchanted Starfish` (Surface Night, +20 permanent Mana), `Stuffed Fish` (Surface Day, herb/seed bag), `Glimmering Gemfish` (Cavern, Gem bag), `Gorecodile` (Blood Moon, Blood Orb bag), `Fish of Flight` (HM Space, Souls of Flight bag).

**Gear Catches (10):**
- **Sunken Sea:** `Sea Spirit Amulet` (Pre-HM post-DS, acc), `Sparkling Empress` (Pre-HM post-DS, weapon), `Serpent's Bite` (HM, 3-hook grapple).
- **Sulphurous Sea:** `Alluring Bait` (Pre-HM, +10 fishing power acc).
- **Brimstone Crag (lava):** `Dragoon Drizzlefish` (Pre-HM/HM, weapon).
- **Astral Infection (HM):** `Gacruxian Mollusk` (Rogue weapon), `Polaris Parrotfish` (weapon), `Ursa Sergeant` (acc).
- **Any / Underground:** `Spadefish` (Underground, fast early pickaxe), `Floodtide` (HM post-Leviathan & Anahita, weapon).

---

## 5. Calamity Bestiary — Mini-Bosses, Enemies & Critters (`DATA.enemies`)

### 5.1 Official Mini-Bosses & Notable Heavy / Rare Enemies (Exact v2.2.4 Stats)

Format: `Classic / Expert / Master` *(where Calamity uses `{{dv}}` — note `dr` = Damage Reduction %)*.

| Name | Class / Tier | Biome / Event | HP (C / E / M) | DMG | DEF / DR | KB Res | Notable Drops & Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| **`Giant Clam`** | **Official Mini-Boss** *(Pre-HM / HM)* | Sunken Sea *(post-DS)* | **Pre-HM:** 1,250 / 2,500 / 2,810<br>**HM:** 7,500 / 15,000 / 16,875 | Slam: 50/100/135 (HM 100/200/270) *(def. dmg)*; Pearls: 70/112/69 | 9999 closed; 10 open (HM 35) | 100% | `Navystone` (30–40), `Mollusk Husk` (HM, 25–30), Pearls, `Amidias' Pendant`, `Giant Pearl`, HM 1/4 (`Poseidon`, `Clamor Rifle`, `Shellfish Staff`, `Clam Crusher`), Trophy, Relic. Unlocks **Sea King**. |
| **`Great Sand Shark`** | **Official Mini-Boss** *(HM)* | Desert Sandstorm *(post-Plantera, `Sandstorm's Core`)* | 9,200 / 14,720 / 22,080 *(Rev: 17,600)* | Contact: 100/160/240 *(def. dmg)*; Blast: 40/60/75 | 40 | 100% | `Grand Scale` (1, +1 Expert 33.3%), `Forbidden Fragment`, `Light/Dark Shard` (50% ea), Trophy, Relic. Inflicts `Heavy Bleeding`. |
| **`Cragmaw Mire`** | **Official Mini-Boss** *(HM / Post-ML)* | Acid Rain T2 / T3 | **T2:** 4,000 / 6,400<br>**T3:** 80,630 / 129,008 | Contact: T2 66/112, T3 160/272 *(def. dmg)*; Beam: 40/64 (T3 120/192) | 25 (T3: 80) | 100% | `Spent Fuel Container`, `Nuclear Fuel Rod`, Trophy, Relic. Inflicts `Irradiated`. |
| **`Mauler`** | **Official Mini-Boss** *(Post-ML)* | Acid Rain T3 | 90,000 / 144,000 / 216,000 | Contact: 135/270/405 *(def. dmg)*; Bubble: 110/220/330 | 50 | 100% | `Shark Fin` (2–4), `Sulphuric Acid Cannon` (33.3%), Trophy, Relic. Inflicts `Irradiated`. |
| **`Nuclear Terror`** | **Official Mini-Boss** *(Post-ML)* | Acid Rain T3 | 90,000 / 144,000 | Contact: 135/228/342 *(def. dmg)*; Bullet/Mist: 48/76/96 | 50 / **30% DR** | 100% | `Phosphorescent Gauntlet` (33.3%), `Gamma Heart` (33.3%), Trophy, Relic. Inflicts `Irradiated`. |
| **`Horrible Hog`** | **Event Mini-Boss** *(Pre-HM, v2.2.0)* | Blood Moon *(post-EoC, or Powder on Piggy)* | 700 | Contact: 20; Charge: 28; Slam: 26; Eyes: 52/78 | 14 | 0% | `Disgusting Meat`, `Laudanum` (25/33.3%), `Money Trough` (50%), `Bloody Tear` (10%), `Blood Orb` (10–12). Unlocks **Shady Salesman**. Takes 300% DMG from `Finch Staff`! |
| `Cnidrion` | Heavy Enemy *(Pre-HM)* | Desert | 280 / 560 / 630 | Water Blast: 18 / 36 / 48 | 6 | 95% | `Sturdy Fossil` (4–5), `Ilmeris' Spark` (25%), Banner. |
| `Earth Elemental` | Heavy Enemy *(HM)* | Cavern | 3,800 / 7,600 / 8,550 | Charge: 50/100/135 *(def. dmg)*; Rocks: 30/44/54 | 20 | 95% | `Earthen Pike` (25%), `Slag Magnum` (25%), Banner. Inflicts `Armor Crunch`. |
| `Cloud Elemental` | Heavy Enemy *(HM)* | Space + Rain | 6,000 / 12,000 / 13,500 | Charge: 38/76/102; Tornado: 80/100/63; Lightning: 76/100/57 | 18 | 95% | `Essence of Sunlight` (8–10 / 10–12), `Storm Saber` (20%), `Eye of the Storm` (33.3%), Banner. |
| `Plaguebringer` | Heavy Enemy *(HM)* | Jungle / UG Jungle | 8,750 / 17,500 / 19,687 | Charge: 70/140/189 *(def. dmg)*; Stinger: 104/140; Rocket: 144/200 | 24 | 100% | `Stinger`, `Plague Cell Canister` (8–12), `Plagued Fuel Pack` (25%), `Plague Caller` (2%), Banner. |
| `Colossal Squid` | Heavy Enemy *(Post-ML)* | Abyss L3–L4 | 130,000 / 260,000 / 292,500 | Charge: 150/300/405 *(def. dmg)*; Ink Bomb: 140/220 | 50 | 95% | `Black Ink` (12–16), `Depth Cells` (post-Lev), `Ink Bomb` (33.3%), `Calamari's Lament` (33.3% post-Polterghast), Banner. |
| `Reaper Shark` | Heavy Enemy *(Post-ML)* | Abyss L4 | 100,000 / 200,000 / 225,000 | Contact: 160/320/432 *(def. dmg)* | 70 | 100% | `Voidstone` (40–50), `Anechoic Coating` (2–3), `Depth Cells`, `Reaper Tooth` (6–8 post-Polter), `Deep Sea Dumbbell` & `Valediction` (33.3% post-Polter), Banner. |
| `Eidolon Wyrm` | Heavy Enemy *(Post-ML)* | Abyss L4 | 160,000 / 320,000 / 360,000 | Segment contact *(scales)* | — | 100% | `Voidstone` (30–40), `Lumenyl` (post-Lev), `Ectoplasm` (post-Plantera), `Grand Dad`/`Eidolic Wail`/`Eidolon Staff` (33.3% post-Polter), `Abyss Shell Fossil` (2%), Banner. |
| **`Primordial Wyrm`** | **Hidden Boss** *(Post-ML)* | Abyss L4 *(Chaos State)* | 2.5M / 4M / 7.2M *(Rev 4.8M, Death 6M)* | Massive endgame boss *(cross-ref Spec 03)* | — | 100% | `Voidstone` (80–100), `Ectoplasm` (21–32), `Lumenyl` (50–135), `Abyss Shell Fossil`, `Eidolic Wail`, `Halibut Cannon`, `Grand Dad`, `Omega Healing Potion` (5–15), `Thank You` (1%). |
| `Atlas` | Heavy Enemy *(HM)* | Astral Surface | Pre-AA: 1,200/2,400/3,600<br>Post-AA: 1,800/3,600/5,400 | Swing: 70/140/210 (Post-AA: 100/200/300) *(def. dmg)* | 40 (50) | 92–96% | `Starblight Soot`, `Titan Heart` (100%), `Titan Arm` (10% post-AA), Banner. |
| `Bohldohr` | Heavy Enemy *(HM)* | Jungle Temple | 600 / 1,200 / 1,800 | 80 / 160 / 240 | 32 | 5% | `Lihzahrd Power Cell` (2%), `Stohne` (10–26), `Solar Tablet Fragment` (14.3%), `NO` (GFB post-Exo/SCal), Banner. |
| `Renegade Warlock` | Heavy Enemy *(HM / Post-ML)* | Brimstone Crag & Dungeon | Pre-Prov: 300/600/900<br>Post-Prov: 3,000/6,000/9,000 | 50/100/150 (Post-Prov: 100/200/300) | 16 (30) | 75% | `Essence of Havoc` (50%), `Hellkite` (12.5% post-Plantera), `Bloodstone` (25% post-Prov), Banner. |
| `Ice Clasper` | Heavy Enemy *(HM)* | Snow / Ice | 500 / 1,000 / 1,500 | Ram: 32/64/96; Crystal: 48/72/90 | 12 | 65% | `Essence of Eleum` (100%), `Ancient Ice Chunk` (20%), `Frost Barrier` (20%), Banner. |
| `Clam` | Passive/Aggro *(Pre-HM / HM)* | Sunken Sea | 150 (HM: 300) | 30 (HM: 60) | 9999 passive; 6 (HM 15) | 95% | `Navystone` (8–12), `Mollusk Husk` (HM 50%), Pearls, Banner. |

> [!NOTE]
> **`Armored Digger` — REMOVED (`{{historical content}}`).** Do NOT include it in active `DATA.enemies`.

---

### 5.2 Complete Biome & Event Enemy Roster (v2.2.4 — `Template:Master Template Characters` + `Enemies.wiki` + `Critters.wiki`)

- **Pre-Hardmode Enemies (53 entries across 13 biomes + Other):**
  - *Surface (9):* `Clad Crab`, `Fearless Goldfish Warrior` *(also Rain)*, `Rotdog`, `Wulfrum Amplifier`, `Wulfrum Drone`, `Wulfrum Gyrator`, `Wulfrum Hovercraft`, `Wulfrum Rover`, `Zombie (bucket)`
  - *Underground (3):* `Amethyst Crawler`, `Sapphire Crawler`, `Topaz Crawler`
  - *Cavern (3):* `Diamond Crawler`, `Emerald Crawler`, `Ruby Crawler`
  - *Ocean (4):* `???` *(spawns Leviathan & Anahita!)*, `Box Jellyfish`, `Frogfish`, `Moray Eel`
  - *Space (2):* `Aero Slime`, `Sunskater`
  - *Desert (3):* `Amber Crawler`, `Cnidrion`, `Stormlion`
  - *Snow (1):* `Rimehound`
  - *Corruption (2):* `Ebonian Blight Slime`, `Hive Tumor` *(spawns The Hive Mind!)*
  - *Crimson (2):* `Crimulan Blight Slime`, `Perforator Cyst` *(spawns The Perforators!)*
  - *Brimstone Crag (5):* `Calamity Eye`, `Despair Stone`, `Heat Spirit`, `Scryllar`, `Soul Slurper`
  - *Sulphurous Sea (5):* `Aquatic Urchin`, `Gnasher`, `Sulflounder`, `Toxicatfish`, `Trasher`
  - *Sunken Sea (5):* `Clam`, `Eutrophic Ray`, `Ghost Bell`, `Prism-Back`, `Sea Floaty` *(+ `Giant Clam` mini-boss post-DS)*
  - *Abyss L1–L2 (10):* `Box Jellyfish`, `Cannonball Jellyfish`, `Cuttlefish`, `Laserfish`, `Luminous Corvina`, `Moray Eel`, `Oarfish`, `Slab Crab`, `Toxic Minnow`, `Viperfish`

- **Hardmode Enemies (44 entries across 14 biomes):**
  - *Underground (1):* `Overloaded Soldier`
  - *Cavern (2):* `Earth Elemental`, `Perennial Slime`
  - *Ocean (1):* `Mantis Shrimp`
  - *Snow (4):* `Aurora Spirit`, `Cryo Slime`, `Cryon`, `Ice Clasper`
  - *Space (2):* `Cloud Elemental` *(Rain)*, `Shockstorm Shuttle`
  - *Jungle (6):* `Melter`, `Pestilent Slime`, `Plaguebringer`, `Plagueshell`, `Plague Charger`, `Viruling`
  - *Hallow (1):* `Crystal Crawler`
  - *Dungeon (1):* `Renegade Warlock`
  - *Jungle Temple (1):* `Bohldohr`
  - *Astral Infection (14):* `Aries`, `Astraglomerate` *(spawns `Glomerling`)*, `Astral Probe`, `Astral Slime`, `Astralachnea`, `Atlas`, `Fusion Feeder`, `Hadarian`, `Mantis`, `Nova`, `Sightseer Collider`, `Sightseer Spitter`, `Stellar Culex`
  - *Brimstone Crag (2):* `Infernal Congealment`, `Renegade Warlock`
  - *Sulphurous Sea (2):* `Anthozoan Crab`, `Belching Coral`
  - *Sunken Sea (2):* `Blinded Angler`, `Sea Serpent`
  - *Abyss L3–L4 (6):* `Chaotic Puffer`, `Devil Fish`, `Eidolist`, `Giant Squid`, `Gulper Eel`, `Mirage Jelly`

- **Post-Moon Lord Enemies (11 entries):**
  - *Cavern (1):* `Bloom Slime` · *Dungeon (1):* `Phantom Spirit` · *Jungle (1):* `Draconic Swarmer`
  - *Hallow & Underworld (3):* `Impious Immolator`, `Profaned Energy`, `Scorn Eater`
  - *Abyss L4 (5):* `Bloatfish`, `Bobbit Worm`, `Colossal Squid`, `Eidolon Wyrm`, `Reaper Shark`

- **Event Enemies & Event Mini-Bosses (17 entries):**
  - *Rain (2):* `Cloud Elemental`, `Fearless Goldfish Warrior`
  - *Sandstorm (1):* `Great Sand Shark` *(Mini-Boss)*
  - *Blood Moon (1):* `Horrible Hog`
  - *Acid Rain T1 (4):* `Acid Eel`, `Nuclear Toad`, `Radiator`, `Skyfin`
  - *Acid Rain T2 (6):* `Cragmaw Mire` *(Mini-Boss)*, `Flak Crab`, `Irradiated Slime`, `Orthocera`, `Sulphurous Skater`, `Trilobite`
  - *Acid Rain T3 (3):* `Gamma Slime`, `Mauler` *(Mini-Boss)*, `Nuclear Terror` *(Mini-Boss)*

- **Boss Servants (33):** `Aquatic Aberration`, `Aureus Spawn`, `Brimling`, `Brimstone Heart`, `Cataclysm`, `Catastrophe`, `Cataclysmic Construct`, `Catastrophic Construct`, `Corrupt Slime Spawn`, `Cosmic Lantern`, `Cosmic Mine`, `Crab Shroom`, `Crimson Slime Spawn`, `Crimson Slime Spawn (spiked)`, `Dank Creeper`, `Dark Energy`, `Dark Heart`, `Desert Nuisance`, `Desert Nuisance (young)`, `Flame Pillar`, `Hive Blob`, `Phantom`, `Polterghast (Clone)`, `Polterghast Hook`, `Plague Homing Missile`, `Plague Mine`, `Rock Pillar`, `Ruby Jewel`, `Sepulcher`, `Soul Seeker`, `Soul Seeker (Supreme)`, `Sulphurous Sharkron`, `Tooth Ball (Old Duke)`.
- **Other / Misc Enemies (5):** `Exhumed Brimstone Heart`, `Indignant Soul Seeker`, `Lecherous Orb`, `Mysterious Portal (Persecuted)`, `Super Dummy` *(plus Arsenal Lab hazard `Lab Turret` & passive misc NPCs `Burrower`, `Divine Swine`)*.
- **Critters (13):**
  - *Terrestrial (10):* `Androomba`, `Androomba Pal`, `Baby Flak Crab`, `Bloodworm`, `Gold Piggy`, `Nanodroid`, `Piggy`, `Repair Unit`, `Shroomble`, `Twinkler`
  - *Aquatic (3):* `Baby Cannonball Jellyfish`, `Baby Ghost Bell`, `Sea Minnow`

> **Combined `DATA.enemies` Count:** `359` vanilla rows + `162` unique Calamity non-boss entries from `Enemies.wiki` (incl. `Burrower`, `Divine Swine`, `5` official mini-bosses, `Horrible Hog`, `33` boss servants, `5` other) + `Lab Turret` + `13` Calamity critters = **535 rows** (matching `Bestiary.wiki`'s **201 new Bestiary entries** once the 30 bosses/hidden bosses and excluded dummy/servants are reconciled).

---

### 5.3 Automated Bestiary Scraping & Enrichment Strategy (`scripts/scrape_calamity_enemies.py`)

Because `https://calamitymod.wiki.gg/api.php` **directly serves full MediaWiki wikitext with zero anti-bot challenge**:
1. **Seed List Source:** Fetch `Template:Master Template Characters`, `Enemies`, and `Critters` via `action=query&prop=revisions&rvprop=content&rvslots=main&format=json`. Union all unique titles (excluding `{{historical content}}` redirects like `Armored Digger`, and routing `Bosses` to `DATA.bosses` per Spec 03).
2. **Batch Infobox Extraction:** Query `titles=E1|E2|...|E20` (chunks of 20) via `action=query&redirects=1`. Parse `{{npc infobox ...}}` for:
   - `life`, `damage`, `defense`, `dr`, `knockback`, `environment`/`environment2`, `banner`, `hardmode`, `postml`, `debuff*`, `immune*`, and numbered/custom drop rows.
   - Expand `{{dv|C|E|R|M}}` into `Classic / Expert / Master` strings (`terraria-dex` format) and preserve Revengeance/Death notes in `note` or `revHp`/`deathHp`.
   - Set `"kind"`: `"Mini-Boss"` for the 5 official mini-bosses + `Horrible Hog`; `"Critter"` for the 13 critters (populate `critterItem` & `bait`); `"Boss Servant"` for the 33 servants; `"Enemy"` for everything else.
3. **Banner & Image Resolution:** If `banner = yes`, resolve `img: "<Enemy>_Banner.png"` (fallback to `<Enemy>.png` sprite when no banner exists, e.g., mini-bosses/critters/servants). Set `"imgSrc": "c"`, `"wiki": "c"`.
4. **Drop Linking:** Cross-validate every extracted drop name against merged `DATA.items` (`items` map) and append to both `enemy.drops[]` AND `item.drops[]` (with `env` matching `enemy.env`). Do NOT rely solely on Cargo `Drops` table — infobox `custom` rows capture conditional drops (`post-Polterghast`, `post-Leviathan`, `Hardmode-only`) that Cargo templates occasionally flatten.
5. **Validation Checks:** Assert 0 historical/removed pages (`Armored Digger`, `Drunk Princess`), 0 unparsed `{{dv|...}}` templates left in `hp`/`dmg`, and 100% of `5` official mini-bosses + `13` critters + `4` hidden bosses accounted for.
