# 01 — Combat Gear & Ammo Taxonomy Audit (`2,442` items)

**Scope:** Read-only programmatic audit of all `weapons` (`1,214`), `armor` (`386` pieces / `102` armor sets), `accessories` (`680`), and `ammo` (`162`) in `data/calamity-data.js` (`2,442` items total, `27.9%` of CalamityDex's `8,761` items). Cross-checked against `data/raw/calamity-scraped.json` (`classSetups`: `2,010` rows) and cross-category scans across the remaining `6,319` items.

---

## Executive Summary of Findings

| Category | Current Count | Mod Breakdown (`V / C / M`) | Tier Breakdown (`Pre-HM / HM / Post-ML`) | Headline Structural Issues |
|---|---:|---|---|---|
| **Weapons** | **1,214** | `426 / 743 / 45` | `381 / 543 / 290` | **35 `(none)` items** (18 mining bombs, 4 thrown waters, 4 fireworks, 4 placeables, 2 unclassed Calamity weapons, 2 vanilla 1.4.5 misc, 1 wiki ghost page `Turrets`); missing weapon **subtypes**; `Deep Sea Dumbbell` missing `st.stealth`; `Sergeant United Shield` leaked into `accessories`; `Trident` & 12 other damaging items in `tools`. |
| **Armor** | **386** (`102` sets) | Pieces: `253 / 130 / 3`<br>Sets: `45 / 31 / 26` | Pieces: `166 / 175 / 45`<br>Sets: `46 / 45 / 11` | **28 multi-helmet sets** + **8 gem/mystic robes** shared across 2 sets (`Wizard set` & `Magic Hat set`) causing `x.set` to be `undefined` on all 8 robes. Only `3` individual pieces are marked `modified` vs `26` armor *sets* (set bonuses reworked by Calamity). **Default browsing by Sets (`102`) with a `Sets \| Pieces` toggle** is drastically cleaner than listing `386` loose pieces. |
| **Accessories** | **680** | `280 / 329 / 71` | `274 / 348 / 58` | **131 misplaced/ghost items (`19.3%`!)**: **`113` Music Boxes** (`112` Calamity + blank `Music Box`, while `101` more sit in `vanity`!), **`15` Golf Balls**, **`2` wiki ghost pages** (`Monoliths`, `Wings`), **`1` weapon leak** (`Sergeant United Shield`). Meanwhile `Flame Waker Boots` (reworked by Calamity with combat stats!) is stuck in `vanity`. |
| **Ammo** | **162** | `113 / 36 / 13` | `88 / 66 / 8` | **81 items (`50.0%`!) are NOT standard combat ammo**: **`46` catchable Critters**, **`7` fishing bait/boss worms**, **`10` Sand Blocks**, **`9` Clentaminator Solutions**, **`5` multi-use items** (`Acorn`, `Ale`, `Fallen Star`, `Gel`, `Wulfrum Metal Scrap`), and **`4` Coins**. Only `85` items even have `st.dmg` (`81` combat ammo + `4` Coins)! |
| **Total** | **2,442** | `1,072 / 1,238 / 132` | `909 / 1,132 / 401` | **Baseline quirk:** `vanilla-baseline.json` includes Terraria **1.4.5** items (`Pretty Mirror`, `Mud Ball`, `Freeze Bomb`, `Power Bomb`, `Cattiva`, `Trusty Cattiva`, `Acorn Slingshot`, `Chaos Cylinder`, new whips) despite `versions.terraria = "1.4.4.9"`. |

*(Mod legend: `V` = vanilla, `C` = calamity, `M` = modified vanilla. Tier legend: `Pre-HM` = `hm:0`, `HM` = `hm:1`, `Post-ML` = `hm:2`.)*

---

## 1. Weapons (`1,214` items)

### 1.1 Class Breakdown (`st.cls`)

| `st.cls` | Count | % | `Vanilla` | `Calamity` | `Modified` | `Pre-HM` | `HM` | `Post-ML` | Key Signals in `calamity-data.js` |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **Melee** | **356** | 29.3% | 166 | 168 | 22 | 123 | 165 | 68 | `st.trueMelee: 1` (`44` items); Yo-yo `"Reach: X tiles"` in `fx` |
| **Ranged** | **280** | 23.1% | 103 | 168 | 9 | 89 | 120 | 71 | `19` ex-Throwing consumables (`stack: 9999`) |
| **Magic** | **226** | 18.6% | 70 | 146 | 10 | 53 | 107 | 66 | `st.mana` present on `225/226` (missing on `Unstable Caster's Gauntlet`) |
| **Summon** | **164** | 13.5% | 57 | 103 | 4 | 51 | 71 | 42 | `"Summons a sentry"` (`35`), `"summon tag damage"`/`"focus struck enemies"` (`17`) |
| **Rogue** | **148** | 12.2% | 0 | 148 | 0 | 42 | 66 | 40 | `st.stealth: 1` on `147/148` (**missing on `Deep Sea Dumbbell`**); `st.consumableRogue: 1` (`1`: `Throwing Brick`) |
| **Classless** | **5** | 0.4% | 0 | 5 | 0 | 1 | 2 | 2 | All 5 contain `"scales with the average of all your damage stats"` |
| **`(none)`** | **35** | 2.9% | 30 | 5 | 0 | 22 | 12 | 1 | **See complete audit in §1.2 below** |
| **Total** | **1,214** | **100%** | **426** | **743** | **45** | **381** | **543** | **290** | |

#### All 5 `Classless` Weapons (Typeless — Genuine Calamity Classless)
All 5 are legitimate Calamity **Classless** weapons carrying the exact tooltip sentence `"This weapon scales with the average of all your damage stats"`:
1. **Aestheticus** (`hm:0`, `dmg:11`) — crystal splash + Vaporfied
2. **Lunic Eye** (`hm:1`, `dmg:32`) — Marked for Death debuff bolt
3. **Eye of Magnus** (`hm:1`, `dmg:60`) — heals life/mana + Marked for Death
4. **Stratus Sphere** (`hm:2`, `dmg:400`) — singularity / Starburst barrier
5. **Claret Cannon** (`hm:2`, `dmg:500`) — defense-shred + blood orbs / Potion Sickness reduction

*(Note: **`Relic of Deliverance`** in `(none)` below ALSO contains that exact tooltip string — it is the **6th Classless weapon**!)*

---

### 1.2 Complete Audit of ALL `35` `(none)` Weapons

| Group | Count | Items | Recommended Destination |
|---|---:|---|---|
| **Mining / Utility Explosives** | **18** | `Bomb`, `Bomb Fish`, `Bouncy Bomb`, `Bouncy Dynamite`, `Dirt Bomb`, `Dry Bomb`, `Dynamite`, `Freeze Bomb` *(1.4.5, no `dmg`)*, `Honey Bomb`, `Lava Bomb`, `Power Bomb` *(1.4.5)*, `Scarab Bomb`, `Skynamite` *(Cal)*, `Sticky Bomb`, `Sticky Dirt Bomb`, `Sticky Dynamite`, `Sticky Power Bomb` *(1.4.5)*, `Wet Bomb` | Move to **`Tools`** (or **`Consumables` / `Explosives`** sub-pill). They are primarily mining/terrain consumables, not class weapons. |
| **Biome-Spreading Thrown Waters** | **4** | `Blood Water`, `Holy Water`, `Star Struck Water` *(Cal)*, `Unholy Water` | Move to **`Tools`** (alongside Clentaminator/Terraformer, or `Misc → Biome Spreaders`). All have `dmg: 20` only incidentally. |
| **Firework Rockets** | **4** | `Blue Rocket`, `Green Rocket`, `Red Rocket`, `Yellow Rocket` | Move to **`Blocks & Decor → Wiring / Novelty`** (or `Misc → Novelty`). Zero damage (`st: {spd:15, kb:0, auto:1}`). |
| **Placeable Launchers & Traps** | **4** | `Bunny Cannon`, `Cannon`, `Land Mine`, `Snowball Launcher` | Move to **`Blocks & Decor → Traps & Wiring`** (or `Placeables`). All are placed mechanisms fired by wire/torch/step — zero weapon stats (`dmg` missing). |
| **Vanilla 1.4.5 Misc / Novelty Weapons** | **2** | `Mud Ball` (`dmg:8`, crafted from `Mud Block`), `Pretty Mirror` (`dmg:13`, Clothier) | Keep in **`Weapons → Classless`** (or `Misc → Novelty` if cosmetic-tier). Both have `demo` GIFs and real `dmg`/`vel`. |
| **Unclassed Calamity Weapons** | **2** | **`Evil Smasher`** (`hm:1`, `dmg:200`, `debuffs:["Smashed Evil"]`, charged hammer strike — missing `cls`, should be **`Melee`** or **`Classless`**; note it lacks the Classless scaling line); **`Relic of Deliverance`** (`hm:2`, `dmg:1700`, `crit:59`, spear mount/dash — explicitly states `"This weapon scales with the average of all your damage stats"`, so it **must be fixed to `cls: "Classless"`**!) | Keep in **`Weapons`**; patch `Relic of Deliverance` → `Classless`, verify & patch `Evil Smasher` → `Melee` (or `Classless`). |
| **Wiki Ghost / Overview Entry** | **1** | **`Turrets`** (`id:12377`, `calamity`, `img:"Fire_Turret.png"`, `st:{"spd":15}`, no `fx`, no `rec`, no `drops`, no `sell`) | **DELETE / exclude from item index** (this is the Arsenal Lab Turrets overview page scraped as an item). |
| **Total `(none)`** | **35** | `18 + 4 + 4 + 4 + 2 + 2 + 1 = 35` | **Only `2`–`4` actually belong in `Weapons`!** |

---

### 1.3 Weapon Subtype Breakdown Across All 5 Classes (`1,174` classed items)

#### Melee (`356` items)
| Subtype | Count | % of Melee | Deterministic Signal / Rule |
|---|---:|---:|---|
| **Broadswords & Blades** | **160** | 44.9% | Default Melee residual after matching subtypes below; most carry `sword/blade/claymore/cleaver/greatsword/saber/katana/phaseblade/phasesaber/ark` in name. |
| **Spears & Lances** | **42** | 11.8% | Name contains `spear|lance|pike|trident|glaive|halberd|polearm|naginata|partisan|fork|gungnir|north pole|daybreak|gouge|tides|violence|nadir|vanishing point` + canonical set. |
| **Yo-yos** | **39** | 11.0% | **Calamity (100% deterministic):** `fx[0]` matches `/^Reach:\s*[\d.]+\s*tiles/i` (18 items incl. `Burning Revelation`, `Ozzathoth`, `The Obliterator`, `Riptide`, `Smoking Comet`, `Aorta`). **Vanilla (21 items):** canonical set (`Wooden Yoyo`..`Terrarian`, `Hive-Five`, `Cascade`, `Chik`, etc.). |
| **Other (Claws, Gauntlets, Clubs, Misc)** | **31** | 8.7% | Claws/gauntlets/clubs/novelty (`Arkhalis`, `Terragrim`, `Bladed Glove`, `Fetid Baghnakhs`, `Mantis Claws`, `Mycelial Claws`, `Phosphorescent Gauntlet`, `Titan Arm`, `Slap Hand`, `Wulfrum Screwdriver`, `Sleepy Octopod`, `Basher`, `Bat Bat`, `Ham Bat`, `Flymeal`, `Stylish Scissors`, `Classy Cane`, `Waffle's Iron`, etc.). |
| **Boomerangs, Hammers & Thrown** | **30** | 8.4% | Returning/thrown melee (`Bananarang`, `Enchanted Boomerang`, `Light Disc`, `Paladin's Hammer`, `Fallen Paladin's Hammer`, `Galaxy Smasher`, `Triactis' True Paladinian Mage-Hammer of Might`, `Possessed Hatchet`, `Flying Knife`, `Shadowflame Knife`, `Vampire Knives`, `Empyrean Knives`, `Illustrious Knives`, `Monstrous Knives`, `Scourge of the Cosmos`, `Insidious Impaler`, etc.). |
| **Flails & Chains** | **25** | 7.0% | Flails/chained melee (`Mace`, `Flaming Mace`, `Ball O' Hurt`, `Blue Moon`, `Sunfury`, `Dao of Pow`, `Drippler Crippler`, `Flairon`, `Flairoon`, `Anchor`, `KO Cannon`, `Golem Fist`, `Ball O' Fugu`, `Clam Crusher`, `Crescent Moon`, `Dragon Pow`, `Solar Eruption`, `Tumbleweed`, `Urchin Mace`, `Chain Knife`, `Chain Guillotines`, etc.). |
| **Shortswords & Stabs** | **17** | 4.8% | `shortsword` in name + stab weapons (`Gladius`, `Ruler`, `Starlight`, `Cosmic Shiv`, `Galileo Gladius`, `Lightspeed`, `Sahara Slicers`, `Submarine Shocker`). |
| **Scythes** | **8** | 2.2% | `Death Sickle`, `Ice Sickle`, `Astral Scythe`, `Baleful Harvester`, `Death's Ascension`, `Essence Flayer`, `Lifehunt Scythe`, `Soul Harvester`. |
| **Whip-Swords / Chain Blades** | **4** | 1.1% | Melee whips (`Cosmic Discharge`, `Mourningstar`, `Nebulash`, `Spine of Thanatos`) — **distinct from Summon Whips**! |
| **Total** | **356** | **100%** | *(Plus **`True Melee`** orthogonal badge: `st.trueMelee === 1` = **44 items**, split across Broadswords `26`, Other `8`, Spears `5`, Shortswords `4`, Scythes `1`!)* |

> **UX Design Note:** Do **NOT** make `True Melee` a mutually exclusive Melee subtype — it is an **orthogonal trait badge/toggle** (`44` Calamity items overlap Broadswords, Spears, Shortswords, Scythes, and Claws).

#### Ranged (`280` items)
| Subtype | Count | % of Ranged | Deterministic Signal / Rule |
|---|---:|---:|---|
| **Guns & Energy Rifles** | **106** | 37.9% | Default Ranged residual after matching Bows, Repeaters, Launchers, Flamethrowers, Darts/Specialist, and Thrown Consumables (muskets, pistols, shotguns, SMGs, sniper rifles, railguns, pulse rifles). |
| **Bows** | **59** | 21.1% | Name matches `/\b(bow\|greatbow\|railbow)\b/i` or `fx` references firing arrows + canonical bows (`Astreal Defeat`, `Alluvion`, `Blossom Flux`, `Drataliornus`, `Eventide`, `Heavenly Gale`, `Monsoon`, `Phantasm`, `Tsunami`, `Condemnation`, `Contagion`, etc.). |
| **Launchers & Cannons** | **38** | 13.6% | Rocket/grenade/mine/star/flak launchers (`Rocket Launcher`, `Snowman Cannon`, `Celebration Mk2`, `Star Cannon`, `Super Star Shooter`, `Norfleet`, `Magnomaly Cannon`, `Chicken Cannon`, `Scorched Earth`, `The Pack`, `Sandgun`, `Sandblaster`, `Handheld Tank`, etc.). |
| **Darts, Harpoons & Specialist** | **26** | 9.3% | `Blowpipe`, `Blowgun`, `Dart Pistol`, `Dart Rifle`, `Reed Blowgun`, `Nail Gun`, `Harpoon`, `Piranha Gun`, `Septic Skewer`, `Coin Gun`, `The Sevens Striker`, `Snowball Cannon`, `Paintball Gun`, `Speed Blaster`, `Buzzkill`, `Superradiant Slaughterer`, `Ale Tosser`, `Pew-matic Horn`, `Ace's High`, `Storm Surge`, `The Maelstrom`, `Sea's Searing`, `Polaris Parrotfish`, `Toxikarp`, `Wulfrum Blunderbuss`. |
| **Flamethrowers & Sprayers** | **21** | 7.5% | `fx` mentions `"Uses gel for ammo"` / flame/spray/plasma streams (`Flamethrower`, `Elf Melter`, `Photoviscerator`, `Cleansing Blaze`, `Dragon's Breath`, `Blood Boiler`, `Blight Spewer`, `Aurora Blazer`, `Shadethrower`, `Meowthrower`, `Halley's Inferno`, `Havoc's Breath`, etc.). |
| **Thrown / Consumables (ex-Throwing)** | **19** | 6.8% | **Exact `stack === 9999` (except `Bone`!)** — Vanilla 1.4 merged Throwing into Ranged: `Beenade`, `Bone`, `Bone Javelin`, `Bone Throwing Knife`, `Bouncy Grenade`, `Frost Daggerfish`, `Grenade`, `Happy Grenade`, `Javelin`, `Molotov Cocktail`, `Paper Airplane`, `Poisoned Knife`, `Rotten Egg`, `Shuriken`, `Spiky Ball`, `Star Anise`, `Sticky Grenade`, `Throwing Knife`, `White Paper Airplane`. |
| **Repeaters & Crossbows** | **11** | 3.9% | `Repeater` in name (`7`) + `Chlorophyte Shotbow`, `Stake Launcher`, `Vernal Bolter`, `Arbalest`. |
| **Total** | **280** | **100%** | *(Data bug spotted: **`Grenade Launcher`** has `stack: 9999` in `vanilla-baseline.json` — should be `1`!)* |

#### Magic (`226` items)
| Subtype | Count | % of Magic | Deterministic Signal / Rule |
|---|---:|---:|---|
| **Wands, Staves & Rods** | **74** | 32.7% | Default Magic residual (`Wand`, `Staff`, `Rod`, `Scepter`, `Trident`, `Fork`, `Baton` — e.g. gem staves, `Bat Scepter`, `Nimbus Rod`, `Lunar Flare`, `Vivid Clarity`, `Venusian Trident`, `Staff of Blushie`). |
| **Spell Tomes & Instruments** | **67** | 29.6% | Tome/book spells (`Water Bolt`, `Crystal Storm`, `Golden Shower`, `Razorblade Typhoon`, `Abyssal Tome`, `Eldritch Tome`, `Book of Skulls`, `Demon Scythe`, `Magnet Sphere`, `Tome of Infinite Wisdom`, `Eternity`, `Rancor`, `Subsuming Vortex`, `Vehemence`, `The Dance of Light`, etc.) + musical instruments (`Magical Harp`, `Stellar Tune`, `Face Melter`, `Belching Saxophone`, `Anahita's Arpeggio`). |
| **Other / Relic Spells** | **53** | 23.5% | Gloves, dolls, cards, flasks, orbs, flares & unique artifacts (`Killing Deck`, `Tactician's Trump Card`, `Unstable Caster's Gauntlet` *[missing `st.mana`!]*, `Mad Alchemist's Cocktail Glove`, `Toxic Flask`, `Medusa Head`, `Magic Dagger`, `Shadowflame Hex Doll`, `Spirit Flame`, `Nebula Blaze`, `Weather Pain`, `Flower of Fire/Frost`, `Sanguine Flare`, `Helium Flash`, etc.). |
| **Magic Guns & Beams** | **32** | 14.2% | Gun/cannon/rifle/prism/ray/emitter naming (`Space Gun`, `Bee Gun`, `Wasp Gun`, `Bubble Gun`, `Laser Rifle`, `Laser Machinegun`, `Heat Ray`, `Last Prism`, `Rainbow Gun`, `Gray/Orange Zapinator`, `SHPC`, `Leaf Blower`, `Plasma Rifle/Caster`, `Tesla Cannon`, `Yharim's Crystal`, `Aetherflux Cannon`, `R-GSS: Vulcan`, `P-PLS: Pulse Pistol`, `Purge Guzzler`, `Nano Purge`, `Vitriolic Viper`, etc.). |
| **Total** | **226** | **100%** | *(Recommend merging `Magic Guns & Beams` + `Other` cleanly into **4 pills**: `Staves & Wands | Tomes & Instruments | Magic Guns | Other Spells`.)* |

#### Summon (`164` items)
| Subtype | Count | % of Summon | Deterministic Signal / Rule |
|---|---:|---:|---|
| **Minions** | **104** | 63.4% | Residual after matching Whips, Sentries, and Special Summon Weapons. *(Note: includes Palworld 1.4.5 `Foxparks`, `Trusty Foxparks`!)* |
| **Sentries** | **35** | 21.3% | **100% deterministic:** `fx` matches `/summons a sentry/i` (`Ballista`, `Flameburst`, `Explosive Trap`, `Lightning Aura` tiers + `Lunar Portal`, `Rainbow Crystal`, `Frost Hydra`, `Queen Spider`, `Houndius Shootius`, `Cadaverous Carrion`, `Pulse Turret Remote`, `Perdition`, etc.). |
| **Whips** | **17** | 10.4% | **100% deterministic:** `fx` matches `/summon tag damage\|focus struck enemies/i` or name contains `whip` (`Leather Whip`..`Kaleidoscope`, `Cool Whip`, `Dark Harvest`, `Firecracker`, plus 1.4.5 whips `Cobwhip`, `Electric Eel`, `Possession`, `Slime Whip`, `Soulscourge`, `Starcrash`, `Vasculash`, `Vulgar Display of Flower`). |
| **Summon Weapons / Special** | **8** | 4.9% | Non-standard summon/focus tools: `Ares' Exoskeleton`, `Cnidarian` *(fishing rod summon!)*, `Experimental Wulfrum Fusion Array`, `Flamsteed Ring` *(controllable mech)*, `Lilies of Finality`, `Temporal Umbrella`, `Universe Splitter`, `Void Concentration Staff`. |
| **Total** | **164** | **100%** | *(Cross-checked: `classSetups` tracks `minions`, `sentries`, and `weaponSummon` separately — perfect alignment!)* |

#### Rogue (`148` items — 100% Calamity)
| Subtype | Count | % of Rogue | Deterministic Signal / Rule |
|---|---:|---:|---|
| **Axes, Hammers, Spiky Balls & Misc** | **34** | 23.0% | Thrown axes/hammers (`Iron Francisca`, `Lead Tomahawk`, `Adamantite Throwing Axe`, `Icebreaker`, `Bloodsoaked Crasher`, `Duke's Decapitator`), spiky balls (`Rot Ball`, `Tooth Ball`, `Web Ball`, `Gods' Paranoia`, `Nasty Cholla`, `Burning Strife`), bricks/dumbbells/misc (`Throwing Brick`, `Deep Sea Dumbbell`, `Walking Cane`, `Meteor Fist`, `Twisting Thunder`, `Exorcism`, `Fantasy Talisman`). |
| **Boomerangs, Disks & Shurikens** | **31** | 20.9% | `boomerang|clawmerang|chakram|disk|disc|valari|kylie|dollar|rotor|twister|slicer|rainbow|shuriken|glaive|razor` + `Auroradical Throw`. |
| **Javelins, Spears & Thrown Darts** | **27** | 18.2% | `spear|javelin|skewer|lance|partisan|piercer|ruin|rupture|splitter|vega|wrathwing|scarlet devil|eclipse|antumbra|turbulance|syringe|stinger|teeth|lionfish|poker|dart|clam` + `Scourge of the Desert`, `Scourge of the Seas`, `Wave Skipper`. |
| **Knives, Daggers & Kunai** | **25** | 16.9% | `knife|knives|dagger|kunai|blade|cinquedea|prismalline|seraphim|sacrifice|time bolt|shinobi|malachite|radiant star|shattered dawn|crystalline|avertor|catalyst|kris` + `Brimblade`, `Hypothermia`, `Jaws of Oblivion`. |
| **Bombs, Flasks & Explosives** | **24** | 16.2% | `bomb|grenade|'nade|barrel|singularity|supernova|container|pumpkaboom|pounder|progenitor|breakers|device|penumbra|bombers|duststorm|bane|water|bile|flare|plaguenade` + `Lemon 'nade`, `Whitewater`. |
| **Scythes** | **7** | 4.7% | `Celestial Reaper`, `Celestus`, `Ghoulish Gouger`, `Grave Grimreaver`, `Molten Amputator`, `Nanoblack Reaper`, `The Final Dawn`, `The Old Reaper`, `Valediction` *(note: `Celestus` & `Scythe` overlap — 7 distinct after rule order; check exact regex order when implementing `classify_items.py`!)*. |
| **Total** | **148** | **100%** | *(**Data bug:** `Deep Sea Dumbbell` is missing `st.stealth: 1`. **Orthogonal tag opportunity:** `data/raw/calamity-scraped.json` `classSetups` flags `74` unique **Spam** weapons, `63` unique **Stealth** weapons, and `50` in **both** — great as optional secondary badges!)* |

### 1.4 Cross-Category Weapon Leaks Found Outside `weapons`
1. **`Sergeant United Shield`** (`modified`, currently in **`accessories`**) → **MUST move to `weapons → Melee`!** In `calamity-data.js` it has `st: {"buffs":["Striking Moment"]}` with `dmg` completely dropped by the scraper.
2. **`Tools` with `st.dmg` (`13` of `316` tools):**
   - **Genuine combat weapon stuck in `tools`:** **`Trident`** (`Melee`, `dmg:14`, literally a Spear!), **`Cattiva`** (`Summon`, `dmg:11`, 1.4.5), **`Trusty Cattiva`** (`Summon`, `dmg:22`, 1.4.5), **`Flare Gun`** (`dmg:2`, no `cls`), **`Acorn Slingshot`** (`dmg:5`, 1.4.5).
   - **Hybrid utility/weapon tools (OK to stay in `Tools` with secondary `cls` badge):** `Breathing Reed` (`Melee`, `dmg:10`), `Gravedigger's Shovel` (`Melee`, `dmg:12`), `Ice Rod` (`Magic`, `dmg:28`), `Sickle` (`Melee`, `dmg:9`), `Staff of Regrowth` (`Melee`, `dmg:7`), `Tragic Umbrella` (`Melee`, `dmg:15`), `Umbrella` (`Melee`, `dmg:10`), `Lawn Mower` (`dmg:8`, no `cls`).

---

## 2. Armor (`386` items & `102` armor sets)

### 2.1 Set Pieces vs Standalone Pieces (`386` total)
- **In `D.armorSets`:** **`373`** items (`96.6%`) — **0 missing/non-armor references** in `D.armorSets`!
- **Standalone armor pieces:** **`13`** items (`3.4%`):
  - **Utility / Novelty (`7`):** `Diving Helmet` (underwater breathing), `Empty Bucket` (liquid tool / `def:1`), `Night Vision Helmet` (vision), `Ultrabright Helmet` (vision + light), `Dead Man's Sweater` (-50% trap damage), `Djinn's Curse` (slow fall legs), `Moon Lord Legs` (mobility legs).
  - **Class / Combat Standalone (`3`):** `Flinx Fur Coat` (+5% summon dmg), `Forbidden Circlet` *(Cal)* (+10% summon dmg, +15% rogue velocity), `Gi` (+5% dmg & crit).
  - **Cosmetic/Legacy Def (`3`):** `Goggles` (`def:1`), `Green Cap` (`def:2`), `Viking Helmet` (`def:4`).
- **Exact `x.set` field mismatch (`8` items):** All 8 Gem/Mystic Robes (`Amber`, `Amethyst`, `Diamond`, `Emerald`, `Mystic`, `Ruby`, `Sapphire`, `Topaz Robe`) have `x.set === undefined` because **each robe belongs to TWO sets** (`Wizard set` AND `Magic Hat set`)! Fixing the schema to `sets: string[]` (or keeping `set` + fallback lookup via `D.armorSets`) eliminates this bug cleanly.

### 2.2 Armor Sets (`102`) — Piece Count, Mod & Progression Matrix

| Progression Tier | `Vanilla` | `Modified` | `Calamity` | **Total Sets** | **Total Pieces (`386`)** |
|---|---:|---:|---:|---:|---:|
| **Pre-HM (`hm:0`)** | 26 | 12 | 8 | **46** | **166** |
| **Hardmode (`hm:1`)** | 19 | 14 | 12 | **45** | **175** |
| **Post-ML (`hm:2`)** | 0 | 0 | 11 | **11** | **45** |
| **Total** | **45** | **26** | **31** | **102** | **386** |

> **Critical Insight on `Modified`:** At the *piece* level, only **`3`** armor items are tagged `mod: "modified"`, whereas **`26`** armor *sets* are `mod: "modified"` (because Calamity reworks *set bonuses* on Vanilla sets like Iron, Gold, Cobalt, Mythril, Adamantite, Beetle, Spectre without changing individual chest/leg stats). Browsing only loose pieces **hides 23 of the 26 Calamity armor reworks**!

**Piece Count Distribution across `102` Sets:**
- `2 pieces`: **2** sets (e.g., `Moon Lord`/`Rain` or 2-piece sets)
- `3 pieces` (standard single-class/basic): **72** sets
- `4+ pieces` (**Multi-Helmet / Variant sets**): **28** sets (`4 pcs`: 6, `5 pcs`: 9, `6 pcs`: 3, `7 pcs`: 8, `9 pcs`: 2 [`Wizard set`, `Magic Hat set`])
  - **Vanilla Multi-Helmet (`15`):** `Iron`, `Gold`, `Necro`, `Cobalt`, `Palladium`, `Mythril`, `Orichalcum`, `Adamantite`, `Titanium`, `Hallowed`, `Ancient Hallowed`, `Chlorophyte`, `Beetle`, `Shroomite`, `Spectre`
  - **Calamity Multi-Helmet (`11`):** `Victide`, `Aerospec`, `Statigel`, `Daedalus`, `Reaver`, `Hydrothermic`, `Tarragon`, `Bloodflare`, `God Slayer`, `Silva`, `Auric Tesla` *(5 class helmets, `stealthCap: 130`)*
  - **Robe Variant Sets (`2`):** `Wizard set` (9 pcs), `Magic Hat set` (9 pcs)
- **Rich Metadata Already Present in `D.armorSets`:** `35` sets carry `.cls`, `11` carry `.helmetBonuses[]` (per-class defense & set bonus!), and `18` carry `.stealthCap` (Rogue max stealth!).

### 2.3 Class Affinity of All `102` Armor Sets
| Class Affinity | Sets | Notes |
|---|---:|---|
| **Multi-Class (Multi-Helmet)** | **40** | Includes all 26 Vanilla/Calamity multi-helmet class sets + mixed-stat sets (`Frost`, `Forbidden`, `Squire`, etc.) |
| **Defensive / General** | **27** | Early ore/wood sets (`Wood`, `Copper`, `Tin`, `Iron`, `Gold`, `Cactus`, `Pumpkin`, `Gladiator`, etc.) |
| **Summon** | **9** | Pure minion/sentry sets (`Bee`, `Obsidian`, `Spider`, `Spooky`, `Stardust`, `Tiki`, `Wulfrum`, `Fathom Swarmer`, etc.) |
| **Magic** | **8** | Incl. `Wizard set`, `Magic Hat set`, `Jungle`, `Meteor`, `Nebula`, etc. |
| **Rogue** | **6** | Pure Rogue Calamity sets (`Snow Ruffian`, `Sulphurous`, `Titan Heart`, `Umbraphile`, `Empyrean`, etc.) |
| **Ranged** | **5** | Incl. `Necro`, `Vortex`, etc. |
| **Utility** | **4** | `Mining armor`, `Angler armor`, `Snow armor`, `Pink Snow armor` *(Desert/other noted)* |
| **Melee** | **3** | Pure single-helmet Melee sets (`Molten`, `Solar Flare`, etc.) |
| **Total** | **102** | |

### 2.4 UX Recommendation: `Sets | Pieces` Toggle (Default: `Sets`)
**Browsing `Armor` by Armor Set (`102` cards) is overwhelmingly better than listing `386` loose pieces:**
- Cuts visual clutter by **73.6%** (`386 → 102` + `13` standalone toggle/section).
- Exposes **set bonuses**, **total defense range**, **multi-helmet class options**, **`stealthCap`**, and the **26 Calamity-modified armor sets** (invisible in loose piece mode!).
- Add a clean **`Sets | Pieces`** segmented toggle at the top of the `Armor` view + **Class sub-filter** (`All | Melee | Ranged | Magic | Summon | Rogue | Defense | Utility`), where multi-helmet sets (e.g., `Auric Tesla`, `Victide`, `Hallowed`) match **every** class they have a helmet for! Keep `Standalone` (`13` pieces) visible either as a dedicated mini-pill (`Standalone`) or grouped beneath `Sets`.

---

## 3. Accessories (`680` items)

### 3.1 Complete Functional Bucket Breakdown (`680` items — exact sum)

| # | Functional Bucket | Count | % | Primary Destination | Key Deterministic Signals |
|---|---|---:|---:|---|---|
| 1 | **Wings, Tracers & Flight** | **74** | 10.9% | `Accessories → Wings & Flight` | `/allows flight and slow fall/i` in `fx`, or `wings\|tracers\|hoverboard\|jetpack\|booster\|mantle\|insignia\|moab\|aero stone\|flying carpet\|gravity globe` in name *(excl. ghost `Wings`)* |
| 2 | **Shields, Defense & Survivability** | **74** | 10.9% | `Accessories → Defense & Regen` | Shield/defense/regen/DR/potion-sickness/barrier/hit-trigger accessories (`Ankh Shield`, `Paladin's Shield`, `Rampart of Deities`, `The Sponge`, `Draedon's Heart`, `Chalice of the Blood God`, `Radiance`, `Charm of Myths`, `Worm Scarf`, `Frozen Shield`, etc.) |
| 3 | **Class: Summon** | **64** | 9.4% | `Accessories → Summon` | `summon\|minion\|sentries\|sentry\|whip` in `fx` (excl. multi-class), plus Elementals (`Heart of the Elements`, `Pearl of Enthrallment`, `Rose Stone`, `Elemental in a Bottle`, etc.) and OOA sentry gear |
| 4 | **General Offense & All-Class** | **42** | 6.2% | `Accessories → All-Class Combat` | Universal damage/crit/armor-pen/debuff accessories (`Avenger Emblem`, `Destroyer Emblem`, `Eye of the Golem`, `Reaper Tooth Necklace`, `The Community`, `Shattered Community`, `Warbanner of the Righteous`, `Occult Skull Crown`, `Stress Pills`, etc.) |
| 5 | **Boots & Ground Mobility** | **29** | 4.3% | `Accessories → Boots & Mobility` | `boots\|skates\|treads\|frog\|climbing\|shoe spikes\|master ninja gear\|aglet\|anklet\|magiluminescence\|ram rune\|iron boots\|interstellar stompers` *(note: `Water Walking`/`Lava Waders` in Diving/Liquid)* |
| 6 | **Abyss, Diving & Liquid Mobility** | **28** | 4.1% | `Accessories → Diving & Liquid` | `abyss\|diving\|flipper\|inner tube\|jellyfish necklace\|ocean crest\|anechoic\|depths charm\|aquatic\|neptune's shell\|lava charm\|lava waders\|obsidian skull/rose\|water walking` |
| 7 | **Class: Melee (Yoyo Gear)** | **27** | 4.0% | `Accessories → Melee` *(or `Yoyo Gear` tag)* | `15` Strings + `6` Counterweights + `Strung Counterweight` + `Magic String` + `Yoyo Glove` + `Yoyo Bag` + `Magic Yoyo Bag` |
| 8 | **Fishing** | **25** | 3.7% | `Accessories → Fishing` | `fishing\|bobber\|tackle\|sinker\|angler\|fish stocks\|lavaproof` in name/`fx` |
| 9 | **Balloons & Jump** | **23** | 3.4% | `Accessories → Jump & Balloons` | `balloon\|in a bottle\|in a jar\|horseshoe` (excl. `Elemental in a Bottle`) |
| 10 | **Class: Ranged** | **23** | 3.4% | `Accessories → Ranged` | `ranged\|arrow\|ammo\|guns?` in `fx` (excl. multi-class). **Note:** includes 4 duplicate 1.4.5 mode variants of **`Chaos Cylinder`** (`Simple`, `Full`, `Random`)! |
| 11 | **Class: Rogue** | **22** | 3.2% | `Accessories → Rogue` | `rogue\|stealth` in `fx` + `Nanotech`, `Venerated Locket` |
| 12 | **Class: Magic** | **21** | 3.1% | `Accessories → Magic` | `magic\|mana` in `fx` + `Feather Crown`, `Moonstone Crown` |
| 13 | **Building, Mining & Utility** | **21** | 3.1% | `Accessories → Building & Mining` | `Hand Of Creation`, `Architect Gizmo Pack`, `Ancient Chisel`, `Archaic Powder`, `Mechanical Lens/Ruler`, `Presserator`, `Paint Sprayer`, `Extendo Grip`, `Toolbelt`, `Toolbox`, `Step/Spring Stool`, `FPV Goggles`, `Stress Ball`, etc. |
| 14 | **Dashes & Ram Shields** | **20** | 2.9% | `Accessories → Dashes` *(or merged w/ Mobility)* | `Shield of Cthulhu`, `Asgard's Valor`, `Asgardian Aegis`, `Elysian Aegis`, `Counter Scarf`, `Evasion Scarf`, `Tabi`, `Statis' Ninja Belt`, `Statis' Void Sash`, `Deep Diver`, `Ornate Shield`, `Stygian Shield`, `Sand Cloak`, `Slagsplitter Pauldron`, `V8/V8000 Engine`, etc. |
| 15 | **Informational** | **20** | 2.9% | `Accessories → Informational` | `PDA`, `GPS`, `Goblin Tech`, `R.E.K. 3000`, `Fish Finder`, `Compass`, `Depth Meter`, `Radar`, `Lifeform Analyzer`, `Tally Counter`, `DPS Meter`, `Stopwatch`, `Metal Detector`, `Weather Radio`, `Sextant`, `6` Watches |
| 16 | **Debuff Immunities (Ankh Tree)** | **17** | 2.5% | `Accessories → Defense & Regen` *(or sub-pill)* | Single/pair immunity charms (`Bezoar`, `Adhesive Bandage`, `Armor Polish`, `Blindfold`, `Fast Clock`, `Megaphone`, `Nazar`, `Pocket Mirror`, `Trifold Map`, `Vitamins`, `Hand Warmer`, `Reflective Shades`, `Ankh Charm`, etc.) |
| 17 | **Class: Melee (Non-Yoyo)** | **10** | 1.5% | `Accessories → Melee` | `Warrior Emblem`, `Badge of Bravery`, `Feral Claws`, `Berserker's Glove`, `Mechanical Glove`, `Fire Gauntlet`, `Elemental Gauntlet`, `Titan Glove`, `Power Glove`, `Magma Stone`, `Bloody Worm Tooth`, `Hide of Astrum Deus`, `Pyroclastic Stone` *(some counted above; exact `10` exclusive Melee + `27` Yoyo = **`37` Melee total**)* |
| 18 | **Economy, Pickups & Luck** | **7** | 1.0% | `Accessories → Utility` | `Gold Ring`, `Lucky Coin`, `Coin Ring`, `Discount Card`, `Greedy Ring`, `Treasure Magnet`, `Old Die` |
| 19 | **Voodoo Dolls** | **2** | 0.3% | Dual-tag: `Boss Summon` + `Accessories` | `Clothier Voodoo Doll`, `Guide Voodoo Doll` |
| 20 | **Music Boxes *(MISPLACED!)*** | **113** | **16.6%** | **Move to `Vanity & Audio → Music Boxes`** | **112 Calamity Music Boxes + 1 Vanilla blank `Music Box`** (merge with the **101** Music Boxes currently in `vanity` = **`214` total Music Boxes**!) |
| 21 | **Golf Balls *(MISPLACED!)*** | **15** | **2.2%** | **Move to `Misc → Golf / Novelty`** | `Golf Ball` + 14 colored variants (`fx: "Can be hit with a golf club"`) |
| 22 | **Wiki Ghost Pages *(DELETE!)*** | **2** | **0.3%** | **DELETE / exclude from item index** | **`Monoliths`** (`id:11363`, no `fx`/`rec`/`drops`/`buy`) and **`Wings`** (`id:12511`, generic overview page, no `rec`/`drops`/`buy`) |
| 23 | **Weapon Leak *(MISPLACED!)*** | **1** | **0.1%** | **Move to `Weapons → Melee`** | **`Sergeant United Shield`** (`id:4760`, `modified`) |
| | **Total** | **680** | **100%** | | **`549` genuine accessories + `131` misplaced/ghost items** |

### 3.2 Recommended Clean Sub-Pills for `Accessories` (`550` items after fixes)
1. **Mobility & Flight** (`146` — merges Wings `74` + Boots `29` + Balloons/Jump `23` + Dashes `20`; *optionally split `Wings` vs `Boots/Jump/Dashes` if 2 pills feel better!*)
2. **Defense & Immunity** (`91` — Shields/Regen `74` + Ankh/Immunity `17`)
3. **Class Combat** (filterable by `Melee` `37` [incl. 27 Yoyo] | `Ranged` `23` | `Magic` `21` | `Summon` `64` | `Rogue` `22` | `All-Class` `42` — **`209`** items)
   - *Alternative flatter pill bar (8 pills, zero nested menus):* `Wings & Flight` | `Boots & Dashes` | `Jump` | `Defense` | `Class: M/R/Mg/S/Ro` | `All-Class` | `Diving & Liquid` | `Utility (Info/Fish/Build)`
4. **Diving & Liquid** (`28` — huge Calamity Abyss identity!)
5. **Fishing** (`25`)
6. **Informational** (`20`)
7. **Building, Mining & Economy** (`28` — Building/Mining `21` + Economy/Luck `7`)

### 3.3 Items in OTHER Categories That Belong in `Accessories`
- **`Flame Waker Boots`** (`id:4822`, `modified`, currently in **`vanity`**) → **MUST move to `Accessories → Boots & Mobility` (or `All-Class Combat`)!** Calamity gives it `"25% increased Heat debuff damage"` and `"Attacks light enemies on fire"`, so hiding it in `vanity` breaks discovery for combat builds. *(Net genuine `accessories` after moving `131` out and `1` in = **`550`**, or **`548`** if Voodoo Dolls move to `Summons`.)*
- *(Non-accessory false positives verified and kept out: `Corruption Effigy` [placed station/buff], `Weightless Candle` [placed buff candle], `Chum Bucket` [consumable], `Heron Rod`/`Verstaltite Fishing Rod` [fishing rods/tools].)*

---

## 4. Ammo (`162` items)

### 4.1 Complete Breakdown (`162` items — exact sum)

| Subtype | Count | % | Has `st.dmg`? | Examples | Recommended Primary Category | Secondary Tag |
|---|---:|---:|---|---|---|
| **Bullets** *(incl. `Endless Musket Pouch`)* | **27** | 16.7% | Yes (`27/27`) | `Musket Ball`, `Meteor Shot`, `Chlorophyte Bullet`, `Luminite Bullet`, `Bloodfire Bullet`, `God Slayer Slug`, `Hyperius Bullet`, `Marksman Round`, `Candy Corn` | **`Ammo → Bullets`** | — |
| **Arrows** *(incl. `Endless Quiver`)* | **21** | 13.0% | Yes (`21/21`) | `Wooden Arrow`, `Holy Arrow`, `Ichor Arrow`, `Shimmer Arrow`, `Elysian Arrow`, `Vanquisher Arrow`, `Bloodfire Arrow` | **`Ammo → Arrows`** | — |
| **Rockets, Mortars & Cannon Ammo** | **16** | 9.9% | Yes (`16/16`) | `Rocket I–IV`, `Cluster Rocket I–II`, `Mini Nuke I–II`, `Wet/Lava/Honey/Dry Rocket`, `Mortar Round`, `Rubber Mortar Round`, `Explosive Jack O' Lantern`, `Baby Cannonball Jellyfish` | **`Ammo → Rockets & Shells`** | — |
| **Specialist Weapon Ammo** | **7** | 4.3% | Yes (`7/7`) | `Blood Rune`, `Nail`, `Seed`, `Snowball`, `Stake`, `Stynger Bolt`, `Verium Bolt` *(note: use `\bnail\b`, NOT `nail`, to avoid matching `Snail`!)* | **`Ammo → Special`** | — |
| **Flares** | **6** | 3.7% | Yes (`6/6`, `dmg:1`) | `Flare`, `Blue Flare`, `Cursed Flare`, `Rainbow Flare`, `Shimmer Flare`, `Spelunker Flare` | **`Ammo → Flares`** *(or `Tools → Lighting` + `ammo` tag)* | `ammo` |
| **Darts** | **4** | 2.5% | Yes (`4/4`) | `Poison Dart`, `Cursed Dart`, `Ichor Dart`, `Crystal Dart` | **`Ammo → Darts`** | — |
| **Solutions (Clentaminator / Terraformer)** | **9** | 5.6% | **No** | `Green/Blue/Purple/Red/Dark Blue/Brown/White/Yellow Solution`, `Astral Solution` | **`Tools → Biome Spreaders`** *(with Clentaminator/Terraformer)* | `ammo: 1` |
| **Coins (Coin Gun Ammo)** | **4** | 2.5% | Yes (`25/50/100/200`) | `Copper`, `Silver`, `Gold`, `Platinum Coin` | **`Misc → Currency`** | `ammo: 1` |
| **Sand Blocks (Sandgun Ammo)** | **10** | 6.2% | **No** | `Sand Block`, `Ebonsand`, `Crimsand`, `Pearlsand`, `Astral Sand`, `Dunesand`, `Eutrophic Sand`, `Polyp Sand`, `Sulphurous Sand`, `Volcanic Sand` | **`Blocks → Terrain / Sand`** | `ammo: 1` |
| **Fishing Bait & Boss Worms** | **7** | 4.3% | **No** | `Apprentice/Journeyman/Master/Grand Marquis/Rage Bait`, **`Bloodworm`** *(summons Old Duke)*, **`Truffle Worm`** *(summons Duke Fishron)* | `5` Baits → **`Misc → Fishing Bait`**; `2` Worms → **`Summons → Boss Summons`** | `ammo: 1` *(bait)* |
| **Catchable Critters (Bait)** | **46** | **28.4%** | **No** | `14` Butterflies, `8` Dragonflies, `3` Jellyfish, `3` Snails (`Snail`, `Glowing Snail`, `Magma Snail`), `2` Scorpions, `2` Water Striders, `Worm`/`Gold Worm`, `Firefly`/`Lightning Bug`/`Lavafly`, `Grasshopper`/`Gold`, `Ladybug`/`Gold`, `Buggy`, `Grubby`, `Maggot`, `Sluggy`, `Stinkbug`, `Enchanted Nightcrawler`, `Arcturus Astroidean`, `Baby Ghost Bell`, `Sea Minnow`, **`Twinkler`** *(Cal)* | **`Misc → Critters`** *(or `Critters & Bait`)* | `bait: 1` |
| **Multi-Use Materials / Food / Misc** | **5** | 3.1% | **No** | **`Acorn`** *(Acorn Slingshot)*, **`Ale`** *(Ale Tosser)*, **`Fallen Star`** *(Star Cannon)*, **`Gel`** *(Flamethrower)*, **`Wulfrum Metal Scrap`** *(Wulfrum Blunderbuss)* | **True Primary:** `Acorn` → `Seeds/Blocks`, `Ale` → `Consumables → Alcohol`, `Fallen Star` → `Materials`, `Gel` → `Materials`, `Wulfrum Metal Scrap` → `Materials` | `ammo: 1` |
| **Total** | **162** | **100%** | **`85` yes / `77` no** | | **`81` pure combat ammo (`50.0%`)** vs **`81` non-combat / dual-use (`50.0%`)** | |

> **Exact `st.dmg` Reconciliation:** `27` Bullets + `21` Arrows + `16` Rockets/Mortars/Cannon + `7` Specialist + `6` Flares + `4` Darts = **`81`** pure combat ammo items (all `81` have `st.dmg`). Adding the `4` Coins (`Copper`/`Silver`/`Gold`/`Platinum Coin`, which also carry `st.dmg`) equals exactly **`85`** items with `st.dmg` and **`77`** items without `st.dmg` (`85 + 77 = 162`).

### 4.2 Why Current `Ammo` Confuses Players
1. **Terraria's internal `useAmmo` flag leaks non-ammo items into `ammo`:** Because fishing rods consume bait (`useAmmo`), Sandgun consumes sand, Coin Gun consumes coins, Flamethrower consumes Gel, Star Cannon consumes Fallen Stars, Ale Tosser consumes Ale, Acorn Slingshot consumes Acorns, and Clentaminator consumes Solutions, **exactly HALF (`81/162 = 50.0%`) of `ammo` is not combat ammunition players look for under "Ammo".**
2. **Primary Category + Orthogonal `ammo: 1` Tag Fix:** Move `Critters` (`46`), `Bait` (`5`), `Boss Worms` (`2`), `Sand Blocks` (`10`), `Solutions` (`9`), `Coins` (`4`), and `Multi-Use` (`5`) to their **true primary category**, and stamp **`ammo: 1`** (plus optional `bait: 1`) so filtering `Ammo` with a toggle ("Include Dual-Use") still surfaces `Gel`, `Fallen Star`, `Coins`, `Sand`, and `Ale` without drowning players looking for `Chlorophyte Bullet` or `Vanquisher Arrow`!

---

## 5. Summary of Concrete Data Bugs & Cross-Category Moves

| Action | Item(s) | Count | Current → Target | Reason |
|---|---|---:|---|---|
| **DELETE (Ghost)** | `Turrets` (`weapons`), `Monoliths` (`accessories`), `Wings` (`accessories`) | **3** | Remove from `items` | Wiki overview pages scraped as items (no `rec`/`drops`/`buy`/`fx`). |
| **MOVE (Leak)** | `Sergeant United Shield` | **1** | `accessories` → `weapons → Melee` | Vanilla/Calamity Melee shield boomerang weapon; `dmg` dropped by scraper. |
| **MOVE (Leak)** | `Flame Waker Boots` | **1** | `vanity` → `accessories → Mobility/Combat` | Calamity rework adds `+25% Heat debuff dmg` + fire attacks. |
| **MOVE (Leak)** | `Trident`, `Cattiva`, `Trusty Cattiva`, `Acorn Slingshot`, `Flare Gun` | **5** | `tools` → `weapons` *(or dual-tag)* | Deal damage & carry `st.cls` (except 1.4.5 `Acorn Slingshot`/`Flare Gun`). |
| **MOVE (Noise)** | Music Boxes (`112` Cal + `1` blank Vanilla) | **113** | `accessories` → `vanity & audio → Music Boxes` | Combine with `101` Vanilla Music Boxes in `vanity` (`74` regular + `27` `Otherworldly`) = **`214` total**. |
| **MOVE (Noise)** | Golf Balls | **15** | `accessories` → `misc → Novelty / Golf` | Non-equippable golf balls. |
| **MOVE (Noise)** | Explosives (`18`), Biome Waters (`4`), Fireworks (`4`), Placeable Mechanisms (`4`) | **30** | `weapons (none)` → `tools` / `blocks & decor` / `misc` | Zero-class mining bombs, spreaders, fireworks, and wired traps. |
| **MOVE (Noise)** | Critters (`46`), Bait (`5`), Boss Worms (`2`), Sand (`10`), Solutions (`9`), Coins (`4`), Multi-Use (`5`) | **81** | `ammo` → true primary + `ammo: 1` tag | Exactly half (`81/162 = 50.0%`) of `ammo` isn't combat ammunition. |
| **FIX (Field)** | `Relic of Deliverance` | **1** | `st.cls`: `(none)` → `"Classless"` | Tooltip explicitly states average-of-all-damage scaling. |
| **FIX (Field)** | `Evil Smasher` | **1** | `st.cls`: `(none)` → `"Melee"` *(verify)* | Charged hammer strike; no Classless scaling line. |
| **FIX (Field)** | `Deep Sea Dumbbell` | **1** | Add `st.stealth: 1` | Only Rogue weapon (`1/148`) missing the stealth flag. |
| **FIX (Field)** | `Grenade Launcher` | **1** | `stack`: `9999` → `1` | Scraper error in `vanilla-baseline.json`. |
| **FIX (Field)** | `Unstable Caster's Gauntlet` | **1** | Add `st.mana` | Only Magic weapon (`1/226`) missing mana cost. |
| **FIX (Field)** | 8 Gem/Mystic Robes | **8** | `set` → `sets: ["Wizard set", "Magic Hat set"]` | Currently `x.set === undefined` due to dual-set membership. |
| **DEDUP / FLAG** | `Chaos Cylinder` (`Simple`, `Full`, `Random`) | **3** | Collapse or flag as mode variants | 1.4.5 accessory serialized 4× in `accessories`. |
| **FLAG (Dual)** | `Clothier Voodoo Doll`, `Guide Voodoo Doll` | **2** | Add `summons` secondary tag | Technically equippable accessories, functionally boss summons. |
