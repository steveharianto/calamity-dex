# CalamityDex — Master Blueprint & Specification Index

> **Status:** **FINALIZED & VERIFIED (v2.2.4)** — Synthesized from verified specs `01`–`05`. Ready for the implementation swarm!
> **Target Repository:** `C:\Users\STEVEN\Documents\[99] Others\GitHub\calamity-dex\`
> **Live URL Target:** `https://steveharianto.github.io/calamity-dex/`
> **Design Lineage:** 1:1 architectural clone & extension of `terraria-dex` (`C:\Users\STEVEN\Documents\[99] Others\GitHub\terraria-dex\`), uniting **ALL Vanilla Terraria `1.4.4.9` + Calamity Mod `v2.2.4`** (*"Maintenance's Harbinger"*, 2026-08-09) in a pure-static, zero-build-step reference wiki.

---

## 1. Executive Overview & Version Lock

CalamityDex is a fast, pure-static (`HTML` + `CSS` + `JS`, zero bundler, GitHub Pages native) encyclopedia and crafting tool covering both complete **Vanilla Terraria** and **Calamity Mod** — uniting **~8,887 items**, **69 bosses & mini-bosses**, **45 Town NPCs & Pets**, **21 events**, **~27–31 biomes/structures**, **535+ Bestiary entries**, **265+ buffs/debuffs/alcohols/candles**, **102 armor sets**, **10 reference guides**, a **5-class Progression Grid** (`19` stages), and a cycle-safe **Interactive 3-Column SVG Crafting Graph**.

### 1.1 Locked Target Versions (Verified Live 2026-12-27)

| Component | Locked Version | Notes |
| --- | --- | --- |
| **Terraria (Vanilla Baseline)** | **`1.4.4.9`** | Imported directly from read-only `terraria-dex/data/terraria-data.js` (`6,138` items, `34` bosses, `39` NPCs, `71` armor sets) |
| **Calamity Mod** | **`v2.2.4`** | *"Maintenance's Harbinger"* (`2026-08-09`); includes `2.0.5` (Drunk Princess removed, `2025-06-01`), `2.1.0` *"The Brainstorm"* (`2026-02-06`), `2.2.0` *"Hog Wild"* (`2026-06-11`) |
| **Companion Mods Noted** | Music `2.1.0` · VCMM `2.1.3` · tML `2026.4.3.0` | **Strict base-Calamity rule:** `Profaned Garden` (Infernum addon) and `Workshop` (VCMM addon) are excluded from base Calamity biomes |

### 1.2 Critical v2.2.4 Guardrails (Do NOT Re-Introduce Outdated 2.0.x Data!)

- **Drunk Princess REMOVED (v2.0.5):** Active Calamity Town NPCs are **5** (`Sea King`, `Shady Salesman`, `Bandit`, `Archmage`, `Brimstone Witch`) + **1** Town Pet (`Town Piggy`). `Fabsol's Vodka` → **`Purple Haze`**; **23 Alcohols** crafted at a **Keg**; **4 Candles** sold by **Wizard** post-ML (`25g`, permanent mutually exclusive buffs: `Spite`, `Vigor`, `Resilience`, `Limber`).
- **Difficulty Mode Split (v2.1.0+):** **Revengeance** = **Expert-only**; **Death** = **Master-only**; **`Malice`** (`#f08080`) exists ONLY as a **Legendary Mode** (FTW/GFB + Master) indicator toggle combining Death + FTW behavior (old standalone 1.5/2.0.0 Malice removed in 2.0.1).
- **Warding Scaling & Stealth Acc Prefixes REMOVED:** `Warding` stays `+4 DEF` (all accessory prefixes get `+1 rarity` / `+43.76% value`); **15 lower-tier vanilla accessory prefixes** reworked into sidegrades. `Quiet`/`Cloaked`/`Camouflaged` removed — only **`Silent`** (`+8%` stealth gen) remains, plus `Dauntless`, `Invigorating`, and voucher-only `Friendly` (and weapon `Horrible`).
- **NO Vanilla Weapons Converted to Rogue in Base v2.2.4:** Base Calamity converts **0** vanilla weapons to Rogue — instead it extends **4** vanilla armor sets (`Gladiator`, `Crystal Assassin`, `Monk`, `Shinobi Infiltrator`), **1** hybrid helmet (`Forbidden Circlet`, `+105` stealth), and **all 7** vanilla flasks.
- **Pure Lore Items (54 total):** Zero passive or active buffs (hold `Shift` for commentary).
- **Renamed v2.2.4 Items (keep old names in `aliases[]`):** `Blood Orange` → `Sanguine Tangerine`, `Elderberry` → `Tainted Cloudberry`, `Dragonfruit` → `Sacred Strawberry`, `Celestial Tracers` → `Moon Walkers`, `Elysian Tracers` → `Void Striders`, `Drew's Wings` → `Wings of Rebirth`, `Rune of Kos` → `Mark of Providence`, `Fabsol's Vodka` → `Purple Haze`, `Supreme Alchemist, Cirrus` → `Supreme Ultramage, Permafrost`.
- **Removed/Historical Blacklist (MUST exclude from live scraper):** `Particle Accelerator`, `Bloodstone Core` (removed v2.2.2), `Tenebris` (removed v2.0.2.001), `Meld Construct`, `Enchanted Metal`, `Core of Sunlight`, `Core of Eleum`, `Core of Havoc`, `Galactica Singularity`, `Auric Soul`, `Crystallite`, `Trapper Bulb`, `Chaos Serpent Shard`, `Energy Orb`, `Ancient Feather`, `Ectoblood`, `Armored Digger`, and removed combo potions (`Yharim's Stimulants`, `Cadance`, `Triumph`, `Shattering`).
- **Non-Consumable Boss Summons:** All Calamity and vanilla boss summons are non-consumable (exceptions: `Titan Heart`, `Ashes of Calamity`, `Bloodworm`, `Guide Voodoo Doll`, `Lihzahrd Power Cell`, `Truffle Worm`, `Delicious Meat`, `Bloody Vein`).

### 1.3 Specification Document Suite (All 7 Docs)

| File | Scope | Status |
| --- | --- | --- |
| [00-MASTER-BLUEPRINT.md](./00-MASTER-BLUEPRINT.md) | Master entry point, Clone-vs-Extend Matrix, Unified Data Contract, Summary Inventory & Reconciliation Log | **Verified Ready** |
| [01-architecture-and-pipeline.md](./01-architecture-and-pipeline.md) | Live `calamitymod.wiki.gg` API probe (11 Cargo tables), repo structure, ID namespacing, dual CDN/wiki routing, 7-script pipeline, perf/graph guards, UI/CSS extensions | **Verified (#33)** |
| [02-items-stations-and-vanilla-changes.md](./02-items-stations-and-vanilla-changes.md) | Taxonomy, rarities (`12`–`18`+`"da"`+22 vanity), 7 crafting stations, 12 ores / 9 bars, Rogue class, 31 armor sets, 15 perm upgrades, 54 Lore, mobility, exhaustive Vanilla overrides, 30 `anyGroups`, Shimmer & 10 fallback rules | **Verified (#29)** |
| [03-bosses-and-progression.md](./03-bosses-and-progression.md) | Integrated 69-boss progression order, full `C/E/Rev/M/D` boss specs, 44-boss Boss Rush, 34 Vanilla boss reworks & HM Ore rework, 19-stage × 7-col Progression Grid (`ClassSetups`) | **Verified (#29)** |
| [04-world-npcs-events-bestiary.md](./04-world-npcs-events-bestiary.md) | 5 Town NPCs + `Town Piggy` + 18 modified Vanilla NPCs + 4 Pylons, `Acid Rain` (3 tiers) & `Boss Rush` + 14 upgraded events, 5 biomes + 4-layer Abyss + 6 Bio-center Labs + 11 Shrines, 8 crates + 9 fishing accs + poles/baits/fish, 535 Bestiary entries | **Verified (#29)** |
| [05-mechanics-buffs-modifiers-guides.md](./05-mechanics-buffs-modifiers-guides.md) | 16 Rogue prefixes, 4+15 acc prefixes, 6-tier `Remove Reforge RNG`, 5 Tinkerer Vouchers, 12 Enchantments + `Exhume`, 9 vanilla debuff reworks, 3 Flasks, 23 Alcohols, 4 Wizard Candles, 10 `REFERENCE_PAGES` (5 upgraded + 2 tables + 3 new) | **Verified (#29)** |
| [06-implementation-swarm-playbook.md](./06-implementation-swarm-playbook.md) | Turnkey build-swarm roster, disjoint file ownership, Phased Build DAG, exact CLI commands, Phase A/B/C gates & Desktop/Mobile Browser QA checklist | **Verified Ready** |

---

## 2. Complete `calamity-dex\` Directory Tree & Clone-vs-Extend Matrix

### 2.1 Same-Origin Isolation From `terraria-dex` (MANDATORY)

Both sites host under `https://steveharianto.github.io` and **share `window.localStorage`**. All identifiers are isolated:

| Identifier | `terraria-dex` | `calamity-dex` |
| --- | --- | --- |
| Global Data Object | `window.TERRARIA_DATA` | **`window.CALAMITY_DATA`** |
| Global App Namespace | `window.TerrariaDex` (`TD`) | **`window.CalamityDex`** (`CD`) |
| Watchlist `localStorage` Key | `terrariadex_watchlist` | **`calamitydex_watchlist`** *(+ fix sanitizer to persist `ref:` pins!)* |
| Recent Queries `localStorage` Key | `td_recent_queries` | **`cd_recent_queries`** |
| Inline Image/Demo Error Hooks | `window.__tdImgErr` / `window.__tdDemoErr` | **`window.__cdImgErr`** / **`window.__cdDemoErr`** |
| Permanent Upgrades Checklist Key | *(new)* | **`cd_perm_upgrades`** |

### 2.2 File-by-File Clone / Modify / New Matrix

| Path in `calamity-dex\` | Baseline (`terraria-dex`) | Action | Exact Scope (Cross-Ref `01 §6.5`) |
| --- | --- | --- | --- |
| `.nojekyll` | 0 B | **CLONE** | Verbatim copy (disables Jekyll on GitHub Pages). |
| `.gitignore` | 227 B | **MODIFY** | Ignore `__pycache__/`, `*.pyc`, `data/raw/`, `data/calamity-data.json`. |
| `README.md` | 4.7 KB | **REWRITE** | CalamityDex branding, v2.2.4 + 1.4.4.9 counts, live URL `steveharianto.github.io/calamity-dex`, dual attribution (`terraria.wiki.gg` + `calamitymod.wiki.gg`), rebuild commands. |
| `index.html` | 295 lines | **MODIFY** | Update title/OG/favicon, add dual `<link rel="preconnect">` (`terraria.wiki.gg` + `calamitymod.wiki.gg`), add `#modFilters`, `#clsFilters`, `Post-ML` button in `#progFilters`, insert `<th class="pg-col-rogue">` in `.pg-matrix`, add `<span class="leg-item"><span class="leg-line exhume"></span>Exhume</span>` in `.graph-legend`, add `#rogue`/`mod:calamity`/`tier:postml` Spotlight `.op-chip`s, load `data/calamity-data.js`. |
| `css/base.css` | 710 lines | **MODIFY** | Add `--cal*`, `--mod-v*`, `--postml*`, `--c-rogue` (`#f472b6`), **OVERWRITE** `--r-12` (`#00ffc8`) & `--r-13` (`#00ff00`), add `--r-14`..`--r-18`, `--r-da` (`#cc4723`), `@keyframes exo-rarity`, `.r-12..r-18`, `.r-da`, `.r-custom-cycle`. |
| `css/wiki.css` | 2,125 lines | **MODIFY** | Add `.mod-pill.cal`/`.modified`, `.tag-badge.postml`/`.dedicated`, `.cls-pill.rogue`, `.cal-diff-card`/`.cal-diff-table`, `.vanilla-rec-details`, `.helmet-bonus-grid`, `.abyss-layer-card`, `.enchant-table`, `.bis-7`, `#modFilters`/`#clsFilters` responsive rules. |
| `css/grid.css` | 420 lines | **MODIFY** | Raise desktop `table.pg-matrix` `min-width` to `1220px`, add `.pg-col-rogue`, `.pg-phase-row`, mobile `.pg-cls-pill[data-pg-filter="Rogue"]` & `table.pg-matrix[data-pg-col="Rogue"]`. |
| `css/graph.css` | 448 lines | **MODIFY** | Add `.wire-path.exhume`, `.node-card.exhume`, `.leg-line.exhume`, `.rec-tab.cal`. |
| `css/spotlight.css` | 267 lines | **MODIFY** | Add `.op-chip.rogue` & `.op-chip.cal`. |
| `js/store.js` | 1,589 lines | **EXTEND** | Read `window.CALAMITY_DATA`, expose `window.CalamityDex`, export **`GUIDE_IDS`** (8 guide IDs) replacing all 5 hardcoded arrays, add `ENCHANTMENTS`/`REFORGE_TIERS`/`TINKERER_VOUCHERS`/`PROGRESSION_GRID`, separate **`STATION_TO_ITEMS`** (equivalent aliases incl. `Heavy Work Bench → ["Heavy Assembler"]`) from **`STATION_SUBSUMES`** (`Draedon's Forge`, `Cosmic Anvil`), `PG_COLS` (7 item cols), `SECTION_SUBFILTERS` (`Post-ML`, `Hidden`, `Mini-Boss`, `Alcohols`, `Candles`), `REFERENCE_PAGES` (10 pages), `modFilter`/`clsFilter`/`postml`, `calamitydex_watchlist` (+ `ref:` fix), `raritySortRank("da") = 11.2`, `pickPrimaryRecipe` (deprioritize Blood Orb when standard exists), `exhumeRecipes(item)`, `buildCraftingTree` (`depth >= 16`, `maxNodes = 800`), O(V+E) memoized `getBaseMaterials`, `parseQueryOperators` (`mod:`, `tier:`, `class:`, `#rogue`), `searchModifiers`/`searchMobility`/`searchGuides` skips for new ops, `getBestModifierForItem` (Rogue → `Flawless`, keep `cls === "Melee"` + `trueMelee: 1`). |
| `js/ui.js` | 562 lines | **EXTEND** | `TD`→`CD`, raise `rarityClass`/`rarityHex` clamp to `18` + `"da"` + `customColor` (`rarityStyleAttr`), dual-host `spriteUrl(img, imgSrc)`, `demoUrl(demo, demoSrc)`, `wikiUrl(entry, target)`, 4-stage `window.__cdImgErr`, dual-host `window.__cdDemoErr`, **`openDemoModal(name, demo, demoSrc)`**, `modBadgeHtml`, `progBadgeHtml`, `calamitydex_watchlist`. |
| `js/graph.js` | 684 lines | **MODIFY** | Ancestor-`Set` cycle guard, `curDepth <= 5`, `MAX_EXPANDED_NODES = 80`, incremental `rightLimit` (`+40` paging), `exhume` edge styling, default focus `"Exoblade"`. |
| `js/grid.js` | 407 lines | **EXTEND** | Consume `DATA.progressionGrid.stages` (19 stages × 7 item cols + 1 sticky Stage col = **8 table cols**), hybrid `curated` + `rarityRange` auto-fill, Phase divider headers, `All / Calamity Only` toggle, mobile `Rogue` pill. |
| `js/spotlight.js` | 747 lines | **EXTEND** | Use shared `GUIDE_IDS`, default 10 guides + iconic Calamity+Vanilla picks, handle `mod:`/`tier:`/`class:`/`#rogue`, `CAL`/`MOD` pills in rows & preview, route all 3 new guides. |
| `js/guides.js` | 644 lines | **EXTEND** | Upgrade 4 guides (`shimmer`, `housing`, `alchemy`, `mechanics`) + add 3 new (`calamity-modes`, `rogue-stealth`, `arsenal-abyss`); interactive Stealth calculator & `cd_perm_upgrades` 28-item checklist. |
| `js/wiki.js` | 3,589 lines | **EXTEND** | Wire `#modFilters`/`#clsFilters`/`postml`, dual `Vanilla ↗` + `Calamity ↗` links, `renderCalamityChanges(item)` + collapsible original Vanilla recipe, O(k) `hasNested` check & `getBaseMaterials` in `renderRecipesBlock`, `exhumeRecipes` card, `helmetBonuses[]` & `stealthCap`, `44`-boss `MAIN_BOSS_CHAIN` + boss `dr`/`C/E/Rev/M/D`/`enrage`/`resistances`/`unlocks`/`loreItem`, NPC `calShopAdditions`, multi-tier Events (`Acid Rain`, `Boss Rush`), Biomes (Abyss 4 layers, 6 Labs, 11 Shrines), Buffs (`element`, `calOverrides`), Modifiers (`.bis-7`, Rogue pool, 6-tier `Remove Reforge RNG`, 5 Vouchers, 12 Enchantments + 5 Exhumed), dynamic `renderFishingHub` crate count (`cratePairs.length` = 17 pairs / 34 crates + 9 fishing accs), Mobility (Tracers `runSpeed`/`hAccel`), CalamityDex Home Hub. |
| `js/main.js` | 561 lines | **MODIFY** | `DEFAULT_TITLE` → `CalamityDex`, use shared `GUIDE_IDS` for `#ref=` routing (`shimmer|housing|alchemy|fishing|mechanics|calamity-modes|rogue-stealth|arsenal-abyss`), default graph item `"Exoblade"`, updated `#totalBadge`. |
| `data/calamity-data.js` | 1.80 MiB | **NEW (GENERATED)** | Single pre-merged minified bundle `window.CALAMITY_DATA={...};` (**~3.11 MiB raw / ~720–820 KiB gzip**, hard ceiling `3.80 MiB`). |
| `data/calamity-id-map.json` | — | **NEW (COMMITTED)** | Stable deterministic Calamity ID registry (`10000..12999`). |
| `data/demo-files.json` | 25 KB | **NEW (GENERATED)** | Dual-host demo filenames (`{ "v": [519], "c": [567] }`). |
| `data/enemies.json` | 132 KB | **NEW (GENERATED)** | Merged Bestiary JSON (`359` vanilla + `176` Calamity = `535`). |
| `scripts/*` | — | **NEW (PIPELINE)** | 7 deterministic scripts: `import_vanilla_baseline.py`, `scrape_calamity.py`, `scrape_calamity_enemies.py`, `merge_vanilla_and_calamity.py`, `enrich_calamity.py`, `apply_calamity_demos.js`, `verify_calamity_data.js` (detailed in `01 §5`). |

---

## 3. Master Unified Data Contract (`window.CALAMITY_DATA`)

### 3.1 All 20 Top-Level Keys

| # | Key | Type / Count | Source Spec |
| ---: | --- | --- | --- |
| 1 | `generatedAt` | `string` (ISO-8601 UTC) | `01 §3.1` |
| 2 | `versions` | `{ terraria: "1.4.4.9", calamity: "2.2.4" }` | `01 §3.1` |
| 3 | `stats` | `{ items, vanillaItems, calamityItems, modifiedVanillaItems, recipes, drops, bosses, npcs, events, biomes, enemies, buffs, armorSets }` | `01 §3.1` |
| 4 | `anyGroups` | `Record<string, string[]>` (~69 groups: 3 augmented + 27 Calamity + remaining vanilla) | `02 §7.4` |
| 5 | `armorSets` | `Record<string, ArmorSet>` (**102** sets: 71 vanilla + 31 Calamity; adds `stealthCap`, `helmetBonuses[]`, `station`) | `02 §5` |
| 6 | `bosses` | `BossEntry[]` (**69**: 34 vanilla + 26 main Calamity + 4 hidden + 5 official mini-bosses) | `03 §1–3` |
| 7 | `items` | `ItemEntry[]` (**~8,887**: 6,138 vanilla/modified IDs `1..6195` + ~2,749 Calamity IDs `>= 10000`) | `01 §3.4A`, `02 §1` |
| 8 | `npcs` | `NpcEntry[]` (**45**: 39 vanilla + 5 Calamity Town NPCs + 1 `Town Piggy`) | `04 §1` |
| 9 | `events` | `EventEntry[]` (**21**: 19 vanilla [14 upgraded] + `Acid Rain` + `Boss Rush`) | `04 §2` |
| 10 | `bestModifiers` | `BestModifierCard[]` (**7** cards: adds Rogue `Flawless` + updated Accessories) | `05 §1.6` |
| 11 | `modifiers` | `ModifierEntry[]` (**~118+**: 83 vanilla/reworked + 16 Rogue + 4 Calamity acc + `Horrible`) | `05 §1.2–1.3` |
| 12 | `enchantments` | `EnchantmentEntry[]` (**12** Brimstone Witch enchantments + **5** `Exhume` transforms) | `05 §1.5` |
| 13 | `reforgeTiers` | `ReforgeTierSpec` (**6-tier** deterministic `Remove Reforge RNG` table, `-50%` cost) | `05 §1.4` |
| 14 | `tinkererVouchers` | `VoucherEntry[]` (**5** `Shady Salesman` vouchers, `7g` post-Goblin Army) | `05 §1.4` |
| 15 | `buffs` | `BuffEntry[]` (**~265+**: 173 vanilla/reworked [9 debuff reworks] + Calamity buffs/debuffs/3 Flasks/23 Alcohols/4 Candles) | `05 §2` |
| 16 | `fishingGuide` | `{ powerFactors, cratePairs[17], anglerMilestones, augmentedVanillaCrates, fishingAccessories[9], fishingPoles[9], bait[7], questFish[8+41], biomeCatches[18], gearCatches[10] }` | `04 §4` |
| 17 | `biomes` | `BiomeEntry[]` (**~31**: 18 vanilla + 5 core Calamity + 6 structures + 6-Lab hub + 11-Shrine hub + Fishing hub) | `04 §3` |
| 18 | `enemies` | `EnemyEntry[]` (**535**: 359 vanilla + 162 `Enemies.wiki` + `Lab Turret` + 13 critters) | `04 §5` |
| 19 | `mobility` | `{ wings[44+10+6+1], hooks[27+2], mounts[27+10] }` | `02 §6.4`, `05 §4` |
| 20 | `guides` | `{ shimmer, housing, alchemy, mechanics, calamityModes, rogueStealth, arsenalAbyss }` (7 data keys powering **10** `REFERENCE_PAGES` incl. `fishing`, `modifiers`, `mobility`) | `05 §3` |
| 21 | `progressionGrid` | `{ stages: ProgressionGridStage[] }` (**19** stages `0..18` × **7** item cols `Melee`..`Acc`) | `03 §4` |

*(Count note: `01 §3.1` listed `tinkererVouchers` inside `reforgeTiers` for 20 keys; breaking out `tinkererVouchers` as its own top-level key gives **21** keys — either form is trivial, so the build swarm should keep `tinkererVouchers` as a sibling key at root **or** `reforgeTiers.vouchers` consistently across `enrich_calamity.py` and `store.js`. Default recommendation: **top-level `21` keys**.)*

### 3.2 ID, Collision, Dual-Host & Recipe Scraper Rules

- **IDs:** Vanilla/Modified `1 <= id < 10000`; Calamity `id >= 10000` (persisted in `data/calamity-id-map.json`).
- **Name Collisions (Verified Live):**
  - 3 reworked Vanilla item pages (`Fairy Boots`, `Flame Waker Boots`, `Hellfire Treads`) + 18 Vanilla bosses + 22 Vanilla debuffs + 227 recipe-modified Vanilla items → **merge onto Vanilla ID** (`mod: "modified"`, `wiki: "both"`, `calOverrides` holds `vanillaRec`/`statChanges`/`fxAdded`/`fxRemoved`/`shimmerChanges`).
  - **Explicit `calWikiPage` avoids `#REDIRECT [[tgc:...]]`:** native Calamity pages → `<Slug>`; recipe-only Vanilla changes → `"Vanilla_item_recipes"`; stat/drop-only Vanilla changes → `"Vanilla_changes"`.
  - 2 true distinct Calamity items sharing Vanilla names → `"Pineapple (Calamity)"` (`wikiPage: "Pineapple_(calamity)"`) & `"Trash Can (Pet)"` (`wikiPage: "Trash_Can_(pet)"`).
- **Dual Image CDN & Demo Loader:** `imgSrc` / `demoSrc` = `"v"` (`terraria.wiki.gg`) or `"c"` (`calamitymod.wiki.gg`), 4-stage `window.__cdImgErr`, `openDemoModal(name, demo, demoSrc)`.
- **Rarity Sort Order:** `r=18` → `18` … `r=12` → `12`, Master `-13` → `11.6`, Expert `-12` → `11.5`, **`"da"` → `11.2`**, Vanilla `11..0` → `11..0`, Gray `-1` → `-1`.
- **`True Melee` Rule:** Keep `st.cls = "Melee"` + add `st.trueMelee = 1` (never put `"True Melee"` inside `st.cls` — prevents silently dropping weapons from `grid.js` & `getBestModifierForItem`).
- **Cargo `Recipes` Scraper Rule (CRITICAL):**
  - `calamitymod.wiki.gg` has **NO `Items`/`NPCs` Cargo table** (only 11 tables: `Recipes`, `Drops`, `ClassSetups`, `Debuffs`, `NpcDebuffs`, `Immunities`, `ItemImmunities`, `DebuffResistances`, `Dedicated`, `Summoned`, `Imageinfo`). Harvest items/NPCs/buffs via `list=embeddedin` minus `Category:Historical content`/`Unobtainable items` + batched 50-page `prop=revisions`.
  - **`Recipes.args` delimiter:** **`^` (caret)** separates ingredients; **`‡` (`\u2021`)** separates name from qty (`Auric Bar‡5^Exo Prism‡5`).
  - **Live-row filter:** **`(historical="" OR historical IS NULL) AND (version="" OR version IS NULL)`** + skip blank rows (`if not result or not args: continue`) + backup blacklist of removed items/stations (`Particle Accelerator`, `Bloodstone Core`, `Tenebris`, etc.).
  - **Station alias fix:** Normalize `"Heavy Work Bench"` → `"Heavy Assembler"` (60 live Calamity rows!) in both `scrape_calamity.py` and `STATION_TO_ITEMS`.

---

## 4. Complete Content Summary Inventory (Reconciled v2.2.4 Counts)

| Domain | Vanilla (`1.4.4.9`) | Calamity (`v2.2.4`) | Combined / Notes | Authoritative Spec |
| --- | ---: | ---: | --- | --- |
| **Items (Obtainable)** | 6,138 | ~2,749 | **~8,887** (`~350–450` modified vanilla) | [02 §1.3](./02-items-stations-and-vanilla-changes.md) |
| **Crafting Stations** | 232 | 7 active + 3 Arsenal | `Particle Accelerator` removed; 7 decorative-only flagged | [02 §2](./02-items-stations-and-vanilla-changes.md) |
| **Ores / Bars / Key Mats** | — | 12 ores / 9 bars | + 13 Pre-HM + 16 HM + 16 Post-ML drops + 8 fish + 8 intermediates | [02 §3](./02-items-stations-and-vanilla-changes.md) |
| **Armor Sets** | 71 | 31 + `Forbidden Circlet` | **102** sets (8 Pre-HM, 12 HM, 11 Post-ML) | [02 §5](./02-items-stations-and-vanilla-changes.md) |
| **Rogue Class Gear** | 0 weapons (4 sets + 7 flasks ext.) | 155 active (176 cat) / 27 accs | Stealth cap `60` (`Gladiator`/`Victide`) – `130` (`Auric`/`Gem Tech`); `Forbidden Circlet` = `105` | [02 §4](./02-items-stations-and-vanilla-changes.md) |
| **Permanent Upgrades & Lore** | 13 upgrades | 15 upgrades / 54 Lore | **28** upgrades (`600 HP`, `380` base / `580` cap Mana, `Celestial Onion`); Lore = pure lore | [02 §6](./02-items-stations-and-vanilla-changes.md) |
| **Bosses & Mini-Bosses** | 34 | 26 main + 4 hidden + 5 mini-bosses | **69** total `DATA.bosses` (`44` in `MAIN_BOSS_CHAIN` + **44-boss** 5-tier Boss Rush) | [03 §1–3](./03-bosses-and-progression.md) |
| **Progression Grid** | 10 stages × 4 classes | 19 stages × 5 classes | **19 stages (`0..18`) × 7 item cols + 1 Stage col = 8 table cols** | [03 §4](./03-bosses-and-progression.md) |
| **Town NPCs & Pets** | 39 | 5 NPCs + 1 `Town Piggy` | **45** total; **18** Vanilla NPCs modified; **4** Pylons (`Crags Pylon` = 0 villagers) | [04 §1](./04-world-npcs-events-bestiary.md) |
| **Events** | 19 | 2 (`Acid Rain` 3T, `Boss Rush`) | **21** total; **14** Vanilla events upgraded | [04 §2](./04-world-npcs-events-bestiary.md) |
| **Biomes, Labs & Shrines** | 18 + 1 Fishing hub | 5 biomes + 4-layer Abyss + 6 structures + 6 Labs + 11 Shrines | `8,200` Power Cells for 5 Schematics; `Ancient Treasure Chest` (L2), `Void Chest` (L4) | [04 §3](./04-world-npcs-events-bestiary.md) |
| **Fishing & Crates** | 26 crates / 41 quest fish | 8 crates / 9 accs / 9 poles / 7 baits / 8 quest / 18 fish / 10 gear | **17 crate pairs (34 crates)**, **49 quest fish** | [04 §4](./04-world-npcs-events-bestiary.md) |
| **Bestiary (`DATA.enemies`)** | 359 | 162 `Enemies.wiki` + `Lab Turret` + 13 critters | **535** rows (`Armored Digger` removed) | [04 §5](./04-world-npcs-events-bestiary.md) |
| **Modifiers, Vouchers & Enchants** | 83 | 16 Rogue + 4 acc + 15 reworked + `Horrible` + 5 Vouchers + 12 Enchants + 5 Exhume | **7** `bestModifiers` cards; 6-tier `Remove Reforge RNG` (`-50%` cost) | [05 §1](./05-mechanics-buffs-modifiers-guides.md) |
| **Buffs, Debuffs & Consumables** | 173 | ~92+ (incl. 9 debuff reworks, 3 Flasks, 23 Alcohols, 4 Candles) | `Weightless` = `+10%/+10%/+10%` (`Limber`), `Vigorous` = `Vigor` | [05 §2](./05-mechanics-buffs-modifiers-guides.md) |
| **Mobility** | 44 wings / 27 hooks / 27 mounts | 10 wings + 6 flight accs + 1 armor glide / 2 hooks / 10 mounts | `Soaring Insignia` nerfed to `+33%` flight time | [02 §6.4](./02-items-stations-and-vanilla-changes.md), [05 §4](./05-mechanics-buffs-modifiers-guides.md) |
| **Reference Guides** | 7 | +3 new (`calamity-modes`, `rogue-stealth`, `arsenal-abyss`) | **10** `REFERENCE_PAGES` total | [05 §3](./05-mechanics-buffs-modifiers-guides.md) |

---

## 5. Cross-Spec Consistency Reconciliation Log

Every subtle conflict discovered during live-wiki verification across `01`–`05` is explicitly resolved below:

1. **Authoritative Source Overrides for Internal Wiki Drift:**
   - `Sea King` summon prices → **`25g` (`Truffle Worm`) / `1p` (`Bloodworm`)** (`Sea_King.wiki` v2.1.0+, NOT `Bosses.wiki`'s stale `10g/2p`).
   - Boss drop quantities → **Live boss infoboxes** (`03`), NOT `Crafting_materials.wiki` summary (`Cosmilite Bar` `65–80/75–90`, `Infected Armor Plating` `30–40/40–50`, Sentinel mats `10–12/12–16`, `Ruinous Soul` `20–25/25–30`, `Divine Geode` `50–60/60–70` [`+75–90` enraged], `Unholy Essence` `15–20/20–25` & `30–40/40–50`, `Yharon Soul Fragment` `35–40/40–50`).
   - `Friendly` accessory modifier → **`+2 rarity / +150% value`, `12 × Pigions` all-class damage** (`Tinkerer_Vouchers.wiki` + v2.2.2 changelog, NOT `Modifiers.wiki`'s stale `+1 / +43.76%`).
   - Adrenaline upgrade tooltip → **`+20% DMG / +5% DR` per upgrade** (`Adrenaline_Meter.wiki` / `Permanent_power-ups.txt`, NOT `Revengeance_Mode.txt`'s `+15%`).
   - `Forbidden Circlet` max stealth → **`+105`** (lowest Rogue armor set = **`60`** on `Gladiator`/`Victide`).
2. **Progression Grid Column Terminology (`01` vs `03`):** Always **1 sticky Stage column + 7 item columns** (`PG_COLS = ["Melee","Ranged","Magic","Summon","Rogue","Armor","Acc"]`) = **8 HTML `<th>` columns total**.
3. **Bosses vs Enemies Mini-Boss Split (`01` vs `03` vs `04`):** The **5 official Calamity mini-bosses** (`Giant Clam`, `Cragmaw Mire`, `Great Sand Shark`, `Mauler`, `Nuclear Terror`) live in **`DATA.bosses`** (`tier: "Mini-Boss"`); rare heavy biome enemies (`Cnidrion`, `Earth Elemental`, `Cloud Elemental`, `Plaguebringer`, `Colossal Squid`, `Reaper Shark`, `Eidolon Wyrm`, `Horrible Hog`) live in **`DATA.enemies`** (`kind: "Mini-Boss"`). `Armored Digger` is excluded from both (removed).
4. **Top-Level `DATA.bosses` Count (`01` vs `03`):** Locked at **`69`** (`34` vanilla + `26` main Calamity + `4` hidden + `5` official mini-bosses). Note `Bosses.wiki` prose says "27" while its actual list has 26.
5. **Station Subsumption (`01` vs `02`):** `STATION_TO_ITEMS` holds **only equivalent aliases** (incl. `Heavy Work Bench → ["Heavy Assembler"]`, `Altar of the Accursed (Exhume) → ["Altar of the Accursed"]`). `STATION_SUBSUMES` holds `Draedon's Forge` and `Cosmic Anvil` subsumption lists for display ONLY on those station pages.
6. **Top-Level `tinkererVouchers` Key (`01` vs `05`):** Exposed as **root key #21 `DATA.tinkererVouchers`** (`5` vouchers) so `store.js`, `wiki.js`, and `enrich_calamity.py` share one flat contract.
7. **Rarity `12`–`13` Override:** `terraria-dex/css/base.css` already defines `--r-12`/`--r-13` with non-Calamity colors; `calamity-dex/css/base.css` **must overwrite** them to `#00ffc8` and `#00ff00` and raise `ui.js`'s clamp from `13` to `18` + `"da"`.
8. **Crafting Graph Tree Depth & Performance:** Combined `Exoblade` / `Ark of the Cosmos` reach **depth 11 / ~145 nodes** — resolved via `depth >= 16`, `maxNodes = 800`, O(V+E) memoized `getBaseMaterials`, O(k) `hasNested` check, ancestor-`Set` cycle guard, `MAX_EXPANDED_NODES = 80`, and `+40` right-column paging.
9. **Vanilla vs Calamity `wiki.gg` Interwiki Redirect Trap:** Never blindly link modified vanilla items to `calamitymod.wiki.gg/wiki/<Name>` (most `#REDIRECT [[tgc:<Name>]]`). Always emit explicit `calWikiPage` (`"Vanilla_item_recipes"`, `"Vanilla_changes"`, or verified native page).
10. **Internal Cross-Check on `data/calamity-data.js` Size:** Single merged minified file (`~3.11 MiB` raw / `~720–820 KiB` gzip, hard cap `3.80 MiB`). No runtime splitting required.
