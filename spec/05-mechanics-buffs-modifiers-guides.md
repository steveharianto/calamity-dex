# 05 — Mechanics, Buffs/Debuffs, Modifiers/Enchantments & Reference Guides Spec

> **Target Repo:** `C:\Users\STEVEN\Documents\[99] Others\GitHub\calamity-dex\`
> **Reference Codebase:** `C:\Users\STEVEN\Documents\[99] Others\GitHub\terraria-dex\` (`js/guides.js`, `js/store.js`, `js/wiki.js`, `scripts/add_player_guides_data.js`, `data/terraria-data.js`)
> **Verified Against:** Live `https://calamitymod.wiki.gg/api.php` — **Calamity Mod v2.2.4** (*"Maintenance's Harbinger"*, 2026-08-09, tModLoader 1.4.4)
> **Scope:** Implementation-ready specification ONLY. Do NOT write site code in this phase.

---

## 0. Version Guardrails (Verified Live v2.2.4 vs Outdated 2.0.x Sources)

Every item, formula, and mechanic below was fetched directly from live `calamitymod.wiki.gg` wikitext (`action=query&prop=revisions`). Do **NOT** re-introduce stale 2.0.0–2.0.4 data:

| Topic | Stale / Outdated Info (DO NOT USE) | Live Calamity v2.2.4 Truth |
|---|---|---|
| **Drunk Princess NPC** | Hardmode vendor for alcohols & candles | **Removed in v2.0.5.** **4 Candles** sold by **Wizard** post-Moon Lord (`25g` each). **23 Alcohols** crafted at a **Keg**. `Fabsol's Vodka` → **`Purple Haze`**. |
| **Warding Scaling** | `+4 → +6 → +8 → +10 DEF` progression scaling | **Removed.** Instead, **15 lower-tier vanilla accessory prefixes** were reworked into +1 tier / `+43.76%` value sidegrades (e.g. `Hard` = `+3% DR`, `Armored` = `+2 DEF / +1.5% DR`). |
| **Stealth Accessory Prefixes** | `Quiet`, `Cloaked`, `Camouflaged` | **Removed.** Only **`Silent`** (`+8%` stealth regen) remains (alongside `Dauntless`, `Invigorating`, and voucher-only `Friendly`). |
| **Tinkerer Vouchers & Town NPC #5** | Absent | Added in **v2.2.0 ("Hog Wild")**: **`Shady Salesman`** (post-`Horrible Hog`) sells **5 Tinkerer Vouchers** (`7g`) granting BiS/targeted OR unique **`Horrible`** / **`Friendly`** modifiers! |
| **Enchantment Costs** | `20×` sell price for standard | **`10×` sell price** for standard Enchantments & disenchanting; **`20×` (capped at `10 Platinum`)** for **`Exhume`**. |
| **Permanent HP/Mana Items** | `Blood Orange`, `Elderberry`, `Dragonfruit`, `+50` mana | Renamed/buffed: **`Sanguine Tangerine`**, `Miracle Fruit`, **`Tainted Cloudberry`**, **`Sacred Strawberry`** (`+25 HP` each); Mana items give **`+60` each** → **`380` base max Mana** (`200` crystals/starfish + `180` permanent), **`580` total max Mana cap with gear** (bypasses vanilla's `400` cap!). Plus **`Celestial Onion`** (`+1` accessory slot!). |
| **Difficulty Modes** | Malice removed forever; Rev/Death on any difficulty | **Revengeance = Expert-only**; **Death = Master-only**; **Malice Indicator (`#f08080`)** is an active Difficulty Indicator toggle **exclusively in Legendary Mode** (FTW/GFB + Master), inheriting Death Mode + Legendary Mode (`2.0.1` only removed the old standalone Malice Mode). |
| **Combo Potions** | `Yharim's Stimulants`, `Cadance`, `Triumph`, `Shattering` | **Removed** post-1.4.4 (44-buff cap). Pull active potions strictly from `Buff potions` / `Alcohols` / `Flasks` / `Recovery potions`. |
| **Tracer & Wing Names** | `Celestial Tracers`, `Elysian Tracers`, `Drew's Wings` | Renamed in v2.2.4: **`Moon Walkers`**, **`Void Striders`**, **`Seraph Tracers`**, **`Wings of Rebirth`** (include legacy names in `aliases[]` for Spotlight!). |
| **Shimmer RoD → RoH** | Post-Moon Lord | Gated behind **BOTH `Supreme Witch, Calamitas` AND `Exo Mechs`**! |
| **Profaned Garden** | Base Calamity biome | **Infernum addon only** — NOT base Calamity. |

---

## 1. Modifiers, Reforging Rework, Tinkerer Vouchers & Enchantments

Extends `renderModifiersPage()` in `js/wiki.js` (line 1472) and `DATA.modifiers` / `DATA.bestModifiers` in `data/calamity-data.js`.

### 1.1 Schema Extensions (`DATA.modifiers`)

```json
{
  "name": "Flawless",
  "pool": "rogue",
  "tier": 2,
  "val": "+209.85%",
  "bis": 1,
  "sourceMod": "calamity",
  "stats": { "dmg": 15, "spd": 10, "crit": 5, "vel": 10, "stealthDmg": 15 },
  "voucherOnly": false,
  "reworkNote": null
}
```

- **`pool` enum:** `"all" | "accessory" | "melee" | "ranged" | "magic" | "universal" | "rogue" | "voucher" | "common"`
  - Add filter tabs `["rogue", "Rogue"]` and `["voucher", "Voucher-Only"]` (or include `Friendly`/`Horrible` under `accessory`/`common` with a `"Voucher"` badge!).
- **`sourceMod`:** `"vanilla" | "calamity" | "reworked"`
- **`stats` keys (new):** `stealthDmg` (`%` Stealth Strike damage — also boosts Rogue damage at full stealth even if weapon lacks a stealth strike), `stealthGen` (`%` stealth regeneration), `maxLife` (flat HP), `regen` (`HP/s`), `minions` (`+1`), `ap` (flat Armor Penetration, with optional `scaling` string e.g. `"+1 (2 HM / 3 Post-ML)"`), `dr` (`%` DR), `luck` (`+0.05`), `manaCost` (`%`), `magicDmg` (`%`).

---

### 1.2 Complete Rogue Weapon Modifier Pool (`16` Modifiers — 100% Live v2.2.4)

*(Source: `calamitymod.wiki.gg/wiki/Modifiers`. Note: `Sharp` and `Pointy` are shared with Melee weapons.)*

| Prefix | Damage | Speed | Crit | Velocity | Stealth Strike DMG | Tier | Value % | BiS |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|
| **Flawless** | `+15%` | `+10%` | `+5%` | `+10%` | **`+15%`** | `+2` | `+209.85%` | **★ BiS** |
| **Vicious** | `+10%` | `+5%` | `—` | `+15%` | `—` | `+2` | `+76.42%` | |
| **Lethal** | `+10%` | `+5%` | `+2%` | `+5%` | `+5%` | `+2` | `+75.38%` | |
| **Serrated** | `+10%` | `+15%` | `—` | `+5%` | `—` | `+2` | `+61.41%` | |
| **Mighty** | `+15%` | `—` | `—` | `—` | `+5%` | `+2` | `+61.35%` | |
| **Feathered** | `—` | `+15%` | `—` | `+10%` | `—` | `+2` | `+60.02%` | |
| **Sleek** | `—` | `+10%` | `—` | `+15%` | `—` | `+2` | `+60.02%` | |
| **Hefty** | `+10%` | `—` | `—` | `—` | `+15%` | `+2` | `+60.02%` | |
| **Glorious** | `+10%` | `+5%` | `—` | `—` | `—` | `+1` | `+33.40%` | |
| **Sharp** *(shared w/ Melee)* | `+15%` | `—` | `—` | `—` | `—` | `+1` | `+32.25%` | |
| **Pointy** *(shared w/ Melee)* | `+10%` | `—` | `—` | `—` | `—` | `+1` | `+21.00%` | |
| **Radical** | `+5%` | `+5%` | `—` | `+5%` | `-10%` | `0` | `+8.55%` | |
| **Blunt** | `-15%` | `—` | `—` | `—` | `—` | `-1` | `-27.75%` | |
| **Flimsy** | `-10%` | `—` | `—` | `—` | `-10%` | `-1` | `-34.39%` | |
| **Unbalanced** | `—` | `-15%` | `—` | `-5%` | `—` | `-1` | `-34.79%` | |
| **Atrocious** | `-15%` | `—` | `—` | `-10%` | `-10%` | `-2` | `-52.60%` | |

---

### 1.3 Calamity Accessory Modifier Pool (`4` New) & Altered Vanilla Accessory Modifiers (`15` Reworked)

#### A. New Calamity Accessory Modifiers (`4` active; `Quiet`/`Cloaked`/`Camouflaged` REMOVED!)
| Prefix | Effect | Tier | Value % | Source |
|---|---|---:|---:|---|
| **Dauntless** | `+20 max life` | `+1` | `+43.76%` | Normal / Reforge |
| **Invigorating** | `+0.25 HP/s life regen` | `+1` | `+43.76%` | Normal / Reforge |
| **Silent** | `+8% stealth regeneration` | `+1` | `+43.76%` | Normal / Reforge |
| **Friendly** | Summons a **Pigion** (pushes foes away; drag & release at >20.5/30.7 mph to explode for **`12 × Pigions`** guaranteed-crit **all-class damage**, scaling w/ class boosts & minion effects — buffed `7 → 12` in v2.2.2!) | `+2` | `+150%` | **Tinkerer Voucher ONLY** (`50%` chance) |

*(Scraper note: `Modifiers.wiki` still displays stale `+1 minion / +1 / +43.76%` for `Friendly`; `Tinkerer_Vouchers.wiki` + the **v2.2.2** changelog are authoritative (`+2 / +150%`). Also include unique weapon modifier **`Horrible`** — `-34% DMG, +66% Size, -99% KB, +2 Rarity, +150% Value`, **Combat Voucher ONLY** at `50%` chance!)*

#### B. All `15` Altered Vanilla Accessory Modifiers (`sourceMod: "reworked"`, all `+1 rarity` & `+43.76% value`!)
| Prefix | Vanilla Bonus | Calamity v2.2.4 Rework |
|---|---|---|
| **Precise** | `+2% crit` | `+2% crit` · **`+1 AP`** (`+2` HM / **`+3` Post-ML**) |
| **Lucky** | `+4% crit` | `+4% crit` · **`+0.05 luck`** |
| **Jagged** | `+1% DMG` | **`+2% DMG`** · **`+1 AP`** (`+2` HM / **`+3` Post-ML**) |
| **Spiked** | `+2% DMG` | `+2% DMG` · **`+2 DEF`** |
| **Angry** | `+3% DMG` | **`+2% DMG`** · **`+2% crit`** |
| **Hard** | `+1 DEF` | **No DEF** · **`+3% DR`** |
| **Guarding** | `+2 DEF` | `+2 DEF` · **`+2% move speed`** |
| **Armored** | `+3 DEF` | **`+2 DEF`** · **`+1.5% DR`** |
| **Arcane** | `+20 max mana` | `+20 max mana` · **`+2% magic DMG`** · **`-2% mana cost`** |
| **Wild** | `+1% melee spd` | **`+2% melee spd`** · **`+2% DMG`** |
| **Rash** | `+2% melee spd` | `+2% melee spd` · **`+2% crit`** |
| **Intrepid** | `+3% melee spd` | **`+2% melee spd`** · **`+2% move speed`** |
| **Brisk** | `+1% move spd` | **`+2% move spd`** · **`+1 AP`** (`+2` HM / **`+3` Post-ML**) |
| **Fleeting** | `+2% move spd` | `+2% move spd` · **`+2% DMG`** |
| **Hasty** | `+3% move spd` | **`+2% move spd`** · **`+2% crit`** |

*(Top-tier vanilla prefixes `Warding` `+4 DEF`, `Menacing` `+4% DMG`, `Quick` `+4% move spd`, `Violent` `+4% melee spd` retain their vanilla stat bonuses while inheriting the global `+1 rarity` / `+43.76% value` adjustment.)*

---

### 1.4 Goblin Tinkerer Tiered Reforging Rework & Tinkerer Vouchers (`DATA.reforgeTiers` & `DATA.tinkererVouchers`)

Controlled by Calamity config **`Remove Reforge RNG`** (enabled by default). Source: `calamitymod.wiki.gg/wiki/NPCs#Reforge_System_Rework` & `/wiki/Tinkerer_Vouchers`.

- **Deterministic 6-Tier Climb:** Every reforge advances the item's tier up toward **Tier 6** (Tier 0 rolls a random valid modifier). **Reforging past Tier 6 stays at Tier 6 forever** (weapons always give BiS; accessories cycle ONLY within the Tier 6 pool).
- **No Negative Weapon Prefixes:** Weapons can **never** roll negative prefixes when reforging!
- **50% Cost Reduction:** All reforge value costs are **halved (`-50%`)** (vanilla + Calamity). Plus the **Bandit** NPC partially refunds Goblin Tinkerer reforge spending!
- **Weapon Eligibility Rules:** Flails, spears, and yoyos cannot roll `Legendary` (cap at `Godly`). Zero-KB weapons cannot roll KB-boosting modifiers. Ranged weapons with `useTime < 6` skip speed modifiers. Magic weapons with `mana < 5` skip mana-cost-reducing modifiers.

| Category | Tier 1 | Tier 2 | Tier 3 | Tier 4 | Tier 5 | Tier 6 (Max / BiS) |
|---|---|---|---|---|---|---|
| **Accessories** *(note: `Quiet`/`Cloaked`/`Camouflaged` removed in v2.2.4 — exclude!)* | `Hard`, `Jagged`, `Brisk`, `Wild` | `Guarding`, `Spiked`, `Precise`, `Fleeting`, `Rash` | `Armored`, `Angry`, `Hasty`, `Intrepid`, `Arcane` | **`Warding`, `Menacing`, `Quick`, `Violent`, `Lucky`, `Silent`** *(T4–T6 combined pool!)* | *(same)* | *(same)* |
| **Melee (Non-Swords)** | `Keen`, `Forceful`, `Strong` | `Hurtful`, `Zealous`, `Ruthless` | `Demonic`, `Superior` | `Godly` *(T4–T6)* | `Godly` | **`Godly`** |
| **Melee (Swords & Tools)** | `Keen`, `Nimble`, `Nasty`, `Heavy`, `Light`, `Strong`, `Forceful` | `Hurtful`, `Ruthful`, `Zealous`, `Quick`, `Pointy`, `Bulky` | `Murderous`, `Agile`, `Large`, `Dangerous`, `Sharp` | `Massive`, `Unpleasant`, `Savage`, `Superior` | `Demonic`, `Godly`, `Deadly` | **`Legendary`** *(Tools: `Light` also in T1 & T6)* |
| **Ranged** | `Keen`, `Nimble`, `Nasty`, `Forceful`, `Strong`, `Powerful` | `Hurtful`, `Ruthless`, `Zealous`, `Intimidating`, `Quick` | `Agile`, `Murderous`, `Hasty`, `Staunch`, `Unpleasant` | `Superior`, `Demonic`, `Sighted` | `Godly`, `Rapid`, `Deadly` | **`Unreal`** |
| **Magic** | `Keen`, `Nimble`, `Nasty`, `Furious`, `Strong`, `Forceful` | `Hurtful`, `Zealous`, `Quick`, `Taboo`, `Manic`, `Ruthless` | `Agile`, `Murderous`, `Adept`, `Celestial`, `Unpleasant` | `Superior`, `Demonic`, `Mystic` | `Godly`, `Masterful`, `Deadly` | **`Mythical`** |
| **Summon** | `Nimble`, `Furious` | `Quick`, `Taboo`, `Manic`, `Forceful`, `Strong` | `Adept`, `Celestial`, `Hurtful` | `Deadly`, `Mystic`, `Superior`, `Demonic` | `Masterful`, `Godly` | **`Mythical`, `Ruthless`** |
| **Rogue** | `Keen`, `Nimble`, `Nasty`, `Forceful`, `Strong`, `Radical`, `Pointy` | `Hurtful`, `Ruthless`, `Zealous`, `Quick`, `Sharp`, `Glorious` | `Murderous`, `Agile`, `Unpleasant`, `Feathered`, `Sleek`, `Hefty` | `Superior`, `Demonic`, `Mighty`, `Serrated` | `Godly`, `Deadly`, `Vicious`, `Lethal` | **`Flawless`** |

#### All `5` Tinkerer Vouchers (Sold by `Shady Salesman` for `7g` post-Goblin Army)
Favorite in inventory → consumed on next Goblin Tinkerer reforge (`50%` targeted/BiS, `50%` unique **`Horrible`** on Combat or **`Friendly`** on Accessory vouchers!):

| Voucher | Target Pool | Valid Modifiers | Moon Phase Condition |
|---|---|---|---|
| **Combat Voucher** | Weapons | `Demonic`, `Legendary`, `Unreal`, `Mythical`, `Flawless`, `Ruthless`, `Godly` *(50% `Horrible`)* | Always |
| **Aggressive Voucher** | Accessories | `Jagged`, `Angry`, `Spiked`, `Menacing`, `Precise`, `Lucky` *(50% `Friendly`)* | Waxing/Waning Gibbous & Crescent (2, 4, 6, 8) |
| **Hurried Voucher** | Accessories | `Brisk`, `Fleeting`, `Hasty`, `Quick` *(50% `Friendly`)* | Full, New, 1st/3rd Quarter (1, 3, 5, 7) |
| **Odd Voucher** | Accessories | `Arcane`, `Wild`, `Rash`, `Intrepid`, `Violent`, `Silent` *(50% `Friendly`)* | Waxing/Waning Gibbous & Crescent (2, 4, 6, 8) |
| **Unbreakable Voucher** | Accessories | `Hard`, `Guarding`, `Armored`, `Warding`, `Invigorating`, `Dauntless` *(50% `Friendly`)* | Full, New, 1st/3rd Quarter (1, 3, 5, 7) |

---

### 1.5 Brimstone Witch Enchantments (`12` Standard + `Exhume` — 100% Live v2.2.4)

Unlocked **post-Supreme Witch, Calamitas**. Opening the **Enchant** interface for the first time grants the **`Brimstone Locus`** (highlights Exhumable items in inventory).
- **Cost:** **`10 ×` item sell value** (standard Enchant **and** Disenchant). **`Exhume`** costs **`20 ×` sell value, capped at `10 Platinum`** (before Happiness / `Discount Card` / `Greedy Ring`).
- Does **NOT** change item value or rarity, and stacks cleanly **alongside** Goblin Tinkerer prefixes (displayed as `"Aflame Strong Photon Ripper"` in `#8B0000` pulsing text).
- **Item Restrictions:** `Eternity` cannot take `Oblatory`; `The Final Dawn` cannot take `Resentful` or `Bloodthirsty`; `Heavenly Gale` cannot take `Ephemeral`; consumable weapons cannot be enchanted.

| Enchantment | Classes | Tools? | Exact Positive Effect | Exact Curse / Drawback |
|---|---|:---:|---|---|
| **Aflame** | Melee, Ranged, Magic, Rogue | Yes | Hits inflict **`Vulnerability Hex`** (`2s`). | Holding weapon inflicts **`Weak Brimstone Flames`** (`-3.5 HP/s`, no natural regen). |
| **Ephemeral** | Melee, Ranged, Magic | Yes | Starts at **`1.26×`** DMG (Exhaustion bar = `1600`; refills `+60/s`, `26.66s` full recharge). | Each use drains `max(10, useTime × 2.25)`. Multiplier `lerp(0.77, 1.26, 2^ratio - 1)` down to **`0.77×`**. |
| **Withering** | Melee, Ranged, Magic, Rogue | Yes | On hit taken, heals `ln(D) × D^(2/3) / 177,000` (up to `100%`, resets `D`). Grants **`+60%` DMG** during `Withered` (`18s`). | `Withered` blocks positive regen & deals `floor(5 × 1.5^(holdTicks/87))` exponential DoT while held. |
| **Resentful** | Melee (non-true), Ranged, Magic, Summon, Rogue | No | Up to **`1.45×`** DMG at **`≥150` blocks** (`2400 px`). | Drops to **`0.7×`** DMG at **`≤~16` blocks** (`250 px`). |
| **Bloodthirsty** | Melee (non-true), Ranged, Magic, Summon, Rogue | No | Up to **`1.75×`** DMG at **`≤~11` blocks** (`175 px`). | Drops to **`0.75×`** DMG at **`≥25` blocks** (`400 px`). |
| **Persecuted** | Melee (proj.), Ranged, Magic, Summon, Rogue | No | `25,000 HP` Demon Portal (`5s` life) spawns every `30s` or when hit; lowering to `1 HP` spawns 5 friendly blue demons (`17,000` base DMG). | Above `1 HP` spawns 5 hostile red demons (`360/450/540` DMG). Damaging a new portal enrages existing blue demons! |
| **Lecherous** | Melee (non-true), Ranged, Magic, Rogue | No | Spawns `180k / 270k HP` harmless **Lecherous Orb** between player & cursor; killing it drops **7 hearts (`140 HP`)**. | Orb attracts & intercepts homing projectiles (kill slowly — drops fewer hearts while fading in). |
| **Tainted** | Melee (projectile melee only) | No | Two giant red skeletal arms swing copies of the weapon for **`5×` base true melee DMG**. | Completely **removes projectile firing**. |
| **Oblatory** | Magic | No | **`-40%` mana cost** and **`+25%` DMG** (both multiplicative!). | `25%` chance per mana use to consume **`5 HP`** (bypasses regen/i-frames/DEF). |
| **Traitorous** | Magic | No | Using below `25%` mana spends all remaining mana to launch a **Mana Demon** (`80 × mana` magic DMG). | After `~1s`, turns around and attacks **the player** (`360/450/540` DMG). |
| **Indignant** | Summon | No | Spawns hostile `100k / 150k HP` demons (`270` DMG) on use; death releases **4 homing heal orbs (`40 HP`)**. | Demons actively attack the player. |
| **Hellbound** | Summon | No | Minions scale `1× → 1.6×` DMG over `40s`; idle `8.33%` explosion every `40` frames (`2,000` base) & final **`6,000`** base explosion. | Minions automatically explode & **despawn after `40s`**. |

#### All `5` Exhumed Transformations (`Exhume` — Cannot Be Disenchanted; **Shimmer Reverts!**)
| Original Item | Exhumed Item | Notes |
|---|---|---|
| **Burning Sea** | **Rancor** | Irreversible except via **Shimmer** |
| **The Community** | **Shattered Community** | Only Exhumable accessory; unlocks Rage Meter even outside Revengeance! |
| **Entropy's Vigil** | **Cinders of Lament** | Irreversible except via **Shimmer** |
| **Ghastly Visage** | **Gruesome Eminence** | Irreversible except via **Shimmer** |
| **Void Eater Marionette** | **Metastasis** | Irreversible except via **Shimmer** |

---

### 1.6 Updated `DATA.bestModifiers` Cards (**7 Primary Entries** + Tool Callout Bar)

| # | `id` | `label` | `pool` | `accent` | `best` | `alt` | `summary` | `note` |
|---:|---|---|---|---|---|---|---|---|
| 1 | `melee-swing` | Melee (Swords & Whips) | `melee` | `var(--c-melee)` | `Legendary` | `Godly` | `+15% DMG · +10% Spd · +5% Crit · +10% Size · +15% KB` | Guaranteed at Tier 6 with `Remove Reforge RNG` enabled. |
| 2 | `melee-nonsize` | Melee (Non-Size / Custom) | `melee` | `var(--c-melee)` | `Godly` | `Demonic` | `+15% DMG · +5% Crit · +15% KB` | Flails, spears, yoyos, and custom-swing weapons cap at `Godly`. |
| 3 | `ranged` | Ranged (Bows & Guns) | `ranged` | `var(--c-ranged)` | `Unreal` | `Demonic / Rapid` | `+15% DMG · +10% Spd · +5% Crit · +10% Vel · +15% KB` | Weapons with `useTime < 6` skip speed bonuses; zero-KB caps at `Demonic`/`Rapid`. |
| 4 | `magic` | Magic Weapons | `magic` | `var(--c-magic)` | `Mythical` | `Demonic / Masterful` | `+15% DMG · +10% Spd · +5% Crit · -10% Mana · +15% KB` | Weapons with `mana < 5` skip mana-cost reductions. |
| 5 | `summon` | Summoner (Minions/Sentries) | `universal` | `var(--c-summon)` | `Ruthless` | `Mythical` | `+18% DMG · -10% KB` | Highest raw minion DPS (minions cannot crit). Use `Legendary` on Whips. |
| 6 | `rogue` | **Rogue Weapons** | `rogue` | `var(--c-rogue)` | **`Flawless`** | `Vicious / Lethal` | `+15% DMG · +10% Spd · +5% Crit · +10% Vel · +15% Stealth Strike DMG` | Calamity Tier 6 Rogue BiS; boosts full-stealth hits even without stealth strikes. |
| 7 | `accessory` | Accessories (All Classes) | `accessory` | `var(--c-acc)` | `Warding / Menacing` | `Lucky / Silent / Dauntless / Friendly` | `+4 DEF (Warding) · +4% DMG (Menacing) · +4% Crit & +0.05 Luck (Lucky) · +8% Stealth Gen (Silent)` | All accessory prefixes give `+1 rarity` & `+43.76% value`. `Friendly` requires a Tinkerer Voucher (`50%`). |

*(Below the 7 cards, render a compact **Tools** strip: Pickaxes/Axes/Hammers = **`Light`** (`+15% Spd · -10% Size`, Tier 1 & 6); Drills/Chainsaws = `Godly`/`Demonic`.)*

---

## 2. Complete Calamity Buffs, Debuffs, Potions, Flasks, Alcohols & Candles

Extends `terraria-dex`'s `DATA.buffs` (`173` vanilla entries). **Scraper pulls 100% of live entries** from `calamitymod.wiki.gg/wiki/Buffs`, `/wiki/Debuffs`, `/wiki/Potions`, `/wiki/Alcohols`, `/wiki/Flasks`, and `/wiki/Candles`.

### 2.1 Extended `DATA.buffs` Schema
Add optional Calamity fields:
- `sourceMod`: `"vanilla" | "calamity" | "reworked"`
- `kind`: `"Buff" | "Debuff" | "Station" | "Flask" | "Alcohol" | "Candle"`
- `element`: `"Heat" | "Cold" | "Electricity" | "Water" | "Sickness" | null`
- `dps`, `defDelta`, `drDelta`, `duration`, `bossImmunities[]`, `npcVendor`, `exclusiveGroup` (`"candles"` | `"flasks"`), `reworkNote`.

---

### 2.2 Calamity Debuffs & Elemental System + `9` Vanilla Debuff Reworks

#### Elemental Vulnerability Groups (pulled directly from `Debuffs.txt`):
- **Cold:** `Frostbite`, `Frostburn`, `Nightwither`, `Voidfrost`, `Wind Chilled`
- **Water:** `Crush Depth`, `Eutrophication`, `Hadopelagic Pressure`, `Riptide`
- **Sickness:** `Absorber Affliction`, `Acid Venom`, `Astral Infection`, `Brain Rot`, `Burning Blood`, `Plague`, `Poisoned`, `Sage Poison`, `Sulphuric Poisoning`, `Whispering Death`
- **Electricity:** `Auric Rebuke`, `Electrified`, `Galvanic Corrosion`, `Static Discharge`, `Vermillion Flux`
- **Heat:** `Banishing Fire`, `Brimstone Flames`, `Burning`, `Cursed Inferno`, `Daybroken`, `Demonic Flames`, `Dragonfire`, `God Slayer Inferno`, `Hellfire`, `Holy Flames`, `Oiled`, `On Fire!`, `Searing Lava`, `Shadowflame`, `True Vulnerability Hex`, `Vulnerability Hex`, `Weak Brimstone Flames`
- **Other / Stat Shred / Status:** `Armor Crunch` (`-15 DEF`, `0.85×` enemy DR / `-50%` player DR), `Crumbling` (`-10 DEF`, `0.92×` enemy DR / `-30%` player DR), `Irradiated` (`-10 DEF`, `-10%` player DR), `Vulnerability Hex` (`-20 DEF`, `-10%` player DR), `Wither` (`-20 DEF`), `Absorber Affliction` (`0.8×` enemy DR), `Profaned Weakness` (`0.5×` enemy DR), `Marked for Death`, `Boss Effects`, `Alcohol Poisoning` (`4+` alcohols; up to `-45 HP/s`), `Malnourished` (`-2 DEF`, allows `5` alcohols), `Frozen Lungs` (Expert Snow water breath drain), `Glacial State`, `Temporal Sadness`, `Extreme Gravity`, `Warped`, `Icarus' Folly`, `Kami Flu`, `Clammed`, `Elemental Mix`, `Mana Burn`, `Laceration`, `Heavy Bleeding`, `Enraged`, `Bane`, *plus all remaining rows from `calamitymod.wiki.gg/wiki/Debuffs`*.

#### All `9` Exact Vanilla Debuff Reworks (`Debuffs.txt` — 100% Verified v2.2.4!)
| Debuff | Vanilla | Calamity v2.2.4 Change |
|---|---|---|
| **Acid Venom** | `-15 HP/s` player / `-30 HP/s` enemy | Same base, **plus** `+15 DPS` per stuck `Lionfish` / `Jaws of Oblivion` projectile (max `6` = `+90 DPS`). |
| **Chaos State** | `-14%` max HP on RoD re-use | **Blocks** `Rod of Discord`, `Normality Relocator`, and `Spectral Veil` teleports entirely; in the **Abyss**, **spawns `Primordial Wyrm`**! |
| **Frozen** | Enemies immune | **Can now be inflicted onto enemies!** |
| **Ichor** | `-15 DEF` | **Reduced to `-10 DEF`!** |
| **Oiled** | `-25 HP/s` while burning | **`+25 DPS`** bonus on flame debuffs (from `Totality Breakers` / `Draconic Destruction`). |
| **Shadowflame** | `-15 HP/s` | `-15 HP/s` player, **`-20 HP/s` enemy**. |
| **Slow** | `-50%` horizontal speed | **`-5%` move speed per frame**. |
| **Tipsy** | `-4 DEF`, `+2%` crit, `+10%` melee spd/DMG, `+5` Fishing | **`+25%` melee size**, **`-10%` melee spd**, `+5` Fishing, **NO `-4 DEF`**; **counts toward `Alcohol Poisoning`!** |
| **Webbed** | `0×` speed, blocks items | **`-15%` move speed per frame** (many bosses/enemies now immune). |

*(Also: **Expert Mode** no longer doubles hostile debuff durations; **Death Mode** boosts ALL DoTs by **`+25%`**; `Mighty Wind` disabled during bosses!)*

---

### 2.3 Calamity Potions, Flasks, Alcohols & Wizard Candles

- **Buff Potions & Recovery Potions:** Scraper pulls live from `calamitymod.wiki.gg/wiki/Buff_potions` & `/wiki/Recovery_potions` (`Omega Healing Potion`, `Supreme Healing Potion`, `Supreme Mana Potion`, `Soaring`, `Shadow`, `Tesla`, `Zen`, `Zerg`, `Ceaseless Hunger`, `Gravity Normalizer`, `Photosynthesis`, `Bounding`, `Calcium`, `Anechoic Coating`, etc. — **auto-excludes** removed combo potions `Yharim's Stimulants`, `Cadance`, `Triumph`, `Shattering`!).
- **Flasks (`3` Calamity — works on Melee, Whips, AND **Rogue**!):** All flask buffs persist after death; mutually exclusive with vanilla flasks. Scraper reads `calamitymod.wiki.gg/wiki/Flasks` DPL output (incl. `Flask of Brimstone`, `Flask of Crumbling`, `Flask of Holy Flames`).
- **Alcohols (`23` Calamity — ALL crafted at a **Keg**!):**
  - Complete live roster (`23`): `Bacon Oil`, `Bloody Mary`, `Caribbean Rum`, `Cinnamon Roll`, `Everclear`, `Evergreen Gin`, `Fireball`, `Grape Beer`, `Manhattan`, `Margarita`, `Moonshine`, `Moscow Mule`, `Old Fashioned`, `Purple Haze`, `Red Wine`, `Rum`, `Screwdriver`, `Star Beam Rye`, `Tequila`, `Tequila Sunrise`, `Vodka`, `Whiskey`, `White Wine`.
  - Safe cap: **`3` different alcohols** (`5` with `Malnourished`); drinking **`4+`** inflicts **`Alcohol Poisoning`** (max **`-45 HP/s`** w/ `Bacon Oil` + `IV Drip on the Rocks`).
  - Vanilla `Ale` & `Sake` count toward the `Alcohol Poisoning` limit (`Tipsy` rework!).
  - **`Purple Haze`** (renamed from `Fabsol's Vodka` in v2.0.5) is included in the 23 craftable alcohols.
- **Wizard Candles (`4` Calamity — Sold by **Wizard** post-Moon Lord for **`25g`** each!):**
  - Do **NOT** count as housing light sources; cannot be toggled by wires; **mutually exclusive permanent buffs** (right-click placed candle):
    1. **Spiteful Candle** (`Spite`) — `1.07×` outgoing DMG (`+7%` bypasses enemy DEF & DR).
    2. **Vigorous Candle** (`Vigor`) — `0.4% max HP/s` regen (bypasses caps; ticks while moving/hit).
    3. **Resilient Candle** (`Resilience`) — Boosts Defense effectiveness to **`65% / 90% / 115%`** (Classic / Expert / Master; from `50% / 75% / 100%`!).
    4. **Weightless Candle** (`Limber`) — `+10%` move speed, `+10%` wing flight time, `+10%` horizontal acceleration.

*(Also note `Candles.txt` lists **`Chaos Candle`** and **`Tranquility Candle`** — upgraded `Water Candle` & `Peace Candle` that also do not count as housing light!)*

---

## 3. Reference & Systems Guides Spec (`js/guides.js`, `js/store.js`, `DATA.guides`)

### 3.1 `REFERENCE_PAGES` Registry (**10 Pages Total** = 5 Upgraded + 2 Tables + 3 New)

| # | `id` | Short Pill Label | Route | Scope |
|---:|---|---|---|---|
| 1 | `shimmer` | Shimmer & Upgrades | `#ref=shimmer` | Upgraded w/ 23-ore ladder, Shimmer station recipes, decraft locks & post-SCal/Exo RoD→RoH |
| 2 | `housing` | Housing & Pylons | `#ref=housing` | Upgraded w/ 5 Calamity NPCs, `Town Piggy`, 4 Calamity Pylons (`Crags` = 0 villagers!) |
| 3 | `alchemy` | Alchemy & Blood Orbs | `#ref=alchemy` | Upgraded w/ **Blood Orb** Alchemy Table brewing, Flasks, 23 Keg Alcohols & 4 Wizard Candles |
| 4 | `fishing` | Fishing & Crates | `#ref=fishing` | Upgraded w/ 8 Calamity crates (4 pairs), augmented vanilla crates, Angler Quest Rework (`#3..#28`) |
| 5 | `mechanics` | Formulas, DR & Nerfs | `#ref=mechanics` | Upgraded w/ Hyperbolic DR calculator, Defense Damage, Mana Regen rework, Summon penalty, Early HM Ore Rework, Nurse ×5 |
| 6 | `modifiers` | Modifiers & Enchants | `#ref=modifiers` | Upgraded w/ 16 Rogue + 4 Acc + 15 Reworked + 6-tier Reforge stepper + 5 Tinkerer Vouchers + 12 Enchantments + 5 Exhumed |
| 7 | `mobility` | Wings, Tracers & Mounts | `#ref=mobility` | Upgraded w/ 10 Core Wings + 6 Flight Accessories (`Moon Walkers`/`Void Striders`/`Seraph Tracers`/`Tired Tail`/`Soul of Cryogen`/`MOAB`) + 1 Armor Glider (`Snow Ruffian`) + 2 Hooks + 10 Mounts |
| 8 | `calamity-modes` | **Rage & Adrenaline** | `#ref=calamity-modes` | **NEW:** Expert-only Rev, Master-only Death, Legendary Malice indicator, Rage (`9s→12s`), Adrenaline (`2.5×→3.1×`) |
| 9 | `rogue-stealth` | **Rogue & Stealth** | `#ref=rogue-stealth` | **NEW:** Full Stealth formula, Stealth Strike thresholds (`90%/75%/50%`), Rogue Armors & Enchants lookup |
| 10 | `arsenal-abyss` | **Labs, Abyss & Upgrades** | `#ref=arsenal-abyss` | **NEW:** 6 Bio-center Labs + 5 Schematic Chain (`8,200` cells), 4-layer Abyss survival, **28** Perm Upgrades checklist |

---

### 3.2 Key Content Specifications for the 5 Upgraded Guides

1. **`#ref=shimmer`:**
   - **23-Step Ore Downgrade Ladder:** `Auric` → `Uelibloom` → `Exodium Cluster` → `Luminite` → `Scoria` → `Perennial` → `Chlorophyte` → `Hallowed` → `Titanium` → `Adamantite` → `Orichalcum` → `Mythril` → `Palladium` → `Cobalt` → `Aerialite` → `Platinum` → `Gold` → `Tungsten` → `Silver` → `Lead` → `Iron` → `Tin` → `Copper`. *(Excluded: `Sea Prism`, `Infernal Suevite`, `Cryonic`, `Demonite`, `Crimtane`, `Hellstone`; `Astral` downgrades → `Scoria` only!)*
   - **Shimmer Station Recipes:** Add subsection for recipes requiring standing near Shimmer.
   - **Progression Locks:** `Rod of Discord` → `Rod of Harmony` & `Profaned Soul Crystal` decraft both locked **post-SCal AND Exo Mechs**; `Ashen Altar`/`Basin` post-1st Mech; `Plagued Containment Brick` post-Golem; `Photosynthesis Potion` Hardmode; `Tesla's Amulet`/`Bloody Worm Food`/`Teratoma` post-Evil boss.
   - **Decrafting Exceptions:** Render live list from `Shimmer.txt` (`Blood Orb`, `Cosmic Worm`, `Omega/Supreme Healing`, `Supreme Mana`, etc.).
2. **`#ref=housing`:**
   - **5 Calamity Town NPCs** (`Town_NPCs.txt` — **NO Drunk Princess**):
     - **`Sea King`** (post-Giant Clam; likes Ocean, Pirate / dislikes Desert, Demo / hates Angler; `Amidias' Blessing` + help).
     - **`Shady Salesman`** (wandering night visitor post-Horrible Hog; sells 5 Tinkerer Vouchers + `The Housing Contract` for **`Town Piggy`** in HM).
     - **`Bandit`** (post-Skeletron + `1 Platinum`; likes Desert, Goblin / dislikes Jungle, Dryad; Rogue gear + **reforge refund**!).
     - **`Archmage`** (post-Cryogen; likes Snow, Wizard / dislikes Desert, Cyborg; Ice/Magic gear).
     - **`Brimstone Witch`** (post-SCal; likes Forest, Clothier / dislikes Brimstone Crag, Party Girl; Enchantments + Exhume).
   - **NPC Progression Buffs:** Stat boosts after Moon Lord (`+20 DEF / +60% DMG`), Providence, Polterghast, DoG, Yharon (`+12 / +20%`), Exo Mechs & SCal (`+20 / +60%`).
   - **4 Calamity Pylons** (only `100` tiles needed!): `Astral Pylon` (`#FF7F50`), **`Crags Pylon`** (`#FF4500` — **works with 0 villagers nearby!**), `Sulphur Pylon` (`#9ACD32`), `Sunken Pylon` (`#40E0D0`).
3. **`#ref=alchemy`:**
   - **Blood Orb Brewing:** Dropped post-EoC during Blood Moons (`Blood Zombie`/`Drippler` 25%, `Wandering Eye Fish`/`Zombie Merman`/`Horrible Hog` 10–12, `Blood Eel`/`Hemogoblin Shark` 40–48, `Dreadnautilus` 100–120, `Gorecodile` 5–15). **ALL Blood Orb potions craft ONLY at an Alchemy Table** — allows **Pre-HM `Lifeforce Potion`**! Tip: Blood Moon + `Death Mode` (`+300%` spawn rate / `+400%` max!) + `Zerg` + `Chaos Candle` yields `500–700` Blood Orbs/night.
   - New loadout tabs: `calamity` | `flasks` | `candles` (`4` Wizard candles) | `alcohols` (`23` Keg recipes + `3`-max cap!).
   - Herb descriptive tooltips (all 7 vanilla herbs updated) + `Glimmering Gemfish` / `Stuffed Fish` note.
4. **`#ref=fishing`:**
   - **8 Calamity Crates (4 pairs):** `Monolith`/`Astral` (Astral Infection), `Slag`/`Brimstone` (Brimstone Crag), `Sulphurous`/`Hydrothermal` (Sulphurous Sea), `Eutrophic`/`Prism` (Sunken Sea).
   - **Augmented Vanilla Crates:** `Wooden/Pearlwood` (`Kylie` 1%), `Golden/Titanium` (`Flare Gun`, `Shoe Spikes`, `Band of Reg`, `Mace`, `Enchanted Knife Staff` 25% ea + `Grand Marquis Bait` 3–7), `Oasis/Mirage` (`The Comb` 12.5%), `Boreal` (`Essence of Eleum` 2–5), `Azure` (`Essence of Sunlight` 2–5).
   - **Angler Quest Rework:** Guaranteed rewards at **#3** `High Test Fishing Line`, **#6** `Pocket Guide`, **#10** `Angler armor`, **#11** `Weather Radio`, **#14** `Sextant`, **#15** `Tackle Box`, **#20** `Angler Earring`, **#26** `Enchanted Sundial`, **#28** `Golden Bug Net`, **#30** `Golden Fishing Rod` (+ `Grand Marquis Bait` ×2–5)! Bait stack `1→2`, quest scale `25..250 → 10..50`.
5. **`#ref=mechanics`:**
   - **Player Hyperbolic DR Calculator:** `DR_effective = 1 - 1 / (1 + dr)` *(player only; NPC DR is NOT hyperbolic!)*. Show Enemy DR shred debuffs (`Crumbling` `0.92×`, `Armor Crunch` `0.85×`, `Absorber Affliction` `0.8×`, `Profaned Weakness` `0.5×`), **Unbreakable DR** (`13` targets), and **Reactive DR** (*exclusive to enraged Providence*, `240s` intended kill time).
   - **Defense Damage:** `33%` of mitigated dmg (capped at `25%` of max DEF). Boss floors: Classic `3/8/16`, Rev `4/10/20`, Death `5/12/24`, Boss Rush `25`. Recovery: `1/6s` (10 ticks) wait + `5/6s` linear ramp (stacks `+5/6s` on repeat hit). Reduces DR by `DR × (DefDmg / Def)`.
   - **Mana Regen Rework:** Delay `0.2 × ((1 - cur/max) × 240 + 20)` (`4–52` ticks vs vanilla `31.5–199.5`!); base rate `(cur/max × 0.25 + 0.75)` (vs `0.8 + 0.2`).
   - **Combat & QoL Rules:** Damage variance **`±5%`** (Luck removed from damage rolls!); **Summon penalty `0.75×`** when holding another class weapon (except tools/classless/OOA); **Default Dash** toggle; base run speed `15 → 23 mph`; jump speed `+14%`; wings `+20%` jump; balloons `+15%`; **Asphalt** `+125%` (down from `250%`); **Respawn**: `3s` normal / `6s` event / `15s` boss (always full HP!); **Tile placement `+50%`**; **Graveyards** `13` tombstones; **i-frame cap `150` frames (`2.5s`)** in Revengeance+; **Early HM Ore Rework** (WoF→Cobalt/Palladium; 1st Mech→Mythril/Orichalcum, next mech `-20%/-10%` Classic/Exp; 2nd Mech→Adamantite/Titanium; 3rd Mech→`Hallowed Ore` + Mech Bags drop `Hallowed Bars`; Altars drop `4 Souls of Night`!); **Non-consumable boss summons**; **Nurse** `×5` price during ANY boss (×2 Expert, ×2 Death!); **Tax Collector** scaling (`1s/50g → 2s/1p → 8s/4p → 10s/5p`); **Use-time label brackets** (`1–5` Insanely fast ... `61+` Snail).

---

### 3.3 Specs for the 3 NEW Calamity Reference Pages

#### 8. `#ref=calamity-modes` — Revengeance, Death, Rage & Adrenaline
- **Difficulty Indicator Matrix:** Classic | Expert | **Revengeance** *(Expert-only, `+17.65%` spawns, drops Master loot, i-frame cap `150`, regen scales `50%→100%` as HP drops)* | Master | **Death** *(Master-only, Nurse `×2`, DoTs `+25%`, Blood Moon `+300%/+400%`, Graveyard `+50%`)* | Journey | FTW/GFB/Legendary | **Malice Indicator (`#f08080`)** *(exclusive to **Legendary Mode** [FTW/GFB + Master]; inherits all Death Mode + Legendary Mode behavior/stats; old standalone 1.5/2.0.0 Malice removed in v2.0.1)*.
- **Rage Meter (`0–100`):** Charged by proximity (`10` blocks max, `50` blocks min; bosses `3×`; formula `(1/(0.034d + 2) + (590.5 - d)/1181) × 1/27`); decays `3.33%/s` after `10s` OOC. Buff: **`+35%` multiplicative DMG** for **`9s`** (`-50%` for true melee). **`+1s` each (→ `12s` max):** `Mushroom Plasma Root` (Crabulon), `Infernal Blood` (Ravager), `Red Lightning Container` (Dragonfolly). Passive gen: `Heart of Darkness` (`+1%/s`), `Shattered Community` (`+2%/s` + works outside Rev!), `Gael's Greatsword` (`+2.5%/s` held; fires skulls).
- **Adrenaline Meter (`0–10,000`):** `333.34/s` (**`30s`**, or `25s` w/ `Stress Pills`) without getting hit during a boss. Full-bar hit halves incoming dmg (`0.5×` separate pre-mitigation DR) & resets meter. Buff: **`2.5×` DMG** for **`5s`** (stacks additively w/ Rage → `+185%` base / `+245%` maxed!; `-50%` for true melee). **`3` upgrades** (`Electrolyte Gel Pack` / `Starlight Fuel Cell` / `Ectoheart`) → **`3.1×` DMG & `0.35×` damage taken** at full meter! *(Flag `Revengeance_Mode.txt` `+15%` vs `Permanent_power-ups.txt` / `Adrenaline_Meter.txt` **`+20%`** text drift — live scraper uses `Adrenaline_Meter.txt` `+20%`!)* Replaced by `Draedon's Heart`.

#### 9. `#ref=rogue-stealth` — Rogue Class, Stealth Strikes & Enchantments
- **Stealth Formula (`Stealth.txt`):** Max stealth `60–130+` (lowest active Rogue set is `60` on `Gladiator`/`Victide`; `Forbidden Circlet` is `105`); `2s` standing / `4s` moving base recharge; `-3` aggro per stealth point.
  - `avgGen = 0.8 × movingGen + 0.2 × standingGen`
  - `stealthGenFactor = max(1.5, (4 / avgGen)^(2/3))`
  - `useTimeFactor = 0.75 + 0.75 × log₄(2 + useTime)`
  - `bonusDMG% = stealthGenFactor × useTimeFactor × (stealth / 100) × 0.42`
  - Include a **compact interactive Stealth Strike calculator** (`useTime`, `movingGen`, `standingGen`, `maxStealth` → live `% DMG` bonus)!
- **Stealth Strike Threshold Accessories:** `Coin of Deceit` (**`90%`**), `Ruin Medallion` (**`75%`**), `Dark Matter Sheath` & `Eclipse Mirror` (**`50%`**). Max `3` accessory procs per stealth strike (lifesteal uncapped).
- **Embedded Rogue Prefix Strip (`Flawless` + `Silent`) + Rogue Armor progression list + Searchable Enchantments & Exhumed table** (reusing `DATA.enchantments`!).

#### 10. `#ref=arsenal-abyss` — Draedon's Labs, Codebreaker, Abyss & **28** Permanent Upgrades
- **6 Bio-center Labs** (`Arsenal_Labs.txt`): **5 Schematic Labs** + **`Cavern Bio-center Lab`** (`Onyx Excavator Key`). Exact Decryption Chain (`8,200` total Draedon Power Cells):
  1. **Sunken Sea** (`0` cells) → `Decryption Computer` + starter arsenal
  2. **Planetoid / Space** (`500` cells) → `Long Ranged Sensor Array` + `Astral Chunk`
  3. **Jungle** (`950` cells) → `Advanced Display` + `Abombination`
  4. **Underworld** (`1,750` cells) → `Voltage Regulation System`
  5. **Ice** (`5,000` cells) → `Auric Quantum Cooling Cell` (**Summon Draedon & Exo Mechs!**)
- **Abyss 4-Layer Survival Table** (`Abyss.txt`):
  | Layer | Name | Blocks | Light Req (`Black` / `Dim`) | Recommended Tier & Loot |
  |---|---|---|---|---|
  | 1 | **Sulphuric Depths** | Sulphurous Shale | `—` / **`1`** | Entry transition from Sulphurous Sea |
  | 2 | **Murky Waters** | Abyss Gravel | **`1`** / **`3`** | Post-Skeletron (`Ancient Treasure Chests`), `Planty Mush` |
  | 3 | **Thermal Vents** | Pyre Mantle / Scoria | **`3`** / **`5`** | Post-Golem (`Scoria`) / Post-Polterghast |
  | 4 | **The Void** | Voidstone | **`5`** / **`7`** | Post-Polterghast (`Terminus` Void Chest, `Primordial Wyrm` on RoD!) |
  *(Include `+1 / +2 / +3` cumulative Light Level gear cheat sheet!)*
- **Interactive Permanent Upgrades Checklist (`13` Vanilla + `15` Calamity = `28` Total, persisted in `localStorage`):**
  - **HP (`+25` each):** `Sanguine Tangerine`, `Miracle Fruit`, `Tainted Cloudberry`, `Sacred Strawberry`
  - **Mana:** `Enchanted Starfish` (`+20` up to `200`), `Comet Shard` (`+60`), `Ethereal Core` (`+60`), `Phantom Heart` (`+60`) → **`380` base max Mana** (`580` total max Mana cap with gear — the `+180` bypasses vanilla's `400` cap!).
  - **Rage (`+1s` each):** `Mushroom Plasma Root`, `Infernal Blood`, `Red Lightning Container`
  - **Adrenaline (`+20% DMG / +5% DR` each):** `Electrolyte Gel Pack`, `Starlight Fuel Cell`, `Ectoheart`
  - **Accessory Slot:** **`Celestial Onion`** (`Moon Lord` — adds **6th/7th** slot!)
  - **Vanilla (`13`):** Auto-imported from `DATA.guides.shimmer.permanentUpgrades`.

---

## 4. Calamity Mobility Systems (`DATA.mobility`)

Matches `terraria-dex`'s `renderMobilityPage()` (`js/wiki.js` line 2154) and aligns with `02-items-stations-and-vanilla-changes.md`.

- **Wings & Tracers (`DATA.mobility.wings[]`):** Add `sourceMod`, `isTracer`, `hAccel` (horizontal acceleration bonus), `runSpeed` (for Tracers), `aliases[]`.
  - **10 Core Calamity Wings:** `Skyline Wings` (Pre-HM, `1.33s / 60.5`), `Starlight Wings` (`2.83s / 117.5`), `Aureate Booster` (`2s / 128.5`), `Hadarian Wings` (`1.8s / 100`, 2× hover), `Hadal Mantle` (`2.17s / 108.5`), `Exodus Wings` (`3s / 222.5`), `Tarragon Wings` (`4.5s / 335.5`), `Elysian Wings` (`4s / 305.5`), `Silva Wings` (`4.5s / 359.5`), **`Wings of Rebirth`** (`6s / 490.5`, alias: `Drew's Wings`).
  - **6 Other Flight Accessories:** `Soul of Cryogen` (`2.67s / 111`), `MOAB` (`1.25s / 159`, quad-jump), **`Moon Walkers`** (`2.67s / 170.5`, alias: `Celestial Tracers`), **`Tired Tail`** (`3.5s`, hover toggle), **`Void Striders`** (`3.33s / 229.5`, alias: `Elysian Tracers`), **`Seraph Tracers`** (`4.17s / 308`, `+180%` hAccel, `+50%` run accel, Auric/Astral immunity).
  - **Armor Glider:** `Snow Ruffian armor` (`0s`, glide + fall immunity).
  - **Augmented Vanilla Wings:** Flag `Soaring Insignia` nerfed to **`+33%` flight time** (NO infinite flight!), `Celestial Starboard` `-38.89%` hAccel / `-25%` hover, `Solar/Nebula/Vortex/Stardust` armor synergies, `Fishron`/`Empress` drop rates boosted to `25%/33.33%`!
- **Hooks (`DATA.mobility.hooks[]`):** **2 Calamity hooks**:
  - `Serpent's Bite` (`28.125` reach, `18` vel, `2` hooks, Simultaneous, 3× rapid-fire, HM Sunken Sea fishing)
  - `Bobbit Hook` (`40` reach, `25` vel, `1` latched / `2` fired, Individual, Post-Polterghast Bobbit Worm 33.33%)
- **Mounts (`DATA.mobility.mounts[]`):** **10 Calamity mounts** (add `height`, `flightTime`, `vSpeed`):
  - Pre-HM: `Marnite Lift` (armor set), `Onyx Excavator` (`23 mph`, Cavern Lab), `Rimehound` (`38/41 mph`)
  - HM: `Squishy Bean` (`40/102 mph`, Astrum Aureus)
  - Post-ML: `Brimrose` (infinite, `62/41`), `Bumbledoge` (`10s`, `72/31`), `Devourer Cart` (`112 mph`, track), `Shadow Dragon` (`12.5s`, `51/69`), `Exo Tank` (`115/61`, Exo Mechs Master/Rev), **`Exo Box`** (infinite, `61/61`, halve-speed key, Exo Mechs).
