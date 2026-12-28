# CalamityDex — Implementation Swarm Playbook

> **Status:** **FINALIZED & TURNKEY (v2.2.4)** — Aligned 100% to verified specs `00`–`05`.
> **Purpose:** Turnkey execution guide for the **next (implementation) swarm** to build `C:\Users\STEVEN\Documents\[99] Others\GitHub\calamity-dex\` cleanly, in parallel, with zero file collisions, zero outdated facts, and zero runtime errors.

---

## 1. Pre-Flight Rules for the Implementation Swarm

1. **Read Order Before Editing:**
   - Every worker MUST first read [00-MASTER-BLUEPRINT.md](./00-MASTER-BLUEPRINT.md) and its assigned domain spec(s) (`01`–`05`).
   - Treat `C:\Users\STEVEN\Documents\[99] Others\GitHub\terraria-dex\` as **strictly READ-ONLY** — never modify files inside `terraria-dex\`.
2. **Windows PowerShell Safety:**
   - Because the path contains `[99]`, ALWAYS use `-LiteralPath` in PowerShell (`Copy-Item -LiteralPath`, `Get-ChildItem -LiteralPath`, `Test-Path -LiteralPath`) or Python `pathlib.Path` / Node `path.join`.
3. **Zero-Build Static Runtime:**
   - Do NOT introduce npm bundlers, React/Vite, or build steps for the browser site. Python 3 / Node.js scripts in `scripts/` exist solely to build & verify `data/`.
4. **Strict Exclusive File Ownership:**
   - No two active workers in the same phase may edit the same file. Phase B only launches **after** Phase A passes `node scripts/verify_calamity_data.js` with exit code `0`.

---

## 2. Next-Swarm Worker Roster & Non-Colliding File Ownership

| Phase | Roster Name | Role | Recommended Model | Exclusive Owned Files (NO OVERLAP) | Specs to Read |
| --- | --- | --- | --- | --- | --- |
| **Phase A** | `scaffold-data-builder` | Clone `terraria-dex` static scaffold + build all 7 `scripts/` + generate `data/*` | Coordinator's primary model (strong Python/Node + scraping) | `.nojekyll`, `.gitignore`, `README.md`, `scripts/*`, `data/*` (plus initial verbatim copy of `index.html`, `css/*`, `js/*` before Phase B begins) | `00`, `01`, `02`, `03`, `04`, `05` |
| **Phase A (Gate)** | `data-verifier` | Run `verify_calamity_data.js --check-images` + spot-check v2.2.4 accuracy rules | Primary model | *Read-only verifier* (edits 0 files; reports to `@scaffold-data-builder`) | `00`, `01`–`05` |
| **Phase B** | `ui-shell-theme` | HTML shell updates + Calamity theme tokens, overwritten `r-12`/`r-13`, `r-14..18`/`r-da`, Rogue col, Mod/Diff/Post-ML badges, Exhume wire styles | Primary model | `index.html`, `css/base.css`, `css/wiki.css`, `css/grid.css`, `css/graph.css`, `css/spotlight.css` | `00`, `01`, `02`, `05` |
| **Phase B** | `core-store-spotlight` | `window.CalamityDex`, O(1) indexes, `localStorage` isolation (`ref:` fix), `GUIDE_IDS`, `STATION_TO_ITEMS` vs `STATION_SUBSUMES`, `mod:`/`tier:`/`class:`/`#rogue`, dual-host `ui.js` & `openDemoModal`, `getBaseMaterials`, `exhumeRecipes`, hash router | Primary model | `js/store.js`, `js/ui.js`, `js/spotlight.js`, `js/main.js` | `00`, `01`, `02`, `05` |
| **Phase B** | `wiki-detail-renderer` | Wiki Explorer, Home Hub, dual Wiki links, `renderCalamityChanges` + Vanilla original recipe, O(k) `hasNested`, 44-boss chain, Calamity NPCs/Events/Biomes/Buffs, Modifiers (`.bis-7` + Reforge tiers + Vouchers + Enchantments), dynamic Fishing Hub, Mobility Tracers | Primary model | `js/wiki.js` | `00`, `01`, `02`, `03`, `04`, `05` |
| **Phase B** | `guides-architect` | Upgrade 4 guides (`shimmer`, `housing`, `alchemy`, `mechanics`) + build 3 new guides (`calamity-modes`, `rogue-stealth` w/ Stealth calc, `arsenal-abyss` w/ 28-item `cd_perm_upgrades` checklist) | Primary model | `js/guides.js` | `00`, `01`, `04`, `05` |
| **Phase B** | `grid-graph-builder` | 19-stage × 7-item-col Progression Grid (`Melee`..`Rogue`..`Acc`, hybrid `curated` + `rarityRange`, Phase dividers, `All/Calamity` toggle, mobile `Rogue` pill) + Graph cycle/depth/paging guards (`Exoblade` default) | Primary model | `js/grid.js`, `js/graph.js` | `00`, `01`, `03` |
| **Phase C** | `qa-verifier` | Static syntax/ID checks + live local HTTP server browser QA (Desktop `1440×900` + Mobile `390×844`) + GitHub Pages audit | Primary model | *Read-only verifier* (reports bugs to the exact owning Phase B worker by `@name`) | `00`, `01`–`06` |

> **Optional Phase A Speedup:** `scaffold-data-builder` may split curated data dictionaries into modular files under `scripts/data_modules/` (`cal_bosses_grid.py`, `cal_world_npcs.py`, `cal_mechanics_guides.py`, `cal_vanilla_overrides.py`) imported cleanly by `enrich_calamity.py` — zero file collision, faster iteration.

---

## 3. Phased Build DAG

```mermaid
flowchart TD
    A0["Phase A0: Clone terraria-dex Scaffold\n(.nojekyll, .gitignore, css/, js/, index.html)"]
    A1["Phase A1: import_vanilla_baseline.py\n+ scrape_calamity.py (api.php --cache)"]
    A2["Phase A2: scrape_calamity_enemies.py\n+ merge_vanilla_and_calamity.py"]
    A3["Phase A3: enrich_calamity.py\n+ apply_calamity_demos.js"]
    A4["Phase A4: verify_calamity_data.js --check-images\n(GATE: exit 0, 0 errors, <=3.80 MiB)"]

    B1["Phase B1: ui-shell-theme\n(index.html, css/*.css)"]
    B2["Phase B2: core-store-spotlight\n(store.js, ui.js, spotlight.js, main.js)"]
    B3["Phase B3: wiki-detail-renderer\n(wiki.js)"]
    B4["Phase B4: guides-architect\n(guides.js)"]
    B5["Phase B5: grid-graph-builder\n(grid.js, graph.js)"]

    C1["Phase C1: JS Syntax + Local Server Smoke Check"]
    C2["Phase C2: Live Desktop (1440px) & Mobile (390px) Browser QA"]
    C3["Phase C3: README Stats Sync & GitHub Pages Readiness"]

    A0 --> A1 --> A2 --> A3 --> A4
    A4 --> B1 & B2 & B3 & B4 & B5
    B1 & B2 & B3 & B4 & B5 --> C1 --> C2 --> C3
```

---

## 4. Exact Execution Steps & Acceptance Gates

### Phase A — Scaffold Clone & 7-Script Data Pipeline

Run inside `C:\Users\STEVEN\Documents\[99] Others\GitHub\calamity-dex\`:

```powershell
# A0. Clone read-only terraria-dex static scaffold (ALWAYS -LiteralPath!)
$src = 'C:\Users\STEVEN\Documents\[99] Others\GitHub\terraria-dex'
$dst = 'C:\Users\STEVEN\Documents\[99] Others\GitHub\calamity-dex'
New-Item -ItemType Directory -Force -Path "$dst\css","$dst\js","$dst\data\raw","$dst\scripts" | Out-Null
Copy-Item -LiteralPath "$src\.nojekyll","$src\.gitignore","$src\index.html" -Destination $dst -Force
Copy-Item -LiteralPath "$src\css\*" -Destination "$dst\css" -Force
Copy-Item -LiteralPath "$src\js\*"  -Destination "$dst\js"  -Force

# A1–A4. Execute deterministic build pipeline & zero-tolerance validator
Set-Location -LiteralPath $dst
python scripts/import_vanilla_baseline.py --vanilla-path "$src\data\terraria-data.js"
python scripts/scrape_calamity.py --cache
python scripts/scrape_calamity_enemies.py --cache
python scripts/merge_vanilla_and_calamity.py
python scripts/enrich_calamity.py
node scripts/apply_calamity_demos.js
node scripts/verify_calamity_data.js --check-images
```

**Phase A Acceptance Gate (ALL MUST PASS before spawning Phase B):**
- `verify_calamity_data.js --check-images` exits **`0`**:
  - `data/calamity-data.js` parses cleanly and is **`<= 3.80 MiB`** raw (target `~3.11 MiB`).
  - `0` duplicate IDs; all Vanilla/Modified `1 <= id < 10000`; all Calamity `id >= 10000`; `0` duplicate case-insensitive names per collection.
  - `0` broken recipe ingredients; `0` unknown stations (confirm `Heavy Work Bench` → `Heavy Assembler` mapped cleanly!).
  - `0` dead cross-references (`armorSets`, `bosses`, `events`, `buffs`, `mobility`, `fishingGuide`, `progressionGrid.stages.*.curated`).
  - `0` historical/removed leaks (`Drunk Princess`, `Particle Accelerator`, `Bloodstone Core`, `Tenebris`, `Meld Construct`, `Enchanted Metal`, `Armored Digger`, `Yharim's Stimulants`, `Cadance`, `Profaned Garden`, `Workshop`, `Quiet`/`Cloaked`/`Camouflaged`).
  - `0` empty `Recipes` rows; `0` unparsed `{{dv|...}}` templates; `>= 99%` HTTP 200 on 200-image dual-CDN sample.
  - **Target Entity Counts:** `~8,887` items, `69` bosses (`34`+`26`+`4`+`5`), `45` NPCs, `21` events, `102` armor sets, `17` crate pairs (`34` crates) + `9` fishing accs, `535` enemies, `12` enchants + `5` exhume, `5` vouchers, `19` grid stages × `7` item cols, `21` root keys (`tinkererVouchers` top-level).
  - Crafting-tree DFS smoke test succeeds (`depth <= 16`, `nodes <= 800`) on `Exoblade`, `Ark of the Cosmos`, `Miracle Matter`, `Shadowspec Bar`, `Auric Tesla Royal Helm`, `Draedon's Forge`, `Zenith`.

### Phase B — Parallel Frontend Build (5 Disjoint Workers)

Coordinator posts one **Frozen Interface Confirmation** referencing `00-MASTER-BLUEPRINT.md §2–§3` (exact `window.CALAMITY_DATA` / `window.CalamityDex` / `GUIDE_IDS` / CSS tokens / DOM IDs). All 5 workers run in parallel:

1. **`ui-shell-theme`:** All DOM IDs in `index.html` preserved; `#modFilters`, `#clsFilters`, `Post-ML`, `.pg-col-rogue`, `Exhume` legend, dual `preconnect`, `#rogue`/`mod:calamity`/`tier:postml` chips; `--r-12`/`--r-13` **overwritten**, `--r-14..18`, `--r-da`, `@keyframes exo-rarity`, `--c-rogue`, `.bis-7`, mobile `Rogue` single-column rule.
2. **`core-store-spotlight`:** `window.CalamityDex`, `calamitydex_watchlist` (allow `ref:`!), `cd_recent_queries`, `GUIDE_IDS`, `STATION_TO_ITEMS` vs `STATION_SUBSUMES`, `st.cls === "Melee"` + `st.trueMelee`, `raritySortRank("da") = 11.2`, `rarityHex(r, customColor)`, `openDemoModal(name, demo, demoSrc)`, 4-stage `__cdImgErr`, `exhumeRecipes`, Blood-Orb-deprioritized `pickPrimaryRecipe`, `getBaseMaterials` O(V+E), `mod:`/`tier:`/`class:`/`#rogue` in Spotlight & search skips.
3. **`wiki-detail-renderer`:** Dual `Vanilla ↗` / `Calamity ↗` links using `calWikiPage`, `renderCalamityChanges(item)` + collapsible Vanilla original recipe, O(k) `hasNested` check, `exhumeRecipes` card, `helmetBonuses[]` & `stealthCap`, `44`-boss `MAIN_BOSS_CHAIN` + `C/E/Rev/M/D` HP + `DR` + `enrage` + `resistances` + `unlocks`, NPC `calShopAdditions`, Acid Rain/Boss Rush tiers, Abyss 4 layers / 6 Labs / 11 Shrines, `.bis-7` Modifiers + Reforge Tiers + 5 Vouchers + 12 Enchantments + 5 Exhumed, dynamic `renderFishingHub` (`17` pairs / `34` crates + `9` accs), Tracers `runSpeed`/`hAccel`, Home Hub.
4. **`guides-architect`:** Upgrade `shimmer` (23-ore ladder, post-SCal/Exo RoD→RoH), `housing` (5 NPCs, `Town Piggy`, 4 Pylons w/ `Crags`=0), `alchemy` (Blood Orbs, 3 Flasks, 23 Keg Alcohols, 4 Wizard Candles), `mechanics` (Hyperbolic DR, Defense Damage, Mana Regen, Nurse ×5, Early HM Ore Rework). Add `calamity-modes` (Rev/Death/Malice indicator, Rage/Adrenaline), `rogue-stealth` (live Stealth calculator + Enchants), `arsenal-abyss` (6 Labs / 5 Schematics `8,200` cells, 4-layer Abyss light reqs `1/3/5/7`, interactive **28-item** `cd_perm_upgrades` checklist).
5. **`grid-graph-builder`:** `js/grid.js` renders **19** stages × **7** item cols (+ `1` sticky Stage col = `8` cols) from `DATA.progressionGrid.stages`, hybrid `curated` + `rarityRange`, Phase dividers, `All / Calamity Only` toggle, mobile `Rogue` pill. `js/graph.js` adds ancestor-`Set` cycle guard, `curDepth <= 5`, `MAX_EXPANDED_NODES = 80`, `+40` right-column paging, `Exhume` wire style, default `"Exoblade"`.

### Phase C — Verification, Live Browser QA & GitHub Pages Sign-Off

```powershell
# C1. Syntax checks across all JS modules + data validator re-check
Get-ChildItem -LiteralPath 'js' -Filter '*.js' | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE -ne 0) { throw "Syntax error in $($_.Name)" } }
node scripts/verify_calamity_data.js
# Start local static server for browser QA
python -m http.server 8765
```

**C2. Live Browser QA Checklist (`http://localhost:8765/`, Desktop `1440×900` + Mobile `390×844`):**
- [ ] **0 console errors & 0 failed script/CSS loads** on cold boot; `#totalBadge` shows combined Vanilla+Calamity counts.
- [ ] **Same-Origin Isolation:** Verify `localStorage` uses `calamitydex_watchlist`, `cd_recent_queries`, `cd_perm_upgrades` (does NOT touch `terrariadex_*`); pin a `#ref=rogue-stealth` guide, reload page, confirm pin **persists**!
- [ ] **Mod & Progression Filters:** Toggle `Calamity`, `Vanilla`, `Modified`, `Post-ML`, and `Weapons → Rogue`; verify accurate filtering and Rogue `--c-rogue` styling.
- [ ] **Vanilla Override Diff:** Open **`Zenith`**, **`Ironskin Potion`** (herb primary + Blood Orb alt), **`Fairy Boots`**, **`Soaring Insignia`** (`+33%` flight), and **`Ichor`** (`-10 DEF`); verify Calamity values active, `Vanilla-Diff` card + collapsible original recipe render, and `Calamity ↗` link does NOT redirect back to `tgc:`!
- [ ] **Calamity Entities & Rarities:** Open **`Murasama`** (`demoSrc: "c"` lightbox loads from `calamitymod.wiki.gg`), **`Miracle Matter`** (animated `r-18` Exo rarity), **`Auric Tesla armor`** (5 helmets + `stealthCap: 130`), **`Supreme Witch, Calamitas`**, **`Exo Mechs`** (4-mech parts + Ares/Artemis/Apollo/Thanatos last-kill drops), **`Shady Salesman`** (vouchers), **`Brimstone Witch`** (Enchants/Exhume), **`Acid Rain`**, **`Boss Rush`** (44 bosses), **`Abyss`** (4 layers), **`Arsenal Labs`** (6 Labs), and **`World Shrines`** (11 Shrines).
- [ ] **No Dead Stations / No Pollution:** Open **`Draedon's Forge`** (shows `STATION_SUBSUMES` cleanly, NOT 3,000 Pre-HM recipes) and a Pre-HM anvil recipe (NO `/ Draedon's Forge` pill spam).
- [ ] **All 10 Reference Guides:** Click every pill in the Reference Switcher (`shimmer`, `housing`, `alchemy`, `fishing` [17 pairs / 34 crates + 9 accs], `modifiers` [7 BiS cards, Rogue, 6-tier reforge, 5 vouchers, 12 enchants, 5 exhume], `mobility`, `mechanics`, `calamity-modes`, `rogue-stealth` [test Stealth calculator], `arsenal-abyss` [toggle a permanent upgrade & reload]).
- [ ] **5-Class Progression Grid:** Desktop shows all 8 columns cleanly across all 19 stages (Pre-Boss → Endgame / Boss Rush); Mobile `390px` `Rogue` pill isolates Rogue with zero horizontal scroll overflow.
- [ ] **Crafting Graph Guards:** Open `Exoblade`, `Ark of the Cosmos`, `Miracle Matter`, and `Blood Orb` (`+40` right-column paging); expand multiple tiers smoothly with zero freeze or infinite loops; verify `Exhume` edge color on `Shattered Community`.
- [ ] **Spotlight (`Ctrl+K`):** Test `#rogue`, `mod:calamity`, `tier:postml`, `@"draedon's forge"`, `!calamitas`, `$bandit`, `~acid`, and renamed alias `Blood Orange` → `Sanguine Tangerine` / `Drew's Wings` → `Wings of Rebirth`.
- [ ] **Mobile Bottom Sheets (`390×844`):** Verify Home Hub, Pinned drawer, Grid slide-over drawer, and Spotlight fullscreen overlay fit inside `100dvh` with safe-area padding.

**C3. GitHub Pages Readiness:**
- Confirm `.nojekyll` exists at root, all `<script>` / `<link>` paths are relative, `README.md` stats match `window.CALAMITY_DATA.stats`, and dual wiki attribution (`terraria.wiki.gg` + `calamitymod.wiki.gg`) is present.
