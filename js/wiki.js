/* CalamityDex — Wiki Explorer List, Landing Page, Item, Boss, NPC, Event, Biome, Buff, Modifiers, Fishing & Mobility Views */
(() => {
  "use strict";

  const CD = window.CalamityDex;
  if (!CD) return;

  const {
    CATEGORIES,
    SUB_META = {},
    SUB_BY_CAT = {},
    WEAPON_SUBS_BY_CLS = {},
    SUB_BY_SLUG = {},
    getSubMeta,
    REFERENCE_GROUPS = [],
    SOURCES,
    SECTION_SUBFILTERS,
    REFERENCE_PAGES = [],
    GUIDE_IDS = new Set([
      "shimmer",
      "housing",
      "alchemy",
      "fishing",
      "mechanics",
      "calamity-modes",
      "rogue-stealth",
      "arsenal-abyss",
    ]),
    ICONIC_ITEMS = [],
    KEY_BOSSES = [],
    ITEMS = [],
    BOSSES = [],
    NPCS = [],
    EVENTS = [],
    BEST_MODIFIERS = [],
    MODIFIERS = [],
    ENCHANTMENTS = null,
    REFORGE_TIERS = null,
    TINKERER_VOUCHERS = [],
    BUFFS = [],
    FISHING_GUIDE = {},
    BIOMES = [],
    ENEMIES = [],
    MOBILITY = {},
    ARMOR_SETS = {},
    ANY_GROUPS = {},
    STATION_SUBSUMES = {},
    VERSIONS = { terraria: "1.4.4.9", calamity: "2.2.4" },
    byName,
    usedIn,
    stationRecipes,
    bossByName,
    bossByAlias,
    summonToBosses,
    bossDropsMap,
    npcByName,
    npcByLower,
    npcShopMap,
    npcDropsMap,
    eventByName,
    eventByLower,
    summonToEvents,
    bossToEvent,
    eventDropsMap,
    findEventForEnv,
    buffByName,
    buffByLower,
    buffSourcesMap,
    biomeByName,
    biomeByLower,
    biomeByNpcLabel,
    biomeHappyNpcsMap,
    biomeDropsMap,
    questFishList = [],
    findBiomeForEnv,
    enemyByName,
    enemyByLower,
    enemyDropsMap,
    resolveEnemyByName,
    mobilityByItem,
    state,
    el,
    resolveItemByName,
    resolveStationItems,
    extractStationConditions,
    raritySortRank,
    defaultItemRank,
    standardRecipes,
    shimmerRecipes,
    exhumeRecipes,
    pickPrimaryRecipe,
    getBaseMaterials,
    getQuickHint,
    queryItemsAndBosses,
    getBestModifierForItem,
    esc,
    highlightNumbersHtml,
    spriteUrl,
    demoUrl,
    wikiUrl,
    spriteHtml,
    rarityClass,
    rarityStyleAttr,
    modBadgeHtml,
    progBadgeHtml,
    useTimeLabel,
    kbLabel,
    primaryStatChip,
    sourceDotsHtml,
    formatCoinsHtml,
    renderStationPillHtml,
    renderIngredientRow,
    saveWatchlist,
    renderWatchlist,
    openGroupModal,
    openDemoModal,
  } = CD;

  // Ensure new state defaults exist
  if (!state.modFilter) state.modFilter = "all";
  if (!state.clsFilter) state.clsFilter = "all";
  if (!state.sub) state.sub = "all";
  if (!state.armorView) state.armorView = "sets";
  if (state.matOnly === undefined) state.matOnly = false;
  if (state.dualAmmo === undefined) state.dualAmmo = false;
  if (state.trueMeleeOnly === undefined) state.trueMeleeOnly = false;
  if (state.dedicatedOnly === undefined) state.dedicatedOnly = false;
  if (!state.src || state.src === "any") state.src = "all";

  // Resilient helpers supporting both object {id, label, pillLabel} and legacy [id, label] CATEGORIES
  const FALLBACK_CAT_LABELS = {
    all: ["All", "All"],
    weapons: ["Weapons", "Weapons"],
    armor: ["Armor", "Armor"],
    accessories: ["Accessories", "Accessories"],
    tools: ["Tools", "Tools"],
    consumables: ["Consumables", "Consumables"],
    potions: ["Consumables", "Consumables"],
    ammo: ["Ammo", "Ammo"],
    materials: ["Materials", "Materials"],
    summons: ["Summons", "Summons"],
    stations: ["Stations", "Stations"],
    blocks: ["Blocks & Decor", "Blocks"],
    vanity: ["Vanity & Audio", "Vanity"],
    world: ["Loot & World", "Loot"],
    misc: ["Loot & World", "Loot"],
    bosses: ["Bosses", "Bosses"],
    npcs: ["Town NPCs", "NPCs"],
    enemies: ["Bestiary", "Bestiary"],
    events: ["Events", "Events"],
    biomes: ["Biomes & Labs", "Biomes"],
    buffs: ["Buffs & Debuffs", "Buffs"],
    guides: ["Reference", "Reference"],
  };
  function catIdOf(c) {
    return Array.isArray(c) ? c[0] : c?.id || "";
  }
  function findCatMeta(key) {
    const found = (CATEGORIES || []).find((c) => catIdOf(c) === key);
    if (found) {
      if (Array.isArray(found)) {
        const fb = FALLBACK_CAT_LABELS[key] || [found[1], found[1]];
        return { id: found[0], label: found[1] || fb[0], pillLabel: fb[1] || found[1] };
      }
      return {
        id: found.id,
        label: found.label || found.pillLabel || found.id,
        pillLabel: found.pillLabel || found.label || found.id,
      };
    }
    const pair = FALLBACK_CAT_LABELS[key] || [key, key];
    return { id: key, label: pair[0], pillLabel: pair[1] };
  }
  function lookupSubMeta(item) {
    if (!item || !item.sub) return null;
    if (typeof getSubMeta === "function") return getSubMeta(item) || null;
    return SUB_META[`${item.cat}:${item.sub}`] || SUB_BY_SLUG[item.sub] || null;
  }
  function isSrcActive() {
    return Boolean(state.src && state.src !== "all" && state.src !== "any");
  }
  function getSrcSelectEl() {
    return el.srcSelect || document.getElementById("srcSelect");
  }
  function getMatToggleEl() {
    return el.matToggleBtn || document.getElementById("matToggleBtn");
  }
  function getDedicatedToggleEl() {
    return el.dedicatedToggleBtn || document.getElementById("dedicatedToggleBtn");
  }
  function syncDedicatedToggleBtn() {
    const btn = getDedicatedToggleEl();
    if (!btn) return;
    const on = Boolean(state.dedicatedOnly);
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", String(on));
  }
  function getSubFiltersEl() {
    return el.subFilters || document.getElementById("subFilters");
  }
  function getRefClusters() {
    const refPages = REFERENCE_PAGES.length ? REFERENCE_PAGES : [];
    const byId = new Map(refPages.map((r) => [r.id, r]));
    if (Array.isArray(REFERENCE_GROUPS) && REFERENCE_GROUPS.length) {
      const grouped = REFERENCE_GROUPS.map((g) => ({
        id: g.id || g.label || g.title,
        label: g.label || g.title || g.id,
        ids: Array.isArray(g.ids) ? g.ids : Array.isArray(g.pages) ? g.pages.map((p) => (typeof p === "string" ? p : p.id)) : [],
      }))
        .map((g) => ({ ...g, pages: g.ids.map((id) => byId.get(id)).filter(Boolean) }))
        .filter((g) => g.pages.length);
      if (grouped.length) return grouped;
    }
    const defs = [
      { id: "combat", label: "Combat & Mechanics", ids: ["calamity-modes", "rogue-stealth", "modifiers", "mechanics"] },
      { id: "world", label: "World & Progression", ids: ["arsenal-abyss", "housing", "shimmer"] },
      { id: "gear", label: "Gear, Brewing & Fishing", ids: ["mobility", "alchemy", "fishing"] },
    ];
    const used = new Set();
    const out = defs
      .map((g) => {
        const pages = g.ids.map((id) => {
          const p = byId.get(id);
          if (p) used.add(id);
          return p;
        }).filter(Boolean);
        return { id: g.id, label: g.label, pages };
      })
      .filter((g) => g.pages.length);
    const extras = refPages.filter((p) => !used.has(p.id));
    if (extras.length) out.push({ id: "other", label: "More Guides", pages: extras });
    return out;
  }
  function isClassFilterCat(cat) {
    return cat === "weapons" || cat === "armor" || cat === "accessories";
  }
  const A_CLS_MAP = { M: "melee", R: "ranged", G: "magic", S: "summon", K: "rogue" };
  function itemMatchesClass(item, clsFilter) {
    if (!item || !clsFilter || clsFilter === "all") return true;
    const target = clsFilter.toLowerCase();
    if (item.cat === "weapons") {
      return (item.st?.cls || "").toLowerCase() === target;
    }
    if (item.cat === "accessories") {
      const ac = item.aCls ? (A_CLS_MAP[item.aCls] || item.aCls).toLowerCase() : "";
      if (ac) return ac === target || ac === "all";
      return false;
    }
    if (item.cat === "armor") {
      const setNames = Array.isArray(item.sets) && item.sets.length ? item.sets : item.set ? [item.set] : [];
      for (const sn of setNames) {
        const sObj = ARMOR_SETS[sn];
        if (!sObj) continue;
        if ((sObj.cls || "").toLowerCase() === target) return true;
        if (Array.isArray(sObj.helmetBonuses) && sObj.helmetBonuses.some((hb) => (hb.cls || "").toLowerCase() === target)) {
          return true;
        }
      }
      return false;
    }
    return true;
  }
  function armorSetMatchesClass(setObj, clsFilter) {
    if (!clsFilter || clsFilter === "all") return true;
    const target = clsFilter.toLowerCase();
    if ((setObj.cls || "").toLowerCase() === target) return true;
    if (Array.isArray(setObj.helmetBonuses) && setObj.helmetBonuses.some((hb) => (hb.cls || "").toLowerCase() === target)) {
      return true;
    }
    return false;
  }
  function getItemSetNames(item) {
    if (!item) return [];
    if (Array.isArray(item.sets) && item.sets.length) return item.sets.filter((s) => ARMOR_SETS[s]);
    if (item.set && ARMOR_SETS[item.set]) return [item.set];
    return [];
  }
  function parseArmorSetDefMax(defVal) {
    if (typeof defVal === "number") return defVal;
    if (!defVal) return -1;
    const nums = String(defVal).match(/\d+/g);
    return nums ? Math.max(...nums.map(Number)) : -1;
  }
  function getArmorSetPrimaryPiece(setObj) {
    if (!setObj) return null;
    if (Array.isArray(setObj.helmetBonuses) && setObj.helmetBonuses.length) {
      const nm = setObj.helmetBonuses[0].helmet || setObj.helmetBonuses[0].name;
      const it = (nm && (resolveItemByName(nm) || byName.get(nm))) || null;
      if (it) return it;
    }
    if (Array.isArray(setObj.pieces) && setObj.pieces.length) {
      for (const pn of setObj.pieces) {
        const it = resolveItemByName(pn) || byName.get(pn);
        if (it) return it;
      }
    }
    return null;
  }
  function getWeaponSubsForCls(cls) {
    if (!cls || cls === "all") return [];
    const exactKey = Object.keys(WEAPON_SUBS_BY_CLS).find((k) => k.toLowerCase() === cls.toLowerCase());
    if (exactKey && Array.isArray(WEAPON_SUBS_BY_CLS[exactKey])) {
      return WEAPON_SUBS_BY_CLS[exactKey];
    }
    return [];
  }
  function resetSubStateForCatChange(nextCat) {
    state.sub = "all";
    state.subFilter = "all";
    state.trueMeleeOnly = false;
    state.dualAmmo = false;
    if (!isClassFilterCat(nextCat)) state.clsFilter = "all";
    else if (nextCat !== "weapons" && (state.clsFilter || "").toLowerCase() === "classless") {
      state.clsFilter = "all";
    }
  }

  // Safe local helpers for optional exports / edge cases
  function getExhumeRecipes(item) {
    if (typeof exhumeRecipes === "function") return exhumeRecipes(item) || [];
    if (!item || !Array.isArray(item.rec)) return [];
    return item.rec.filter(
      (r) => r.exhume || (r.st && /exhume/i.test(r.st))
    );
  }

  function getStandardRecipes(item) {
    const raw = typeof standardRecipes === "function" ? standardRecipes(item) : (item?.rec || []);
    return raw.filter((r) => !r.sh && !r.exhume && !(r.st && /exhume/i.test(r.st)));
  }

  function getShimmerRecipes(item) {
    if (typeof shimmerRecipes === "function") return shimmerRecipes(item) || [];
    if (!item || !Array.isArray(item.rec)) return [];
    return item.rec.filter((r) => r.sh);
  }

  function itemRarityAttrs(it) {
    if (!it) return { cls: "", style: "" };
    const isCycle = Array.isArray(it.customColor) && it.customColor.length > 1;
    const cls = isCycle ? "r-custom-cycle" : rarityClass(it.r);
    let style = "";
    if (typeof rarityStyleAttr === "function") {
      const raw = rarityStyleAttr(it);
      if (typeof raw === "string") style = raw.trim();
    } else if (isCycle) {
      style = `style="--cc1:${esc(it.customColor[0])};--cc2:${esc(it.customColor[1])}"`;
    } else if (typeof it.customColor === "string" && it.customColor) {
      style = `style="color:${esc(it.customColor)}"`;
    }
    return { cls, style };
  }

  function renderModBadge(entry) {
    if (!entry) return "";
    if (typeof modBadgeHtml === "function") return modBadgeHtml(entry);
    if (entry.mod === "calamity") {
      return '<span class="mod-pill cal" title="Calamity Mod content">CAL</span>';
    }
    if (entry.mod === "modified") {
      return '<span class="mod-pill modified" title="Vanilla content modified by Calamity Mod">MOD</span>';
    }
    return "";
  }

  function renderProgBadge(hm) {
    if (typeof progBadgeHtml === "function") return progBadgeHtml(hm);
    if (hm === 2) return '<span class="tag-badge postml">Post-ML</span>';
    if (hm === 1) return '<span class="tag-badge hm">Hardmode</span>';
    return '<span class="tag-badge">Pre-HM</span>';
  }

  function progLabel(hm) {
    if (hm === 2) return "Post-Moon Lord";
    if (hm === 1) return "Hardmode";
    return "Pre-HM";
  }

  function buildWikiUrl(entry, target = "primary") {
    if (typeof wikiUrl === "function") return wikiUrl(entry, target);
    const src =
      target === "v" || target === "c"
        ? target
        : entry.wiki === "c"
        ? "c"
        : "v";
    const host = src === "c" ? "https://calamitymod.wiki.gg" : "https://terraria.wiki.gg";
    const slug =
      src === "c" && entry.calWikiPage
        ? entry.calWikiPage
        : entry.wikiPage && (entry.wiki === src || entry.wiki === "both")
        ? entry.wikiPage
        : entry.name.replace(/ /g, "_");
    return `${host}/wiki/${encodeURIComponent(slug).replace(/%2F/g, "/").replace(/%23/g, "#")}`;
  }

  function renderExternalWikiButtons(entry) {
    if (!entry) return "";
    if (entry.wiki === "both" || entry.mod === "modified") {
      const vHref = buildWikiUrl(entry, "v");
      const cHref = buildWikiUrl(entry, "c");
      return `
        <a class="t-btn nav-btn" href="${vHref}" target="_blank" rel="noopener noreferrer" title="Open on Official Terraria Wiki">Vanilla ↗</a>
        <a class="t-btn nav-btn cal-wiki-btn" href="${cHref}" target="_blank" rel="noopener noreferrer" title="Open on Official Calamity Mod Wiki">Calamity ↗</a>
      `;
    }
    const isCal = entry.wiki === "c" || entry.mod === "calamity";
    const href = buildWikiUrl(entry, isCal ? "c" : "v");
    const label = isCal ? "Calamity ↗" : "Vanilla ↗";
    const title = isCal ? "Open on Official Calamity Mod Wiki" : "Open on Official Terraria Wiki";
    return `<a class="t-btn nav-btn${isCal ? " cal-wiki-btn" : ""}" href="${href}" target="_blank" rel="noopener noreferrer" title="${title}">${label}</a>`;
  }

  function resolveDemoSrc(demo, srcFlag) {
    if (typeof demoUrl === "function") return demoUrl(demo, srcFlag);
    return spriteUrl(demo, srcFlag);
  }

  function clsPillHtml(clsName, trueMelee) {
    if (!clsName && !trueMelee) return "";
    const parts = [];
    if (clsName) {
      const key = clsName.toLowerCase();
      parts.push(`<span class="cls-pill ${esc(key)}">${esc(clsName)}</span>`);
    }
    if (trueMelee) {
      parts.push(`<span class="tag-badge true-melee">True Melee</span>`);
    }
    return parts.join("");
  }

  let activeEmbedGraph = null;
  function destroyEmbedGraph() {
    if (activeEmbedGraph) {
      activeEmbedGraph.destroy();
      activeEmbedGraph = null;
    }
  }

  function syncDesktopFocus() {
    if (!el.wikiView) return;
    const isFocus = !state.desktopBrowseOpen;
    el.wikiView.classList.toggle("desktop-focus", isFocus);
    if (el.desktopBrowseBtn) {
      el.desktopBrowseBtn.textContent = isFocus ? "☰ Browse" : "✕ Hide Browse";
      el.desktopBrowseBtn.classList.toggle("active", !isFocus);
      el.desktopBrowseBtn.setAttribute("aria-expanded", String(!isFocus));
    }
  }

  function toggleDesktopBrowse() {
    state.desktopBrowseOpen = !state.desktopBrowseOpen;
    state.desktopBrowsePinned = state.desktopBrowseOpen;
    syncDesktopFocus();
  }

  function getModFiltersEl() {
    return el.modFilters || document.getElementById("modFilters");
  }

  function getClsFiltersEl() {
    return el.clsFilters || document.getElementById("clsFilters");
  }

  function syncModFilterButtons() {
    const mf = getModFiltersEl();
    if (!mf) return;
    for (const b of mf.querySelectorAll("[data-mod]")) {
      const on = b.dataset.mod === (state.modFilter || "all");
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    }
  }

  function syncProgFilterButtons() {
    if (!el.progFilters) return;
    for (const b of el.progFilters.querySelectorAll("[data-prog]")) {
      const on = b.dataset.prog === (state.prog || "all");
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    }
  }

  function syncMatToggleBtn() {
    const btn = getMatToggleEl();
    if (!btn) return;
    const on = Boolean(state.matOnly);
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", String(on));
    syncDedicatedToggleBtn();
  }

  function syncSrcSelect() {
    const sel = getSrcSelectEl();
    if (!sel) return;
    const val = isSrcActive() ? state.src : "all";
    if (sel.value !== val) sel.value = val;
  }

  function updateMobileFilterBadge() {
    if (!el.mobileFilterToggle) return;
    let activeCount = 0;
    if (SECTION_SUBFILTERS[state.cat]) {
      if (state.subFilter !== "all") activeCount++;
    } else if (isSrcActive()) {
      activeCount++;
    }
    if (state.modFilter && state.modFilter !== "all") activeCount++;
    if (isClassFilterCat(state.cat) && state.clsFilter && state.clsFilter !== "all") activeCount++;
    if (state.prog && state.prog !== "all") activeCount++;
    if (state.matOnly) activeCount++;
    if (state.trueMeleeOnly) activeCount++;
    if (state.dedicatedOnly) activeCount++;
    if (state.dualAmmo) activeCount++;
    if (state.sort && state.sort !== "relevance") activeCount++;
    el.mobileFilterToggle.textContent = activeCount ? `Filters (${activeCount})` : "Filters";
    el.mobileFilterToggle.classList.toggle(
      "active",
      activeCount > 0 || el.filterBar.classList.contains("mobile-filters-open")
    );
  }

  function renderMobileQuickStrip() {
    if (!el.mobileQuickStrip) return;
    const guidesHtml = [
      `<button type="button" class="mq-chip" style="color:var(--gold);border-color:rgba(250,204,21,0.5);" data-mq-home="1">⌂ Home</button>`,
      `<button type="button" class="mq-chip" style="color:var(--c-rogue);border-color:rgba(244,114,182,0.45);" data-mq-rogue="1">❖ Rogue</button>`,
      `<button type="button" class="mq-chip" style="color:var(--cal);border-color:rgba(251,113,133,0.45);" data-ref-guide="calamity-modes">🔥 Modes</button>`,
      `<button type="button" class="mq-chip" style="color:var(--gold);" data-ref-modifiers="all">⚒ Reforge</button>`,
      `<button type="button" class="mq-chip" style="color:var(--accent);" data-ref-mobility="wings">✦ Wings</button>`,
      `<button type="button" class="mq-chip" style="color:var(--biome);" data-ref-guide="fishing">🎣 Fishing</button>`,
    ].join("");
    const itemsHtml = ICONIC_ITEMS.slice(0, 4)
      .map((name) => {
        const it = byName.get(name);
        if (!it) return "";
        const ra = itemRarityAttrs(it);
        return `<button type="button" class="mq-chip" data-open="${esc(it.name)}"><span class="rarity-dot ${ra.cls}" ${ra.style}>${esc(it.name)}</span></button>`;
      })
      .join("");
    const bossesHtml = KEY_BOSSES.slice(0, 3)
      .map((name) => {
        const b = bossByName.get(name);
        if (!b) return "";
        return `<button type="button" class="mq-chip boss" data-boss="${esc(b.name)}">${esc(b.name)}</button>`;
      })
      .join("");
    el.mobileQuickStrip.innerHTML = `${guidesHtml}${itemsHtml}${bossesHtml}`;
  }

  function renderSubFilters() {
    const sf = getSubFiltersEl();
    if (!sf) return;
    const scope = getScopeOfCat(state.cat);
    if (scope === "guides") {
      sf.classList.add("hidden");
      sf.innerHTML = "";
      return;
    }

    if (scope === "wiki") {
      const subs = SECTION_SUBFILTERS[state.cat];
      if (!subs || !subs.length) {
        sf.classList.add("hidden");
        sf.innerHTML = "";
        return;
      }
      sf.classList.remove("hidden");
      sf.innerHTML = subs
        .map(
          ([key, label]) =>
            `<button type="button" class="seg-btn sub-pill ${key === state.subFilter ? "active" : ""}" data-subfilter="${esc(key)}">${esc(label)}</button>`
        )
        .join("");
      return;
    }

    // Items scope: hide contextual sub-pills when All Items is active
    if (state.cat === "all") {
      sf.classList.add("hidden");
      sf.innerHTML = "";
      return;
    }

    if (state.cat === "weapons") {
      const cls = state.clsFilter || "all";
      if (cls === "all") {
        sf.classList.add("hidden");
        sf.innerHTML = "";
        return;
      }
      const wSubs = getWeaponSubsForCls(cls);
      const pills = [
        `<button type="button" class="seg-btn sub-pill${state.sub === "all" ? " active" : ""}" data-sub="all">All</button>`,
        ...wSubs.map(
          (s) =>
            `<button type="button" class="seg-btn sub-pill${state.sub === s.sub ? " active" : ""}" data-sub="${esc(s.sub)}" title="${esc(s.label)}">${esc(s.pillLabel || s.label)}</button>`
        ),
      ];
      if (cls.toLowerCase() === "melee") {
        pills.push(
          `<button type="button" class="seg-btn sub-pill true-melee-chip${state.trueMeleeOnly ? " active" : ""}" data-toggle-truemelee="1" aria-pressed="${Boolean(state.trueMeleeOnly)}" title="Show only True Melee weapons">⚔ True Melee</button>`
        );
      }
      sf.classList.remove("hidden");
      sf.innerHTML = pills.join("");
      return;
    }

    if (state.cat === "armor") {
      const setCount = Object.keys(ARMOR_SETS || {}).length;
      const pieceCount = ITEMS.filter((it) => it.cat === "armor").length;
      const isSets = state.armorView !== "pieces";
      const toggleHtml = `
        <div class="armor-view-bar" role="group" aria-label="Armor view mode">
          <span class="sort-lbl">View:</span>
          <button type="button" class="seg-btn sub-pill${isSets ? " active" : ""}" data-armor-view="sets" aria-pressed="${isSets}">Sets (${setCount})</button>
          <button type="button" class="seg-btn sub-pill${!isSets ? " active" : ""}" data-armor-view="pieces" aria-pressed="${!isSets}">Pieces (${pieceCount})</button>
        </div>
      `;
      if (isSets) {
        sf.classList.remove("hidden");
        sf.innerHTML = toggleHtml;
        return;
      }
      const aSubs = (SUB_BY_CAT.armor || []).filter((s) => s.sub !== "stb");
      const pillsHtml = [
        `<button type="button" class="seg-btn sub-pill${state.sub === "all" ? " active" : ""}" data-sub="all">All</button>`,
        ...aSubs.map(
          (s) =>
            `<button type="button" class="seg-btn sub-pill${state.sub === s.sub ? " active" : ""}" data-sub="${esc(s.sub)}" title="${esc(s.label)}">${esc(s.pillLabel || s.label)}</button>`
        ),
      ].join("");
      sf.classList.remove("hidden");
      sf.innerHTML = toggleHtml + pillsHtml;
      return;
    }

    const catSubs = (SUB_BY_CAT[state.cat] || []).filter((s) => s.sub !== "stb");
    if (!catSubs.length && state.cat !== "ammo") {
      sf.classList.add("hidden");
      sf.innerHTML = "";
      return;
    }
    const pills = [
      `<button type="button" class="seg-btn sub-pill${state.sub === "all" ? " active" : ""}" data-sub="all">All</button>`,
      ...catSubs.map(
        (s) =>
          `<button type="button" class="seg-btn sub-pill${state.sub === s.sub ? " active" : ""}" data-sub="${esc(s.sub)}" title="${esc(s.label)}">${esc(s.pillLabel || s.label)}</button>`
      ),
    ];
    if (state.cat === "ammo") {
      pills.push(
        `<button type="button" class="seg-btn sub-pill dual-ammo-chip${state.dualAmmo ? " active" : ""}" data-toggle-dualammo="1" aria-pressed="${Boolean(state.dualAmmo)}" title="Include dual-use items (critters, sand, solutions, coins, bait, Gel, Star)">+ Dual-Use Ammo</button>`
      );
    }
    sf.classList.remove("hidden");
    sf.innerHTML = pills.join("");
  }

  function renderSecondaryFilters() {
    const fc = document.getElementById("filterControls");
    const isGuides = state.cat === "guides";
    if (fc) fc.classList.toggle("hidden", isGuides);
    if (isGuides) {
      renderSubFilters();
      return;
    }

    const mf = getModFiltersEl();
    if (mf) {
      mf.classList.remove("hidden");
      if (!mf.querySelector("[data-mod]")) {
        mf.innerHTML = [
          ["all", "All"],
          ["vanilla", "Vanilla"],
          ["calamity", "Calamity"],
          ["modified", "Modified"],
        ]
          .map(
            ([k, lbl]) =>
              `<button type="button" class="seg-btn${k === (state.modFilter || "all") ? " active" : ""}" data-mod="${k}">${lbl}</button>`
          )
          .join("");
      } else {
        syncModFilterButtons();
      }
    }

    const cf = getClsFiltersEl();
    if (cf) {
      const showCls = isClassFilterCat(state.cat);
      cf.classList.toggle("hidden", !showCls);
      if (showCls) {
        const clsDefs = [
          ["all", "All", ""],
          ["Melee", "Melee", "melee"],
          ["Ranged", "Ranged", "ranged"],
          ["Magic", "Magic", "magic"],
          ["Summon", "Summon", "summon"],
          ["Rogue", "Rogue", "rogue"],
        ];
        if (state.cat === "weapons") clsDefs.push(["Classless", "Classless", ""]);
        cf.innerHTML = clsDefs
          .map(([k, lbl, pillCls]) => {
            const act = (state.clsFilter || "all").toLowerCase() === k.toLowerCase();
            const cls = k === "Rogue" ? "seg-btn cls-pill rogue" : pillCls ? `seg-btn cls-pill ${pillCls}` : "seg-btn";
            return `<button type="button" class="${cls}${act ? " active" : ""}" data-cls="${esc(k)}">${esc(lbl)}</button>`;
          })
          .join("");
      }
    }

    const subs = SECTION_SUBFILTERS[state.cat];
    const srcSel = getSrcSelectEl();
    const srcWrap = srcSel ? srcSel.closest(".sort-wrap") : null;
    const matBtn = getMatToggleEl();
    if (subs) {
      if (el.srcFilters) {
        el.srcFilters.innerHTML = subs
          .map(
            ([key, label]) =>
              `<button type="button" class="seg-btn ${key === state.subFilter ? "active" : ""}" data-subfilter="${esc(key)}">${esc(label)}</button>`
          )
          .join("");
      }
      if (srcWrap) srcWrap.classList.add("hidden");
      if (matBtn) matBtn.classList.add("hidden");
      // Keep #progFilters visible on Bosses (orthogonal to role sub-pills), hide on NPCs & Events
      const hideProg = state.cat === "npcs" || state.cat === "events";
      if (el.progFilters) el.progFilters.classList.toggle("hidden", hideProg);
    } else {
      if (el.srcFilters) {
        el.srcFilters.innerHTML = (SOURCES || [])
          .map(
            ([key, label]) =>
              `<button type="button" class="seg-btn ${key === state.src ? "active" : ""}" data-src="${key}">${label}</button>`
          )
          .join("");
      }
      if (srcWrap) srcWrap.classList.remove("hidden");
      if (matBtn) matBtn.classList.remove("hidden");
      if (el.progFilters) el.progFilters.classList.remove("hidden");
    }
    syncSrcSelect();
    syncMatToggleBtn();
    syncProgFilterButtons();
    renderSubFilters();
  }

  function enterMobileListMode() {
    el.workspace.classList.remove("mobile-home", "mobile-detail");
    el.wikiView.classList.remove("mobile-home-active", "mobile-detail-active");
    if (CD.syncMobileSearchBar) CD.syncMobileSearchBar();
  }

  // Filtering & chunked list rendering
  function buildArmorSetResults(qRaw) {
    const q = (qRaw || "").trim().toLowerCase();
    const modFilter = state.modFilter || "all";
    const prog = state.prog || "all";
    const clsFilter = state.clsFilter || "all";
    const entries = [];
    for (const [name, sObj] of Object.entries(ARMOR_SETS || {})) {
      if (modFilter !== "all" && (sObj.mod || "vanilla") !== modFilter) continue;
      if (prog === "pre" && (sObj.hm || 0) !== 0) continue;
      if (prog === "hm" && (sObj.hm || 0) !== 1) continue;
      if (prog === "postml" && (sObj.hm || 0) !== 2) continue;
      if (!armorSetMatchesClass(sObj, clsFilter)) continue;
      if (q) {
        const hay = [
          name,
          sObj.cls || "",
          sObj.tier || "",
          sObj.station || "",
          ...(sObj.pieces || []),
          ...(sObj.bonus || []),
          ...((sObj.helmetBonuses || []).map((hb) => `${hb.helmet || hb.name || ""} ${hb.cls || ""}`)),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) continue;
      }
      const defMax = parseArmorSetDefMax(sObj.def);
      entries.push({ kind: "armorSet", data: { ...sObj, name, defMax }, score: q && name.toLowerCase().includes(q) ? 500 : 100 });
    }
    const sortMode = state.sort || "relevance";
    entries.sort((a, b) => {
      if (sortMode === "name") return a.data.name.localeCompare(b.data.name);
      if (sortMode === "defense" || sortMode === "damage") {
        if (b.data.defMax !== a.data.defMax) return b.data.defMax - a.data.defMax;
      }
      if (sortMode === "rarity") {
        if ((b.data.hm || 0) !== (a.data.hm || 0)) return (b.data.hm || 0) - (a.data.hm || 0);
        if (b.data.defMax !== a.data.defMax) return b.data.defMax - a.data.defMax;
      }
      if (q && b.score !== a.score) return b.score - a.score;
      // Default: surface Calamity/Modified reworks & higher progression sets clearly
      const mDiff = (b.data.hm || 0) - (a.data.hm || 0);
      if (mDiff !== 0) return mDiff;
      if (b.data.defMax !== a.data.defMax) return b.data.defMax - a.data.defMax;
      return a.data.name.localeCompare(b.data.name);
    });
    return entries;
  }

  function applyFilters() {
    const qRaw = state.query;
    const modFilter = state.modFilter || "all";
    const clsFilter = isClassFilterCat(state.cat) ? state.clsFilter || "all" : "all";
    const srcActive = isSrcActive();
    const hasFilters =
      qRaw.trim() ||
      state.cat !== "all" ||
      srcActive ||
      state.sub !== "all" ||
      state.subFilter !== "all" ||
      state.prog !== "all" ||
      modFilter !== "all" ||
      clsFilter !== "all" ||
      state.matOnly ||
      state.dualAmmo ||
      state.trueMeleeOnly ||
      state.dedicatedOnly;
    el.resetFiltersBtn.classList.toggle("hidden", !hasFilters);
    el.clearSearchBtn.classList.toggle("hidden", !qRaw);
    if (el.mobileQuickStrip) {
      el.mobileQuickStrip.classList.toggle("hidden", Boolean(hasFilters));
    }
    updateMobileFilterBadge();

    // Armor Sets default view (102 sets)
    if (state.cat === "armor" && state.armorView !== "pieces") {
      state.filtered = buildArmorSetResults(qRaw);
      state.kbIndex = -1;
      renderList(true);
      return;
    }

    const querySrc = srcActive ? state.src : "any";
    const { parsed, results: rawResults } = queryItemsAndBosses(qRaw, {
      cat: state.cat,
      src: querySrc,
      sub: state.sub || "all",
      subFilter: state.subFilter,
      prog: state.prog,
      modFilter,
      clsFilter,
      matOnly: Boolean(state.matOnly),
      dualAmmo: Boolean(state.dualAmmo),
      trueMeleeOnly: Boolean(state.trueMeleeOnly),
      dedicatedOnly: Boolean(state.dedicatedOnly),
    });

    // Defensive post-filters ensuring exact contract consistency
    let results = rawResults;
    if (state.cat === "ammo" && state.dualAmmo) {
      const seen = new Set(results.filter((e) => e.kind === "item").map((e) => e.data.name));
      for (const it of ITEMS) {
        if (it.ammo === 1 && !seen.has(it.name)) {
          if (modFilter !== "all" && (it.mod || "vanilla") !== modFilter) continue;
          if (state.prog === "pre" && (it.hm || 0) !== 0) continue;
          if (state.prog === "hm" && (it.hm || 0) !== 1) continue;
          if (state.prog === "postml" && (it.hm || 0) !== 2) continue;
          if (parsed.text && !it.name.toLowerCase().includes(parsed.text.toLowerCase())) continue;
          results.push({ kind: "item", data: it, score: 150 });
          seen.add(it.name);
        }
      }
    }
    if (state.cat !== "guides" && getScopeOfCat(state.cat) === "items") {
      results = results.filter((entry) => {
        if (entry.kind !== "item") return true;
        const it = entry.data;
        if (it.sub === "stb") return false;
        if (modFilter !== "all" && (it.mod || "vanilla") !== modFilter) return false;
        if (state.sub && state.sub !== "all" && !(state.cat === "ammo" && state.dualAmmo && it.ammo === 1)) {
          if (it.sub !== state.sub) return false;
        }
        if (state.matOnly && !(it.mat || (usedIn.get(it.name) || []).length > 0)) return false;
        if (state.trueMeleeOnly && !(it.st && it.st.trueMelee)) return false;
        if (state.dedicatedOnly && !it.dedicated) return false;
        if (state.src === "exhume" && getExhumeRecipes(it).length === 0) return false;
        if (clsFilter !== "all" && !itemMatchesClass(it, clsFilter)) return false;
        if (state.prog === "postml" && (it.hm || 0) !== 2) return false;
        return true;
      });
    } else if (modFilter !== "all" && state.cat !== "guides") {
      results = results.filter((entry) => {
        if (entry.kind === "ref") return true;
        return (entry.data?.mod || "vanilla") === modFilter;
      });
    }

    if (state.cat === "guides") {
      const clusters = getRefClusters();
      const orderMap = new Map();
      let idx = 0;
      for (const g of clusters) {
        for (const p of g.pages) {
          orderMap.set(p.id, { cluster: g.label, idx: idx++ });
        }
      }
      results.sort((a, b) => {
        const oa = orderMap.get(a.data.id)?.idx ?? 999;
        const ob = orderMap.get(b.data.id)?.idx ?? 999;
        return oa - ob;
      });
    } else if (
      parsed.bossOnly ||
      state.cat === "bosses" ||
      parsed.npcOnly ||
      state.cat === "npcs" ||
      parsed.eventOnly ||
      state.cat === "events" ||
      state.cat === "enemies" ||
      state.cat === "biomes" ||
      state.cat === "buffs"
    ) {
      results.sort((a, b) => {
        if (state.sort === "name") return a.data.name.localeCompare(b.data.name);
        if (parsed.text && b.score !== a.score) return b.score - a.score;
        return (a.data.order || 999) - (b.data.order || 999);
      });
    } else {
      const sortMode = state.sort;
      const isDefaultEmpty = sortMode === "relevance" && !parsed.text;
      results.sort((a, b) => {
        if (sortMode === "damage") {
          const da = a.kind === "item" && a.data.st?.dmg ? a.data.st.dmg : -1;
          const db = b.kind === "item" && b.data.st?.dmg ? b.data.st.dmg : -1;
          if (db !== da) return db - da;
        } else if (sortMode === "defense") {
          const da = a.kind === "item" && a.data.st?.def !== undefined ? a.data.st.def : -1;
          const db = b.kind === "item" && b.data.st?.def !== undefined ? b.data.st.def : -1;
          if (db !== da) return db - da;
        } else if (sortMode === "rarity") {
          const ra = a.kind === "item" ? raritySortRank(a.data.r) : 99;
          const rb = b.kind === "item" ? raritySortRank(b.data.r) : 99;
          if (rb !== ra) return rb - ra;
        } else if (sortMode === "name") {
          return a.data.name.localeCompare(b.data.name);
        } else if (isDefaultEmpty) {
          const ra = a.kind === "item" ? defaultItemRank(a.data) : 99;
          const rb = b.kind === "item" ? defaultItemRank(b.data) : 99;
          if (rb !== ra) return rb - ra;
        } else {
          if (b.score !== a.score) return b.score - a.score;
          if (a.kind !== b.kind) return a.kind === "boss" ? -1 : 1;
          if (a.kind === "item" && b.kind === "item") {
            const ra = raritySortRank(a.data.r);
            const rb = raritySortRank(b.data.r);
            if (rb !== ra) return rb - ra;
          }
        }
        return a.data.name.localeCompare(b.data.name);
      });
    }

    state.filtered = results;
    state.kbIndex = -1;
    renderList(true);
  }

  function renderList(resetScroll = false) {
    const total = state.filtered.length;
    const isArmorSets = state.cat === "armor" && state.armorView !== "pieces";
    const isBoss = state.cat === "bosses" || state.query.trim().startsWith("!");
    const isNpc = state.cat === "npcs" || state.query.trim().startsWith("$");
    const isEvent = state.cat === "events" || state.query.trim().startsWith("~");
    const isEnemy = state.cat === "enemies";
    const isBiome = state.cat === "biomes";
    const isBuff = state.cat === "buffs";
    const isGuide = state.cat === "guides";
    const unit = isGuide
      ? total === 1
        ? "guide"
        : "guides"
      : isArmorSets
      ? total === 1
        ? "armor set"
        : "armor sets"
      : isBoss
      ? total === 1
        ? "boss"
        : "bosses"
      : isNpc
      ? total === 1
        ? "NPC"
        : "NPCs"
      : isEvent
      ? total === 1
        ? "event"
        : "events"
      : isEnemy
      ? total === 1
        ? "enemy"
        : "enemies"
      : isBiome
      ? total === 1
        ? "biome"
        : "biomes"
      : isBuff
      ? total === 1
        ? "buff / debuff"
        : "buffs & debuffs"
      : total === 1
      ? "item"
      : "items";
    el.resultCount.textContent = `${total.toLocaleString()} ${unit}`;

    if (resetScroll) {
      el.itemList.innerHTML = "";
      el.itemList.scrollTop = 0;
      state.renderedCount = 0;
    }
    if (!total) {
      el.itemList.innerHTML = '<div class="empty-note">No matches for the current search or filters.</div>';
      return;
    }
    appendListChunk(45);
  }

  function appendListChunk(batchSize = 45) {
    const start = state.renderedCount;
    const end = Math.min(state.filtered.length, start + batchSize);
    if (start >= end) return;

    const cratePairCount = (FISHING_GUIDE.cratePairs || []).length;
    const refClusterOf = new Map();
    if (state.cat === "guides") {
      for (const g of getRefClusters()) {
        for (const p of g.pages) refClusterOf.set(p.id, g.label);
      }
    }
    let lastRefCluster =
      start > 0 && state.cat === "guides" && state.filtered[start - 1]?.kind === "ref"
        ? refClusterOf.get(state.filtered[start - 1].data.id) || ""
        : "";
    const frag = document.createDocumentFragment();
    for (let i = start; i < end; i++) {
      const entry = state.filtered[i];
      if (entry.kind === "ref" && state.cat === "guides") {
        const cl = refClusterOf.get(entry.data.id) || "";
        if (cl && cl !== lastRefCluster) {
          const hdr = document.createElement("div");
          hdr.className = "ref-cluster-hdr";
          hdr.textContent = cl;
          frag.appendChild(hdr);
          lastRefCluster = cl;
        }
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "item-row";
      btn.setAttribute("role", "option");
      btn.dataset.idx = String(i);
      btn.dataset.kind = entry.kind;
      btn.dataset.name = entry.data.name;

      const isSel = !!(
        state.selected &&
        ((entry.kind === "armorSet" && state.selected.kind === "item" && getItemSetNames(state.selected.data).includes(entry.data.name)) ||
          (state.selected.kind === entry.kind && state.selected.data.name === entry.data.name))
      );
      btn.setAttribute("aria-selected", String(isSel));
      if (isSel) btn.classList.add("selected");
      if (i === state.kbIndex) btn.classList.add("kb-focus");

      if (entry.kind === "armorSet") {
        const sObj = entry.data;
        const repItem = getArmorSetPrimaryPiece(sObj);
        const hCount = Array.isArray(sObj.helmetBonuses) ? sObj.helmetBonuses.length : 0;
        const pCount = Array.isArray(sObj.pieces) ? sObj.pieces.length : 0;
        const metaParts = [];
        if (hCount > 1) metaParts.push(`${hCount} Helms`);
        else if (pCount) metaParts.push(`${pCount} pieces`);
        if (sObj.cls) metaParts.push(sObj.cls);
        if (sObj.station) metaParts.push(sObj.station);
        const defChip = sObj.def ? `${sObj.def} DEF` : "";
        btn.innerHTML = `
          <span class="sprite-box">${spriteHtml(repItem, sObj.name, false, true)}</span>
          <span class="row-main">
            <div class="row-title" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span>${esc(sObj.name)}</span>
              ${renderModBadge(sObj)}
              ${sObj.stealthCap ? `<span class="cls-pill rogue">+${sObj.stealthCap} Stl</span>` : ""}
            </div>
            <div class="row-sub-text">${esc(metaParts.join(" · ") || progLabel(sObj.hm))}</div>
          </span>
          ${defChip ? `<span class="stat-chip def">${esc(defChip)}</span>` : ""}
        `;
      } else if (entry.kind === "ref") {
        const r = entry.data;
        btn.innerHTML = `
          <span class="sprite-box" style="color:${esc(r.color || "var(--accent)")};font-size:17px;">${esc(r.icon || "✦")}</span>
          <span class="row-main">
            <div class="row-title" style="display:flex;align-items:center;gap:6px;color:${esc(r.color || "var(--accent)")};">
              <span>${esc(r.short || r.name)}</span>
              <span class="mod-pool-pill">REF</span>
            </div>
            <div class="row-sub-text">${esc(r.sub || "")}</div>
          </span>
        `;
      } else if (entry.kind === "boss") {
        const b = entry.data;
        const baseHp = b.hp ? `${b.hp.split(" / ")[0]} HP` : b.tier;
        btn.innerHTML = `
          <span class="sprite-box">${spriteHtml(b, null, false, true)}</span>
          <span class="row-main">
            <div class="row-title" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span>${esc(b.name)}</span>
              ${renderModBadge(b)}
              <span class="boss-pill">${esc(b.tier)}</span>
            </div>
            <div class="row-sub-text">${esc(b.shortSpawn)}</div>
          </span>
          <span class="stat-chip boss-hp">${esc(baseHp)}</span>
        `;
      } else if (entry.kind === "npc") {
        const n = entry.data;
        const shopCount = (npcShopMap.get(n.name) || []).length + (n.calShopAdditions?.length || 0);
        btn.innerHTML = `
          <span class="sprite-box">${spriteHtml(n, null, false, true)}</span>
          <span class="row-main">
            <div class="row-title" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span>${esc(n.name)}</span>
              ${renderModBadge(n)}
              <span class="npc-pill">${esc(n.tier)}</span>
            </div>
            <div class="row-sub-text">${esc(n.shortUnlock)}</div>
          </span>
          ${shopCount ? `<span class="stat-chip npc-shop">${shopCount} sold</span>` : '<span class="stat-chip npc-shop">NPC</span>'}
        `;
      } else if (entry.kind === "event") {
        const ev = entry.data;
        const lootCount = (eventDropsMap.get(ev.name) || []).length;
        btn.innerHTML = `
          <span class="sprite-box">${spriteHtml(ev, null, false, true)}</span>
          <span class="row-main">
            <div class="row-title" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span>${esc(ev.name)}</span>
              ${renderModBadge(ev)}
              <span class="event-pill">${esc(ev.tier)}</span>
            </div>
            <div class="row-sub-text">${esc(ev.shortTrigger)}</div>
          </span>
          ${lootCount ? `<span class="stat-chip event-drops">${lootCount} drops</span>` : '<span class="stat-chip event-drops">EVENT</span>'}
        `;
      } else if (entry.kind === "buff") {
        const bf = entry.data;
        const srcCount = (buffSourcesMap.get(bf.name) || []).length;
        const pCls =
          bf.kind === "Debuff"
            ? "buff-pill debuff"
            : bf.kind === "Flask"
            ? "buff-pill flask"
            : bf.kind === "Alcohol"
            ? "buff-pill alcohol"
            : bf.kind === "Candle"
            ? "buff-pill candle"
            : "buff-pill";
        btn.innerHTML = `
          <span class="sprite-box">${spriteHtml(bf, null, false, true)}</span>
          <span class="row-main">
            <div class="row-title" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span>${esc(bf.name)}</span>
              ${renderModBadge(bf)}
              <span class="${pCls}">${esc(bf.kind)}</span>
            </div>
            <div class="row-sub-text">${esc(bf.shortEffect)}</div>
          </span>
          ${srcCount ? `<span class="stat-chip">${srcCount} items</span>` : ""}
        `;
      } else if (entry.kind === "biome") {
        const bm = entry.data;
        const dropCount = (biomeDropsMap.get(bm.name) || []).length;
        btn.innerHTML = `
          <span class="sprite-box">${spriteHtml(bm, null, false, true)}</span>
          <span class="row-main">
            <div class="row-title" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span>${esc(bm.name)}</span>
              ${renderModBadge(bm)}
              <span class="biome-pill">${esc(bm.tier)}</span>
            </div>
            <div class="row-sub-text">${esc(bm.shortDesc)}</div>
          </span>
          ${
            bm.isFishingHub
              ? `<span class="stat-chip def">${cratePairCount * 2} crates</span>`
              : bm.labs?.length
              ? `<span class="stat-chip def">${bm.labs.length} labs</span>`
              : bm.shrines?.length
              ? `<span class="stat-chip def">${bm.shrines.length} shrines</span>`
              : dropCount
              ? `<span class="stat-chip def">${dropCount} drops</span>`
              : ""
          }
        `;
      } else if (entry.kind === "enemy") {
        const en = entry.data;
        const dropCount = (enemyDropsMap.get(en.name) || []).length;
        const kindLabel =
          en.kind === "Critter"
            ? "CRITTER"
            : en.kind === "Mini-Boss"
            ? "MINI-BOSS"
            : en.hm === 2
            ? "POST-ML"
            : en.hm
            ? "HM"
            : "PRE-HM";
        const pillCls =
          en.kind === "Critter"
            ? "enemy-pill critter"
            : en.kind === "Mini-Boss"
            ? "enemy-pill miniboss"
            : "enemy-pill";
        const rightChip =
          en.kind === "Critter"
            ? en.bait
              ? `<span class="stat-chip tool">${esc(en.bait)} Bait</span>`
              : '<span class="stat-chip npc-shop">5 HP</span>'
            : en.hp
            ? `<span class="stat-chip dmg">${esc(en.hp.split(" / ")[0])} HP</span>`
            : `<span class="stat-chip">${dropCount} drops</span>`;
        btn.innerHTML = `
          <span class="sprite-box">${spriteHtml(en, null, false, true)}</span>
          <span class="row-main">
            <div class="row-title" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span>${esc(en.name)}</span>
              ${renderModBadge(en)}
              <span class="${pillCls}">${kindLabel}</span>
            </div>
            <div class="row-sub-text">${esc(en.env || "Various")}</div>
          </span>
          ${rightChip}
        `;
      } else {
        const item = entry.data;
        const hint = getQuickHint(item.name);
        const ra = itemRarityAttrs(item);
        const tmBadge = item.st && item.st.trueMelee ? '<span class="tag-badge true-melee">TM</span>' : "";
        const rogueBadge =
          item.cat === "weapons" && item.st?.cls === "Rogue"
            ? '<span class="cls-pill rogue">Rogue</span>'
            : "";
        const sm = lookupSubMeta(item);
        const subBadge =
          sm && sm.pillLabel && !(item.cat === "weapons" && sm.sub === "cls")
            ? `<span class="sub-badge" title="${esc(sm.label)}">${esc(sm.pillLabel)}</span>`
            : "";
        const dualBadge =
          state.cat === "ammo" && state.dualAmmo && item.cat !== "ammo"
            ? '<span class="tag-badge">Dual</span>'
            : "";
        btn.innerHTML = `
          <span class="sprite-box">${spriteHtml(item, null, false, true)}</span>
          <span class="row-main">
            <div class="row-title ${ra.cls}" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;" ${ra.style}><span>${esc(item.name)}</span>${renderModBadge(item)}${rogueBadge}${tmBadge}${dualBadge}</div>
            <div class="row-sub">${sourceDotsHtml(item)}${subBadge}</div>
            ${hint ? `<div class="row-hint-line">${esc(hint)}</div>` : ""}
          </span>
          ${primaryStatChip(item)}
        `;
      }
      frag.appendChild(btn);
    }
    el.itemList.appendChild(frag);
    state.renderedCount = end;
  }

  // Selection, history & navigation bar
  function selectEntry(kind, nameOrObj, opts = {}) {
    if (kind === "armorSet") {
      const sObj = typeof nameOrObj === "string" ? ARMOR_SETS[nameOrObj] : nameOrObj;
      const rep = getArmorSetPrimaryPiece(sObj);
      if (rep) selectEntry("item", rep, opts);
      return;
    }
    if (kind === "ref") {
      if (nameOrObj && GUIDE_IDS.has(nameOrObj.id)) {
        openGuidePage(nameOrObj.id, {
          tab: nameOrObj.tab || "",
          q: nameOrObj.q || "",
          skipHash: opts.skipHash,
          fromHistory: opts.fromHistory,
        });
      } else if (nameOrObj && nameOrObj.id === "mobility") {
        openMobilityPage({
          tab: nameOrObj.tab || "wings",
          q: nameOrObj.q || "",
          skipHash: opts.skipHash,
          fromHistory: opts.fromHistory,
        });
      } else {
        openModifiersPage({
          pool: (nameOrObj && nameOrObj.pool) || "all",
          q: (nameOrObj && nameOrObj.q) || "",
          skipHash: opts.skipHash,
          fromHistory: opts.fromHistory,
        });
      }
      return;
    }
    let data = null;
    if (kind === "boss") {
      data =
        typeof nameOrObj === "string"
          ? bossByName.get(nameOrObj) || bossByAlias.get(nameOrObj.toLowerCase())
          : nameOrObj;
    } else if (kind === "npc") {
      data =
        typeof nameOrObj === "string"
          ? npcByName.get(nameOrObj) || npcByLower.get(nameOrObj.toLowerCase())
          : nameOrObj;
    } else if (kind === "event") {
      data =
        typeof nameOrObj === "string"
          ? eventByName.get(nameOrObj) || eventByLower.get(nameOrObj.toLowerCase())
          : nameOrObj;
    } else if (kind === "buff") {
      data =
        typeof nameOrObj === "string"
          ? buffByName.get(nameOrObj) || buffByLower.get(nameOrObj.toLowerCase())
          : nameOrObj;
    } else if (kind === "biome") {
      data =
        typeof nameOrObj === "string"
          ? biomeByName.get(nameOrObj) ||
            biomeByLower.get(nameOrObj.toLowerCase()) ||
            biomeByNpcLabel.get(nameOrObj.toLowerCase())
          : nameOrObj;
    } else if (kind === "enemy") {
      data =
        typeof nameOrObj === "string"
          ? resolveEnemyByName(nameOrObj) ||
            enemyByName.get(nameOrObj) ||
            enemyByLower.get(nameOrObj.toLowerCase())
          : nameOrObj;
    } else {
      data = typeof nameOrObj === "string" ? resolveItemByName(nameOrObj) : nameOrObj;
      if (!data && typeof nameOrObj === "string" && ANY_GROUPS[nameOrObj]) {
        openGroupModal(nameOrObj);
        return;
      }
    }
    if (!data) return;

    state.selected = { kind, data };
    if (!opts.keepRecipeTab) state.recipeTab = "direct";
    state.usedFilter = "";
    state.stationFilter = "";
    state.stationShowAll = false;

    if (!opts.fromHistory) {
      const cur = state.history[state.histIdx];
      if (!cur || cur.kind !== kind || cur.data.name !== data.name) {
        state.history = state.history.slice(0, state.histIdx + 1);
        state.history.push({ kind, data });
        if (state.history.length > 40) state.history.shift();
        state.histIdx = state.history.length - 1;
      }
    }

    if (!opts.skipHash && state.view === "wiki") {
      const prefix =
        kind === "boss"
          ? "#boss="
          : kind === "npc"
          ? "#npc="
          : kind === "event"
          ? "#event="
          : kind === "buff"
          ? "#buff="
          : kind === "biome"
          ? "#biome="
          : kind === "enemy"
          ? "#enemy="
          : "#item=";
      const nextHash = `${prefix}${encodeURIComponent(data.name)}`;
      if (location.hash !== nextHash) {
        if (!opts.fromHistory) {
          history.pushState(null, "", nextHash);
        } else {
          history.replaceState(null, "", nextHash);
        }
      }
    }

    if (el.wikiView) el.wikiView.classList.remove("search-mode");

    el.workspace.classList.remove("mobile-home");
    el.wikiView.classList.remove("mobile-home-active");
    el.workspace.classList.add("mobile-detail");
    el.wikiView.classList.add("mobile-detail-active");
    if (!state.desktopBrowsePinned) state.desktopBrowseOpen = false;
    syncDesktopFocus();
    if (CD.syncMobileSearchBar) CD.syncMobileSearchBar();
    updateNavUi();
    if (kind === "boss") renderBossDetail(data);
    else if (kind === "npc") renderNpcDetail(data);
    else if (kind === "event") renderEventDetail(data);
    else if (kind === "buff") renderBuffDetail(data);
    else if (kind === "biome") renderBiomeDetail(data);
    else if (kind === "enemy") renderEnemyDetail(data);
    else renderDetail();
    syncSelectedRowClass();
    if (CD.updatePageTitle) CD.updatePageTitle();
  }

  function selectItem(nameOrItem, opts = {}) {
    selectEntry("item", nameOrItem, opts);
  }
  function selectBoss(nameOrBoss, opts = {}) {
    selectEntry("boss", nameOrBoss, opts);
  }
  function selectNpc(nameOrNpc, opts = {}) {
    selectEntry("npc", nameOrNpc, opts);
  }
  function selectEvent(nameOrEvent, opts = {}) {
    selectEntry("event", nameOrEvent, opts);
  }
  function selectBuff(nameOrBuff, opts = {}) {
    selectEntry("buff", nameOrBuff, opts);
  }
  function selectBiome(nameOrBiome, opts = {}) {
    const nm = typeof nameOrBiome === "string" ? nameOrBiome : nameOrBiome?.name;
    if (nm === "Fishing & Crates") {
      openGuidePage("fishing", opts);
      return;
    }
    selectEntry("biome", nameOrBiome, opts);
  }
  function selectEnemy(nameOrEnemy, opts = {}) {
    selectEntry("enemy", nameOrEnemy, opts);
  }

  function openModifiersPage(opts = {}) {
    const pool = opts.pool || "all";
    const q = opts.q || "";
    const data = { id: "modifiers", name: "Modifiers, Reforging & Enchantments", pool, q };
    state.selected = { kind: "ref", data };

    if (!opts.fromHistory) {
      const cur = state.history[state.histIdx];
      if (!cur || cur.kind !== "ref" || cur.data.id !== "modifiers") {
        state.history = state.history.slice(0, state.histIdx + 1);
        state.history.push({ kind: "ref", data });
        if (state.history.length > 40) state.history.shift();
        state.histIdx = state.history.length - 1;
      } else {
        cur.data = data;
      }
    }

    if (!opts.skipHash && state.view === "wiki") {
      let nextHash = "#ref=modifiers";
      if (pool && pool !== "all") nextHash += `&pool=${encodeURIComponent(pool)}`;
      if (q) nextHash += `&q=${encodeURIComponent(q)}`;
      if (location.hash !== nextHash) {
        if (CD.isMobileViewport() && !opts.fromHistory) {
          history.pushState(null, "", nextHash);
        } else {
          history.replaceState(null, "", nextHash);
        }
      }
    }

    el.workspace.classList.remove("mobile-home");
    el.wikiView.classList.remove("mobile-home-active");
    el.workspace.classList.add("mobile-detail");
    el.wikiView.classList.add("mobile-detail-active");
    if (!state.desktopBrowsePinned) state.desktopBrowseOpen = false;
    syncDesktopFocus();
    if (CD.syncMobileSearchBar) CD.syncMobileSearchBar();
    updateNavUi();
    renderModifiersPage({ pool, q });
    syncSelectedRowClass();
    if (CD.updatePageTitle) CD.updatePageTitle();
  }

  function openMobilityPage(opts = {}) {
    const tab = ["wings", "hooks", "mounts"].includes(opts.tab) ? opts.tab : "wings";
    const q = opts.q || "";
    const data = { id: "mobility", name: "Wings, Tracers, Hooks & Mounts", tab, q };
    state.selected = { kind: "ref", data };

    if (!opts.fromHistory) {
      const cur = state.history[state.histIdx];
      if (!cur || cur.kind !== "ref" || cur.data.id !== "mobility") {
        state.history = state.history.slice(0, state.histIdx + 1);
        state.history.push({ kind: "ref", data });
        if (state.history.length > 40) state.history.shift();
        state.histIdx = state.history.length - 1;
      } else {
        cur.data = data;
      }
    }

    if (!opts.skipHash && state.view === "wiki") {
      let nextHash = `#ref=mobility&tab=${encodeURIComponent(tab)}`;
      if (q) nextHash += `&q=${encodeURIComponent(q)}`;
      if (location.hash !== nextHash) {
        if (CD.isMobileViewport() && !opts.fromHistory) {
          history.pushState(null, "", nextHash);
        } else {
          history.replaceState(null, "", nextHash);
        }
      }
    }

    el.workspace.classList.remove("mobile-home");
    el.wikiView.classList.remove("mobile-home-active");
    el.workspace.classList.add("mobile-detail");
    el.wikiView.classList.add("mobile-detail-active");
    if (!state.desktopBrowsePinned) state.desktopBrowseOpen = false;
    syncDesktopFocus();
    if (CD.syncMobileSearchBar) CD.syncMobileSearchBar();
    updateNavUi();
    renderMobilityPage({ tab, q });
    syncSelectedRowClass();
    if (CD.updatePageTitle) CD.updatePageTitle();
  }

  function openGuidePage(guideId, opts = {}) {
    const meta = (CD.GUIDE_META && CD.GUIDE_META[guideId]) || null;
    const refFallback = REFERENCE_PAGES.find((r) => r.id === guideId);
    if (!meta && !refFallback && guideId !== "fishing") return;
    const title = meta?.title || refFallback?.short || guideId;
    const data = { id: guideId, name: title, tab: opts.tab || "", q: opts.q || "" };
    state.selected = { kind: "ref", data };

    if (!opts.fromHistory) {
      const cur = state.history[state.histIdx];
      if (!cur || cur.kind !== "ref" || cur.data.id !== guideId) {
        state.history = state.history.slice(0, state.histIdx + 1);
        state.history.push({ kind: "ref", data });
        if (state.history.length > 40) state.history.shift();
        state.histIdx = state.history.length - 1;
      } else {
        cur.data = data;
      }
    }

    if (!opts.skipHash && state.view === "wiki") {
      let nextHash = `#ref=${encodeURIComponent(guideId)}`;
      if (opts.tab) nextHash += `&tab=${encodeURIComponent(opts.tab)}`;
      if (opts.q) nextHash += `&q=${encodeURIComponent(opts.q)}`;
      if (location.hash !== nextHash) {
        if (CD.isMobileViewport() && !opts.fromHistory) {
          history.pushState(null, "", nextHash);
        } else {
          history.replaceState(null, "", nextHash);
        }
      }
    }

    el.workspace.classList.remove("mobile-home");
    el.wikiView.classList.remove("mobile-home-active");
    el.workspace.classList.add("mobile-detail");
    el.wikiView.classList.add("mobile-detail-active");
    if (!state.desktopBrowsePinned) state.desktopBrowseOpen = false;
    syncDesktopFocus();
    if (CD.syncMobileSearchBar) CD.syncMobileSearchBar();
    updateNavUi();
    destroyEmbedGraph();
    if (guideId === "fishing") {
      renderFishingHub(
        biomeByName.get("Fishing & Crates") || {
          name: "Fishing & Crates",
          img: "Golden_Fishing_Rod.png",
          imgSrc: "v",
        }
      );
    } else if (CD.renderPlayerGuide) {
      CD.renderPlayerGuide(guideId, opts);
    }
    syncSelectedRowClass();
    if (CD.updatePageTitle) CD.updatePageTitle();
  }

  function syncSelectedRowClass() {
    const selKind = state.selected ? state.selected.kind : "";
    const selName = state.selected ? state.selected.data.name : "";
    const selSetNames = selKind === "item" ? getItemSetNames(state.selected.data) : [];
    for (const row of el.itemList.querySelectorAll(".item-row")) {
      const on =
        (row.dataset.kind === "armorSet" && selSetNames.includes(row.dataset.name)) ||
        (row.dataset.kind === selKind && row.dataset.name === selName);
      row.classList.toggle("selected", on);
      row.setAttribute("aria-selected", String(on));
    }
  }

  function updateNavUi() {
    el.backBtn.disabled = state.histIdx <= 0;
    el.fwdBtn.disabled = state.histIdx >= state.history.length - 1;

    if (!state.selected) {
      el.breadcrumbs.innerHTML = '<span class="crumb-btn current">⌂ Home Hub</span>';
      el.detailActions.innerHTML = "";
      return;
    }

    const sel = state.selected;
    let secCat = "";
    let secLabel = "";
    if (sel.kind === "boss") {
      secCat = "bosses";
      secLabel = "Bosses";
    } else if (sel.kind === "npc") {
      secCat = "npcs";
      secLabel = "NPCs";
    } else if (sel.kind === "event") {
      secCat = "events";
      secLabel = "Events";
    } else if (sel.kind === "enemy") {
      secCat = "enemies";
      secLabel = "Bestiary";
    } else if (sel.kind === "biome") {
      secCat = "biomes";
      secLabel = "Biomes";
    } else if (sel.kind === "buff") {
      secCat = "buffs";
      secLabel = "Buffs";
    } else if (sel.kind === "ref") {
      secCat = "guides";
      secLabel = "Reference";
    } else {
      secCat = sel.data.cat || "all";
      secLabel = findCatMeta(secCat).label;
    }

    const secHtml = secCat
      ? `<button type="button" class="crumb-btn" data-jump-cat="${esc(secCat)}">${esc(secLabel)}</button>`
      : `<span class="crumb-btn" style="cursor:default;">${esc(secLabel)}</span>`;
    el.breadcrumbs.innerHTML = `<button type="button" class="crumb-home-btn" data-go-home="1">⌂ Home</button><span class="crumb-sep">›</span>${secHtml}<span class="crumb-sep">›</span><span class="crumb-btn current">${esc(sel.data.name)}</span>`;

    if (state.selected.kind === "ref") {
      const gMeta = CD.GUIDE_META && CD.GUIDE_META[state.selected.data.id];
      const refId = state.selected.data.id || "modifiers";
      const refWikiUrl = gMeta?.wikiUrl
        ? gMeta.wikiUrl
        : refId === "mobility"
        ? "https://calamitymod.wiki.gg/wiki/Wings"
        : refId === "modifiers"
        ? "https://calamitymod.wiki.gg/wiki/Modifiers"
        : "https://calamitymod.wiki.gg/wiki/Calamity_Mod_Wiki";
      const refPinKey = `ref:${refId}`;
      const refPinned = state.watchlist.includes(refPinKey);
      el.detailActions.innerHTML = `
        <button type="button" class="t-btn nav-btn ${refPinned ? "active" : ""}" id="pinItemBtn">${refPinned ? "★ Pinned" : "☆ Pin"}</button>
        <button type="button" class="t-btn nav-btn" id="copyLinkBtn" title="Copy direct link">Link</button>
        <a class="t-btn nav-btn cal-wiki-btn" href="${refWikiUrl}" target="_blank" rel="noopener noreferrer">Wiki ↗</a>
      `;
      return;
    }

    const name = state.selected.data.name;
    const pinKey =
      state.selected.kind === "boss"
        ? `boss:${name}`
        : state.selected.kind === "npc"
        ? `npc:${name}`
        : state.selected.kind === "event"
        ? `event:${name}`
        : state.selected.kind === "buff"
        ? `buff:${name}`
        : state.selected.kind === "biome"
        ? `biome:${name}`
        : state.selected.kind === "enemy"
        ? `enemy:${name}`
        : name;
    const pinned = state.watchlist.includes(pinKey);
    const extLinks = renderExternalWikiButtons(state.selected.data);

    if (state.selected.kind !== "item") {
      el.detailActions.innerHTML = `
        <button type="button" class="t-btn nav-btn ${pinned ? "active" : ""}" id="pinItemBtn">${pinned ? "★ Pinned" : "☆ Pin"}</button>
        <button type="button" class="t-btn nav-btn" id="copyLinkBtn" title="Copy direct link">Link</button>
        ${extLinks}
      `;
      return;
    }

    el.detailActions.innerHTML = `
      <button type="button" class="t-btn nav-btn" id="openInGraphBtn" title="View in Fullscreen Crafting Graph">Graph</button>
      <button type="button" class="t-btn nav-btn ${pinned ? "active" : ""}" id="pinItemBtn">${pinned ? "★ Pinned" : "☆ Pin"}</button>
      <button type="button" class="t-btn nav-btn" id="copyLinkBtn" title="Copy direct link">Link</button>
      ${extLinks}
    `;
  }

  function updateKbFocus() {
    for (const r of el.itemList.querySelectorAll(".item-row")) {
      const match = Number(r.dataset.idx) === state.kbIndex;
      r.classList.toggle("kb-focus", match);
      if (match) r.scrollIntoView({ block: "nearest" });
    }
  }

  // Home Hub (Desktop + Mobile)
  function renderLanding() {
    destroyEmbedGraph();
    state.selected = null;
    state.desktopBrowsePinned = false;
    state.desktopBrowseOpen = true;
    syncDesktopFocus();
    el.workspace.classList.remove("mobile-detail");
    el.wikiView.classList.remove("mobile-detail-active");
    el.workspace.classList.add("mobile-home");
    el.wikiView.classList.add("mobile-home-active");
    if (CD.syncMobileSearchBar) CD.syncMobileSearchBar();
    updateNavUi();
    syncSelectedRowClass();
    if (CD.updatePageTitle) CD.updatePageTitle();

    const calItemCount = ITEMS.filter((it) => it.mod === "calamity").length;
    const modItemCount = ITEMS.filter((it) => it.mod === "modified").length;
    const postMlCount = ITEMS.filter((it) => it.hm === 2).length;
    const rogueCount = ITEMS.filter((it) => it.cat === "weapons" && it.st?.cls === "Rogue").length;

    const liveBiomeCount = BIOMES.filter((bm) => !bm.isFishingHub).length;
    const dirItems = [
      {
        cat: "bosses",
        label: "Bosses",
        count: `${BOSSES.length} bosses & mini-bosses`,
        color: "var(--boss)",
        sprite: spriteHtml(bossByName.get("Supreme Witch, Calamitas") || bossByName.get("Eye of Cthulhu")),
      },
      {
        cat: "npcs",
        label: "Town NPCs",
        count: `${NPCS.length} NPCs & pets`,
        color: "var(--npc)",
        sprite: spriteHtml(npcByName.get("Bandit") || npcByName.get("Guide")),
      },
      {
        cat: "enemies",
        label: "Bestiary",
        count: `${ENEMIES.length} entries`,
        color: "var(--enemy)",
        sprite: spriteHtml(enemyByName.get("Eidolon Wyrm") || enemyByName.get("Chaos Elemental")),
      },
      {
        cat: "events",
        label: "Events",
        count: `${EVENTS.length} events`,
        color: "var(--event)",
        sprite: spriteHtml(eventByName.get("Acid Rain") || eventByName.get("Solar Eclipse")),
      },
      {
        cat: "biomes",
        label: "Biomes & Labs",
        count: `${liveBiomeCount} biomes & structures`,
        color: "var(--biome)",
        sprite: spriteHtml(biomeByName.get("Abyss") || biomeByName.get("Jungle")),
      },
      {
        cat: "buffs",
        label: "Buffs & Alcohols",
        count: `${BUFFS.length} effects`,
        color: "var(--buff)",
        sprite: spriteHtml(buffByName.get("Ichor")),
      },
    ];

    const dirHtml = dirItems
      .map(
        (d) => `
        <button type="button" class="home-dir-card" data-home-cat="${esc(d.cat)}">
          <span class="sprite-box">${d.sprite}</span>
          <span class="row-main">
            <div class="home-dir-title" style="color:${d.color};">${esc(d.label)}</div>
            <div class="home-dir-count">${esc(d.count)}</div>
          </span>
        </button>
      `
      )
      .join("");

    const refPages = REFERENCE_PAGES.length ? REFERENCE_PAGES : [];
    const refClusters = getRefClusters();
    const guidesHtml = refClusters
      .map(
        (g) => `
        <div class="ref-cluster-block">
          <div class="ref-cluster-hdr">${esc(g.label)}</div>
          <div class="home-guides-grid">
            ${g.pages
              .map(
                (r) => `
                <button type="button" class="home-guide-card" data-ref-switch="${esc(r.id)}">
                  <div class="home-guide-title" style="color:${esc(r.color)};">${esc(r.icon)} ${esc(r.short)}</div>
                  <div class="home-guide-sub">${esc(r.sub)}</div>
                </button>
              `
              )
              .join("")}
          </div>
        </div>
      `
      )
      .join("");

    const quickJumpsHtml = `
      <div class="home-cat-chips">
        <button type="button" class="ov-inline-chip" style="color:var(--cal);border-color:var(--cal-bd);" data-home-mod="calamity">Calamity-Only Items (${calItemCount.toLocaleString()})</button>
        <button type="button" class="ov-inline-chip" style="color:var(--mod-v);border-color:var(--mod-v-bd);" data-home-mod="modified">Modified Vanilla (${modItemCount.toLocaleString()})</button>
        <button type="button" class="ov-inline-chip" style="color:var(--postml);border-color:var(--postml-bd);" data-home-prog="postml">Post-Moon Lord (${postMlCount.toLocaleString()})</button>
        <button type="button" class="ov-inline-chip cls-pill rogue" data-home-rogue="1">❖ Rogue Weapons (${rogueCount})</button>
        <button type="button" class="ov-inline-chip" style="color:var(--boss);" data-boss="Supreme Witch, Calamitas">Supreme Witch, Calamitas</button>
        <button type="button" class="ov-inline-chip" style="color:var(--boss);" data-boss="Exo Mechs">Exo Mechs</button>
        <button type="button" class="ov-inline-chip" style="color:var(--biome);" data-biome="Abyss">Abyss (4 Layers)</button>
        <button type="button" class="ov-inline-chip" style="color:var(--r-da);" data-biome="Arsenal Labs (6 Bio-center Labs)">Arsenal Labs</button>
        <button type="button" class="ov-inline-chip" style="color:var(--gold);" data-ref-modifiers="all">Enchantments &amp; Reforging</button>
        <button type="button" class="ov-inline-chip" style="color:var(--exhume);" data-ref-guide="rogue-stealth">Stealth &amp; Exhume</button>
      </div>
    `;

    const itemCatDefs = CATEGORIES.filter(
      (c) => !["bosses", "npcs", "events", "enemies", "biomes", "buffs", "guides"].includes(catIdOf(c))
    );
    const itemCatsHtml = itemCatDefs
      .map((c) => {
        const meta = findCatMeta(catIdOf(c));
        return `<button type="button" class="ov-inline-chip" data-home-cat="${esc(meta.id)}">${meta.id === "all" ? `All Items (${ITEMS.length.toLocaleString()})` : esc(meta.label)}</button>`;
      })
      .join("");

    el.detailBody.innerHTML = `
      <div class="home-hub">
        <div class="home-hero">
          <div class="home-hero-top">
            <div>
              <div class="landing-title">CalamityDex Wiki Reference</div>
              <p class="landing-sub" style="margin-bottom:0;">
                Terraria <strong>${esc(VERSIONS.terraria)}</strong> + Calamity Mod <strong>v${esc(VERSIONS.calamity)}</strong> · ${ITEMS.length.toLocaleString()} items · ${BOSSES.length} bosses · ${NPCS.length} NPCs · ${EVENTS.length} events · ${ENEMIES.length} bestiary · ${liveBiomeCount} biomes · ${BUFFS.length} buffs · ${refPages.length} guides
              </p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="t-btn" id="landingGridBtn">5-Class Grid</button>
              <button type="button" class="t-btn" id="landingGraphBtn">Exoblade Graph</button>
              <button type="button" class="t-btn mobile-only" id="mobileBrowseListBtn">Browse List →</button>
            </div>
          </div>
        </div>

        <div class="section" style="margin-bottom:0;">
          <div class="section-head"><span class="section-title">Calamity Quick Jumps</span></div>
          ${quickJumpsHtml}
        </div>

        <div class="section" style="margin-bottom:0;">
          <div class="section-head"><span class="section-title">Encyclopedia</span></div>
          <div class="home-dir-grid">${dirHtml}</div>
        </div>

        <div class="section" style="margin-bottom:0;">
          <div class="section-head">
            <span class="section-title">Reference &amp; Systems (${refPages.length})</span>
            <button type="button" class="text-btn" data-home-cat="guides">View in Sidebar →</button>
          </div>
          ${guidesHtml}
        </div>

        <div class="section" style="margin-bottom:0;">
          <div class="section-head"><span class="section-title">Items &amp; Gear by Category</span></div>
          <div class="home-cat-chips">${itemCatsHtml}</div>
        </div>
      </div>
    `;
    el.detailBody.scrollTop = 0;
  }

  // Boss detail view (69 bosses & mini-bosses)
  const MAIN_BOSS_CHAIN = BOSSES.filter((b) =>
    ["Pre-HM", "Hardmode", "Post-ML", "Endgame"].includes(b.tier)
  )
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((b) => b.name);

  function renderResistancesHtml(boss) {
    const chunks = [];
    const weaponRes = boss.weaponResistances || (Array.isArray(boss.resistances) ? boss.resistances : null);
    if (Array.isArray(weaponRes) && weaponRes.length) {
      chunks.push(`
        <div class="section">
          <div class="section-head"><span class="section-title">Specific Damage Resistances</span></div>
          <div class="card">
            <ul class="spawn-list">${weaponRes.map((r) => `<li>${highlightNumbersHtml(r)}</li>`).join("")}</ul>
          </div>
        </div>
      `);
    }
    const debuffRes = boss.debuffResistances || (!Array.isArray(boss.resistances) && boss.resistances && typeof boss.resistances === "object" ? boss.resistances : null);
    if (debuffRes && typeof debuffRes === "object") {
      const entries = Object.entries(debuffRes).filter(([, v]) => v);
      if (entries.length) {
        chunks.push(`
          <div class="section">
            <div class="section-head"><span class="section-title">Elemental Debuff Resistances</span></div>
            <div class="card">
              <div class="cond-grid">
                ${entries
                  .map(
                    ([elName, val]) =>
                      `<div class="cond-box"><div class="cond-lbl">${esc(elName.charAt(0).toUpperCase() + elName.slice(1))}</div><div class="cond-val">${esc(val)}</div></div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>
        `);
      }
    }
    if (Array.isArray(boss.immunities) && boss.immunities.length) {
      chunks.push(`
        <div class="section">
          <div class="section-head"><span class="section-title">Debuff Immunities (${boss.immunities.length})</span></div>
          <div class="card">
            <div class="chip-wrap">${boss.immunities.map((d) => `<span class="chip">${esc(d)}</span>`).join("")}</div>
          </div>
        </div>
      `);
    }
    if (Array.isArray(boss.npcDebuffs) && boss.npcDebuffs.length) {
      chunks.push(`
        <div class="section">
          <div class="section-head"><span class="section-title">Debuffs Inflicted (${boss.npcDebuffs.length})</span></div>
          <div class="card">
            <ul class="spawn-list">${boss.npcDebuffs.map((d) => `<li><strong>${esc(d.debuff)}</strong>${d.chance ? ` · ${esc(d.chance)}` : ""}${d.duration ? ` · ${esc(d.duration)}` : ""}</li>`).join("")}</ul>
          </div>
        </div>
      `);
    }
    return chunks.join("");
  }

  function renderBossDetail(boss) {
    destroyEmbedGraph();
    const statChips = [];
    const hpLbl = boss.mod === "calamity" || boss.hp?.split(" / ").length >= 4 ? "HP (C / E / Rev / M / D)" : "HP (Classic / Exp / Mst)";
    if (boss.hp) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">${hpLbl}</span><span class="hero-stat-val hp">${esc(boss.hp)}</span></div>`);
    if (boss.dmg) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Damage</span><span class="hero-stat-val dmg">${esc(boss.dmg)}</span></div>`);
    if (boss.def) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Defense</span><span class="hero-stat-val def">${esc(boss.def)}</span></div>`);
    if (boss.dr) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">DR %</span><span class="hero-stat-val" style="color:var(--cal);">${esc(boss.dr)}</span></div>`);
    if (boss.bcValue !== undefined) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">BC Order</span><span class="hero-stat-val">${esc(String(boss.bcValue))}</span></div>`);

    const heroHtml = `
      <div class="hero">
        <div class="hero-sprite boss-sprite">${spriteHtml(boss, boss.name, true)}</div>
        <div class="hero-info">
          <div class="hero-title-row">
            <h1 class="hero-name">${esc(boss.name)}</h1>
            ${renderModBadge(boss)}
            <span class="tag-badge boss">${esc(boss.tier)}${boss.tier === "Mini-Boss" ? "" : " Boss"}</span>
            ${renderProgBadge(boss.hm)}
            ${boss.nonConsumableSummon ? '<span class="tag-badge" style="color:var(--buff);border-color:rgba(134,239,172,0.45);">Non-Consumable Summon</span>' : ""}
          </div>
          ${statChips.length ? `<div class="hero-stats">${statChips.join("")}</div>` : ""}
        </div>
      </div>
    `;

    // Calamity Boss Rework / Override Card (18 Vanilla bosses)
    let calBossCardHtml = "";
    if (boss.calOverrides) {
      const co = boss.calOverrides;
      const aiList = co.aiNotes?.length
        ? `<ul class="spawn-list" style="margin-top:8px;">${co.aiNotes.map((n) => `<li>${highlightNumbersHtml(n)}</li>`).join("")}</ul>`
        : "";
      const unlockList = co.unlockChanges?.length
        ? `<div style="margin-top:8px;"><div class="cond-lbl" style="margin-bottom:4px;">Progression &amp; Unlock Changes</div><ul class="spawn-list">${co.unlockChanges.map((n) => `<li>${highlightNumbersHtml(n)}</li>`).join("")}</ul></div>`
        : "";
      const addedChips = co.addedDrops?.length
        ? `<div style="margin-top:8px;"><div class="cond-lbl" style="margin-bottom:5px;">Notable Calamity Drops Added</div><div class="npc-chips">${co.addedDrops
            .map((nm) => {
              const it = resolveItemByName(nm);
              if (it) {
                const ra = itemRarityAttrs(it);
                return `<button type="button" class="ov-inline-chip" data-open="${esc(it.name)}"><span class="sprite-box" style="width:20px;height:20px;">${spriteHtml(it)}</span><span class="${ra.cls}" ${ra.style}>${esc(it.name)}</span></button>`;
              }
              return `<span class="ov-inline-chip">${esc(nm)}</span>`;
            })
            .join("")}</div></div>`
        : "";
      calBossCardHtml = `
        <div class="section">
          <div class="section-head"><span class="section-title" style="color:var(--cal);">Calamity Mod Changes (vs. Vanilla)</span></div>
          <div class="card cal-diff-card">
            ${co.summary ? `<p class="overview-lead" style="margin-bottom:6px;">${highlightNumbersHtml(co.summary)}</p>` : ""}
            ${co.hpCal || co.dr ? `<div class="cond-grid" style="margin-top:8px;">${co.hpCal ? `<div class="cond-box"><div class="cond-lbl">Rev / Death HP</div><div class="cond-val hp">${esc(co.hpCal)}</div></div>` : ""}${co.dr ? `<div class="cond-box"><div class="cond-lbl">Calamity DR</div><div class="cond-val">${esc(co.dr)}</div></div>` : ""}</div>` : ""}
            ${aiList}
            ${unlockList}
            ${addedChips}
          </div>
        </div>
      `;
    }

    const partsHtml = boss.parts?.length
      ? `
      <div class="section">
        <div class="section-head"><span class="section-title">Boss Parts / Phases (${boss.parts.length})</span></div>
        <div class="card">
          <table class="data-table">
            <thead><tr><th>Part / Phase</th><th>HP (C / E / Rev / M / D)</th><th>Damage</th><th>DEF</th><th>DR</th><th>Notes</th></tr></thead>
            <tbody>
              ${boss.parts
                .map(
                  (p) => `<tr>
                    <td><strong>${esc(p.name)}</strong></td>
                    <td>${esc(p.hp || "—")}</td>
                    <td>${esc(p.dmg || "—")}</td>
                    <td>${esc(p.def || "—")}</td>
                    <td style="color:var(--cal);">${esc(p.dr || "—")}</td>
                    <td style="white-space:normal;color:var(--muted);">${esc(p.note || "")}</td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `
      : "";

    const summonRows = (boss.summonItems || [])
      .map((sName) => {
        const it = resolveItemByName(sName);
        const hint = getQuickHint(sName);
        const ra = it ? itemRarityAttrs(it) : { cls: "", style: "" };
        return `
          <button type="button" class="ing-row" data-open="${esc(it ? it.name : sName)}">
            <span class="ing-left">
              <span class="sprite-box">${spriteHtml(it, sName)}</span>
              <span class="ing-name ${ra.cls}" ${ra.style}>${esc(sName)}</span>
              ${boss.nonConsumableSummon ? '<span class="mod-pill cal">∞ Reusable</span>' : ""}
            </span>
            ${hint ? `<span class="ing-hint">${esc(hint)}</span>` : ""}
          </button>
        `;
      })
      .join("");

    const parentEvent = bossToEvent.get(boss.name);
    const biomeValHtml = parentEvent
      ? `<button type="button" class="src-name-btn" style="color:var(--event);" data-event="${esc(parentEvent.name)}">${esc(boss.biome)} →</button>`
      : esc(boss.biome);

    const loreNames = [];
    if (boss.loreItem) loreNames.push(boss.loreItem);
    if (Array.isArray(boss.loreItems)) {
      for (const ln of boss.loreItems) {
        if (!loreNames.includes(ln)) loreNames.push(ln);
      }
    }
    const loreChipsHtml = loreNames.length
      ? `<div style="margin-top:10px;"><div class="cond-lbl" style="margin-bottom:5px;">Lore Items (No Passive Buffs in v2.x)</div><div class="npc-chips">${loreNames
          .map((ln) => {
            const it = resolveItemByName(ln);
            const ra = it ? itemRarityAttrs(it) : { cls: "", style: "" };
            return it
              ? `<button type="button" class="ov-inline-chip" data-open="${esc(it.name)}"><span class="sprite-box" style="width:20px;height:20px;">${spriteHtml(it)}</span><span class="${ra.cls}" ${ra.style}>${esc(it.name)}</span></button>`
              : `<span class="ov-inline-chip">${esc(ln)}</span>`;
          })
          .join("")}</div></div>`
      : "";

    const unlocksHtml = boss.unlocks?.length
      ? `<div style="margin-top:10px;"><div class="cond-lbl" style="margin-bottom:5px;">First-Kill Unlocks</div><ul class="spawn-list">${boss.unlocks.map((u) => `<li>${highlightNumbersHtml(u)}</li>`).join("")}</ul></div>`
      : "";

    const spawnHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">How to Spawn / Summon / Find</span></div>
        <div class="card">
          <div class="cond-grid">
            <div class="cond-box"><div class="cond-lbl">Biome / Location</div><div class="cond-val">${biomeValHtml}</div></div>
            <div class="cond-box"><div class="cond-lbl">Time</div><div class="cond-val">${esc(boss.time)}</div></div>
            <div class="cond-box"><div class="cond-lbl">Prerequisite</div><div class="cond-val">${esc(boss.prereq)}</div></div>
            ${boss.enrage ? `<div class="cond-box"><div class="cond-lbl">Enrage Condition</div><div class="cond-val" style="color:var(--cal);">${esc(boss.enrage)}</div></div>` : ""}
          </div>
          ${summonRows ? `<div style="margin-bottom:10px;"><div class="cond-lbl" style="margin-bottom:6px;">Summon / Key Items</div><div class="ing-list">${summonRows}</div></div>` : ""}
          <ul class="spawn-list">${(boss.methods || []).map((m) => `<li>${highlightNumbersHtml(m)}</li>`).join("")}</ul>
          ${loreChipsHtml}
          ${unlocksHtml}
        </div>
      </div>
    `;

    // Trophy / Relic / Mask / Bag quick chips
    const collectibles = [];
    const pushColl = (val, label) => {
      const list = Array.isArray(val) ? val : val ? [val] : [];
      for (const nm of list) {
        const it = resolveItemByName(nm);
        if (it) {
          const ra = itemRarityAttrs(it);
          collectibles.push(
            `<button type="button" class="ov-inline-chip" data-open="${esc(it.name)}"><span class="sprite-box" style="width:20px;height:20px;">${spriteHtml(it)}</span><span class="${ra.cls}" ${ra.style}>${esc(it.name)}</span><span class="mod-pool-pill">${esc(label)}</span></button>`
          );
        } else {
          collectibles.push(`<span class="ov-inline-chip">${esc(nm)} <span class="mod-pool-pill">${esc(label)}</span></span>`);
        }
      }
    };
    pushColl(boss.bag, "Bag");
    pushColl(boss.relic, "Relic");
    pushColl(boss.trophy, "Trophy");
    pushColl(boss.mask, "Mask");

    const collHtml = collectibles.length
      ? `<div class="npc-chips" style="margin-bottom:10px;">${collectibles.join("")}</div>`
      : "";

    const drops = bossDropsMap.get(boss.name) || [];
    const fallbackDrops =
      !drops.length && Array.isArray(boss.drops) && boss.drops.length
        ? boss.drops.map((nm) => ({
            item: resolveItemByName(nm) || { name: nm, r: 0, img: "", imgSrc: "c" },
            rate: "—",
            qty: "1",
            note: "",
            mode: "",
          }))
        : [];
    const shownDrops = drops.length ? drops : fallbackDrops;

    const dropsHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Drops &amp; Treasure Bag (${shownDrops.length})</span></div>
        <div class="card">
          ${collHtml}
          ${
            shownDrops.length
              ? `<table class="data-table"><thead><tr><th>Item</th><th>Stat</th><th>Rate</th><th>Qty</th></tr></thead><tbody>
                  ${shownDrops
                    .map((d) => {
                      const resolved = resolveItemByName(d.item.name);
                      const ra = resolved ? itemRarityAttrs(resolved) : { cls: "", style: "" };
                      const itemCell = resolved
                        ? `<button type="button" class="tree-link ${ra.cls}" ${ra.style} data-open="${esc(resolved.name)}"><span class="sprite-box">${spriteHtml(resolved)}</span><span>${esc(resolved.name)}</span></button>${renderModBadge(resolved)}`
                        : `<span>${esc(d.item.name)}</span>`;
                      return `<tr>
                        <td>${itemCell}${d.mode ? ` <span class="tag-badge ${d.mode.toLowerCase()}">${esc(d.mode)}</span>` : ""}${d.note ? `<span class="note-inline">${esc(d.note)}</span>` : ""}</td>
                        <td>${resolved ? primaryStatChip(resolved) || "—" : "—"}</td>
                        <td class="rate-cell">${esc(d.rate || "—")}</td>
                        <td>${esc(d.qty || "1")}</td>
                      </tr>`;
                    })
                    .join("")}
                </tbody></table>`
              : '<div class="empty-note">No direct item drops listed.</div>'
          }
        </div>
      </div>
    `;

    const chainIdx = MAIN_BOSS_CHAIN.indexOf(boss.name);
    let progBarHtml = "";
    if (chainIdx >= 0) {
      const prevB = chainIdx > 0 ? bossByName.get(MAIN_BOSS_CHAIN[chainIdx - 1]) : null;
      const nextB = chainIdx < MAIN_BOSS_CHAIN.length - 1 ? bossByName.get(MAIN_BOSS_CHAIN[chainIdx + 1]) : null;
      progBarHtml = `
        <div class="section">
          <div class="section-head"><span class="section-title">Unified Boss Progression Chain (${MAIN_BOSS_CHAIN.length} Bosses)</span></div>
          <div class="boss-prog-bar">
            ${prevB ? `<button type="button" class="boss-prog-btn" data-boss="${esc(prevB.name)}">← ${esc(prevB.name)}</button>` : '<span class="mod-zero">Start of Progression</span>'}
            <span style="font:700 11px/1 var(--mono);color:var(--muted);">Stage ${chainIdx + 1} / ${MAIN_BOSS_CHAIN.length} · ${esc(boss.tier)}</span>
            ${nextB ? `<button type="button" class="boss-prog-btn" data-boss="${esc(nextB.name)}">${esc(nextB.name)} →</button>` : '<span class="mod-pos">Final Endgame Boss</span>'}
          </div>
        </div>
      `;
    }

    el.detailBody.innerHTML =
      heroHtml + calBossCardHtml + spawnHtml + partsHtml + renderResistancesHtml(boss) + dropsHtml + `<div id="bossGuideLazySlot"></div>` + progBarHtml;
    el.detailBody.scrollTop = 0;

    if (typeof CD.loadChunk === "function") {
      const targetBossName = boss.name;
      CD.loadChunk("boss-guides", "bossGuides").then((bg) => {
        const slot = document.getElementById("bossGuideLazySlot");
        if (!slot || !bg || state.selected?.kind !== "boss" || state.selected?.data?.name !== targetBossName) return;
        const low = targetBossName.toLowerCase();
        const g = (bg.guides || []).find((x) => {
          const bl = (x.boss || "").toLowerCase();
          return bl === low || low.includes(bl) || bl.includes(low);
        });
        if (!g) return;
        const listSec = (lbl, arr) => arr && arr.length ? `<div style="margin-top:8px;"><strong>${lbl}</strong><ul class="spawn-list">${arr.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : "";
        slot.innerHTML = `<div class="section"><div class="section-head"><span class="section-title">Strategy Guide (${esc(g.boss)})</span></div><div class="card">${g.overview ? `<p style="margin:0 0 6px;font-size:13px;">${esc(g.overview)}</p>` : ""}${listSec("Arena", g.arena)}${listSec("Preparation", g.preparation)}${listSec("Phases & Attacks", g.phases)}${listSec("Tips", g.tips)}</div></div>`;
      }).catch(() => {});
    }
  }

  // Town NPC detail view (45 NPCs & pets)
  function renderNpcDetail(npc) {
    destroyEmbedGraph();
    const shop = npcShopMap.get(npc.name) || [];
    const calAdds = npc.calShopAdditions || [];
    const drops = npcDropsMap.get(npc.name) || [];

    const statChips = [];
    if (shop.length || calAdds.length) {
      statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Shop Stock</span><span class="hero-stat-val def">${shop.length + calAdds.length} items</span></div>`);
    }
    if (npc.prefs?.biome?.love?.length) {
      statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Loves Biome</span><span class="hero-stat-val tool">${esc(npc.prefs.biome.love.join(", "))}</span></div>`);
    } else if (npc.prefs?.biome?.like?.length) {
      statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Likes Biome</span><span class="hero-stat-val tool">${esc(npc.prefs.biome.like.join(", "))}</span></div>`);
    }

    const heroHtml = `
      <div class="hero">
        <div class="hero-sprite npc-sprite">${spriteHtml(npc, npc.name, true)}</div>
        <div class="hero-info">
          <div class="hero-title-row">
            <h1 class="hero-name" style="color:var(--npc);">${esc(npc.name)}</h1>
            ${renderModBadge(npc)}
            <span class="tag-badge npc">${esc(npc.tier)} NPC</span>
            ${renderProgBadge(npc.hm)}
          </div>
          ${statChips.length ? `<div class="hero-stats">${statChips.join("")}</div>` : ""}
        </div>
      </div>
    `;

    const NPC_RELATED_LINKS = {
      "Goblin Tinkerer": [{ kind: "event", name: "Goblin Army", label: "Unlocked by Goblin Army" }],
      "Pirate": [{ kind: "event", name: "Pirate Invasion", label: "Unlocked by Pirate Invasion" }],
      "Santa Claus": [{ kind: "event", name: "Frost Legion", label: "Unlocked by Frost Legion" }, { kind: "event", name: "Christmas", label: "Christmas Seasonal" }],
      "Tavernkeep": [{ kind: "event", name: "Old One's Army", label: "Starts Old One's Army" }],
      "Dryad": [{ kind: "boss", name: "Eye of Cthulhu", label: "Defeat Eye of Cthulhu / Evil Boss" }],
      "Witch Doctor": [{ kind: "boss", name: "Queen Bee", label: "Defeat Queen Bee" }],
      "Clothier": [{ kind: "boss", name: "Skeletron", label: "Defeat Skeletron" }],
      "Wizard": [{ kind: "boss", name: "Wall of Flesh", label: "Enter Hardmode (Wall of Flesh)" }],
      "Tax Collector": [{ kind: "biome", name: "Underworld", label: "Purify Tortured Soul in Underworld" }],
      "Steampunker": [{ kind: "boss", name: "The Destroyer", label: "Defeat any Mechanical Boss" }],
      "Cyborg": [{ kind: "boss", name: "Plantera", label: "Defeat Plantera" }],
      "Truffle": [{ kind: "biome", name: "Glowing Mushroom", label: "Surface Glowing Mushroom House" }],
      "Princess": [{ kind: "boss", name: "Plantera", label: "All other Town NPCs moved in" }],
      "Sea King": [{ kind: "boss", name: "Desert Scourge", label: "Defeat Desert Scourge" }, { kind: "biome", name: "Sunken Sea", label: "Found in Sunken Sea" }],
      "Bandit": [{ kind: "boss", name: "Skeletron", label: "Carry 1+ Platinum coin (refunds 20% reforges)" }],
      "Archmage": [{ kind: "boss", name: "Cryogen", label: "Defeat Cryogen" }],
      "Brimstone Witch": [{ kind: "boss", name: "Supreme Witch, Calamitas", label: "Defeat Supreme Witch, Calamitas" }],
      "Shady Salesman": [{ kind: "event", name: "Goblin Army", label: "Sells 5 Tinkerer Vouchers post-Goblin Army" }],
    };
    const relLinks = NPC_RELATED_LINKS[npc.name] || [];
    const relChipsHtml = relLinks.length
      ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">${relLinks
          .map((rl) => {
            if (rl.kind === "event") return `<button type="button" class="ov-inline-chip" style="color:var(--event);" data-event="${esc(rl.name)}"><span>${esc(rl.label)}</span><span class="event-pill">EVENT</span></button>`;
            if (rl.kind === "boss") return `<button type="button" class="ov-inline-chip" style="color:var(--boss);" data-boss="${esc(rl.name)}"><span>${esc(rl.label)}</span><span class="boss-pill">BOSS</span></button>`;
            return `<button type="button" class="ov-inline-chip" style="color:var(--biome);" data-biome="${esc(rl.name)}"><span>${esc(rl.label)}</span><span class="biome-pill">BIOME</span></button>`;
          })
          .join("")}</div>`
      : "";

    const npcGuideBtn =
      npc.name === "Goblin Tinkerer" || npc.name === "Shady Salesman" || npc.name === "Brimstone Witch"
        ? '<button type="button" class="text-btn" data-ref-modifiers="all" style="color:var(--gold);">⚒ Reforging, Vouchers &amp; Enchantments →</button>'
        : npc.name === "Angler"
        ? '<button type="button" class="text-btn" data-ref-guide="fishing" style="color:var(--biome);">🎣 Fishing &amp; Crates Guide →</button>'
        : "";

    const unlockHtml = `
      <div class="section">
        <div class="section-head">
          <span class="section-title">How to Unlock &amp; Role</span>
          ${npcGuideBtn}
        </div>
        <div class="card overview-card">
          <p class="overview-lead">${esc(npc.role)}.</p>
          <ul class="spawn-list">${(npc.unlock || []).map((u) => `<li>${highlightNumbersHtml(u)}</li>`).join("")}</ul>
          ${relChipsHtml}
          ${
            npc.services?.length
              ? `<div style="margin-top:10px;"><div class="cond-lbl" style="margin-bottom:5px;">Services &amp; Highlights</div><div class="fx-list">${npc.services.map((s) => `<div class="fx-row">${highlightNumbersHtml(s)}</div>`).join("")}</div></div>`
              : ""
          }
        </div>
      </div>
    `;

    // Calamity Service Updates on Vanilla NPCs
    const calSvcHtml = npc.calServiceUpdates?.length
      ? `
        <div class="section">
          <div class="section-head"><span class="section-title" style="color:var(--cal);">Calamity Mod Service Updates</span></div>
          <div class="card cal-diff-card">
            <ul class="spawn-list">${npc.calServiceUpdates.map((u) => `<li>${highlightNumbersHtml(u)}</li>`).join("")}</ul>
          </div>
        </div>
      `
      : "";

    let prefsHtml = "";
    if (npc.prefs) {
      const renderPrefRows = (group, isNpc) => {
        const tiers = [
          ["love", "Loves", group.love || []],
          ["like", "Likes", group.like || []],
          ["dislike", "Dislikes", group.dislike || []],
          ["hate", "Hates", group.hate || []],
        ];
        const rows = tiers
          .filter(([, , list]) => list.length)
          .map(([, label, list]) => {
            const cls = label === "Loves" ? "love" : label === "Likes" ? "like" : label === "Dislikes" ? "dislike" : "hate";
            const chips = list
              .map((val) => {
                if (isNpc && (npcByName.has(val) || npcByLower.has(val.toLowerCase()))) {
                  return `<button type="button" class="ov-inline-chip" data-npc="${esc(val)}">${esc(val)}</button>`;
                }
                if (!isNpc) {
                  const bmObj = biomeByNpcLabel.get(val.toLowerCase()) || biomeByLower.get(val.toLowerCase());
                  if (bmObj) {
                    return `<button type="button" class="ov-inline-chip" data-biome="${esc(bmObj.name)}" style="color:var(--biome);">${esc(val)}</button>`;
                  }
                }
                return `<span class="ov-inline-chip">${esc(val)}</span>`;
              })
              .join("");
            return `<div class="pref-row"><span class="pref-tier ${cls}">${label}</span>${chips}</div>`;
          })
          .join("");
        return rows || '<div class="empty-note" style="padding:4px 0;">No specific preferences.</div>';
      };

      prefsHtml = `
        <div class="section">
          <div class="section-head">
            <span class="section-title">Happiness &amp; Pylon Preferences</span>
            <button type="button" class="text-btn" data-ref-guide="housing" style="color:var(--npc);">Happiness Formula &amp; 12-Pylon Guide →</button>
          </div>
          <div class="card">
            <div class="pref-grid">
              <div class="pref-box">
                <div class="cond-lbl">Biomes</div>
                ${renderPrefRows(npc.prefs.biome || {}, false)}
              </div>
              <div class="pref-box">
                <div class="cond-lbl">Neighbors (within 25 tiles)</div>
                ${renderPrefRows(npc.prefs.npc || {}, true)}
              </div>
            </div>
            ${npc.bestSetup ? `<div class="best-setup-box"><strong>Best Setup:</strong> ${highlightNumbersHtml(npc.bestSetup)}</div>` : ""}
          </div>
        </div>
      `;
    } else if (npc.bestSetup) {
      prefsHtml = `
        <div class="section">
          <div class="section-head"><span class="section-title">Housing &amp; Notes</span></div>
          <div class="card"><div class="best-setup-box" style="margin-top:0;"><strong>Tip:</strong> ${highlightNumbersHtml(npc.bestSetup)}</div></div>
        </div>
      `;
    }

    // Calamity Shop Additions Table
    const calShopHtml = calAdds.length
      ? `
        <div class="section">
          <div class="section-head"><span class="section-title" style="color:var(--cal);">Calamity Shop Additions (${calAdds.length})</span></div>
          <div class="card cal-diff-card">
            <table class="data-table">
              <thead><tr><th>Item</th><th>Price</th><th>Condition / Unlock</th></tr></thead>
              <tbody>
                ${calAdds
                  .map((a) => {
                    const nm = a.item || a.name;
                    const it = resolveItemByName(nm);
                    const ra = it ? itemRarityAttrs(it) : { cls: "", style: "" };
                    const cell = it
                      ? `<button type="button" class="tree-link ${ra.cls}" ${ra.style} data-open="${esc(it.name)}"><span class="sprite-box">${spriteHtml(it)}</span><span>${esc(it.name)}</span></button>${renderModBadge(it)}`
                      : `<span>${esc(nm)}</span>`;
                    const priceStr = a.cost || a.price || "";
                    return `<tr>
                      <td>${cell}</td>
                      <td>${priceStr ? formatCoinsHtml(priceStr) : "—"}</td>
                      <td style="white-space:normal;color:var(--muted);font-size:12px;">${esc(a.cond || "Always")}</td>
                    </tr>`;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      `
      : "";

    const renderShopRows = (list, filterText) => {
      const f = filterText.trim().toLowerCase();
      const shown = f ? list.filter((e) => e.item.name.toLowerCase().includes(f)) : list;
      if (!shown.length) return '<div class="empty-note">No matching shop items.</div>';
      return shown
        .map((e) => {
          const ra = itemRarityAttrs(e.item);
          return `
          <button type="button" class="used-card" data-open="${esc(e.item.name)}">
            <span class="sprite-box">${spriteHtml(e.item)}</span>
            <span class="row-main">
              <div class="row-title ${ra.cls}" ${ra.style}>${esc(e.item.name)} ${renderModBadge(e.item)}</div>
              <div class="used-meta">${e.cost ? formatCoinsHtml(e.cost) : "—"}</div>
            </span>
            ${primaryStatChip(e.item)}
          </button>
        `;
        })
        .join("");
    };

    const shopHtml = shop.length
      ? `
        <div class="section">
          <div class="section-head">
            <span class="section-title">Shop Inventory (${shop.length})</span>
            ${shop.length > 12 ? '<div class="used-controls"><input type="search" id="npcShopFilterInput" class="used-filter" placeholder="Filter shop items..."></div>' : ""}
          </div>
          <div class="used-grid" id="npcShopGrid">${renderShopRows(shop, "")}</div>
        </div>
      `
      : "";

    const dropsHtml = drops.length
      ? `
        <div class="section">
          <div class="section-head"><span class="section-title">NPC Drops (${drops.length})</span></div>
          <div class="card">
            <table class="data-table"><thead><tr><th>Item</th><th>Stat</th><th>Rate</th><th>Qty</th></tr></thead><tbody>
              ${drops
                .map((d) => {
                  const ra = itemRarityAttrs(d.item);
                  return `<tr>
                  <td><button type="button" class="tree-link ${ra.cls}" ${ra.style} data-open="${esc(d.item.name)}"><span class="sprite-box">${spriteHtml(d.item)}</span><span>${esc(d.item.name)}</span></button>${d.note ? `<span class="note-inline">${esc(d.note)}</span>` : ""}</td>
                  <td>${primaryStatChip(d.item) || "—"}</td>
                  <td class="rate-cell">${esc(d.rate)}</td>
                  <td>${esc(d.qty)}</td>
                </tr>`;
                })
                .join("")}
            </tbody></table>
          </div>
        </div>
      `
      : "";

    const npcNamesHtml = Array.isArray(npc.possibleNames) && npc.possibleNames.length
      ? `<div class="section"><div class="section-head"><span class="section-title">Possible Names (${npc.possibleNames.length})</span></div><div class="card"><div class="chip-wrap">${npc.possibleNames.map((n) => `<span class="chip">${esc(n)}</span>`).join("")}</div></div></div>`
      : "";
    el.detailBody.innerHTML = heroHtml + unlockHtml + calSvcHtml + prefsHtml + calShopHtml + shopHtml + dropsHtml + npcNamesHtml + `<div id="npcQuotesLazySlot"></div>`;
    el.detailBody.scrollTop = 0;

    if (typeof CD.loadChunk === "function") {
      const targetNpc = npc.name;
      CD.loadChunk("lore-dialogue", "loreDialogue").then((ld) => {
        const slot = document.getElementById("npcQuotesLazySlot");
        if (!slot || !ld || state.selected?.kind !== "npc" || state.selected?.data?.name !== targetNpc) return;
        const quotes = ld.npcQuotes?.[targetNpc];
        if (!quotes || !quotes.length) return;
        slot.innerHTML = `<div class="section"><details class="card"><summary style="cursor:pointer;font-weight:700;">Quotes (${quotes.length})</summary><ul class="spawn-list" style="margin-top:8px;">${quotes.map((q) => `<li>${esc(q)}</li>`).join("")}</ul></details></div>`;
      }).catch(() => {});
    }

    const shopFilterInput = document.getElementById("npcShopFilterInput");
    if (shopFilterInput) {
      shopFilterInput.addEventListener("input", (e) => {
        const grid = document.getElementById("npcShopGrid");
        if (grid) grid.innerHTML = renderShopRows(shop, e.target.value);
      });
    }
  }

  // Event & Invasion detail view (21 events incl. Acid Rain & Boss Rush)
  function renderEventDetail(ev) {
    destroyEmbedGraph();
    const loot = eventDropsMap.get(ev.name) || [];
    const bosses = (ev.bosses || []).map((bn) => bossByName.get(bn)).filter(Boolean);

    const statChips = [];
    if (loot.length) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Loot Pool</span><span class="hero-stat-val def">${loot.length} items</span></div>`);
    if (bosses.length) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Event Bosses</span><span class="hero-stat-val hp">${bosses.length}</span></div>`);
    if (ev.tiers?.length) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Tiers</span><span class="hero-stat-val" style="color:var(--cal);">${ev.tiers.length}</span></div>`);

    const heroHtml = `
      <div class="hero">
        <div class="hero-sprite event-sprite">${spriteHtml(ev, ev.name, true)}</div>
        <div class="hero-info">
          <div class="hero-title-row">
            <h1 class="hero-name" style="color:var(--event);">${esc(ev.name)}</h1>
            ${renderModBadge(ev)}
            <span class="tag-badge event">${esc(ev.tier)} Event</span>
            ${renderProgBadge(ev.hm)}
          </div>
          ${statChips.length ? `<div class="hero-stats">${statChips.join("")}</div>` : ""}
        </div>
      </div>
    `;

    // Calamity upgrades on 14 modified Vanilla events
    let calEventHtml = "";
    if (ev.calOverrides) {
      const co = ev.calOverrides;
      const changesList = co.calChanges?.length
        ? `<ul class="spawn-list" style="margin-top:8px;">${co.calChanges.map((c) => `<li>${highlightNumbersHtml(c)}</li>`).join("")}</ul>`
        : "";
      const addedChips = co.addedDrops?.length
        ? `<div style="margin-top:8px;"><div class="cond-lbl" style="margin-bottom:5px;">Calamity Additions</div><div class="npc-chips">${co.addedDrops
            .map((nm) => {
              const it = resolveItemByName(nm);
              if (it) {
                const ra = itemRarityAttrs(it);
                return `<button type="button" class="ov-inline-chip" data-open="${esc(it.name)}"><span class="sprite-box" style="width:20px;height:20px;">${spriteHtml(it)}</span><span class="${ra.cls}" ${ra.style}>${esc(it.name)}</span></button>`;
              }
              return `<span class="ov-inline-chip">${esc(nm)}</span>`;
            })
            .join("")}</div></div>`
        : "";
      calEventHtml = `
        <div class="section">
          <div class="section-head"><span class="section-title" style="color:var(--cal);">Calamity Mod Upgrades</span></div>
          <div class="card cal-diff-card">
            ${co.summary ? `<p class="overview-lead" style="margin-bottom:6px;">${highlightNumbersHtml(co.summary)}</p>` : ""}
            ${co.postDogBuff && co.postDogBuff !== co.summary ? `<div class="ov-row" style="margin-top:6px;"><div class="ov-lbl">Post-DoG Buff</div><div class="ov-val">${highlightNumbersHtml(co.postDogBuff)}</div></div>` : ""}
            ${changesList}
            ${addedChips}
          </div>
        </div>
      `;
    }

    const summonRows = (ev.summonItems || [])
      .map((sName) => {
        const it = resolveItemByName(sName);
        const hint = getQuickHint(sName);
        const ra = it ? itemRarityAttrs(it) : { cls: "", style: "" };
        return `
          <button type="button" class="ing-row" data-open="${esc(it ? it.name : sName)}">
            <span class="ing-left">
              <span class="sprite-box">${spriteHtml(it, sName)}</span>
              <span class="ing-name ${ra.cls}" ${ra.style}>${esc(sName)}</span>
            </span>
            ${hint ? `<span class="ing-hint">${esc(hint)}</span>` : ""}
          </button>
        `;
      })
      .join("");

    const triggerHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">How to Trigger / Summon</span></div>
        <div class="card">
          <div class="cond-grid">
            <div class="cond-box"><div class="cond-lbl">Time / Window</div><div class="cond-val">${esc(ev.time)}</div></div>
            <div class="cond-box"><div class="cond-lbl">Prerequisite</div><div class="cond-val">${esc(ev.prereq)}</div></div>
            <div class="cond-box"><div class="cond-lbl">Duration / Goal</div><div class="cond-val">${esc(ev.duration)}</div></div>
          </div>
          ${summonRows ? `<div style="margin-bottom:10px;"><div class="cond-lbl" style="margin-bottom:6px;">Summon / Trigger Items</div><div class="ing-list">${summonRows}</div></div>` : ""}
          <ul class="spawn-list">${(ev.triggers || []).map((t) => `<li>${highlightNumbersHtml(t)}</li>`).join("")}</ul>
          ${
            ev.notes?.length
              ? `<div style="margin-top:10px;"><div class="cond-lbl" style="margin-bottom:4px;">Special Rules &amp; Notes</div><ul class="spawn-list">${ev.notes.map((n) => `<li>${highlightNumbersHtml(n)}</li>`).join("")}</ul></div>`
              : ""
          }
          ${
            ev.waves?.length
              ? `<div style="margin-top:12px;"><div class="cond-lbl" style="margin-bottom:5px;">Waves &amp; Progression Scaling</div><div class="fx-list">${ev.waves.map((w) => `<div class="fx-row">${highlightNumbersHtml(w)}</div>`).join("")}</div></div>`
              : ""
          }
        </div>
      </div>
    `;

    // Multi-tier breakdowns (Acid Rain T1–T3 & Boss Rush T1–T5)
    let tiersHtml = "";
    if (ev.tiers?.length) {
      const isBossRush = ev.tiers.some((t) => Array.isArray(t.bosses));
      if (isBossRush) {
        tiersHtml = `
          <div class="section">
            <div class="section-head"><span class="section-title">Boss Rush Tiers (${ev.tiers.length} Tiers · 44 Bosses)</span></div>
            ${ev.tiers
              .map(
                (t) => `
              <div class="card" style="margin-bottom:10px;">
                <div class="card-head">
                  <div class="card-title">Tier ${esc(String(t.tier))} <span class="qty-badge">${esc(String(t.count || t.bosses.length))} bosses</span></div>
                  <span class="mod-pool-pill">Delay: ${esc(t.delay || "—")}</span>
                </div>
                <table class="data-table">
                  <thead><tr><th>Boss</th><th>Boss Rush HP (C / E / M)</th><th>Note</th></tr></thead>
                  <tbody>
                    ${(t.bosses || [])
                      .map((tb) => {
                        const bObj = bossByName.get(tb.name);
                        const nameCell = bObj
                          ? `<button type="button" class="src-name-btn" data-boss="${esc(bObj.name)}">${esc(tb.name)}</button>`
                          : esc(tb.name);
                        return `<tr><td>${nameCell}</td><td class="rate-cell">${esc(tb.hp || "—")}</td><td style="white-space:normal;color:var(--muted);font-size:12px;">${esc(tb.note || "")}</td></tr>`;
                      })
                      .join("")}
                  </tbody>
                </table>
              </div>
            `
              )
              .join("")}
          </div>
        `;
      } else {
        tiersHtml = `
          <div class="section">
            <div class="section-head"><span class="section-title">${esc(ev.name)} Tiers (${ev.tiers.length})</span></div>
            ${ev.tiers
              .map(
                (t) => `
              <div class="card" style="margin-bottom:10px;">
                <div class="card-head">
                  <div class="card-title">Tier ${esc(String(t.tier))} — ${esc(t.unlock || "")}</div>
                  ${t.points ? `<span class="qty-badge">${esc(String(t.points))} pts</span>` : ""}
                </div>
                ${
                  t.enemies?.length
                    ? `<table class="data-table">
                        <thead><tr><th>Enemy</th><th>Points</th><th>Highlights / Drops</th></tr></thead>
                        <tbody>
                          ${t.enemies
                            .map((en) => {
                              const enName = typeof en === "string" ? en : en.name;
                              const bMatch = bossByAlias.get(enName.toLowerCase());
                              const enMatch = !bMatch ? resolveEnemyByName(enName) : null;
                              const cell = bMatch
                                ? `<button type="button" class="src-name-btn" data-boss="${esc(bMatch.name)}">${esc(enName)}</button> <span class="boss-pill">BOSS</span>`
                                : enMatch
                                ? `<button type="button" class="src-name-btn" style="color:var(--enemy);" data-enemy="${esc(enMatch.name)}">${esc(enName)}</button>`
                                : esc(enName);
                              return `<tr><td>${cell}</td><td class="rate-cell">${esc(typeof en === "object" && en.points ? String(en.points) : "—")}</td><td style="white-space:normal;color:var(--muted);font-size:12px;">${esc(typeof en === "object" && (en.drops || en.note) ? en.drops || en.note : "")}</td></tr>`;
                            })
                            .join("")}
                        </tbody>
                      </table>`
                    : ""
                }
                ${t.highlights?.length ? `<ul class="spawn-list" style="margin-top:8px;">${t.highlights.map((h) => `<li>${highlightNumbersHtml(h)}</li>`).join("")}</ul>` : ""}
              </div>
            `
              )
              .join("")}
          </div>
        `;
      }
    }

    const bossesHtml =
      bosses.length && !(ev.tiers?.some((t) => Array.isArray(t.bosses)))
        ? `
        <div class="section">
          <div class="section-head"><span class="section-title">Event Bosses &amp; Mini-Bosses (${bosses.length})</span></div>
          <div class="card">
            <div class="ing-list">
              ${bosses
                .map(
                  (b) => `
                <button type="button" class="ing-row" data-boss="${esc(b.name)}">
                  <span class="ing-left">
                    <span class="sprite-box">${spriteHtml(b)}</span>
                    <span class="ing-name" style="color:var(--boss);">${esc(b.name)}</span>
                    ${renderModBadge(b)}
                    <span class="boss-pill">${esc(b.tier)}</span>
                  </span>
                  <span class="ing-hint">${b.hp ? `${esc(b.hp.split(" / ")[0])} HP` : esc(b.tier)}</span>
                </button>
              `
                )
                .join("")}
            </div>
          </div>
        </div>
      `
        : "";

    const renderLootRows = (list, filterText) => {
      const f = filterText.trim().toLowerCase();
      const shown = f
        ? list.filter(
            (d) =>
              d.item.name.toLowerCase().includes(f) ||
              (d.src && d.src.toLowerCase().includes(f)) ||
              (d.note && d.note.toLowerCase().includes(f))
          )
        : list;
      if (!shown.length) return '<tr><td colspan="5" class="empty-note">No matching event drops.</td></tr>';
      return shown
        .map((d) => {
          const bMatch = d.src ? bossByAlias.get(d.src.toLowerCase()) : null;
          const enMatch = !bMatch && d.src ? resolveEnemyByName(d.src) : null;
          const ra = itemRarityAttrs(d.item);
          const srcCell = bMatch
            ? `<button type="button" class="src-name-btn" data-boss="${esc(bMatch.name)}">${esc(d.src)}</button> <span class="boss-pill">BOSS</span>`
            : enMatch
            ? `<button type="button" class="src-name-btn" style="color:var(--enemy);" data-enemy="${esc(enMatch.name)}">${esc(d.src)}</button>`
            : esc(d.src || ev.name);
          return `<tr>
            <td><button type="button" class="tree-link ${ra.cls}" ${ra.style} data-open="${esc(d.item.name)}"><span class="sprite-box">${spriteHtml(d.item)}</span><span>${esc(d.item.name)}</span></button>${renderModBadge(d.item)}${d.note ? `<span class="note-inline">${esc(d.note)}</span>` : ""}</td>
            <td>${srcCell}</td>
            <td>${primaryStatChip(d.item) || "—"}</td>
            <td class="rate-cell">${esc(d.rate || "—")}</td>
            <td>${esc(d.qty || "1")}</td>
          </tr>`;
        })
        .join("");
    };

    const lootHtml = `
      <div class="section">
        <div class="section-head">
          <span class="section-title">Event Loot Pool (${loot.length})</span>
          ${loot.length > 12 ? '<div class="used-controls"><input type="search" id="eventLootFilterInput" class="used-filter" placeholder="Filter loot or enemy..."></div>' : ""}
        </div>
        <div class="card">
          ${
            loot.length
              ? `<table class="data-table"><thead><tr><th>Item</th><th>Dropped By</th><th>Stat</th><th>Rate</th><th>Qty</th></tr></thead><tbody id="eventLootBody">${renderLootRows(loot, "")}</tbody></table>`
              : '<div class="empty-note">No exclusive enemy drops — see event tiers &amp; mechanics above.</div>'
          }
        </div>
      </div>
    `;

    el.detailBody.innerHTML = heroHtml + calEventHtml + triggerHtml + tiersHtml + bossesHtml + lootHtml;
    el.detailBody.scrollTop = 0;

    const lootFilterInput = document.getElementById("eventLootFilterInput");
    if (lootFilterInput) {
      lootFilterInput.addEventListener("input", (e) => {
        const tbody = document.getElementById("eventLootBody");
        if (tbody) tbody.innerHTML = renderLootRows(loot, e.target.value);
      });
    }
  }

  // Modifiers, Reforging Tiers, Tinkerer Vouchers & Enchantments reference view
  function formatModifierStatsHtml(stats) {
    const labels = {
      dmg: ["DMG", "%", true],
      spd: ["Spd", "%", true],
      crit: ["Crit", "%", true],
      kb: ["KB", "%", true],
      size: ["Size", "%", true],
      vel: ["Vel", "%", true],
      mana: ["Mana", "%", false],
      manaCost: ["Mana Cost", "%", false],
      magicDmg: ["Magic DMG", "%", true],
      def: ["DEF", "", true],
      dr: ["DR", "%", true],
      mspd: ["Move Spd", "%", true],
      aspd: ["Melee Spd", "%", true],
      maxMana: ["Max Mana", "", true],
      maxLife: ["Max HP", "", true],
      regen: ["Regen", " HP/s", true],
      minions: ["Minion", "", true],
      ap: ["Armor Pen", "", true],
      luck: ["Luck", "", true],
      stealthDmg: ["Stealth DMG", "%", true],
      stealthGen: ["Stealth Gen", "%", true],
    };
    const parts = [];
    for (const [k, v] of Object.entries(stats || {})) {
      if (k === "special") {
        parts.push(`<span class="mod-delta mod-pos">${esc(String(v))}</span>`);
        continue;
      }
      const cfg = labels[k];
      if (!cfg) {
        parts.push(`<span class="mod-delta">${esc(k)}: ${esc(String(v))}</span>`);
        continue;
      }
      const [lbl, unit, posIsGood] = cfg;
      const good = posIsGood ? v > 0 : v < 0;
      const sign = v > 0 ? "+" : "";
      parts.push(`<span class="mod-delta ${good ? "mod-pos" : "mod-neg"}">${sign}${v}${unit} ${lbl}</span>`);
    }
    return `<div class="mod-stats-cell">${parts.join("")}</div>`;
  }

  function renderModifiersPage(opts = {}) {
    destroyEmbedGraph();
    let activePool = opts.pool || "all";
    let filterText = opts.q || "";
    const tinkerer = npcByName.get("Goblin Tinkerer");
    const witch = npcByName.get("Brimstone Witch");
    const salesman = npcByName.get("Shady Salesman");

    const enchList = ENCHANTMENTS?.enchantments || (Array.isArray(ENCHANTMENTS) ? ENCHANTMENTS : []);
    const exhumeList = ENCHANTMENTS?.exhume || [];
    const enchMeta = ENCHANTMENTS?.meta || {};
    const vouchers = Array.isArray(TINKERER_VOUCHERS) ? TINKERER_VOUCHERS : [];
    const reforgeCats = REFORGE_TIERS?.categories || [];

    const poolDefs = [
      ["all", "All"],
      ["rogue", "Rogue"],
      ["accessory", "Accessory"],
      ["melee", "Melee & Tools"],
      ["ranged", "Ranged"],
      ["magic", "Magic & Summon"],
      ["universal", "Universal"],
      ["common", "Common"],
      ["voucher", "Voucher Only"],
    ];
    const poolCounts = { all: MODIFIERS.length };
    for (const m of MODIFIERS) poolCounts[m.pool] = (poolCounts[m.pool] || 0) + 1;

    const heroHtml = `
      <div class="hero">
        <div class="hero-sprite">${tinkerer ? spriteHtml(tinkerer, "Goblin Tinkerer", true) : '<span style="font-size:26px;color:var(--gold);">⚒</span>'}</div>
        <div class="hero-info">
          <div class="hero-title-row">
            <h1 class="hero-name" style="color:var(--gold);">Modifiers, Reforging &amp; Enchantments</h1>
            <span class="mod-pill cal">v${esc(VERSIONS.calamity)}</span>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><span class="hero-stat-lbl">Prefixes</span><span class="hero-stat-val">${MODIFIERS.length}</span></div>
            <div class="hero-stat"><span class="hero-stat-lbl">Reforge Cost</span><span class="hero-stat-val def">-50% (Bandit 20% refund)</span></div>
            <div class="hero-stat"><span class="hero-stat-lbl">Vouchers</span><span class="hero-stat-val">${vouchers.length}</span></div>
            <div class="hero-stat"><span class="hero-stat-lbl">Enchantments</span><span class="hero-stat-val" style="color:var(--exhume);">${enchList.length} + ${exhumeList.length} Exhume</span></div>
            <button type="button" class="ov-inline-chip" data-jump-sec="reforgeTiersSection">6-Tier RNG Removal ↓</button>
            <button type="button" class="ov-inline-chip" data-jump-sec="enchantSection">Enchantments ↓</button>
            <button type="button" class="ov-inline-chip" data-jump-sec="modTableSection" data-focus-id="modFilterInput">All Prefixes ↓</button>
            ${tinkerer ? `<button type="button" class="ov-inline-chip" data-npc="Goblin Tinkerer"><span style="color:var(--npc);">Goblin Tinkerer →</span></button>` : ""}
            ${salesman ? `<button type="button" class="ov-inline-chip" data-npc="Shady Salesman"><span style="color:var(--npc);">Shady Salesman →</span></button>` : ""}
            ${witch ? `<button type="button" class="ov-inline-chip" data-npc="Brimstone Witch"><span style="color:var(--npc);">Brimstone Witch →</span></button>` : ""}
          </div>
        </div>
      </div>
    `;

    const bisHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Best-in-Slot Modifiers by Class (${BEST_MODIFIERS.length})</span></div>
        <div class="mod-bis-grid bis-7">
          ${BEST_MODIFIERS.map(
            (b) => `
            <button type="button" class="mod-bis-card" data-mod-pool="${esc(b.pool)}">
              <div class="mod-bis-head">
                <span class="mod-bis-cls" style="color:${b.accent};">${esc(b.label)}</span>
                <span class="mod-bis-alt">Alt: ${esc(b.alt)}</span>
              </div>
              <div class="mod-bis-best">${esc(b.best)}</div>
              <div class="mod-bis-sum">${esc(b.summary)}</div>
              <div class="mod-bis-note">${esc(b.note)}</div>
            </button>
          `
          ).join("")}
        </div>
      </div>
    `;

    // 6-Tier Deterministic "Remove Reforge RNG" Table
    const reforgeTiersHtml = reforgeCats.length
      ? `
        <div class="section" id="reforgeTiersSection">
          <div class="section-head">
            <span class="section-title">6-Tier Deterministic Reforging (${esc(REFORGE_TIERS.configName || "Remove Reforge RNG")})</span>
          </div>
          <div class="card">
            ${REFORGE_TIERS.costNote ? `<p class="overview-lead" style="margin-bottom:8px;">${highlightNumbersHtml(REFORGE_TIERS.costNote)}</p>` : ""}
            ${
              REFORGE_TIERS.rules?.length
                ? `<ul class="spawn-list" style="margin-bottom:10px;">${REFORGE_TIERS.rules.map((r) => `<li>${highlightNumbersHtml(r)}</li>`).join("")}</ul>`
                : ""
            }
            <table class="data-table">
              <thead>
                <tr><th>Category</th><th>Tier 1</th><th>Tier 2</th><th>Tier 3</th><th>Tier 4</th><th>Tier 5</th><th>Tier 6 (BiS)</th></tr>
              </thead>
              <tbody>
                ${reforgeCats
                  .map(
                    (c) => `<tr>
                    <td><strong>${esc(c.category)}</strong></td>
                    ${(c.tiers || [])
                      .slice(0, 6)
                      .map((arr, idx) => `<td style="white-space:normal;font-size:12px;${idx === 5 ? "color:var(--gold);font-weight:700;" : "color:var(--muted);"}">${esc((arr || []).join(", "))}</td>`)
                      .join("")}
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      `
      : "";

    // 5 Tinkerer Vouchers (Shady Salesman)
    const vouchersHtml = vouchers.length
      ? `
        <div class="section" id="voucherSection">
          <div class="section-head"><span class="section-title">Tinkerer Vouchers (${vouchers.length} · Shady Salesman, Post-Goblin Army)</span></div>
          <div class="voucher-grid">
            ${vouchers
              .map((v) => {
                const it = resolveItemByName(v.name);
                return `
                  <div class="card" style="padding:12px;">
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                      <span class="sprite-box" style="width:28px;height:28px;">${spriteHtml(it, v.name)}</span>
                      <div style="flex:1;min-width:0;">
                        ${it ? `<button type="button" class="tree-link" data-open="${esc(it.name)}"><strong>${esc(v.name)}</strong></button>` : `<strong>${esc(v.name)}</strong>`}
                        <div style="font-size:11px;color:var(--muted);">${esc(v.targetPool)} · ${formatCoinsHtml(v.price)}</div>
                      </div>
                    </div>
                    <div style="font-size:12px;color:var(--gold);margin-bottom:4px;">Unique: ${esc(v.uniqueRoll)}</div>
                    <div style="font-size:11.5px;color:var(--muted);margin-bottom:4px;">Pool: ${esc((v.validModifiers || []).join(", "))}</div>
                    <div style="font-size:11px;color:var(--accent);">Moon: ${esc(v.moonCondition || "Always")}</div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      `
      : "";

    // 12 Brimstone Witch Enchantments + 5 Exhume transformations
    const enchHtml =
      enchList.length || exhumeList.length
        ? `
        <div class="section" id="enchantSection">
          <div class="section-head"><span class="section-title" style="color:var(--exhume);">Brimstone Witch Enchantments (${enchList.length}) &amp; Exhume (${exhumeList.length})</span></div>
          <div class="card">
            ${
              enchMeta.standardCost || enchMeta.unlock
                ? `<div class="cond-grid" style="margin-bottom:10px;">
                    ${enchMeta.unlock ? `<div class="cond-box"><div class="cond-lbl">Unlock</div><div class="cond-val">${esc(enchMeta.unlock)}</div></div>` : ""}
                    ${enchMeta.standardCost ? `<div class="cond-box"><div class="cond-lbl">Enchant Cost</div><div class="cond-val">${esc(enchMeta.standardCost)}</div></div>` : ""}
                    ${enchMeta.exhumeCost ? `<div class="cond-box"><div class="cond-lbl">Exhume Cost</div><div class="cond-val">${esc(enchMeta.exhumeCost)}</div></div>` : ""}
                  </div>`
                : ""
            }
            ${
              enchList.length
                ? `<table class="data-table enchant-table">
                    <thead><tr><th>Enchantment</th><th>Eligible Classes</th><th>Upside</th><th>Drawback</th></tr></thead>
                    <tbody>
                      ${enchList
                        .map(
                          (en) => `<tr>
                          <td><strong style="color:var(--exhume);">${esc(en.name)}</strong>${en.tools ? ' <span class="mod-pool-pill">Tools</span>' : ""}</td>
                          <td style="white-space:normal;font-size:12px;">${esc((en.classes || []).join(", "))}</td>
                          <td style="white-space:normal;color:var(--buff);font-size:12px;">${highlightNumbersHtml(en.upside || en.benefit || "")}</td>
                          <td style="white-space:normal;color:var(--cal);font-size:12px;">${highlightNumbersHtml(en.drawback || en.curse || "")}</td>
                        </tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>`
                : ""
            }
            ${enchMeta.restrictions?.length ? `<ul class="spawn-list" style="margin-top:8px;">${enchMeta.restrictions.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
            ${
              exhumeList.length
                ? `<div style="margin-top:14px;">
                    <div class="cond-lbl" style="color:var(--exhume);margin-bottom:6px;">5 Exhumed Transformations (Altar of the Accursed / Brimstone Witch)</div>
                    <table class="data-table">
                      <thead><tr><th>Input Item</th><th>→ Exhumed Output</th><th>Notes</th></tr></thead>
                      <tbody>
                        ${exhumeList
                          .map((ex) => {
                            const inIt = resolveItemByName(ex.input);
                            const outIt = resolveItemByName(ex.output);
                            const inRa = inIt ? itemRarityAttrs(inIt) : { cls: "", style: "" };
                            const outRa = outIt ? itemRarityAttrs(outIt) : { cls: "", style: "" };
                            return `<tr>
                              <td>${inIt ? `<button type="button" class="tree-link ${inRa.cls}" ${inRa.style} data-open="${esc(inIt.name)}"><span class="sprite-box" style="width:24px;height:24px;">${spriteHtml(inIt)}</span><span>${esc(inIt.name)}</span></button>` : esc(ex.input)}</td>
                              <td>${outIt ? `<button type="button" class="tree-link ${outRa.cls}" ${outRa.style} data-open="${esc(outIt.name)}"><span class="sprite-box" style="width:24px;height:24px;">${spriteHtml(outIt)}</span><span>${esc(outIt.name)}</span></button>` : esc(ex.output)}</td>
                              <td style="white-space:normal;color:var(--muted);font-size:12px;">${esc(ex.note || "")}</td>
                            </tr>`;
                          })
                          .join("")}
                      </tbody>
                    </table>
                  </div>`
                : ""
            }
          </div>
        </div>
      `
        : "";

    const renderRows = (pool, qStr) => {
      const f = qStr.trim().toLowerCase();
      const shown = MODIFIERS.filter((m) => {
        if (pool !== "all" && m.pool !== pool) return false;
        if (!f) return true;
        if (m.name.toLowerCase().includes(f) || m.pool.toLowerCase().includes(f)) return true;
        if (m.reworkNote && m.reworkNote.toLowerCase().includes(f)) return true;
        return Object.keys(m.stats || {}).some((k) => k.toLowerCase().includes(f));
      });
      if (!shown.length) return '<tr><td colspan="5" class="empty-note">No matching modifiers.</td></tr>';
      return shown
        .map((m) => {
          const tierStr = m.tier > 0 ? `+${m.tier}` : String(m.tier);
          const tierCls = m.tier > 0 ? "mod-pos" : m.tier < 0 ? "mod-neg" : "mod-zero";
          const valCls = m.val.startsWith("+") ? "mod-pos" : m.val.startsWith("-") ? "mod-neg" : "mod-zero";
          const pCls = m.pool === "rogue" ? "cls-pill rogue" : "mod-pool-pill";
          const noteHtml = m.reworkNote
            ? `<div style="font-size:11px;color:var(--muted);margin-top:2px;">${esc(m.reworkNote)}${m.vanillaNote ? ` <span style="opacity:0.75;">(Vanilla: ${esc(m.vanillaNote)})</span>` : ""}</div>`
            : "";
          return `
            <tr>
              <td><strong style="color:${m.bis ? "var(--gold)" : "#fff"};text-shadow:var(--outline);">${esc(m.name)}</strong>${m.bis ? '<span class="mod-bis-tag">BiS</span>' : ""} ${renderModBadge(m)}${m.voucherOnly ? ' <span class="tag-badge" style="color:var(--exhume);">Voucher</span>' : ""}</td>
              <td><span class="${pCls}">${esc(m.pool)}</span></td>
              <td>${formatModifierStatsHtml(m.stats)}${noteHtml}</td>
              <td class="${tierCls}">${tierStr}</td>
              <td class="${valCls}">${esc(m.val)}</td>
            </tr>
          `;
        })
        .join("");
    };

    const tableHtml = `
      <div class="section" id="modTableSection">
        <div class="section-head">
          <span class="section-title">All Reforge Modifiers (${MODIFIERS.length})</span>
          <div class="used-controls">
            <input type="search" id="modFilterInput" class="used-filter" value="${esc(filterText)}" placeholder="Filter prefix, stat, stealth...">
          </div>
        </div>
        <div class="card">
          <div class="mod-toolbar">
            <div class="subtabs" id="modPoolTabs" role="tablist" style="flex-wrap:wrap;">
              ${poolDefs
                .map(
                  ([key, lbl]) =>
                    `<button type="button" role="tab" aria-selected="${key === activePool}" class="subtab ${key === activePool ? "active" : ""}" data-mpool="${key}">${lbl} (${poolCounts[key] || 0})</button>`
                )
                .join("")}
            </div>
          </div>
          <table class="data-table">
            <thead>
              <tr><th>Prefix</th><th>Pool</th><th>Stat Modifiers &amp; Calamity Notes</th><th>Tier</th><th>Value %</th></tr>
            </thead>
            <tbody id="modTableBody">${renderRows(activePool, filterText)}</tbody>
          </table>
        </div>
      </div>
    `;

    el.detailBody.innerHTML =
      (CD.renderRefSwitcherHtml ? CD.renderRefSwitcherHtml("modifiers") : "") +
      heroHtml +
      bisHtml +
      reforgeTiersHtml +
      vouchersHtml +
      enchHtml +
      tableHtml;
    el.detailBody.scrollTop = 0;

    const poolTabs = document.getElementById("modPoolTabs");
    const filterInput = document.getElementById("modFilterInput");
    const tbody = document.getElementById("modTableBody");

    const syncTable = () => {
      if (tbody) tbody.innerHTML = renderRows(activePool, filterText);
      if (poolTabs) {
        for (const b of poolTabs.querySelectorAll("[data-mpool]")) {
          const on = b.dataset.mpool === activePool;
          b.classList.toggle("active", on);
          b.setAttribute("aria-selected", String(on));
        }
      }
    };

    if (poolTabs) {
      poolTabs.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-mpool]");
        if (!btn) return;
        activePool = btn.dataset.mpool;
        syncTable();
      });
    }
    if (filterInput) {
      filterInput.addEventListener("input", (e) => {
        filterText = e.target.value;
        syncTable();
      });
    }
    for (const card of el.detailBody.querySelectorAll("[data-mod-pool]")) {
      card.addEventListener("click", () => {
        activePool = card.dataset.modPool;
        filterText = "";
        if (filterInput) filterInput.value = "";
        syncTable();
        const sec = document.getElementById("modTableSection");
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  // Buff, Debuff, Flask, Alcohol & Candle detail view (280 entries)
  function renderBuffDetail(bf) {
    destroyEmbedGraph();
    const sources = buffSourcesMap.get(bf.name) || [];
    const isDebuff = bf.kind === "Debuff";
    const isFlask = bf.kind === "Flask";
    const isAlcohol = bf.kind === "Alcohol";
    const isCandle = bf.kind === "Candle";
    const accentColor = isDebuff
      ? "var(--debuff)"
      : isFlask
      ? "var(--gold)"
      : isAlcohol
      ? "var(--cal)"
      : isCandle
      ? "var(--exhume)"
      : "var(--buff)";
    const badgeCls = isDebuff ? "tag-badge debuff" : "tag-badge buff";

    const heroHtml = `
      <div class="hero">
        <div class="hero-sprite ${isDebuff ? "debuff-sprite" : "buff-sprite"}">${spriteHtml(bf, bf.name, true)}</div>
        <div class="hero-info">
          <div class="hero-title-row">
            <h1 class="hero-name" style="color:${accentColor};">${esc(bf.name)}</h1>
            ${renderModBadge(bf)}
            <span class="${badgeCls}">${esc(bf.kind)}</span>
            ${bf.element ? `<span class="tag-badge" style="color:var(--accent);border-color:rgba(125,211,252,0.45);">Element: ${esc(bf.element)}</span>` : ""}
            ${renderProgBadge(bf.hm)}
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><span class="hero-stat-lbl">Duration</span><span class="hero-stat-val">${esc(bf.duration)}</span></div>
            <div class="hero-stat"><span class="hero-stat-lbl">Item Sources</span><span class="hero-stat-val def">${sources.length}</span></div>
          </div>
        </div>
      </div>
    `;

    const calBuffHtml = bf.calOverrides
      ? `
        <div class="section">
          <div class="section-head"><span class="section-title" style="color:var(--cal);">Calamity Mod Debuff Rework (vs. Vanilla)</span></div>
          <div class="card cal-diff-card">
            ${bf.calOverrides.summary ? `<p class="overview-lead" style="margin-bottom:8px;">${highlightNumbersHtml(bf.calOverrides.summary)}</p>` : ""}
            ${
              bf.calOverrides.vanillaEffect || bf.calOverrides.calamityEffect
                ? `<table class="data-table cal-diff-table">
                    <thead><tr><th>Version</th><th>Effect</th></tr></thead>
                    <tbody>
                      ${bf.calOverrides.vanillaEffect ? `<tr><td><strong>Vanilla 1.4.4.9</strong></td><td style="white-space:normal;color:var(--muted);">${esc(bf.calOverrides.vanillaEffect)}</td></tr>` : ""}
                      ${bf.calOverrides.calamityEffect ? `<tr><td><strong style="color:var(--cal);">Calamity v${esc(VERSIONS.calamity)}</strong></td><td style="white-space:normal;">${highlightNumbersHtml(bf.calOverrides.calamityEffect)}</td></tr>` : ""}
                    </tbody>
                  </table>`
                : ""
            }
          </div>
        </div>
      `
      : "";

    const effectHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Exact Effect &amp; Mechanics</span></div>
        <div class="card overview-card">
          <p class="overview-lead">${highlightNumbersHtml(bf.effect)}</p>
          <div class="overview-grid">
            <div class="ov-row"><div class="ov-lbl">Quick Summary</div><div class="ov-val">${highlightNumbersHtml(bf.shortEffect)}</div></div>
            <div class="ov-row"><div class="ov-lbl">Duration</div><div class="ov-val">${highlightNumbersHtml(bf.duration)}</div></div>
            ${bf.element ? `<div class="ov-row"><div class="ov-lbl">Elemental Type</div><div class="ov-val"><span class="mod-pool-pill">${esc(bf.element)}</span></div></div>` : ""}
            ${bf.stacking ? `<div class="ov-row"><div class="ov-lbl">Stacking / Notes</div><div class="ov-val">${highlightNumbersHtml(bf.stacking)}</div></div>` : ""}
          </div>
        </div>
      </div>
    `;

    const immunities = (bf.bossImmunities || []).filter((bn) => bossByName.has(bn));
    const immHtml = immunities.length
      ? `
        <div class="section">
          <div class="section-head"><span class="section-title">Notable Boss Immunities (${immunities.length})</span></div>
          <div class="card">
            <div class="npc-chips">
              ${immunities
                .map((bn) => `<button type="button" class="ov-inline-chip" data-boss="${esc(bn)}"><span>${esc(bn)}</span><span class="boss-pill">IMMUNE</span></button>`)
                .join("")}
            </div>
          </div>
        </div>
      `
      : "";

    const renderSourceCards = (list, fText) => {
      const f = fText.trim().toLowerCase();
      const shown = f ? list.filter((it) => it.name.toLowerCase().includes(f)) : list;
      if (!shown.length) return '<div class="empty-note">No matching source items.</div>';
      return shown
        .map((it) => {
          const ra = itemRarityAttrs(it);
          return `
          <button type="button" class="used-card" data-open="${esc(it.name)}">
            <span class="sprite-box">${spriteHtml(it)}</span>
            <span class="row-main">
              <div class="row-title ${ra.cls}" ${ra.style}>${esc(it.name)} ${renderModBadge(it)}</div>
              <div class="used-meta">${esc(getQuickHint(it.name) || it.cat)}</div>
            </span>
            ${primaryStatChip(it)}
          </button>
        `;
        })
        .join("");
    };

    const sourcesHtml = `
      <div class="section">
        <div class="section-head">
          <span class="section-title">Items That ${isDebuff ? "Inflict" : "Grant"} ${esc(bf.name)} (${sources.length})</span>
          ${sources.length > 12 ? '<div class="used-controls"><input type="search" id="buffSrcFilterInput" class="used-filter" placeholder="Filter items..."></div>' : ""}
        </div>
        ${
          sources.length
            ? `<div class="used-grid" id="buffSrcGrid">${renderSourceCards(sources, "")}</div>`
            : '<div class="card"><div class="empty-note">Applied by world mechanics or enemies.</div></div>'
        }
      </div>
    `;

    el.detailBody.innerHTML = heroHtml + calBuffHtml + effectHtml + immHtml + sourcesHtml;
    el.detailBody.scrollTop = 0;

    const srcFilter = document.getElementById("buffSrcFilterInput");
    if (srcFilter) {
      srcFilter.addEventListener("input", (e) => {
        const grid = document.getElementById("buffSrcGrid");
        if (grid) grid.innerHTML = renderSourceCards(sources, e.target.value);
      });
    }
  }

  // Fishing & Crates Hub (17 pairs / 34 crates, 9 accessories, 9 poles, 7 baits, 49 quest fish)
  function renderFishingHub(bm) {
    const cratePairs = FISHING_GUIDE.cratePairs || [];
    const totalCrates = cratePairs.length * 2;
    const augVanilla = FISHING_GUIDE.augmentedVanillaCrates || [];
    const fishAccs = FISHING_GUIDE.fishingAccessories || [];
    const fishPoles = FISHING_GUIDE.fishingPoles || [];
    const fishBait = FISHING_GUIDE.bait || [];
    const biomeCatches = FISHING_GUIDE.biomeCatches || [];
    const gearCatches = FISHING_GUIDE.gearCatches || [];
    const anglerRework = FISHING_GUIDE.anglerRework || null;

    const heroHtml = `
      <div class="hero">
        <div class="hero-sprite biome-sprite">${spriteHtml(bm, bm.name, true)}</div>
        <div class="hero-info">
          <div class="hero-title-row">
            <h1 class="hero-name" style="color:var(--biome);">Fishing &amp; Crates Guide</h1>
            <span class="tag-badge biome">Reference Guide</span>
            <span class="mod-pill cal">v${esc(VERSIONS.calamity)}</span>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><span class="hero-stat-lbl">Crates</span><span class="hero-stat-val def">${totalCrates} (${cratePairs.length} pairs)</span></div>
            <div class="hero-stat"><span class="hero-stat-lbl">Quest Fish</span><span class="hero-stat-val tool">${questFishList.length}</span></div>
            <div class="hero-stat"><span class="hero-stat-lbl">Cal Accessories</span><span class="hero-stat-val">${fishAccs.length}</span></div>
            <div class="hero-stat"><span class="hero-stat-lbl">Cal Poles / Bait</span><span class="hero-stat-val">${fishPoles.length} / ${fishBait.length}</span></div>
            <button type="button" class="ov-inline-chip" data-npc="Angler" style="align-self:center;"><span style="color:var(--npc);">Angler NPC Guide →</span></button>
          </div>
        </div>
      </div>
    `;

    const itemLink = (name) => {
      const it = resolveItemByName(name) || byName.get(name);
      if (!it) return esc(name);
      const ra = itemRarityAttrs(it);
      return `<button type="button" class="tree-link ${ra.cls}" ${ra.style} data-open="${esc(it.name)}"><span class="sprite-box" style="width:24px;height:24px;">${spriteHtml(it)}</span><span>${esc(it.name)}</span></button>${renderModBadge(it)}`;
    };

    const factorsHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Fishing Power Formula &amp; Modifiers</span></div>
        <div class="card">
          <div class="overview-grid" style="border-top:none;">
            ${(FISHING_GUIDE.powerFactors || [])
              .map(
                (p) => `<div class="ov-row"><div class="ov-lbl">${esc(p.factor)}</div><div class="ov-val">${highlightNumbersHtml(p.effect)}</div></div>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;

    const cratesHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">All ${totalCrates} Fishing Crates (${cratePairs.length} Pre-HM ↔ Hardmode Pairs)</span></div>
        <div class="card">
          <table class="data-table">
            <thead><tr><th>Biome</th><th>Pre-Hardmode</th><th>Hardmode</th><th>Key Loot Highlights</th></tr></thead>
            <tbody>
              ${cratePairs
                .map((c) => {
                  const bmMatch = biomeByName.get(c.biome);
                  const bCell = bmMatch
                    ? `<button type="button" class="src-name-btn" style="color:var(--biome);" data-biome="${esc(bmMatch.name)}">${esc(c.biome)}</button>`
                    : esc(c.biome);
                  return `<tr>
                    <td>${bCell} ${renderModBadge(c)}</td>
                    <td>${itemLink(c.pre)}</td>
                    <td>${itemLink(c.hm)}</td>
                    <td style="white-space:normal;color:var(--muted);font-size:12px;">${esc(c.highlights)}</td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const augHtml = augVanilla.length
      ? `
        <div class="section">
          <div class="section-head"><span class="section-title" style="color:var(--cal);">Augmented Vanilla Crates (${augVanilla.length})</span></div>
          <div class="card cal-diff-card">
            <table class="data-table">
              <thead><tr><th>Vanilla Crates</th><th>Calamity Additions</th></tr></thead>
              <tbody>
                ${augVanilla
                  .map(
                    (a) => `<tr><td><strong>${esc(a.crates)}</strong></td><td style="white-space:normal;">${highlightNumbersHtml(a.additions)}</td></tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      `
      : "";

    const fishAccsHtml = fishAccs.length
      ? `
        <div class="section">
          <div class="section-head"><span class="section-title">Calamity Fishing Accessories (${fishAccs.length})</span></div>
          <div class="card">
            <table class="data-table">
              <thead><tr><th>Accessory</th><th>Tier</th><th>Source</th><th>Effect</th></tr></thead>
              <tbody>
                ${fishAccs
                  .map(
                    (a) => `<tr>
                    <td>${itemLink(a.name)}</td>
                    <td><span class="mod-pool-pill">${esc(a.tier || "—")}</span></td>
                    <td style="white-space:normal;color:var(--muted);font-size:12px;">${esc(a.source || "—")}</td>
                    <td style="white-space:normal;font-size:12px;">${highlightNumbersHtml(a.effect || "")}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      `
      : "";

    const polesBaitHtml =
      fishPoles.length || fishBait.length
        ? `
        <div class="section">
          <div class="section-head"><span class="section-title">Calamity Fishing Poles (${fishPoles.length}) &amp; Bait (${fishBait.length})</span></div>
          <div class="card">
            ${
              fishPoles.length
                ? `<div class="cond-lbl" style="margin-bottom:6px;">Fishing Poles</div>
                  <table class="data-table" style="margin-bottom:14px;">
                    <thead><tr><th>Pole</th><th>Power</th><th>Source</th><th>Effect</th></tr></thead>
                    <tbody>
                      ${fishPoles
                        .map(
                          (p) => `<tr>
                          <td>${itemLink(p.name)}</td>
                          <td class="rate-cell">${esc(p.power || "—")}</td>
                          <td style="white-space:normal;color:var(--muted);font-size:12px;">${esc(p.source || "—")}</td>
                          <td style="white-space:normal;font-size:12px;">${esc(p.effect || "")}</td>
                        </tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>`
                : ""
            }
            ${
              fishBait.length
                ? `<div class="cond-lbl" style="margin-bottom:6px;">Bait</div>
                  <table class="data-table">
                    <thead><tr><th>Bait</th><th>Power</th><th>Source / Bonus</th></tr></thead>
                    <tbody>
                      ${fishBait
                        .map(
                          (b) => `<tr>
                          <td>${itemLink(b.name)}</td>
                          <td class="rate-cell">${esc(b.power || "—")}</td>
                          <td style="white-space:normal;color:var(--muted);font-size:12px;">${esc(b.source || "")}</td>
                        </tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>`
                : ""
            }
          </div>
        </div>
      `
        : "";

    const catchesHtml =
      biomeCatches.length || gearCatches.length
        ? `
        <div class="section">
          <div class="section-head"><span class="section-title">Calamity Biome Fish (${biomeCatches.length}) &amp; Gear Catches (${gearCatches.length})</span></div>
          <div class="card">
            <div class="cond-grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr));">
              ${
                biomeCatches.length
                  ? `<div>
                      <div class="cond-lbl" style="margin-bottom:6px;">Biome Catches</div>
                      <table class="data-table">
                        <thead><tr><th>Catch</th><th>Biome</th><th>Use</th></tr></thead>
                        <tbody>${biomeCatches.map((c) => `<tr><td>${itemLink(c.name)}</td><td style="white-space:normal;font-size:12px;">${esc(c.biome)}</td><td style="white-space:normal;color:var(--muted);font-size:12px;">${esc(c.use || "")}</td></tr>`).join("")}</tbody>
                      </table>
                    </div>`
                  : ""
              }
              ${
                gearCatches.length
                  ? `<div>
                      <div class="cond-lbl" style="margin-bottom:6px;">Gear Catches</div>
                      <table class="data-table">
                        <thead><tr><th>Item</th><th>Biome</th><th>Type</th></tr></thead>
                        <tbody>${gearCatches.map((c) => `<tr><td>${itemLink(c.name)}</td><td style="white-space:normal;font-size:12px;">${esc(c.biome)}</td><td><span class="mod-pool-pill">${esc(c.type || "Gear")}</span></td></tr>`).join("")}</tbody>
                      </table>
                    </div>`
                  : ""
              }
            </div>
          </div>
        </div>
      `
        : "";

    const milestonesHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Angler Quest Milestones &amp; Calamity Rework</span></div>
        <div class="card">
          ${
            anglerRework?.changes?.length
              ? `<ul class="spawn-list" style="margin-bottom:10px;">${anglerRework.changes.map((c) => `<li>${highlightNumbersHtml(c)}</li>`).join("")}</ul>`
              : ""
          }
          <table class="data-table">
            <thead><tr><th>Milestone</th><th>Reward</th><th>Effect / Note</th></tr></thead>
            <tbody>
              ${(anglerRework?.milestones?.length ? anglerRework.milestones : FISHING_GUIDE.anglerMilestones || [])
                .map(
                  (m) => `<tr><td class="rate-cell">${esc(m.quests || m.quest || "—")}</td><td>${itemLink(m.reward || "")}</td><td style="white-space:normal;color:var(--muted);">${esc(m.note || "")}</td></tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const renderQuestFish = (fText) => {
      const f = fText.trim().toLowerCase();
      const shown = f
        ? questFishList.filter((it) => {
            const qfStr = it.qf ? `${it.qf.biome} ${it.qf.depth} ${it.qf.liquid}` : "";
            const hmHit =
              f === "hm" || ("hardmode".startsWith(f) && f.length >= 3)
                ? !!it.hm
                : f === "pre" || f === "pre-hm" || f === "prehm" || f === "pre-hardmode" || f === "prehardmode"
                ? !it.hm
                : false;
            return (
              it.name.toLowerCase().includes(f) ||
              qfStr.toLowerCase().includes(f) ||
              hmHit ||
              (it.src || []).join(" ").toLowerCase().includes(f)
            );
          })
        : questFishList;
      if (!shown.length) return '<div class="empty-note">No matching quest fish.</div>';
      return shown
        .map((it) => {
          const ra = itemRarityAttrs(it);
          const loc = it.qf
            ? `${it.qf.biome} · ${it.qf.depth}${it.qf.liquid && it.qf.liquid !== "Water" ? " · " + it.qf.liquid : ""}`
            : "Angler Daily Quest Fish";
          return `
          <button type="button" class="used-card" data-open="${esc(it.name)}">
            <span class="sprite-box">${spriteHtml(it)}</span>
            <span class="row-main">
              <div class="row-title ${ra.cls}" ${ra.style}>${esc(it.name)} ${renderModBadge(it)}${it.hm ? ' <span class="tag-badge hm">HM</span>' : ""}</div>
              <div class="used-meta">${esc(loc)}</div>
            </span>
          </button>
        `;
        })
        .join("");
    };

    const qfishHtml = `
      <div class="section">
        <div class="section-head">
          <span class="section-title">All Angler Quest Fish (${questFishList.length})</span>
          <div class="used-controls"><input type="search" id="questFishFilterInput" class="used-filter" placeholder="Filter quest fish..."></div>
        </div>
        <div class="used-grid" id="questFishGrid">${renderQuestFish("")}</div>
      </div>
    `;

    el.detailBody.innerHTML =
      (CD.renderRefSwitcherHtml ? CD.renderRefSwitcherHtml("fishing") : "") +
      heroHtml +
      factorsHtml +
      cratesHtml +
      augHtml +
      fishAccsHtml +
      polesBaitHtml +
      catchesHtml +
      milestonesHtml +
      qfishHtml;
    el.detailBody.scrollTop = 0;

    const qfInput = document.getElementById("questFishFilterInput");
    if (qfInput) {
      qfInput.addEventListener("input", (e) => {
        const grid = document.getElementById("questFishGrid");
        if (grid) grid.innerHTML = renderQuestFish(e.target.value);
      });
    }
  }

  // Biome detail view (32 biomes incl. Abyss 4 layers, 6 Arsenal Labs, 11 World Shrines)
  function renderBiomeDetail(bm) {
    destroyEmbedGraph();
    if (bm.isFishingHub) {
      renderFishingHub(bm);
      return;
    }
    const happy = biomeHappyNpcsMap.get(bm.name) || { love: [], like: [] };
    const drops = biomeDropsMap.get(bm.name) || [];
    const bosses = (bm.bosses || []).map((bn) => bossByName.get(bn)).filter(Boolean);

    const statChips = [];
    if (bm.pylon) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Pylon</span><span class="hero-stat-val def">${esc(bm.pylon)}</span></div>`);
    if (bm.biomeKey) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Biome Key</span><span class="hero-stat-val dmg">${esc(bm.biomeKey)}</span></div>`);
    if (bm.layers?.length) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Layers</span><span class="hero-stat-val" style="color:var(--accent);">${bm.layers.length}</span></div>`);
    if (bm.labs?.length) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Bio-center Labs</span><span class="hero-stat-val" style="color:var(--r-da);">${bm.labs.length}</span></div>`);
    if (bm.shrines?.length) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Shrines</span><span class="hero-stat-val" style="color:var(--gold);">${bm.shrines.length}</span></div>`);
    if (drops.length) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Biome Drops</span><span class="hero-stat-val">${drops.length}</span></div>`);

    const heroHtml = `
      <div class="hero">
        <div class="hero-sprite biome-sprite">${spriteHtml(bm, bm.name, true)}</div>
        <div class="hero-info">
          <div class="hero-title-row">
            <h1 class="hero-name" style="color:var(--biome);">${esc(bm.name)}</h1>
            ${renderModBadge(bm)}
            <span class="tag-badge biome">${esc(bm.tier)}</span>
            ${renderProgBadge(bm.hm)}
          </div>
          ${statChips.length ? `<div class="hero-stats">${statChips.join("")}</div>` : ""}
        </div>
      </div>
    `;

    const itemChip = (name) => {
      const it = resolveItemByName(name) || byName.get(name);
      if (!it) return `<span class="ov-inline-chip">${esc(name)}</span>`;
      const ra = itemRarityAttrs(it);
      return `<button type="button" class="ov-inline-chip" data-open="${esc(it.name)}"><span class="sprite-box" style="width:20px;height:20px;">${spriteHtml(it)}</span><span class="${ra.cls}" ${ra.style}>${esc(it.name)}</span></button>`;
    };

    const overviewRows = [];
    if (bm.pylon) overviewRows.push(`<div class="ov-row"><div class="ov-lbl">Pylon</div><div class="ov-val">${itemChip(bm.pylon)}</div></div>`);
    if (bm.biomeKey) {
      overviewRows.push(
        `<div class="ov-row"><div class="ov-lbl">Biome Chest</div><div class="ov-val">${itemChip(bm.biomeKey)}${bm.biomeWeapon ? `<span style="color:var(--muted);">→</span>${itemChip(bm.biomeWeapon)}` : ""}</div></div>`
      );
    }
    if (bm.ores?.length) {
      overviewRows.push(`<div class="ov-row"><div class="ov-lbl">Ores &amp; Resources</div><div class="ov-val">${bm.ores.map(itemChip).join("")}</div></div>`);
    }
    if (bm.blocks?.length) {
      overviewRows.push(`<div class="ov-row"><div class="ov-lbl">Signature Blocks</div><div class="ov-val">${bm.blocks.map(itemChip).join("")}</div></div>`);
    }
    if (bm.chests?.length) {
      overviewRows.push(
        `<div class="ov-row"><div class="ov-lbl">Chests &amp; Loot</div><div class="ov-val" style="flex-direction:column;align-items:flex-start;gap:4px;">${bm.chests.map((c) => `<div>• ${esc(c)}</div>`).join("")}</div></div>`
      );
    }

    const overviewHtml = `
      <div class="section">
        <div class="section-head">
          <span class="section-title">Biome Overview &amp; Key Loot</span>
          ${bm.name === "Aether (Shimmer)" ? '<button type="button" class="text-btn" data-ref-guide="shimmer" style="color:var(--shimmer);">Open Shimmer Encyclopedia →</button>' : bm.name === "Abyss" || bm.labs?.length ? '<button type="button" class="text-btn" data-ref-guide="arsenal-abyss" style="color:var(--r-da);">Arsenal &amp; Abyss Survival Guide →</button>' : ""}
        </div>
        <div class="card overview-card">
          ${bm.notes ? `<p class="overview-lead">${highlightNumbersHtml(bm.notes)}</p>` : ""}
          ${overviewRows.length ? `<div class="overview-grid">${overviewRows.join("")}</div>` : ""}
        </div>
      </div>
    `;

    // Abyss 4-layer survival cards (.abyss-layer-card)
    const layersHtml = bm.layers?.length
      ? `
        <div class="section">
          <div class="section-head"><span class="section-title">Abyss Depth Layers (${bm.layers.length} Layers)</span></div>
          <div class="cond-grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr));">
            ${bm.layers
              .map(
                (l) => `
              <div class="card abyss-layer-card">
                <div class="card-head">
                  <div class="card-title">Layer ${esc(String(l.layer || ""))} — ${esc(l.name)}</div>
                  <span class="mod-pool-pill">${esc(l.tier || "")}</span>
                </div>
                <div class="overview-grid" style="border-top:none;font-size:12px;">
                  ${l.tiles ? `<div class="ov-row"><div class="ov-lbl">Tiles</div><div class="ov-val">${esc(l.tiles)}</div></div>` : ""}
                  ${l.lightReqText ? `<div class="ov-row"><div class="ov-lbl">Light Req</div><div class="ov-val" style="color:var(--gold);">${esc(l.lightReqText)}</div></div>` : ""}
                  ${l.breathLoss ? `<div class="ov-row"><div class="ov-lbl">Breath Loss</div><div class="ov-val" style="color:var(--cal);">${esc(l.breathLoss)}${l.drowningDps ? ` · Drown ${esc(l.drowningDps)}` : ""}</div></div>` : ""}
                  ${l.defLoss ? `<div class="ov-row"><div class="ov-lbl">DEF Penalty</div><div class="ov-val">${esc(l.defLoss)}${l.defLossProtected ? ` <span style="color:var(--buff);">${esc(l.defLossProtected)}</span>` : ""}</div></div>` : ""}
                  ${l.bleedStatus ? `<div class="ov-row"><div class="ov-lbl">Regen</div><div class="ov-val">${esc(l.bleedStatus)}</div></div>` : ""}
                  ${l.hazards ? `<div class="ov-row"><div class="ov-lbl">Hazards</div><div class="ov-val">${esc(l.hazards)}</div></div>` : ""}
                </div>
                ${l.loot?.length ? `<div style="margin-top:8px;"><div class="cond-lbl" style="margin-bottom:4px;">Notable Loot &amp; Enemies</div><div class="npc-chips">${l.loot.map(itemChip).join("")}</div></div>` : ""}
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `
      : "";

    // Arsenal Labs (6 Bio-center Labs, 5 Schematics, 8,200 Power Cells)
    const labsHtml = bm.labs?.length
      ? (() => {
          const totalCells = bm.labs.reduce((acc, l) => acc + (Number(l.cells) || 0), 0);
          return `
            <div class="section">
              <div class="section-head"><span class="section-title" style="color:var(--r-da);">Bio-center Labs (${bm.labs.length} Labs · ${totalCells.toLocaleString()} Total Power Cells)</span></div>
              <div class="card">
                <table class="data-table">
                  <thead><tr><th>Lab</th><th>Location</th><th>Schematic / Log</th><th>Power Cells</th><th>Unlocks / Key Loot</th></tr></thead>
                  <tbody>
                    ${bm.labs
                      .map(
                        (lab) => `<tr>
                        <td><strong>${esc(lab.name || lab.biome)}</strong><div style="font-size:11px;color:var(--muted);">${esc(lab.block || "")}${lab.seeker ? ` · ${esc(lab.seeker)}` : ""}</div></td>
                        <td style="white-space:normal;font-size:12px;">${esc(lab.location || "")}</td>
                        <td style="white-space:normal;font-size:12px;">${lab.schematic ? `<div style="color:var(--r-da);">${esc(lab.schematic)}</div>` : '<span style="color:var(--muted);">None</span>'}${lab.log ? `<div style="font-size:11px;color:var(--muted);">${esc(lab.log)}</div>` : ""}</td>
                        <td class="rate-cell">${lab.cells ? Number(lab.cells).toLocaleString() : "—"}</td>
                        <td style="white-space:normal;font-size:12px;">${lab.unlocks ? `<div style="color:var(--gold);font-weight:700;">${esc(lab.unlocks)}</div>` : ""}<div style="color:var(--muted);">${esc(lab.treasure || (lab.uniqueLoot || []).join(", "))}</div></td>
                      </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            </div>
          `;
        })()
      : "";

    // World Shrines (11 Dedicated Shrines)
    const shrinesHtml = bm.shrines?.length
      ? `
        <div class="section">
          <div class="section-head"><span class="section-title" style="color:var(--gold);">World Shrines (${bm.shrines.length} Dedicated Shrines)</span></div>
          <div class="card">
            <table class="data-table">
              <thead><tr><th>#</th><th>Biome</th><th>Chest / Container</th><th>Unique Item</th><th>Additional Loot / Notes</th></tr></thead>
              <tbody>
                ${bm.shrines
                  .map(
                    (sh, i) => `<tr>
                    <td class="rate-cell">${esc(String(sh.id || i + 1))}</td>
                    <td><strong>${esc(sh.biome)}</strong></td>
                    <td style="white-space:normal;font-size:12px;">${esc(sh.chest || "—")}</td>
                    <td>${itemChip(sh.unique || sh.item || "—")}</td>
                    <td style="white-space:normal;color:var(--muted);font-size:12px;">${esc(sh.extra || sh.note || "")}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      `
      : "";

    const happyHtml =
      happy.love.length || happy.like.length
        ? `
          <div class="section">
            <div class="section-head"><span class="section-title">Happy Town NPCs (Pylon Housing)</span></div>
            <div class="card">
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${
                  happy.love.length
                    ? `<div class="pref-row"><span class="pref-tier love">Loves</span>${happy.love.map((n) => `<button type="button" class="ov-inline-chip" data-npc="${esc(n.name)}" style="color:var(--npc);">${esc(n.name)}</button>`).join("")}</div>`
                    : ""
                }
                ${
                  happy.like.length
                    ? `<div class="pref-row"><span class="pref-tier like">Likes</span>${happy.like.map((n) => `<button type="button" class="ov-inline-chip" data-npc="${esc(n.name)}" style="color:var(--npc);">${esc(n.name)}</button>`).join("")}</div>`
                    : ""
                }
              </div>
            </div>
          </div>
        `
        : "";

    const fishingHtml =
      bm.crates?.length || bm.catches?.length
        ? `
          <div class="section">
            <div class="section-head">
              <span class="section-title">Fishing &amp; Crates</span>
              <button type="button" class="text-btn" data-ref-guide="fishing">Full Fishing &amp; Crates Guide →</button>
            </div>
            <div class="card">
              <div class="overview-grid" style="border-top:none;">
                ${bm.crates?.length ? `<div class="ov-row"><div class="ov-lbl">Biome Crates</div><div class="ov-val">${bm.crates.map(itemChip).join("")}</div></div>` : ""}
                ${bm.catches?.length ? `<div class="ov-row"><div class="ov-lbl">Notable Catches</div><div class="ov-val">${bm.catches.map(itemChip).join("")}</div></div>` : ""}
              </div>
            </div>
          </div>
        `
        : "";

    const bossesHtml = bosses.length
      ? `
        <div class="section">
          <div class="section-head"><span class="section-title">Biome Bosses (${bosses.length})</span></div>
          <div class="card">
            <div class="ing-list">
              ${bosses
                .map(
                  (b) => `
                <button type="button" class="ing-row" data-boss="${esc(b.name)}">
                  <span class="ing-left">
                    <span class="sprite-box">${spriteHtml(b)}</span>
                    <span class="ing-name" style="color:var(--boss);">${esc(b.name)}</span>
                    ${renderModBadge(b)}
                    <span class="boss-pill">${esc(b.tier)}</span>
                  </span>
                  <span class="ing-hint">${b.hp ? `${esc(b.hp.split(" / ")[0])} HP` : esc(b.tier)}</span>
                </button>
              `
                )
                .join("")}
            </div>
          </div>
        </div>
      `
      : "";

    const renderDropRows = (list, fText) => {
      const f = fText.trim().toLowerCase();
      const shown = f
        ? list.filter((d) => d.item.name.toLowerCase().includes(f) || (d.src && d.src.toLowerCase().includes(f)))
        : list;
      if (!shown.length) return '<tr><td colspan="5" class="empty-note">No matching biome drops.</td></tr>';
      return shown
        .map((d) => {
          const bMatch = d.src ? bossByAlias.get(d.src.toLowerCase()) : null;
          const enMatch = !bMatch && d.src ? resolveEnemyByName(d.src) : null;
          const ra = itemRarityAttrs(d.item);
          const srcCell = bMatch
            ? `<button type="button" class="src-name-btn" data-boss="${esc(bMatch.name)}">${esc(d.src)}</button> <span class="boss-pill">BOSS</span>`
            : enMatch
            ? `<button type="button" class="src-name-btn" style="color:var(--enemy);" data-enemy="${esc(enMatch.name)}">${esc(d.src)}</button>`
            : esc(d.src || bm.name);
          return `<tr>
            <td><button type="button" class="tree-link ${ra.cls}" ${ra.style} data-open="${esc(d.item.name)}"><span class="sprite-box">${spriteHtml(d.item)}</span><span>${esc(d.item.name)}</span></button>${renderModBadge(d.item)}${d.note ? `<span class="note-inline">${esc(d.note)}</span>` : ""}</td>
            <td>${srcCell}</td>
            <td>${primaryStatChip(d.item) || "—"}</td>
            <td class="rate-cell">${esc(d.rate || "—")}</td>
            <td>${esc(d.qty || "1")}</td>
          </tr>`;
        })
        .join("");
    };

    const dropsHtml = drops.length
      ? `
        <div class="section">
          <div class="section-head">
            <span class="section-title">Biome Enemy Drops (${drops.length})</span>
            ${drops.length > 12 ? '<div class="used-controls"><input type="search" id="biomeDropFilterInput" class="used-filter" placeholder="Filter drop or enemy..."></div>' : ""}
          </div>
          <div class="card">
            <table class="data-table"><thead><tr><th>Item</th><th>Dropped By</th><th>Stat</th><th>Rate</th><th>Qty</th></tr></thead><tbody id="biomeDropBody">${renderDropRows(drops, "")}</tbody></table>
          </div>
        </div>
      `
      : "";

    el.detailBody.innerHTML =
      heroHtml + overviewHtml + layersHtml + labsHtml + shrinesHtml + happyHtml + fishingHtml + bossesHtml + dropsHtml;
    el.detailBody.scrollTop = 0;

    const dropInput = document.getElementById("biomeDropFilterInput");
    if (dropInput) {
      dropInput.addEventListener("input", (e) => {
        const tbody = document.getElementById("biomeDropBody");
        if (tbody) tbody.innerHTML = renderDropRows(drops, e.target.value);
      });
    }
  }

  // Enemy / Bestiary detail view (525 entries)
  function renderEnemyDetail(en) {
    destroyEmbedGraph();
    const drops = enemyDropsMap.get(en.name) || [];
    const isCritter = en.kind === "Critter";
    const isMiniBoss = en.kind === "Mini-Boss";
    const statChips = [];
    if (en.hp) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">HP</span><span class="hero-stat-val hp">${esc(en.hp)}</span></div>`);
    if (en.dmg && en.dmg !== "0") statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Damage</span><span class="hero-stat-val dmg">${esc(en.dmg)}</span></div>`);
    if (en.def && en.def !== "0") statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Defense</span><span class="hero-stat-val def">${esc(en.def)}</span></div>`);
    if (en.dr) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">DR %</span><span class="hero-stat-val" style="color:var(--cal);">${esc(en.dr)}</span></div>`);
    if (en.kb && en.kb !== "0%") statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">KB Resist</span><span class="hero-stat-val">${esc(en.kb)}</span></div>`);
    if (en.bait) statChips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Bait Power</span><span class="hero-stat-val tool">${esc(en.bait)}</span></div>`);

    const titleColor = isCritter ? "var(--npc)" : isMiniBoss ? "var(--boss)" : "var(--enemy)";
    const spriteCls = isCritter ? "hero-sprite npc-sprite" : isMiniBoss ? "hero-sprite boss-sprite" : "hero-sprite enemy-sprite";
    const tagCls = isCritter ? "tag-badge npc" : isMiniBoss ? "tag-badge boss" : "tag-badge enemy";

    const heroHtml = `
      <div class="hero">
        <div class="${spriteCls}">${spriteHtml(en, en.name, true)}</div>
        <div class="hero-info">
          <div class="hero-title-row">
            <h1 class="hero-name" style="color:${titleColor};">${esc(en.name)}</h1>
            ${renderModBadge(en)}
            <span class="${tagCls}">${esc(en.kind || "Enemy")}</span>
            ${renderProgBadge(en.hm)}
          </div>
          <div class="hero-stats">${statChips.join("")}</div>
        </div>
      </div>
    `;

    const evMatch = en.env ? findEventForEnv(en.env) : null;
    const bmMatch = !evMatch && en.env ? findBiomeForEnv(en.env) : null;
    const locValHtml = evMatch
      ? `<button type="button" class="src-name-btn" style="color:var(--event);" data-event="${esc(evMatch.name)}">${esc(en.env)} →</button>`
      : bmMatch
      ? `<button type="button" class="src-name-btn" style="color:var(--biome);" data-biome="${esc(bmMatch.name)}">${esc(en.env)} →</button>`
      : esc(en.env || "Various");

    const bannerItem = en.banner ? byName.get(en.banner) : null;
    const bannerRowHtml = bannerItem
      ? `<div style="margin-top:10px;"><button type="button" class="ing-row" data-open="${esc(bannerItem.name)}"><span class="ing-left"><span class="sprite-box">${spriteHtml(bannerItem)}</span><span class="ing-name ${itemRarityAttrs(bannerItem).cls}" ${itemRarityAttrs(bannerItem).style}>${esc(bannerItem.name)}</span></span><span class="ing-hint">50 kills · +50% DMG / -25% DMG taken vs ${esc(en.name)}</span></button></div>`
      : "";

    const critterItemObj = en.critterItem ? byName.get(en.critterItem) : null;
    const critterRowHtml = critterItemObj
      ? `<div style="margin-top:10px;"><button type="button" class="ing-row" data-open="${esc(critterItemObj.name)}"><span class="ing-left"><span class="sprite-box">${spriteHtml(critterItemObj)}</span><span class="ing-name ${itemRarityAttrs(critterItemObj).cls}" ${itemRarityAttrs(critterItemObj).style}>${esc(critterItemObj.name)}</span></span><span class="ing-hint">Catch with Bug Net${critterItemObj.sell ? ` · Sells for ${critterItemObj.sell}` : ""}</span></button></div>`
      : "";

    const whereHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Where to Find &amp; Spawn Info</span></div>
        <div class="card">
          <div class="cond-grid" style="margin-bottom:${en.note || bannerRowHtml || critterRowHtml ? "10px" : "0"};">
            <div class="cond-box"><div class="cond-lbl">Biome / Event</div><div class="cond-val">${locValHtml}</div></div>
            <div class="cond-box"><div class="cond-lbl">Progression</div><div class="cond-val">${progLabel(en.hm)}</div></div>
          </div>
          ${en.note ? `<ul class="spawn-list"><li>${highlightNumbersHtml(en.note)}</li></ul>` : ""}
          ${bannerRowHtml}
          ${critterRowHtml}
        </div>
      </div>
    `;

    const dropsHtml = !drops.length
      ? ""
      : `
      <div class="section">
        <div class="section-head"><span class="section-title">Drops (${drops.length})</span></div>
        <div class="card">
          <table class="data-table"><thead><tr><th>Item</th><th>Stat</th><th>Rate</th><th>Qty</th></tr></thead><tbody>
            ${drops
              .map((d) => {
                const ra = itemRarityAttrs(d.item);
                return `<tr>
                <td><button type="button" class="tree-link ${ra.cls}" ${ra.style} data-open="${esc(d.item.name)}"><span class="sprite-box">${spriteHtml(d.item)}</span><span>${esc(d.item.name)}</span></button>${renderModBadge(d.item)}${d.mode ? ` <span class="tag-badge ${d.mode.toLowerCase()}">${esc(d.mode)}</span>` : ""}${d.note ? `<span class="note-inline">${esc(d.note)}</span>` : ""}</td>
                <td>${primaryStatChip(d.item) || "—"}</td>
                <td class="rate-cell">${esc(d.rate)}</td>
                <td>${esc(d.qty)}</td>
              </tr>`;
              })
              .join("")}
          </tbody></table>
        </div>
      </div>
    `;

    const enemyResHtml = (en.dr ? `<div class="section"><div class="section-head"><span class="section-title">Calamity Damage Reduction</span></div><div class="card"><strong>DR:</strong> ${esc(en.dr)}</div></div>` : "") + renderResistancesHtml(en);
    el.detailBody.innerHTML = heroHtml + `<div id="enemyBestiaryLazySlot"></div>` + whereHtml + enemyResHtml + dropsHtml;
    el.detailBody.scrollTop = 0;

    if (typeof CD.loadChunk === "function") {
      const targetEn = en.name;
      CD.loadChunk("lore-dialogue", "loreDialogue").then((ld) => {
        const slot = document.getElementById("enemyBestiaryLazySlot");
        if (!slot || !ld || state.selected?.kind !== "enemy" || state.selected?.data?.name !== targetEn) return;
        const flavor = ld.bestiaryFlavor?.[targetEn];
        if (!flavor) return;
        slot.innerHTML = `<div class="section"><div class="section-head"><span class="section-title">Bestiary Entry</span></div><div class="card" style="font-style:italic;font-size:13px;line-height:1.5;">${esc(flavor)}</div></div>`;
      }).catch(() => {});
    }
  }

  // Wings, Tracers, Hooks & Mounts Comparison Table
  function renderMobilityPage(opts = {}) {
    destroyEmbedGraph();
    let activeTab = ["wings", "hooks", "mounts"].includes(opts.tab) ? opts.tab : "wings";
    let filterText = opts.q || "";
    let sortKey = activeTab === "wings" ? "height" : activeTab === "hooks" ? "reach" : "speed";
    let sortDir = -1;

    const wings = MOBILITY.wings || [];
    const hooks = MOBILITY.hooks || [];
    const mounts = MOBILITY.mounts || [];
    const heroItem = byName.get("Seraph Tracers") || byName.get("Celestial Starboard");

    const topPicks = {
      wings: [
        { stage: "Pre-HM", item: "Skyline Wings", stat: "1.33s · 60.5 tiles", note: "Crafted Pre-HM Calamity wings (Aerialite + Feathers)." },
        { stage: "Post-Moon Lord", item: "Moon Walkers", stat: "2.67s · 170.5 tiles · +24% Run", note: "Wing-Boot Tracer hybrid (formerly Celestial Tracers)." },
        { stage: "Post-DoG", item: "Void Striders", stat: "3.33s · 229.5 tiles · +36% Run", note: "Upgraded Tracer boots (formerly Elysian Tracers)." },
        { stage: "Endgame BiS", item: "Seraph Tracers", stat: "4.17s · 308 tiles · +50% Run", note: "Ultimate Auric Wing-Boot hybrid. Note: Soaring Insignia nerfed to +33% flight time!" },
      ],
      hooks: [
        { stage: "Pre-HM", item: "Ivy Whip", stat: "24.4 tiles · 3 hooks", note: "Easy early craft; Web Slinger has 8 hooks." },
        { stage: "Early HM", item: "Hook of Dissonance", stat: "30 tiles · Instant Teleport", note: "Best boss-dodging grapple (Queen Slime)." },
        { stage: "Utility / Builder", item: "Static Hook", stat: "37.5 tiles · Longest Reach", note: "Winch Up/Down and freeze anywhere in midair." },
        { stage: "Endgame BiS", item: "Lunar Hook", stat: "34.4 tiles · 4 hooks · Vel 18", note: "Fastest 4-hook grapple in the game." },
      ],
      mounts: [
        { stage: "Pre-HM", item: "Slimy Saddle", stat: "Fast Fall + Boss Bounce", note: "Essential for rapid vertical dodging (King Slime)." },
        { stage: "Early HM", item: "Gelatinous Pillion", stat: "41 mph · Short Flight + Bounce", note: "Upgraded Slimy Saddle with wing flight (Queen Slime)." },
        { stage: "Infinite Flight", item: "Witch's Broom", stat: "46 mph · Infinite Flight", note: "Fits through doors & works in water (Expert Mourning Wood)." },
        { stage: "Endgame", item: "Exo Box", stat: "Precision Omnidirectional Flight", note: "Draedon's Exo Mechs endgame mount." },
      ],
    };

    const heroHtml = `
      <div class="hero">
        <div class="hero-sprite">${heroItem ? spriteHtml(heroItem, heroItem.name, true) : '<span style="font-size:24px;color:var(--accent);">✦</span>'}</div>
        <div class="hero-info">
          <div class="hero-title-row">
            <h1 class="hero-name" style="color:var(--accent);">Wings, Tracers, Hooks &amp; Mounts</h1>
            <span class="tag-badge">Mobility Reference</span>
            <span class="mod-pill cal">v${esc(VERSIONS.calamity)}</span>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><span class="hero-stat-lbl">Wings / Tracers</span><span class="hero-stat-val def">${wings.length}</span></div>
            <div class="hero-stat"><span class="hero-stat-lbl">Hooks</span><span class="hero-stat-val tool">${hooks.length}</span></div>
            <div class="hero-stat"><span class="hero-stat-lbl">Mounts</span><span class="hero-stat-val dmg">${mounts.length}</span></div>
            <div class="hero-stat"><span class="hero-stat-lbl">Soaring Insignia</span><span class="hero-stat-val" style="color:var(--cal);">+33% flight (nerfed)</span></div>
          </div>
        </div>
      </div>
    `;

    const parseNumericSort = (v) => {
      if (typeof v === "number") return v;
      if (typeof v === "string") {
        const m = v.match(/-?\d+(?:\.\d+)?/);
        return m ? Number(m[0]) : 0;
      }
      return 0;
    };

    const renderBody = () => {
      const picks = topPicks[activeTab] || [];
      const picksHtml = `
        <div class="section">
          <div class="section-head"><span class="section-title">Top ${activeTab === "wings" ? "Wings &amp; Tracers" : activeTab === "hooks" ? "Grappling Hooks" : "Mounts"} by Progression</span></div>
          <div class="mod-bis-grid">
            ${picks
              .map((p) => {
                const it = resolveItemByName(p.item) || byName.get(p.item);
                const ra = it ? itemRarityAttrs(it) : { cls: "", style: "" };
                return `
                  <button type="button" class="mod-bis-card" data-open="${esc(it ? it.name : p.item)}">
                    <div class="mod-bis-head">
                      <span class="mod-bis-cls" style="color:var(--accent);">${esc(p.stage)}</span>
                    </div>
                    <div class="mod-bis-best" style="display:flex;align-items:center;gap:8px;font-size:15px;">
                      <span class="sprite-box" style="width:26px;height:26px;">${spriteHtml(it, p.item)}</span>
                      <span class="${ra.cls}" ${ra.style}>${esc(p.item)}</span>
                    </div>
                    <div class="mod-bis-sum">${esc(p.stat)}</div>
                    <div class="mod-bis-note">${esc(p.note)}</div>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      `;

      const f = filterText.trim().toLowerCase();
      const rawList = activeTab === "wings" ? wings : activeTab === "hooks" ? hooks : mounts;
      const filtered = rawList.filter((x) => {
        if (!f) return true;
        return (
          x.name.toLowerCase().includes(f) ||
          (x.tier && x.tier.toLowerCase().includes(f)) ||
          (x.kind && x.kind.toLowerCase().includes(f)) ||
          (x.special && x.special.toLowerCase().includes(f)) ||
          (x.calNote && x.calNote.toLowerCase().includes(f)) ||
          (x.flight && x.flight.toLowerCase().includes(f)) ||
          (x.mode && x.mode.toLowerCase().includes(f))
        );
      });

      const sorted = [...filtered].sort((a, b) => {
        if (sortKey === "name") return sortDir * a.name.localeCompare(b.name);
        const av = parseNumericSort(a[sortKey]);
        const bv = parseNumericSort(b[sortKey]);
        if (av !== bv) return sortDir * (av - bv);
        return a.name.localeCompare(b.name);
      });

      const thBtn = (key, label) => {
        const act = sortKey === key;
        const arrow = act ? (sortDir < 0 ? "↓" : "↑") : "↕";
        return `<button type="button" class="th-sort ${act ? "active" : ""}" data-msort="${key}">${label}<span>${arrow}</span></button>`;
      };

      let theadHtml = "";
      let rowsHtml = "";
      if (activeTab === "wings") {
        theadHtml = `<tr><th>${thBtn("name", "Wing / Tracer")}</th><th>Type / Tier</th><th>${thBtn("time", "Flight")}</th><th>${thBtn("height", "Height")}</th><th>${thBtn("hSpeed", "H-Speed / Accel")}</th><th>Hover / Special &amp; Calamity Notes</th></tr>`;
        rowsHtml = sorted.length
          ? sorted
              .map((w) => {
                const it = resolveItemByName(w.name) || byName.get(w.name);
                const ra = it ? itemRarityAttrs(it) : { cls: "", style: "" };
                const hSpdStr = typeof w.hSpeed === "number" ? `${w.hSpeed} mph` : esc(w.hSpeed || "—");
                const extras = [];
                if (w.runSpeed) extras.push(`<span class="mod-pill cal">Run ${esc(w.runSpeed)}</span>`);
                if (w.hAccel) extras.push(`<span class="mod-pool-pill">Accel ${esc(String(w.hAccel))}</span>`);
                return `<tr>
                  <td>${it ? `<button type="button" class="tree-link ${ra.cls}" ${ra.style} data-open="${esc(it.name)}"><span class="sprite-box" style="width:26px;height:26px;">${spriteHtml(it)}</span><span>${esc(w.name)}</span></button>` : `<strong>${esc(w.name)}</strong>`} ${renderModBadge(w)}</td>
                  <td>${w.kind ? `<span class="mod-pool-pill">${esc(w.kind)}</span> ` : ""}<span class="mod-pool-pill">${esc(w.tier)}</span></td>
                  <td class="rate-cell">${w.time}s</td>
                  <td class="mod-pos">${w.height} tiles</td>
                  <td style="font-family:var(--mono);font-weight:700;">${hSpdStr}${extras.length ? `<div style="margin-top:2px;">${extras.join(" ")}</div>` : ""}</td>
                  <td style="white-space:normal;color:var(--muted);font-size:12px;">${w.hover ? '<span class="mob-badge-inf" style="margin-right:5px;">Hover</span>' : ""}${esc(w.special || "")}${w.calNote ? `<div style="color:var(--cal);margin-top:2px;">${esc(w.calNote)}</div>` : ""}</td>
                </tr>`;
              })
              .join("")
          : '<tr><td colspan="6" class="empty-note">No matching wings or tracers.</td></tr>';
      } else if (activeTab === "hooks") {
        theadHtml = `<tr><th>${thBtn("name", "Hook")}</th><th>Tier</th><th>${thBtn("reach", "Reach")}</th><th>${thBtn("hooks", "Hooks")}</th><th>${thBtn("vel", "Velocity")}</th><th>Mode &amp; Special</th></tr>`;
        rowsHtml = sorted.length
          ? sorted
              .map((h) => {
                const it = resolveItemByName(h.name) || byName.get(h.name);
                const ra = it ? itemRarityAttrs(it) : { cls: "", style: "" };
                return `<tr>
                  <td>${it ? `<button type="button" class="tree-link ${ra.cls}" ${ra.style} data-open="${esc(it.name)}"><span class="sprite-box" style="width:26px;height:26px;">${spriteHtml(it)}</span><span>${esc(h.name)}</span></button>` : `<strong>${esc(h.name)}</strong>`} ${renderModBadge(h)}</td>
                  <td><span class="mod-pool-pill">${esc(h.tier)}</span></td>
                  <td class="mod-pos">${h.reach} tiles</td>
                  <td class="rate-cell">${h.hooks}×</td>
                  <td style="font-family:var(--mono);font-weight:700;">${h.vel}</td>
                  <td style="white-space:normal;color:var(--muted);font-size:12px;"><span class="mod-pool-pill" style="margin-right:5px;">${esc(h.mode)}</span>${esc(h.special || "")}</td>
                </tr>`;
              })
              .join("")
          : '<tr><td colspan="6" class="empty-note">No matching hooks.</td></tr>';
      } else {
        theadHtml = `<tr><th>${thBtn("name", "Mount Item")}</th><th>Tier</th><th>${thBtn("speed", "Top Speed")}</th><th>Flight / Swim</th><th>Special &amp; Notes</th></tr>`;
        rowsHtml = sorted.length
          ? sorted
              .map((m) => {
                const it = resolveItemByName(m.name) || byName.get(m.name);
                const ra = it ? itemRarityAttrs(it) : { cls: "", style: "" };
                const flightBadge =
                  m.flight === "Infinite"
                    ? '<span class="mob-badge-inf">Infinite Flight</span>'
                    : m.flight === "None"
                    ? '<span class="mod-zero">Ground</span>'
                    : `<span class="mod-pool-pill">${esc(m.flight || "—")}</span>`;
                return `<tr>
                  <td>${it ? `<button type="button" class="tree-link ${ra.cls}" ${ra.style} data-open="${esc(it.name)}"><span class="sprite-box" style="width:26px;height:26px;">${spriteHtml(it)}</span><span>${esc(m.name)}</span></button>` : `<strong>${esc(m.name)}</strong>`} ${renderModBadge(m)}</td>
                  <td><span class="mod-pool-pill">${esc(m.tier)}</span></td>
                  <td class="mod-pos">${m.speed ? `${esc(String(m.speed))} mph` : "—"}</td>
                  <td>${flightBadge}</td>
                  <td style="white-space:normal;color:var(--muted);font-size:12px;">${esc(m.special || "")}</td>
                </tr>`;
              })
              .join("")
          : '<tr><td colspan="5" class="empty-note">No matching mounts.</td></tr>';
      }

      const tableHtml = `
        <div class="section">
          <div class="section-head">
            <span class="section-title">Comparison Table (${sorted.length})</span>
            <div class="used-controls">
              <input type="search" id="mobFilterInput" class="used-filter" value="${esc(filterText)}" placeholder="Filter name, tier, tracer, hover...">
            </div>
          </div>
          <div class="card">
            <div class="mod-toolbar">
              <div class="subtabs" id="mobTabs" role="tablist">
                <button type="button" role="tab" aria-selected="${activeTab === "wings"}" class="subtab ${activeTab === "wings" ? "active" : ""}" data-mobtab="wings">Wings &amp; Tracers (${wings.length})</button>
                <button type="button" role="tab" aria-selected="${activeTab === "hooks"}" class="subtab ${activeTab === "hooks" ? "active" : ""}" data-mobtab="hooks">Hooks (${hooks.length})</button>
                <button type="button" role="tab" aria-selected="${activeTab === "mounts"}" class="subtab ${activeTab === "mounts" ? "active" : ""}" data-mobtab="mounts">Mounts (${mounts.length})</button>
              </div>
            </div>
            <table class="data-table">
              <thead>${theadHtml}</thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>
      `;

      el.detailBody.innerHTML =
        (CD.renderRefSwitcherHtml ? CD.renderRefSwitcherHtml("mobility") : "") + heroHtml + picksHtml + tableHtml;

      const tabsEl = document.getElementById("mobTabs");
      if (tabsEl) {
        tabsEl.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-mobtab]");
          if (!btn) return;
          activeTab = btn.dataset.mobtab;
          sortKey = activeTab === "wings" ? "height" : activeTab === "hooks" ? "reach" : "speed";
          sortDir = -1;
          filterText = "";
          history.replaceState(null, "", `#ref=mobility&tab=${encodeURIComponent(activeTab)}`);
          renderBody();
        });
      }

      const fInput = document.getElementById("mobFilterInput");
      if (fInput) {
        fInput.addEventListener("input", (e) => {
          filterText = e.target.value;
          const pos = e.target.selectionStart;
          renderBody();
          const nextInput = document.getElementById("mobFilterInput");
          if (nextInput) {
            nextInput.focus();
            if (pos !== null) nextInput.setSelectionRange(pos, pos);
          }
        });
      }

      for (const btn of el.detailBody.querySelectorAll("[data-msort]")) {
        btn.addEventListener("click", () => {
          const k = btn.dataset.msort;
          if (sortKey === k) sortDir *= -1;
          else {
            sortKey = k;
            sortDir = k === "name" ? 1 : -1;
          }
          renderBody();
        });
      }
    };

    renderBody();
    el.detailBody.scrollTop = 0;

    if (typeof CD.loadChunk === "function") {
      const extSlot = document.createElement("div");
      extSlot.id = "mobExtendedLazySlot";
      el.detailBody.appendChild(extSlot);
      CD.loadChunk("mobility-extended", "mobilityExtended").then((mx) => {
        const slot = document.getElementById("mobExtendedLazySlot");
        if (!slot || !mx) return;
        const tbl = (title, cols, rows) =>
          `<div class="section"><div class="section-head"><span class="section-title">${title}</span></div><div class="card"><table class="data-table"><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
        slot.innerHTML =
          tbl(`Dashes (${(mx.dashes || []).length})`, ["Item / Mechanic", "Category", "Details"], (mx.dashes || []).map((d) => [d.name, d.category, d.details])) +
          tbl(`Boots &amp; Movement Accessories (${(mx.boots || []).length})`, ["Item", "Mod", "Effects"], (mx.boots || []).map((b) => [b.name, b.mod, b.fx])) +
          tbl(`Minecarts (${(mx.minecarts || []).length})`, ["Minecart", "Mod", "Notes"], (mx.minecarts || []).map((m) => [m.name, m.mod, m.notes]));
      }).catch(() => {});
    }
  }

  // Item detail view helpers
  function describeItemRole(item) {
    const tier = progLabel(item.hm);
    const st = item.st || {};
    const name = item.name;
    const srcText = (item.src || []).join(" ").toLowerCase();

    if (item.cat === "weapons") {
      const clsStr = st.trueMelee ? "True Melee" : st.cls || "";
      return `${tier} ${clsStr} weapon`.replace(/\s+/g, " ").trim();
    }
    if (item.cat === "armor") return `${tier} ${st.slot ? st.slot + " " : ""}armor${item.set ? ` (${item.set})` : ""}`;
    if (item.cat === "accessories") {
      if (/\btracers?\b/i.test(name)) return `${tier} Wing-Boot Tracer hybrid`;
      if (/\bwings\b/i.test(name)) return `${tier} Wings accessory`;
      if (/\bshield\b/i.test(name)) return `${tier} Shield accessory`;
      if (/\bboots\b/i.test(name)) return `${tier} Boots accessory`;
      return `${tier} accessory`;
    }
    if (item.cat === "tools") {
      const roles = [];
      if (st.pick) roles.push("pickaxe");
      if (st.axe) roles.push("axe");
      if (st.hammer) roles.push("hammer");
      if (st.fish || /\bfishing\s+(?:pole|rod)\b|caster/i.test(name)) roles.push("fishing rod");
      if (roles.length) return `${tier} ${roles.join(" / ")}`;
      if (/rod of (?:discord|harmony)|normality relocator/i.test(name)) return `${tier} teleportation tool`;
      if (/hook|slinger|hand|grasp/i.test(name)) return `${tier} grappling hook`;
      return `${tier} utility tool`;
    }
    if (item.cat === "stations") {
      const count = (stationRecipes.get(name) || []).length;
      return count
        ? `${tier} crafting station (${count.toLocaleString()} primary recipe${count === 1 ? "" : "s"})`
        : `${tier} crafting station`;
    }
    if (item.cat === "summons") {
      if (summonToBosses.has(name) || summonToEvents.has(name)) return `${tier} boss / event summon`;
      if (/cart/i.test(name)) return `${tier} minecart`;
      return `${tier} pet / mount / event summon`;
    }
    if (item.cat === "consumables" || item.cat === "potions") {
      if (st.hp && st.mp) return `${tier} restoration potion`;
      if (st.hp) return `${tier} healing potion`;
      if (st.mp) return `${tier} mana potion`;
      return `${tier} buff potion / food`;
    }
    if (item.cat === "ammo") return st.bait ? `${tier} bait (${st.bait}% power)` : `${tier} ammunition`;
    if (item.cat === "vanity") {
      if (item.lore) return "Calamity Lore item (no passive buffs)";
      if (name.includes("Music Box")) return "Music Box accessory / furniture";
      if (/\bdye\b/i.test(name)) return "Armor / accessory dye";
      return `${tier} vanity item`;
    }
    if (item.cat === "materials") {
      if (srcText.includes("bug net")) return `${tier} critter / crafting material`;
      if (/\bbar$/i.test(name)) return `${tier} metal bar (crafting material)`;
      if (/\bore$/i.test(name)) return `${tier} ore (crafting material)`;
      return `${tier} crafting material`;
    }
    if (item.cat === "blocks") {
      if (/chest|safe|piggy|vault|void bag/i.test(name)) return "Storage item";
      if (/grave|tombstone|headstone|obelisk/i.test(name)) return "Tombstone marker";
      if (/\bwall$/i.test(name)) return "Background wall";
      if (/\bplatform$/i.test(name)) return "Platform";
      return `${tier} placeable block / furniture`;
    }
    if (srcText.includes("angler's active daily quest")) return "Angler quest fish";
    if (/\bkey$/i.test(name) && srcText.includes("biome chest")) return "Hardmode Dungeon biome key";
    if (/crate|treasure bag|treasure box/i.test(name)) return `${tier} grab bag / crate`;
    return `${tier} miscellaneous item`;
  }

  function summarizeItemStatsForLead(item) {
    const st = item.st || {};
    const parts = [];
    if (st.dmg !== undefined) parts.push(`${st.dmg} dmg`);
    if (st.crit !== undefined && st.crit > 4) parts.push(`${st.crit}% crit`);
    if (st.spd !== undefined && item.cat === "weapons") parts.push(useTimeLabel(st.spd).toLowerCase());
    if (st.auto && item.cat === "weapons") parts.push("autoswing");
    if (st.def !== undefined) parts.push(`${st.def} DEF`);
    if (st.pick) parts.push(`${st.pick} pickaxe power`);
    if (st.axe) parts.push(`${st.axe} axe power`);
    if (st.hammer) parts.push(`${st.hammer} hammer power`);
    if (st.fish) parts.push(`${st.fish} fishing power`);
    if (st.hp) parts.push(`+${st.hp} HP`);
    if (st.mp) parts.push(`+${st.mp} MP`);
    if (!parts.length && item.fx && item.fx.length) parts.push(item.fx[0]);
    return parts.slice(0, 3).join(", ");
  }

  // Vanilla vs. Calamity Changes Callout Card (for mod === "modified")
  function renderCalamityChanges(item) {
    if (item.mod !== "modified" || !item.calOverrides) return "";
    const co = item.calOverrides;
    const statRows = (co.statChanges || [])
      .map(
        (sc) => `<tr>
          <td><strong>${esc(sc.label || sc.field)}</strong></td>
          <td class="cal-diff-val-v">${esc(String(sc.vanilla))}</td>
          <td class="cal-diff-val-c">${esc(String(sc.calamity))}</td>
        </tr>`
      )
      .join("");

    const extraBullets = [];
    for (const fx of co.fxAdded || []) extraBullets.push(`<li style="color:var(--buff);">+ ${highlightNumbersHtml(fx)}</li>`);
    for (const fx of co.fxRemoved || []) extraBullets.push(`<li style="color:var(--cal);">− ${highlightNumbersHtml(fx)}</li>`);
    for (const s of co.shimmerChanges || []) extraBullets.push(`<li><strong>Shimmer:</strong> ${highlightNumbersHtml(s)}</li>`);
    for (const n of co.notes || []) extraBullets.push(`<li>${highlightNumbersHtml(n)}</li>`);

    const addedDropsHtml = co.addedDrops?.length
      ? `<div style="margin-top:8px;"><div class="cond-lbl" style="margin-bottom:4px;">Added Calamity Drops</div><div class="npc-chips">${co.addedDrops
          .map((d) => `<span class="ov-inline-chip">${esc(typeof d === "string" ? d : d.src || JSON.stringify(d))}</span>`)
          .join("")}</div></div>`
      : "";

    const addedVendorsHtml = co.addedVendors?.length
      ? `<div style="margin-top:8px;"><div class="cond-lbl" style="margin-bottom:4px;">Added Calamity Vendors</div><div class="npc-chips">${co.addedVendors
          .map((v) => `<button type="button" class="ov-inline-chip" data-npc="${esc(v.npc)}"><span style="color:var(--npc);">${esc(v.npc)}</span>${v.cost ? ` · ${formatCoinsHtml(v.cost)}` : ""}${v.cond ? ` (${esc(v.cond)})` : ""}</button>`)
          .join("")}</div></div>`
      : "";

    const vanillaRecHtml = co.vanillaRec?.length
      ? `
        <details class="vanilla-rec-details" style="margin-top:10px;">
          <summary>View Original Vanilla Recipe (${co.vanillaRec.length}) — replaced by Calamity</summary>
          <div style="padding-top:8px;display:flex;flex-direction:column;gap:8px;">
            ${co.vanillaRec
              .map(
                (r) => `
              <div class="card" style="padding:10px;">
                <div class="card-head">
                  <div class="card-title"><span>Original Vanilla Craft</span>${r.amt > 1 ? `<span class="qty-badge">×${r.amt}</span>` : ""}</div>
                  ${renderStationPillHtml(r.st)}
                </div>
                <div class="ing-list">${(r.ings || []).map(([n, q]) => renderIngredientRow(n, q)).join("")}</div>
              </div>
            `
              )
              .join("")}
          </div>
        </details>
      `
      : "";

    return `
      <div class="section">
        <div class="section-head"><span class="section-title" style="color:var(--cal);">Calamity Mod Changes (vs. Vanilla ${esc(VERSIONS.terraria)})</span></div>
        <div class="card cal-diff-card">
          ${co.summary ? `<p class="overview-lead" style="margin-bottom:8px;">${highlightNumbersHtml(co.summary)}</p>` : ""}
          ${
            statRows
              ? `<table class="data-table cal-diff-table" style="margin-bottom:8px;">
                  <thead><tr><th>Stat / Property</th><th>Vanilla</th><th>Calamity v${esc(VERSIONS.calamity)}</th></tr></thead>
                  <tbody>${statRows}</tbody>
                </table>`
              : ""
          }
          ${extraBullets.length ? `<ul class="spawn-list">${extraBullets.join("")}</ul>` : ""}
          ${addedDropsHtml}
          ${addedVendorsHtml}
          ${vanillaRecHtml}
        </div>
      </div>
    `;
  }

  function renderItemOverview(item) {
    const role = describeItemRole(item);
    const statSummary = summarizeItemStatsForLead(item);
    const std = getStandardRecipes(item);
    const shim = getShimmerRecipes(item);
    const exh = getExhumeRecipes(item);
    const benchNames = [];
    for (const r of std) if (!benchNames.includes(r.st)) benchNames.push(r.st);
    const roleWithStat = statSummary ? `${role} (${statSummary})` : role;

    let benchValHtml = "";
    if (benchNames.length) {
      const chips = [];
      for (const stName of benchNames) {
        if (stName === "By Hand") {
          chips.push('<span class="ov-inline-chip">By Hand (no bench needed)</span>');
          continue;
        }
        const resolved = resolveStationItems(stName);
        const conds = extractStationConditions(stName);
        if (resolved.length) {
          for (const b of resolved) {
            chips.push(
              `<button type="button" class="ov-inline-chip bench" data-open="${esc(b.name)}"><span class="sprite-box" style="width:20px;height:20px;">${spriteHtml(b)}</span><span>${esc(b.name)}</span></button>`
            );
          }
          for (const c of conds) chips.push(`<span class="ov-inline-chip">+ ${esc(c)}</span>`);
        } else {
          chips.push(`<span class="ov-inline-chip bench">${esc(stName)}</span>`);
        }
      }
      if (shim.length) chips.push('<span class="ov-inline-chip sh">✦ Shimmer</span>');
      if (exh.length) chips.push('<span class="ov-inline-chip" style="color:var(--exhume);border-color:rgba(232,121,249,0.5);">❖ Exhume</span>');
      benchValHtml = chips.join("");
    } else if (exh.length) {
      benchValHtml = '<span class="ov-inline-chip" style="color:var(--exhume);border-color:rgba(232,121,249,0.5);">❖ Altar of the Accursed (Exhume)</span>';
    } else if (shim.length) {
      const shimChips = shim
        .flatMap((r) =>
          r.ings.map(([n]) => {
            const it = resolveItemByName(n);
            return it
              ? `<button type="button" class="ov-inline-chip sh" data-open="${esc(it.name)}">${esc(it.name)}</button>`
              : `<span class="ov-inline-chip sh">${esc(n)}</span>`;
          })
        )
        .join("");
      benchValHtml = `<span class="ov-not-craft">Not craftable at a bench</span> <span class="ov-inline-chip sh">✦ Shimmer from</span> ${shimChips}`;
    } else {
      benchValHtml = '<span class="ov-not-craft">Not craftable</span>';
    }

    const getParts = [];
    if (benchNames.length) {
      getParts.push(`<span>Craft at <strong>${esc(benchNames.join(" / "))}</strong> (see recipe below)</span>`);
    }
    if (item.buy) {
      const npcChips = (item.buy.npcs?.length ? item.buy.npcs : ["NPC Vendor"])
        .map((n) =>
          npcByName.has(n) || npcByLower.has(n.toLowerCase())
            ? `<button type="button" class="ov-inline-chip" data-npc="${esc(n)}"><span style="color:var(--npc);">${esc(n)}</span></button>`
            : `<strong>${esc(n)}</strong>`
        )
        .join("");
      getParts.push(
        `<span>Buy:</span>${npcChips}${item.buy.cost ? `<span>(${formatCoinsHtml(item.buy.cost)})</span>` : ""}${item.buy.cond ? `<span style="color:var(--muted);font-size:12px;">· ${esc(item.buy.cond)}</span>` : ""}`
      );
    }
    if (item.drops?.length) {
      const dropHtml = item.drops
        .slice(0, 3)
        .map((d) => {
          const bMatch = bossByAlias.get(d.src.toLowerCase());
          if (bMatch) {
            return `<button type="button" class="ov-inline-chip" data-boss="${esc(bMatch.name)}"><span>${esc(d.src)}</span><span class="boss-pill">BOSS</span>${d.rate ? `<span class="rate-cell">${esc(d.rate)}</span>` : ""}</button>`;
          }
          const enMatch = resolveEnemyByName(d.src);
          if (enMatch) {
            return `<button type="button" class="ov-inline-chip" data-enemy="${esc(enMatch.name)}"><span style="color:var(--enemy);">${esc(d.src)}</span>${d.rate ? `<span class="rate-cell">${esc(d.rate)}</span>` : ""}</button>`;
          }
          return `<button type="button" class="ov-inline-chip" data-search="${esc(d.src)}"><span>${esc(d.src)}</span>${d.rate ? `<span class="rate-cell">${esc(d.rate)}</span>` : ""}</button>`;
        })
        .join("");
      const extra = item.drops.length > 3 ? `<span>+${item.drops.length - 3} more drops</span>` : "";
      getParts.push(`${dropHtml}${extra}`);
    }
    if (item.loot?.length) {
      const lootHtml = item.loot
        .slice(0, 2)
        .map((l) => {
          const targetIt = byName.get(l.src);
          return targetIt
            ? `<button type="button" class="ov-inline-chip" data-open="${esc(targetIt.name)}"><span>${esc(l.src)}</span>${l.rate ? `<span class="rate-cell">${esc(l.rate)}</span>` : ""}</button>`
            : `<span class="ov-inline-chip">${esc(l.src)}${l.rate ? ` (${esc(l.rate)})` : ""}</span>`;
        })
        .join("");
      const extra = item.loot.length > 2 ? `<span>+${item.loot.length - 2} more containers</span>` : "";
      getParts.push(`${lootHtml}${extra}`);
    }
    if (shim.length && benchNames.length) {
      const shimIn = shim.flatMap((r) => r.ings.map(([n]) => esc(n))).join(", ");
      getParts.push(`<span class="ov-inline-chip sh">✦ Shimmer from ${shimIn}</span>`);
    }
    if (item.src?.length) getParts.push(`<span>${highlightNumbersHtml(item.src.join(" · "))}</span>`);

    const useParts = [];
    const benchList = stationRecipes.get(item.name) || [];
    if (benchList.length) {
      useParts.push(`<span>Crafts <strong>${benchList.length.toLocaleString()}</strong> recipe${benchList.length === 1 ? "" : "s"} (see below)</span>`);
    }
    for (const b of summonToBosses.get(item.name) || []) {
      useParts.push(`<button type="button" class="ov-inline-chip" data-boss="${esc(b.name)}"><span>Summons ${esc(b.name)}</span><span class="boss-pill">BOSS</span></button>`);
    }
    for (const ev of summonToEvents.get(item.name) || []) {
      useParts.push(`<button type="button" class="ov-inline-chip" data-event="${esc(ev.name)}"><span>Triggers ${esc(ev.name)}</span><span class="event-pill">EVENT</span></button>`);
    }
    const itemSetNames = getItemSetNames(item);
    for (const sName of itemSetNames) {
      const sDef = ARMOR_SETS[sName]?.def;
      useParts.push(`<span>Part of <strong>${esc(sName)}</strong>${sDef ? ` (${esc(sDef)} total DEF)` : ""}</span>`);
    }
    const uses = usedIn.get(item.name) || [];
    if (uses.length) {
      const topUses = uses
        .slice(0, 3)
        .map((u) => `<button type="button" class="ov-inline-chip" data-open="${esc(u.item.name)}">${esc(u.item.name)}</button>`)
        .join("");
      const more = uses.length > 3 ? `<span>+${uses.length - 3} more</span>` : "";
      useParts.push(`<span>Used in <strong>${uses.length}</strong> recipe${uses.length === 1 ? "" : "s"}:</span>${topUses}${more}`);
    }

    const bestMod = getBestModifierForItem(item);
    const bestModRow = bestMod
      ? `<div class="ov-row"><div class="ov-lbl">Best Reforge</div><div class="ov-val"><button type="button" class="ov-inline-chip reforge-chip" data-ref-modifiers="${esc(bestMod.pool)}"><span>⚒ ${esc(bestMod.best)}</span></button><span style="color:var(--muted);font-size:12px;">Alt: ${esc(bestMod.alt)}${bestMod.note ? ` · ${esc(bestMod.note)}` : ""}</span></div></div>`
      : "";
    const herbSet = new Set(["Daybloom", "Moonglow", "Blinkroot", "Deathweed", "Waterleaf", "Fireblossom", "Shiverthorn", "Alchemy Table", "Blood Orb", "Staff of Regrowth", "Axe of Regrowth"]);
    const guideLinkRow = herbSet.has(item.name)
      ? `<div class="ov-row"><div class="ov-lbl">Player Guide</div><div class="ov-val"><button type="button" class="ov-inline-chip" style="color:var(--buff);border-color:rgba(134,239,172,0.45);" data-ref-guide="alchemy"><span>⚗ Alchemy, Herbs &amp; Blood Orb Guide →</span></button></div></div>`
      : item.cat === "weapons" && item.st?.cls === "Rogue"
      ? `<div class="ov-row"><div class="ov-lbl">Player Guide</div><div class="ov-val"><button type="button" class="ov-inline-chip cls-pill rogue" data-ref-guide="rogue-stealth"><span>❖ Rogue Stealth &amp; Enchantments Guide →</span></button></div></div>`
      : "";
    const qfRow = item.qf
      ? `<div class="ov-row"><div class="ov-lbl">Catch Location</div><div class="ov-val"><span><strong>${esc(item.qf.biome)}</strong> · ${esc(item.qf.depth)} · ${esc(item.qf.liquid)}</span>${renderProgBadge(item.hm)}</div></div>`
      : "";
    const mobInfo = mobilityByItem.get(item.name);
    const mobRow = mobInfo
      ? `<div class="ov-row"><div class="ov-lbl">Mobility Stats</div><div class="ov-val"><button type="button" class="ov-inline-chip" style="color:var(--accent);border-color:rgba(125,211,252,0.45);" data-ref-mobility="${esc(mobInfo.type)}"><span>✦ Compare all ${mobInfo.type === "wings" ? "Wings &amp; Tracers" : mobInfo.type === "hooks" ? "Hooks" : "Mounts"} →</span></button><span style="color:var(--muted);font-size:12px;">${esc(mobInfo.special)}</span></div></div>`
      : "";

    const metaParts = [];
    metaParts.push(`<span class="ov-not-craft">Sell: ${item.sell ? formatCoinsHtml(item.sell) : "No value"}</span>`);
    if (item.stack) metaParts.push(`<span class="ov-not-craft">Max Stack: ${item.stack.toLocaleString()}</span>`);
    if (item.res) metaParts.push(`<span class="ov-not-craft">Research: ${item.res}</span>`);
    if (item.dedicated) {
      metaParts.push(`<span class="tag-badge dedicated">★ Dedicated: ${esc(item.dedicated.by)} (${esc(item.dedicated.reason)})</span>`);
    }
    if (item.aliases?.length) {
      metaParts.push(`<span class="ov-not-craft">Formerly: ${esc(item.aliases.join(", "))}</span>`);
    }
    const metaRow = `<div class="ov-row"><div class="ov-lbl">Item Details</div><div class="ov-val">${metaParts.join("")}</div></div>`;

    let demoColHtml = "";
    if (item.demo) {
      const dSrcFlag = item.demoSrc || item.imgSrc || "v";
      const dUrl = resolveDemoSrc(item.demo, dSrcFlag);
      const isMp4 = item.demo.toLowerCase().endsWith(".mp4");
      const mediaTag = isMp4
        ? `<video class="demo-media" src="${dUrl}" autoplay loop muted playsinline data-demo="${esc(item.demo)}" data-demo-src="${esc(dSrcFlag)}" onloadeddata="this.parentElement.classList.remove('is-loading')" onerror="window.__cdDemoErr && window.__cdDemoErr(this)"></video>`
        : `<img class="demo-media" src="${dUrl}" alt="${esc(item.name)} in-game demo" loading="lazy" referrerpolicy="no-referrer" data-demo="${esc(item.demo)}" data-demo-src="${esc(dSrcFlag)}" onload="this.parentElement.classList.remove('is-loading')" onerror="window.__cdDemoErr && window.__cdDemoErr(this)">`;
      demoColHtml = `
        <div class="overview-demo-col">
          <div class="demo-head-row">
            <span class="demo-lbl">▶ In-Game Demo</span>
            <span class="demo-zoom-hint">Click to zoom ⤢</span>
          </div>
          <button type="button" class="demo-frame is-loading" data-demo-zoom="${esc(item.demo)}" data-demo-name="${esc(item.name)}" data-demo-src="${esc(dSrcFlag)}" title="Click to enlarge demo">
            ${mediaTag}
          </button>
        </div>
      `;
    }

    const overviewGridHtml = `
      <div>
        <div class="overview-grid" style="border-top:none;">
          <div class="ov-row"><div class="ov-lbl">What It Is</div><div class="ov-val">${esc(roleWithStat)}</div></div>
          <div class="ov-row"><div class="ov-lbl">Crafting Bench</div><div class="ov-val">${benchValHtml}</div></div>
          <div class="ov-row"><div class="ov-lbl">How to Get</div><div class="ov-val">${getParts.join("")}</div></div>
          ${qfRow}
          ${guideLinkRow}
          ${mobRow}
          ${bestModRow}
          ${useParts.length ? `<div class="ov-row"><div class="ov-lbl">Primary Use</div><div class="ov-val">${useParts.join("")}</div></div>` : ""}
          ${metaRow}
        </div>
      </div>
    `;

    return `
      <div class="section">
        <div class="section-head"><span class="section-title">Overview</span></div>
        <div class="card overview-card${demoColHtml ? " overview-split" : ""}">
          ${overviewGridHtml}
          ${demoColHtml}
        </div>
      </div>
    `;
  }

  function renderHeroStats(item) {
    const st = item.st;
    const chips = [];
    const add = (lbl, val, cls = "") => {
      chips.push(`<div class="hero-stat"><span class="hero-stat-lbl">${esc(lbl)}</span><span class="hero-stat-val ${cls}">${esc(val)}</span></div>`);
    };
    if (st) {
      if (st.dmg !== undefined) add(st.cls ? `${st.cls} Damage` : "Damage", st.dmg, "dmg");
      if (st.crit !== undefined) add("Crit", `${st.crit}%`);
      if (st.spd !== undefined) add("Speed", `${st.spd} (${useTimeLabel(st.spd)})`);
      if (st.kb !== undefined) add("Knockback", `${st.kb} (${kbLabel(st.kb)})`);
      if (st.auto) add("Autoswing", "Yes");
      if (st.mana !== undefined) add("Mana", st.mana, "mp");
      if (st.vel !== undefined) add("Velocity", st.vel);
      if (st.def !== undefined) add("Defense", st.def, "def");
      if (st.slot) add("Slot", st.slot);
      if (st.pick) add("Pickaxe", st.pick, "tool");
      if (st.pickReq) add("Pickaxe Req", st.pickReq, "dmg");
      if (st.axe) add("Axe", st.axe, "tool");
      if (st.hammer) add("Hammer", st.hammer, "tool");
      if (st.fish) add("Fishing", st.fish, "tool");
      if (st.tspd !== undefined) add("Tool Speed", st.tspd, "tool");
      if (st.rng !== undefined) add("Range", `${st.rng > 0 ? "+" : ""}${st.rng} tiles`);
      if (st.hp !== undefined) add("Heals HP", `+${st.hp}`, "hp");
      if (st.mp !== undefined) add("Restores Mana", `+${st.mp}`, "mp");
      if (st.bait) add("Bait Power", st.bait, "tool");
      if (st.stealth) add("Stealth", st.stealth, "");
      if (st.charge) add("Max Charge", String(st.charge), "tool");
      if (st.debuffs?.length) {
        const links = st.debuffs
          .map((d) => {
            const bObj = buffByName.get(d) || buffByLower.get(d.toLowerCase());
            return bObj
              ? `<button type="button" class="hero-stat-link debuff" data-buff="${esc(bObj.name)}">${esc(d)}</button>`
              : `<span class="hero-stat-val">${esc(d)}</span>`;
          })
          .join('<span style="color:var(--dim);">, </span>');
        chips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Inflicts</span><span>${links}</span></div>`);
      }
      if (st.buffs?.length) {
        const links = st.buffs
          .map((b) => {
            const bObj = buffByName.get(b) || buffByLower.get(b.toLowerCase());
            return bObj
              ? `<button type="button" class="hero-stat-link" data-buff="${esc(bObj.name)}">${esc(b)}</button>`
              : `<span class="hero-stat-val">${esc(b)}</span>`;
          })
          .join('<span style="color:var(--dim);">, </span>');
        chips.push(`<div class="hero-stat"><span class="hero-stat-lbl">Buff</span><span>${links}</span></div>`);
      }
    }
    if (item.cat === "armor" && item.set && ARMOR_SETS[item.set]?.def) {
      add("Set Defense", ARMOR_SETS[item.set].def, "def");
    }
    if (item.cat === "armor" && item.set && ARMOR_SETS[item.set]?.stealthCap) {
      add("Max Stealth", `+${ARMOR_SETS[item.set].stealthCap}`, "");
    }
    const mob = mobilityByItem.get(item.name);
    if (mob) {
      if (mob.type === "wings") {
        add("Flight Time", `${mob.time}s`, "tool");
        add("Max Height", `${mob.height} tiles`, "def");
        add("H-Speed", typeof mob.hSpeed === "number" ? `${mob.hSpeed} mph` : String(mob.hSpeed));
        if (mob.hover) add("Hover", "Yes", "tool");
      } else if (mob.type === "hooks") {
        add("Reach", `${mob.reach} tiles`, "def");
        add("Max Hooks", `${mob.hooks}× (${mob.mode})`, "tool");
        add("Velocity", mob.vel);
      } else if (mob.type === "mounts") {
        add("Top Speed", `${mob.speed} mph`, "dmg");
        add("Flight / Swim", mob.flight, "def");
      }
    }
    return chips.length ? `<div class="hero-stats">${chips.join("")}</div>` : "";
  }

  function renderEffectsAndSet(item) {
    const hasFx = item.fx && item.fx.length > 0;
    const setNames = getItemSetNames(item).filter((sn) => {
      const so = ARMOR_SETS[sn];
      return !!(so && (so.bonus?.length || so.helmetBonuses?.length || so.pieces?.length > 1));
    });
    const hasSet = setNames.length > 0;
    if (!hasFx && !hasSet) return "";

    const fxHtml = hasFx
      ? `<div class="fx-list">${item.fx.map((line) => `<div class="fx-row">${highlightNumbersHtml(line)}</div>`).join("")}</div>`
      : "";

    const setHtml = setNames
      .map((sName, sIdx) => {
        const setObj = ARMOR_SETS[sName];
        const bonuses = setObj.bonus?.length
          ? `<div class="fx-list">${setObj.bonus.map((b) => `<div class="fx-row">${highlightNumbersHtml(b)}</div>`).join("")}</div>`
          : "";
        const helmetGrid = setObj.helmetBonuses?.length
          ? `
            <div style="margin-top:10px;">
              <div class="cond-lbl" style="margin-bottom:6px;">Class Helmet Set Bonuses (${setObj.helmetBonuses.length})</div>
              <div class="helmet-bonus-grid">
                ${setObj.helmetBonuses
                  .map((hb) => {
                    const hName = hb.helmet || hb.name;
                    const hItem = resolveItemByName(hName) || byName.get(hName);
                    const clsKey = (hb.cls || "").toLowerCase();
                    const bonusText = Array.isArray(hb.bonus) ? hb.bonus.join(" · ") : hb.bonus || "";
                    return `
                      <button type="button" class="card${hName === item.name ? " current" : ""}" style="padding:10px;text-align:left;cursor:pointer;" data-open="${esc(hItem ? hItem.name : hName)}">
                        <div style="display:flex;align-items:center;gap:7px;margin-bottom:4px;">
                          <span class="sprite-box" style="width:24px;height:24px;">${spriteHtml(hItem, hName)}</span>
                          <span style="flex:1;min-width:0;font-weight:700;font-size:12.5px;">${esc(hName)}</span>
                          ${hb.cls ? `<span class="cls-pill ${esc(clsKey)}">${esc(hb.cls)}</span>` : ""}
                        </div>
                        <div style="font-size:11px;color:var(--accent);margin-bottom:3px;">${hb.totalDef ? `Total ${esc(String(hb.totalDef))} DEF` : hb.def !== undefined ? `${esc(String(hb.def))} DEF` : ""}${hb.stealthCap ? ` · +${hb.stealthCap} stealth` : ""}</div>
                        <div style="font-size:11.5px;color:var(--muted);line-height:1.35;">${highlightNumbersHtml(bonusText)}</div>
                      </button>
                    `;
                  })
                  .join("")}
              </div>
            </div>
          `
          : "";
        const pieces = setObj.pieces?.length
          ? `<div class="piece-chips">${setObj.pieces
              .map((pName) => {
                const pItem = resolveItemByName(pName) || byName.get(pName);
                const slot = pItem?.st?.slot ? `${pItem.st.slot}: ` : "";
                return `<button type="button" class="piece-chip ${pName === item.name ? "current" : ""}" data-open="${esc(pItem ? pItem.name : pName)}"><span class="sprite-box" style="width:24px;height:24px;">${spriteHtml(pItem, pName)}</span><span>${esc(slot)}${esc(pName)}</span></button>`;
              })
              .join("")}</div>`
          : "";
        return `
          <div class="set-block" style="${hasFx || sIdx > 0 ? "" : "margin-top:0;padding-top:0;border-top:none;"}">
            <div class="set-head">
              <span class="set-title">Set Bonus — ${esc(sName)}</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                ${setObj.station ? `<span class="mod-pool-pill">${esc(setObj.station)}</span>` : ""}
                ${setObj.stealthCap ? `<span class="cls-pill rogue">+${setObj.stealthCap} Stealth</span>` : ""}
                ${setObj.def ? `<span class="stat-chip def">Total ${esc(setObj.def)} DEF</span>` : ""}
              </div>
            </div>
            ${bonuses}${helmetGrid}${pieces}
          </div>
        `;
      })
      .join("");

    return `<div class="section"><div class="section-head"><span class="section-title">Effects &amp; Boosts</span></div><div class="card">${fxHtml}${setHtml}</div></div>`;
  }

  function renderRecipesBlock(item, headingLabel = "Recipe") {
    const std = getStandardRecipes(item);
    const shim = getShimmerRecipes(item);
    const exh = getExhumeRecipes(item);
    if (!std.length && !shim.length && !exh.length) return "";

    const primaryRec = pickPrimaryRecipe(item);
    // O(k) nested check — never triggers eager buildCraftingTree!
    const hasNested = !!(
      primaryRec &&
      Array.isArray(primaryRec.ings) &&
      primaryRec.ings.some(([n]) => {
        const sub = resolveItemByName(n);
        return sub && !!pickPrimaryRecipe(sub);
      })
    );
    if (state.recipeTab === "base" && !hasNested) state.recipeTab = "direct";

    const tabsHtml = `
      <div class="subtabs" role="tablist">
        <button type="button" role="tab" aria-selected="${state.recipeTab === "direct"}" class="subtab ${state.recipeTab === "direct" ? "active" : ""}" data-rtab="direct">Direct Recipe</button>
        <button type="button" role="tab" aria-selected="${state.recipeTab === "tree"}" class="subtab ${state.recipeTab === "tree" ? "active" : ""}" data-rtab="tree">Crafting Graph</button>
        ${hasNested ? `<button type="button" role="tab" aria-selected="${state.recipeTab === "base"}" class="subtab ${state.recipeTab === "base" ? "active" : ""}" data-rtab="base">Base Materials</button>` : ""}
      </div>
    `;

    let bodyHtml = "";
    if (state.recipeTab === "tree") {
      bodyHtml = `
        <div class="card" style="padding:10px;">
          <div class="card-head" style="margin-bottom:8px;">
            <div class="card-title">Interactive Crafting Graph <span style="font-size:11px;font-weight:500;color:var(--muted);">(click + to expand · click node to jump)</span></div>
            <div style="display:flex;align-items:center;gap:6px;">
              <button type="button" class="t-btn nav-btn hidden" id="embedCollapseBtn" title="Collapse expanded sub-tiers">Collapse</button>
              <button type="button" class="t-btn nav-btn" id="expandGraphFullBtn">⤢ Fullscreen</button>
            </div>
          </div>
          <div id="embedGraphWrap" class="graph-embed-wrap">
            <div id="embedGraphStage" class="graph-stage"></div>
          </div>
        </div>
      `;
    } else if (state.recipeTab === "base" && primaryRec) {
      let rawBase = null;
      if (typeof getBaseMaterials === "function") {
        rawBase = getBaseMaterials(item);
        if (
          rawBase &&
          ((rawBase instanceof Map && rawBase.size === 0) ||
            (Array.isArray(rawBase) && rawBase.length === 0) ||
            (!(rawBase instanceof Map) && !Array.isArray(rawBase) && typeof rawBase === "object" && Object.keys(rawBase).length === 0))
        ) {
          rawBase = getBaseMaterials(item.name, primaryRec.amt || 1);
        }
      }
      let entries = [];
      if (rawBase instanceof Map) {
        entries = Array.from(rawBase.entries());
      } else if (Array.isArray(rawBase)) {
        entries = rawBase;
      } else if (rawBase && typeof rawBase === "object") {
        entries = Object.entries(rawBase);
      }
      entries.sort((a, b) => Number(b[1]) - Number(a[1]) || String(a[0]).localeCompare(String(b[0])));
      bodyHtml = `
        <div class="card">
          <div class="card-head">
            <div class="card-title">Total Raw Materials (${entries.length})</div>
            ${primaryRec.amt > 1 ? `<span class="qty-badge">Per ×${primaryRec.amt}</span>` : ""}
          </div>
          <div class="ing-list">${entries.map(([n, q]) => renderIngredientRow(n, q)).join("")}</div>
        </div>
      `;
    } else {
      if (std.length) {
        bodyHtml += std
          .map(
            (r) => `
            <div class="card">
              <div class="card-head">
                <div class="card-title"><span>Craft</span>${r.amt > 1 ? `<span class="qty-badge">Crafts ×${r.amt}</span>` : ""}${r.calMod ? ' <span class="mod-pill modified">Calamity Modified</span>' : r.cal ? ' <span class="mod-pill cal">Calamity Added</span>' : ""}</div>
                ${renderStationPillHtml(r.st)}
              </div>
              <div class="ing-list">${r.ings.map(([n, q]) => renderIngredientRow(n, q)).join("")}</div>
            </div>
          `
          )
          .join("");
      }
      if (exh.length) {
        bodyHtml += exh
          .map(
            (r) => `
            <div class="card exhume-card">
              <div class="card-head">
                <div class="card-title" style="color:var(--exhume);"><span>Exhume Transformation</span>${r.amt > 1 ? `<span class="qty-badge">Yields ×${r.amt}</span>` : ""}</div>
                <span class="station-pill exhume">❖ Altar of the Accursed</span>
              </div>
              <div class="ing-list">${r.ings.map(([n, q]) => renderIngredientRow(n, q)).join("")}</div>
              <div style="font-size:11.5px;color:var(--muted);margin-top:6px;">Performed by the Brimstone Witch (post-Supreme Witch, Calamitas). Irreversible except via Shimmer.</div>
            </div>
          `
          )
          .join("");
      }
      if (shim.length) {
        bodyHtml += shim
          .map(
            (r) => `
            <div class="card shimmer-card">
              <div class="card-head">
                <div class="card-title"><span>Shimmer Transmutation</span>${r.amt > 1 ? `<span class="qty-badge">Yields ×${r.amt}</span>` : ""}${r.cal ? ' <span class="mod-pill cal">Calamity</span>' : ""}</div>
                <span class="station-pill shimmer">✦ Shimmer</span>
              </div>
              <div class="ing-list">${r.ings.map(([n, q]) => renderIngredientRow(n, q)).join("")}</div>
            </div>
          `
          )
          .join("");
      }
    }

    return `<div class="section-head"><span class="section-title">${esc(headingLabel)}</span>${tabsHtml}</div>${bodyHtml}`;
  }

  function renderHowToGet(item) {
    const blocks = [];
    for (const b of summonToBosses.get(item.name) || []) {
      blocks.push(`
        <button type="button" class="summon-callout" data-boss="${esc(b.name)}">
          <span class="summon-callout-left">
            <span class="sprite-box">${spriteHtml(b)}</span>
            <span class="row-main">
              <div class="row-title" style="display:flex;align-items:center;gap:6px;"><span>Summons ${esc(b.name)}</span><span class="boss-pill">BOSS</span>${b.nonConsumableSummon ? '<span class="mod-pill cal">∞</span>' : ""}</div>
              <div class="row-sub-text">${esc(b.shortSpawn)}</div>
            </span>
          </span>
          <span class="t-btn nav-btn">Spawn Guide →</span>
        </button>
      `);
    }
    for (const ev of summonToEvents.get(item.name) || []) {
      blocks.push(`
        <button type="button" class="summon-callout event-callout" data-event="${esc(ev.name)}">
          <span class="summon-callout-left">
            <span class="sprite-box">${spriteHtml(ev)}</span>
            <span class="row-main">
              <div class="row-title" style="display:flex;align-items:center;gap:6px;"><span>Triggers ${esc(ev.name)}</span><span class="event-pill">EVENT</span></div>
              <div class="row-sub-text">${esc(ev.shortTrigger)}</div>
            </span>
          </span>
          <span class="t-btn nav-btn">Event Guide →</span>
        </button>
      `);
    }

    const recipeIsFirst = blocks.length === 0;
    const recHtml = renderRecipesBlock(item, recipeIsFirst ? "How to Get — Recipe" : "Recipe");
    const mergedHeader = Boolean(recHtml && recipeIsFirst);
    if (recHtml) blocks.push(recHtml);

    if (item.buy) {
      const npcs = item.buy.npcs?.length ? item.buy.npcs : ["NPC Vendor"];
      blocks.push(`
        <div class="card">
          <div class="card-head">
            <div class="card-title">Buy from NPC</div>
            ${item.buy.cost ? `<span class="coin-str">${formatCoinsHtml(item.buy.cost)}</span>` : ""}
          </div>
          ${item.buy.cond ? `<div style="font-size:12px;color:var(--muted);margin-bottom:6px;">Condition: ${esc(item.buy.cond)}</div>` : ""}
          <div class="npc-chips">${npcs
            .map((n) =>
              npcByName.has(n) || npcByLower.has(n.toLowerCase())
                ? `<button type="button" class="npc-chip" data-npc="${esc(n)}">${esc(n)}</button>`
                : `<span class="npc-chip">${esc(n)}</span>`
            )
            .join("")}</div>
        </div>
      `);
    }

    if (item.drops?.length) {
      blocks.push(`
        <div class="card">
          <div class="card-head"><div class="card-title">Enemy / Boss Drops (${item.drops.length})</div></div>
          <table class="data-table">
            <thead><tr><th>Enemy / Boss</th><th>Biome</th><th>Rate</th><th>Qty</th></tr></thead>
            <tbody>
              ${item.drops
                .map((d) => {
                  const bMatch = bossByAlias.get(d.src.toLowerCase());
                  const enMatch = !bMatch ? resolveEnemyByName(d.src) : null;
                  const nameCell = bMatch
                    ? `<button type="button" class="src-name-btn" data-boss="${esc(bMatch.name)}">${esc(d.src)}</button> <span class="boss-pill">BOSS</span>`
                    : enMatch
                    ? `<button type="button" class="src-name-btn" style="color:var(--enemy);" data-enemy="${esc(enMatch.name)}">${esc(d.src)}</button>`
                    : `<button type="button" class="src-name-btn" data-search="${esc(d.src)}">${esc(d.src)}</button>`;
                  const subLines = [];
                  if (bMatch) subLines.push(bMatch.shortSpawn);
                  if (d.note) subLines.push(d.note);
                  const evMatch = d.env ? findEventForEnv(d.env) : null;
                  const bmMatch = !evMatch && d.env ? findBiomeForEnv(d.env) : null;
                  const envCell = evMatch
                    ? `<button type="button" class="src-name-btn" style="color:var(--event);" data-event="${esc(evMatch.name)}">${esc(d.env)}</button>`
                    : bmMatch
                    ? `<button type="button" class="src-name-btn" style="color:var(--biome);" data-biome="${esc(bmMatch.name)}">${esc(d.env)}</button>`
                    : esc(d.env || "—");
                  return `<tr><td>${nameCell}${d.cal ? ' <span class="mod-pill cal">CAL</span>' : ""}${d.mode ? ` <span class="tag-badge ${d.mode.toLowerCase()}">${esc(d.mode)}</span>` : ""}${subLines.length ? `<span class="note-inline">${esc(subLines.join(" · "))}</span>` : ""}</td><td>${envCell}</td><td class="rate-cell">${esc(d.rate || "—")}</td><td>${esc(d.qty || "1")}</td></tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `);
    }

    if (item.loot?.length) {
      blocks.push(`
        <div class="card">
          <div class="card-head"><div class="card-title">Chests, Crates &amp; Bags (${item.loot.length})</div></div>
          <table class="data-table">
            <thead><tr><th>Container</th><th>Chance</th><th>Qty</th></tr></thead>
            <tbody>
              ${item.loot
                .map((l) => {
                  const tIt = byName.get(l.src);
                  return `<tr><td>${tIt ? `<button type="button" class="src-name-btn" data-open="${esc(tIt.name)}">${esc(l.src)}</button>` : `<button type="button" class="src-name-btn" data-search="${esc(l.src)}">${esc(l.src)}</button>`}${l.cal ? ' <span class="mod-pill cal">CAL</span>' : ""}${l.note ? `<span class="note-inline">${esc(l.note)}</span>` : ""}</td><td class="rate-cell">${esc(l.rate || "—")}</td><td>${esc(l.qty || "1")}</td></tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `);
    }

    if (item.src?.length) {
      blocks.push(
        `<div class="card"><div class="card-head"><div class="card-title">Acquisition</div></div><div class="ing-list">${item.src
          .map((s) => `<div class="ing-row" style="cursor:default">${highlightNumbersHtml(s)}</div>`)
          .join("")}</div></div>`
      );
    }

    const sectionHead = mergedHeader ? "" : '<div class="section-head"><span class="section-title">How to Get</span></div>';
    return `<div class="section">${sectionHead}${blocks.join("")}</div>`;
  }

  function renderUsedCardsHtml(uses, itemName, filterText) {
    const f = filterText.trim().toLowerCase();
    const shown = f ? uses.filter((u) => u.item.name.toLowerCase().includes(f) || u.st.toLowerCase().includes(f)) : uses;
    return shown.length
      ? shown
          .map((u) => {
            const ra = itemRarityAttrs(u.item);
            return `<button type="button" class="used-card" data-open="${esc(u.item.name)}"><span class="sprite-box">${spriteHtml(u.item)}</span><span class="row-main"><div class="row-title ${ra.cls}" ${ra.style}>${esc(u.item.name)} ${renderModBadge(u.item)}</div><div class="used-meta">${u.sh ? "✦ " : ""}${esc(u.st)} · ×${u.qty}${u.via !== itemName ? ` (${esc(u.via)})` : ""}</div></span>${primaryStatChip(u.item)}</button>`;
          })
          .join("")
      : '<div class="empty-note">No matching craft outputs.</div>';
  }

  function renderUsedToCraft(item) {
    const uses = usedIn.get(item.name) || [];
    if (!uses.length) return "";
    return `
      <div class="section">
        <div class="section-head">
          <span class="section-title">Used to Craft (${uses.length})</span>
          <div class="used-controls">
            ${!getStandardRecipes(item).length ? `<button type="button" class="t-btn nav-btn" data-goto-graph="${esc(item.name)}">View Crafting Graph →</button>` : ""}
            ${uses.length > 8 ? `<input type="search" id="usedFilterInput" class="used-filter" value="${esc(state.usedFilter)}" placeholder="Filter results...">` : ""}
          </div>
        </div>
        <div class="used-grid" id="usedGrid">${renderUsedCardsHtml(uses, item.name, state.usedFilter)}</div>
      </div>
    `;
  }

  function renderStationCardsHtml(list, filterText, showAll) {
    const f = filterText.trim().toLowerCase();
    const filtered = f
      ? list.filter((e) => e.item.name.toLowerCase().includes(f) || e.ings.some(([n]) => n.toLowerCase().includes(f)))
      : list;
    const limit = showAll ? filtered.length : 48;
    const shown = filtered.slice(0, limit);
    return {
      totalFiltered: filtered.length,
      limit,
      html: shown.length
        ? shown
            .map((e) => {
              const ra = itemRarityAttrs(e.item);
              return `<button type="button" class="used-card" data-open="${esc(e.item.name)}"><span class="sprite-box">${spriteHtml(e.item)}</span><span class="row-main"><div class="row-title ${ra.cls}" ${ra.style}>${esc(e.item.name)} ${renderModBadge(e.item)}</div><div class="used-meta">${e.ings.map(([n, q]) => `${q}× ${n}`).join(", ")}</div></span>${primaryStatChip(e.item)}</button>`;
            })
            .join("")
        : '<div class="empty-note">No matching recipes at this bench.</div>',
    };
  }

  function renderCraftedAtStation(item) {
    const subsumes = STATION_SUBSUMES[item.name] || [];
    const subsumesHtml = subsumes.length
      ? `
        <div class="section">
          <div class="section-head"><span class="section-title" style="color:var(--gold);">Also Functions As (${subsumes.length} Stations)</span></div>
          <div class="card">
            <div style="font-size:12px;color:var(--muted);margin-bottom:8px;">In Calamity Mod, <strong>${esc(item.name)}</strong> counts as all of the crafting stations below simultaneously (listed separately so <em>Crafted at This Bench</em> stays clean):</div>
            <div class="npc-chips">
              ${subsumes
                .map((sn) => {
                  const stIt = resolveItemByName(sn) || byName.get(sn);
                  return stIt
                    ? `<button type="button" class="ov-inline-chip bench" data-open="${esc(stIt.name)}"><span class="sprite-box" style="width:20px;height:20px;">${spriteHtml(stIt)}</span><span>${esc(stIt.name)}</span></button>`
                    : `<span class="ov-inline-chip bench">${esc(sn)}</span>`;
                })
                .join("")}
            </div>
          </div>
        </div>
      `
      : "";

    const list = stationRecipes.get(item.name) || [];
    if (!list.length) return subsumesHtml;
    const { totalFiltered, limit, html } = renderStationCardsHtml(list, state.stationFilter, state.stationShowAll);
    const benchHtml = `
      <div class="section">
        <div class="section-head">
          <span class="section-title">Crafted at This Bench (${list.length.toLocaleString()})</span>
          ${list.length > 8 ? `<div class="used-controls"><input type="search" id="stationFilterInput" class="used-filter" value="${esc(state.stationFilter)}" placeholder="Filter bench recipes..."></div>` : ""}
        </div>
        <div class="used-grid" id="stationGrid">${html}</div>
        ${totalFiltered > limit ? `<div style="margin-top:8px;"><button type="button" class="t-btn nav-btn" id="stationShowAllBtn">Show all ${totalFiltered.toLocaleString()} recipes</button></div>` : ""}
      </div>
    `;
    return subsumesHtml + benchHtml;
  }

  function renderDetail(opts = {}) {
    destroyEmbedGraph();
    if (!state.selected || state.selected.kind !== "item") {
      renderLanding();
      return;
    }
    const prevScroll = opts.preserveScroll ? el.detailBody.scrollTop : 0;
    const item = state.selected.data;
    const catMeta = findCatMeta(item.cat);
    const catLabel = catMeta.label;
    const sm = lookupSubMeta(item);
    const subBadgeHtml =
      sm && sm.pillLabel && sm.label !== catLabel
        ? `<span class="tag-badge sub-badge" title="${esc(sm.label)}">${esc(sm.pillLabel)}</span>`
        : "";
    const ra = itemRarityAttrs(item);

    const heroHtml = `
      <div class="hero">
        <div class="hero-sprite">${spriteHtml(item, item.name, true)}</div>
        <div class="hero-info">
          <div class="hero-title-row">
            <h1 class="hero-name ${ra.cls}" ${ra.style}>${esc(item.name)}</h1>
            ${renderModBadge(item)}
            <span class="tag-badge">${esc(catLabel)}</span>
            ${subBadgeHtml}
            ${renderProgBadge(item.hm)}
            ${item.st?.cls && item.cat === "weapons" ? clsPillHtml(item.st.cls, item.st.trueMelee) : item.st?.trueMelee ? '<span class="tag-badge true-melee">True Melee</span>' : ""}
            ${item.dedicated ? `<span class="tag-badge dedicated">★ ${esc(item.dedicated.reason || "Dedicated")}</span>` : ""}
          </div>
          ${renderHeroStats(item)}
        </div>
      </div>
    `;

    el.detailBody.innerHTML =
      heroHtml +
      renderItemOverview(item) +
      renderCalamityChanges(item) +
      renderEffectsAndSet(item) +
      renderHowToGet(item) +
      renderUsedToCraft(item) +
      renderCraftedAtStation(item);
    el.detailBody.scrollTop = prevScroll;

    const embedStage = document.getElementById("embedGraphStage");
    const embedWrap = document.getElementById("embedGraphWrap");
    if (embedStage && embedWrap) {
      activeEmbedGraph = CD.createGraphController({
        stageEl: embedStage,
        wrapEl: embedWrap,
        embedded: true,
        onRecenterItem: (targetName) => selectItem(targetName, { keepRecipeTab: true }),
      });
      activeEmbedGraph.recenter(item.name, { force: true, skipAnim: true });
    }

    const usedInput = document.getElementById("usedFilterInput");
    if (usedInput) {
      usedInput.addEventListener("input", (e) => {
        state.usedFilter = e.target.value;
        const pos = e.target.selectionStart;
        const container = document.getElementById("usedGrid");
        container.innerHTML = renderUsedCardsHtml(usedIn.get(item.name) || [], item.name, state.usedFilter);
        if (pos !== null) usedInput.setSelectionRange(pos, pos);
      });
    }

    const stationAllBtn = document.getElementById("stationShowAllBtn");
    const stationInput = document.getElementById("stationFilterInput");
    if (stationInput) {
      stationInput.addEventListener("input", (e) => {
        state.stationFilter = e.target.value;
        const pos = e.target.selectionStart;
        const container = document.getElementById("stationGrid");
        const res = renderStationCardsHtml(stationRecipes.get(item.name) || [], state.stationFilter, state.stationShowAll);
        container.innerHTML = res.html;
        if (stationAllBtn) {
          const hasMore = res.totalFiltered > res.limit;
          stationAllBtn.classList.toggle("hidden", !hasMore);
          if (hasMore) stationAllBtn.textContent = `Show all ${res.totalFiltered.toLocaleString()} recipes`;
        }
        if (pos !== null) stationInput.setSelectionRange(pos, pos);
      });
    }

    if (stationAllBtn) {
      stationAllBtn.addEventListener("click", () => {
        state.stationShowAll = true;
        renderDetail({ preserveScroll: true });
      });
    }

    // Phase 6 lazy item enrichers (Lore text / Draedon's Log / Vanilla Balance details / Immunities)
    const immList = item.st?.immunities;
    if (Array.isArray(immList) && immList.length) {
      const immEl = document.createElement("div");
      immEl.className = "section";
      immEl.innerHTML = `<div class="section-head"><span class="section-title">Debuff Immunities Granted (${immList.length})</span></div><div class="card"><div class="chip-wrap">${immList.map((d) => `<span class="chip">${esc(d)}</span>`).join("")}</div></div>`;
      el.detailBody.appendChild(immEl);
    }
    if (typeof CD.loadChunk === "function") {
      const itemNameNow = item.name;
      if (item.lore || item.wikiPage === "Draedon's_Logs") {
        const slot = document.createElement("div");
        slot.id = "itemLoreLazySlot";
        el.detailBody.appendChild(slot);
        CD.loadChunk("lore-dialogue", "loreDialogue").then((ld) => {
          const s = document.getElementById("itemLoreLazySlot");
          if (!s || !ld || state.selected?.kind !== "item" || state.selected?.data?.name !== itemNameNow) return;
          if (item.lore) {
            const found = (ld.loreItems || []).find((x) => x.item.toLowerCase() === itemNameNow.toLowerCase());
            if (found) s.innerHTML = `<div class="section"><div class="section-head"><span class="section-title">Full Lore Text</span></div><div class="card" style="font-style:italic;line-height:1.55;">${esc(found.text)}</div></div>`;
          } else {
            const lg = (ld.draedonLogs || []).find((x) => x.item.toLowerCase() === itemNameNow.toLowerCase());
            if (lg) s.innerHTML = `<div class="section"><div class="section-head"><span class="section-title">Log Transcript</span></div><div class="card">${(lg.pages || []).map((p) => `<p style="margin:6px 0;line-height:1.5;">${esc(p)}</p>`).join("")}</div></div>`;
          }
        }).catch(() => {});
      }
      if (item.id < 10000) {
        const slot = document.createElement("div");
        slot.id = "itemBalanceLazySlot";
        el.detailBody.appendChild(slot);
        CD.loadChunk("vanilla-changes", "vanillaChanges").then((vc) => {
          const s = document.getElementById("itemBalanceLazySlot");
          if (!s || !vc || state.selected?.kind !== "item" || state.selected?.data?.name !== itemNameNow) return;
          const low = itemNameNow.toLowerCase();
          const lines = [];
          for (const w of vc.weaponBalance || []) if (w.item.toLowerCase() === low) lines.push(...(w.changes || []));
          for (const t of vc.toolBalance || []) if (t.item.toLowerCase() === low) lines.push(...(t.changes || []));
          for (const dr of vc.dropChanges || []) if (dr.item.toLowerCase() === low) lines.push(dr.changes);
          if (lines.length) {
            s.innerHTML = `<div class="section"><div class="section-head"><span class="section-title">Calamity v2.2.4 Balance Details</span></div><div class="card"><ul class="spawn-list">${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></div></div>`;
          }
        }).catch(() => {});
      }
    }
  }

  function getScopeOfCat(cat) {
    if (cat === "guides") return "guides";
    if (["bosses", "npcs", "enemies", "events", "biomes", "buffs"].includes(cat)) return "wiki";
    return "items";
  }

  function initFilterPills() {
    const scope = getScopeOfCat(state.cat);
    const WIKI_CATS = ["bosses", "npcs", "enemies", "events", "biomes", "buffs"];
    const ITEM_CATS = (CATEGORIES || [])
      .map(catIdOf)
      .filter((k) => k && !WIKI_CATS.includes(k) && k !== "guides");
    const safeItemCats = ITEM_CATS.length
      ? ITEM_CATS
      : ["all", "weapons", "armor", "accessories", "tools", "consumables", "ammo", "materials", "summons", "stations", "blocks", "vanity", "world"];
    const pillList = scope === "wiki" ? WIKI_CATS : scope === "items" ? safeItemCats : [];

    const scopeHtml = `
      <div class="scope-tabs" role="tablist" aria-label="Section scope">
        <button type="button" class="scope-tab${scope === "items" ? " active" : ""}" data-scope="items">Items</button>
        <button type="button" class="scope-tab${scope === "wiki" ? " active" : ""}" data-scope="wiki">Encyclopedia</button>
        <button type="button" class="scope-tab${scope === "guides" ? " active" : ""}" data-scope="guides">Reference</button>
      </div>
    `;

    const subHtml = pillList.length
      ? `<div class="sub-cat-row">${pillList
          .map((key) => {
            const meta = findCatMeta(key);
            return `<button type="button" role="tab" aria-selected="${key === state.cat}" class="cat-pill ${key === state.cat ? "active" : ""}" data-cat="${esc(key)}" title="${esc(meta.label)}">${esc(meta.pillLabel)}</button>`;
          })
          .join("")}</div>`
      : "";

    el.catFilters.innerHTML = scopeHtml + subHtml;
    renderSecondaryFilters();
  }

  function initWiki() {
    renderMobileQuickStrip();
    updateMobileFilterBadge();

    if (el.mobileFilterToggle) {
      el.mobileFilterToggle.addEventListener("click", () => {
        const open = el.filterBar.classList.toggle("mobile-filters-open");
        el.mobileFilterToggle.setAttribute("aria-expanded", String(open));
        updateMobileFilterBadge();
      });
    }

    if (el.mobileQuickStrip) {
      el.mobileQuickStrip.addEventListener("click", (e) => {
        if (e.target.closest("[data-mq-home]")) {
          history.replaceState(null, "", location.pathname + location.search);
          renderLanding();
          return;
        }
        if (e.target.closest("[data-mq-rogue]")) {
          state.cat = "weapons";
          resetSubStateForCatChange("weapons");
          state.clsFilter = "Rogue";
          initFilterPills();
          enterMobileListMode();
          applyFilters();
          return;
        }
        const refGuide = e.target.closest("[data-ref-guide]");
        if (refGuide) { openGuidePage(refGuide.dataset.refGuide); return; }
        const refMod = e.target.closest("[data-ref-modifiers]");
        if (refMod) { openModifiersPage({ pool: refMod.dataset.refModifiers || "all" }); return; }
        const refMob = e.target.closest("[data-ref-mobility]");
        if (refMob) { openMobilityPage({ tab: refMob.dataset.refMobility || "wings" }); return; }
        const bmBtn = e.target.closest("[data-biome]");
        if (bmBtn) { selectBiome(bmBtn.dataset.biome); return; }
        const bossBtn = e.target.closest("[data-boss]");
        if (bossBtn) { selectBoss(bossBtn.dataset.boss); return; }
        const openBtn = e.target.closest("[data-open]");
        if (openBtn) { selectItem(openBtn.dataset.open); }
      });
    }

    let searchTimer = null;
    el.searchInput.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.query = el.searchInput.value;
        const trimmed = state.query.trim();
        if (state.view !== "wiki") CD.setView("wiki", { skipHash: true });
        if (trimmed) {
          enterMobileListMode();
          state.desktopBrowseOpen = true;
          state.desktopBrowsePinned = true;
          syncDesktopFocus();
          if (el.wikiView) el.wikiView.classList.add("search-mode");
          const nextHash = `#search=${encodeURIComponent(trimmed)}`;
          if (location.hash.startsWith("#search=")) {
            history.replaceState(null, "", nextHash);
          } else {
            history.pushState(null, "", nextHash);
          }
        } else {
          if (el.wikiView) el.wikiView.classList.remove("search-mode");
          if (location.hash.startsWith("#search=")) {
            history.replaceState(null, "", location.pathname + location.search);
          }
        }
        applyFilters();
      }, 60);
    });

    el.clearSearchBtn.addEventListener("click", () => {
      el.searchInput.value = "";
      state.query = "";
      if (el.wikiView) el.wikiView.classList.remove("search-mode");
      if (location.hash.startsWith("#search=")) {
        history.pushState(null, "", location.pathname + location.search);
      }
      applyFilters();
      el.searchInput.focus();
    });

    el.catFilters.addEventListener("click", (e) => {
      const scopeBtn = e.target.closest("[data-scope]");
      if (scopeBtn) {
        const sc = scopeBtn.dataset.scope;
        if (sc === "guides") state.cat = "guides";
        else if (sc === "wiki") {
          if (getScopeOfCat(state.cat) !== "wiki") state.cat = "bosses";
        } else if (getScopeOfCat(state.cat) !== "items") {
          state.cat = "all";
        }
        resetSubStateForCatChange(state.cat);
        initFilterPills();
        enterMobileListMode();
        applyFilters();
        return;
      }
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.cat = btn.dataset.cat;
      resetSubStateForCatChange(state.cat);
      initFilterPills();
      enterMobileListMode();
      applyFilters();
    });

    const mfEl = getModFiltersEl();
    if (mfEl) {
      mfEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-mod]");
        if (!btn) return;
        state.modFilter = btn.dataset.mod;
        syncModFilterButtons();
        applyFilters();
      });
    }

    const cfEl = getClsFiltersEl();
    if (cfEl) {
      cfEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-cls]");
        if (!btn) return;
        state.clsFilter = btn.dataset.cls;
        if (state.cat === "weapons") {
          state.sub = "all";
          if ((state.clsFilter || "").toLowerCase() !== "melee") state.trueMeleeOnly = false;
        }
        renderSecondaryFilters();
        applyFilters();
      });
    }

    const sfEl = getSubFiltersEl();
    if (sfEl) {
      sfEl.addEventListener("click", (e) => {
        const armorBtn = e.target.closest("[data-armor-view]");
        if (armorBtn) {
          state.armorView = armorBtn.dataset.armorView === "pieces" ? "pieces" : "sets";
          state.sub = "all";
          renderSubFilters();
          applyFilters();
          return;
        }
        const tmBtn = e.target.closest("[data-toggle-truemelee]");
        if (tmBtn) {
          state.trueMeleeOnly = !state.trueMeleeOnly;
          renderSubFilters();
          applyFilters();
          return;
        }
        const daBtn = e.target.closest("[data-toggle-dualammo]");
        if (daBtn) {
          state.dualAmmo = !state.dualAmmo;
          renderSubFilters();
          applyFilters();
          return;
        }
        const wikiSubBtn = e.target.closest("[data-subfilter]");
        if (wikiSubBtn) {
          state.subFilter = wikiSubBtn.dataset.subfilter;
          for (const b of sfEl.querySelectorAll("[data-subfilter]")) b.classList.toggle("active", b === wikiSubBtn);
          applyFilters();
          return;
        }
        const subBtn = e.target.closest("[data-sub]");
        if (subBtn) {
          state.sub = subBtn.dataset.sub;
          for (const b of sfEl.querySelectorAll("[data-sub]")) b.classList.toggle("active", b === subBtn);
          applyFilters();
        }
      });
    }

    const srcSelEl = getSrcSelectEl();
    if (srcSelEl) {
      srcSelEl.addEventListener("change", () => {
        state.src = srcSelEl.value || "all";
        applyFilters();
      });
    }

    const matBtnEl = getMatToggleEl();
    if (matBtnEl) {
      matBtnEl.addEventListener("click", () => {
        state.matOnly = !state.matOnly;
        syncMatToggleBtn();
        applyFilters();
      });
    }

    const dedBtnEl = getDedicatedToggleEl();
    if (dedBtnEl) {
      dedBtnEl.addEventListener("click", () => {
        state.dedicatedOnly = !state.dedicatedOnly;
        syncDedicatedToggleBtn();
        applyFilters();
      });
    }

    if (el.srcFilters) {
      el.srcFilters.addEventListener("click", (e) => {
        const subBtn = e.target.closest("[data-subfilter]");
        if (subBtn) {
          state.subFilter = subBtn.dataset.subfilter;
          for (const b of el.srcFilters.querySelectorAll(".seg-btn")) b.classList.toggle("active", b === subBtn);
          applyFilters();
          return;
        }
        const btn = e.target.closest("[data-src]");
        if (!btn) return;
        state.src = btn.dataset.src;
        for (const b of el.srcFilters.querySelectorAll(".seg-btn")) b.classList.toggle("active", b === btn);
        applyFilters();
      });
    }

    if (el.progFilters) {
      el.progFilters.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-prog]");
        if (!btn) return;
        state.prog = btn.dataset.prog;
        syncProgFilterButtons();
        applyFilters();
      });
    }

    el.sortSelect.addEventListener("change", () => {
      state.sort = el.sortSelect.value;
      applyFilters();
    });

    el.resetFiltersBtn.addEventListener("click", () => {
      el.searchInput.value = "";
      state.query = "";
      state.cat = "all";
      state.src = "all";
      state.sub = "all";
      state.subFilter = "all";
      state.prog = "all";
      state.modFilter = "all";
      state.clsFilter = "all";
      state.matOnly = false;
      state.dualAmmo = false;
      state.trueMeleeOnly = false;
      state.dedicatedOnly = false;
      state.sort = "relevance";
      el.sortSelect.value = "relevance";
      const sSel = getSrcSelectEl();
      if (sSel) sSel.value = "all";
      initFilterPills();
      syncModFilterButtons();
      syncProgFilterButtons();
      syncMatToggleBtn();
      applyFilters();
    });

    el.itemList.addEventListener("scroll", () => {
      if (el.itemList.scrollTop + el.itemList.clientHeight >= el.itemList.scrollHeight - 240) appendListChunk(45);
    });

    el.itemList.addEventListener("click", (e) => {
      const row = e.target.closest(".item-row");
      if (row) selectEntry(row.dataset.kind || "item", row.dataset.name);
    });

    el.detailBody.addEventListener("click", (e) => {
      if (e.target.closest("#landingSpotBtn")) { CD.openSpotlight(); return; }
      if (e.target.closest("#mobileBrowseListBtn")) { enterMobileListMode(); return; }
      if (e.target.closest("#landingGridBtn")) { CD.setView("grid"); return; }
      if (e.target.closest("#landingGraphBtn")) { CD.setView("graph", { itemName: byName.has("Exoblade") ? "Exoblade" : "Zenith" }); return; }
      if (e.target.closest("#landingModsBtn")) { openModifiersPage({ pool: "all" }); return; }
      if (e.target.closest("#landingMobBtn")) { openMobilityPage({ tab: "wings" }); return; }
      const homeModBtn = e.target.closest("[data-home-mod]");
      if (homeModBtn) {
        state.cat = "all";
        resetSubStateForCatChange("all");
        state.modFilter = homeModBtn.dataset.homeMod || "all";
        state.prog = "all";
        state.query = "";
        el.searchInput.value = "";
        initFilterPills();
        enterMobileListMode();
        state.desktopBrowseOpen = true;
        state.desktopBrowsePinned = true;
        syncDesktopFocus();
        applyFilters();
        return;
      }
      const homeProgBtn = e.target.closest("[data-home-prog]");
      if (homeProgBtn) {
        state.cat = "all";
        resetSubStateForCatChange("all");
        state.prog = homeProgBtn.dataset.homeProg || "all";
        state.modFilter = "all";
        state.query = "";
        el.searchInput.value = "";
        initFilterPills();
        enterMobileListMode();
        state.desktopBrowseOpen = true;
        state.desktopBrowsePinned = true;
        syncDesktopFocus();
        applyFilters();
        return;
      }
      if (e.target.closest("[data-home-rogue]")) {
        state.cat = "weapons";
        resetSubStateForCatChange("weapons");
        state.clsFilter = "Rogue";
        state.modFilter = "all";
        state.prog = "all";
        state.query = "";
        el.searchInput.value = "";
        initFilterPills();
        enterMobileListMode();
        state.desktopBrowseOpen = true;
        state.desktopBrowsePinned = true;
        syncDesktopFocus();
        applyFilters();
        return;
      }
      const homeCatBtn = e.target.closest("[data-home-cat]");
      if (homeCatBtn) {
        const nextCat = homeCatBtn.dataset.homeCat || "all";
        state.cat = nextCat;
        resetSubStateForCatChange(state.cat);
        state.clsFilter = "all";
        state.query = "";
        el.searchInput.value = "";
        initFilterPills();
        enterMobileListMode();
        state.desktopBrowseOpen = true;
        state.desktopBrowsePinned = true;
        syncDesktopFocus();
        if (el.wikiView) el.wikiView.classList.add("search-mode");
        const nextHash = `#cat=${encodeURIComponent(nextCat)}`;
        if (location.hash !== nextHash) history.pushState(null, "", nextHash);
        applyFilters();
        return;
      }
      const refModBtn = e.target.closest("[data-ref-modifiers]");
      if (refModBtn) { openModifiersPage({ pool: refModBtn.dataset.refModifiers || "all" }); return; }
      const refMobBtn = e.target.closest("[data-ref-mobility]");
      if (refMobBtn) { openMobilityPage({ tab: refMobBtn.dataset.refMobility || "wings" }); return; }
      const refGuideBtn = e.target.closest("[data-ref-guide]");
      if (refGuideBtn) { openGuidePage(refGuideBtn.dataset.refGuide); return; }
      const refSwitch = e.target.closest("[data-ref-switch]");
      if (refSwitch) {
        const rid = refSwitch.dataset.refSwitch;
        if (rid === "modifiers") openModifiersPage({ pool: "all" });
        else if (rid === "mobility") openMobilityPage({ tab: "wings" });
        else openGuidePage(rid);
        return;
      }
      const jumpSec = e.target.closest("[data-jump-sec]");
      if (jumpSec) {
        const target = document.getElementById(jumpSec.dataset.jumpSec);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        if (jumpSec.dataset.focusId) {
          const inp = document.getElementById(jumpSec.dataset.focusId);
          if (inp) setTimeout(() => inp.focus(), 180);
        }
        return;
      }
      if (e.target.closest("#embedCollapseBtn") && activeEmbedGraph) {
        activeEmbedGraph.collapseAll();
        return;
      }
      if (e.target.closest("#expandGraphFullBtn") && state.selected?.kind === "item") {
        CD.setView("graph", { itemName: state.selected.data.name });
        return;
      }
      const gotoGraph = e.target.closest("[data-goto-graph]");
      if (gotoGraph) { CD.setView("graph", { itemName: gotoGraph.dataset.gotoGraph }); return; }

      if (e.target.closest("#viewAllEventsBtn")) {
        state.cat = "events";
        initFilterPills();
        applyFilters();
        return;
      }
      if (e.target.closest("#viewAllNpcsBtn")) {
        state.cat = "npcs";
        initFilterPills();
        applyFilters();
        return;
      }
      if (e.target.closest("#viewAllBossesBtn")) {
        state.cat = "bosses";
        resetSubStateForCatChange("bosses");
        initFilterPills();
        enterMobileListMode();
        state.desktopBrowseOpen = true;
        state.desktopBrowsePinned = true;
        syncDesktopFocus();
        applyFilters();
        return;
      }
      const rtab = e.target.closest("[data-rtab]");
      if (rtab) {
        state.recipeTab = rtab.dataset.rtab;
        renderDetail({ preserveScroll: true });
        return;
      }
      const grp = e.target.closest("[data-group]");
      if (grp) { openGroupModal(grp.dataset.group); return; }
      const demoZoom = e.target.closest("[data-demo-zoom]");
      if (demoZoom) {
        openDemoModal(demoZoom.dataset.demoName || "Demo", demoZoom.dataset.demoZoom, demoZoom.dataset.demoSrc || "v");
        return;
      }
      const bossBtn = e.target.closest("[data-boss]");
      if (bossBtn) { selectBoss(bossBtn.dataset.boss); return; }
      const npcBtn = e.target.closest("[data-npc]");
      if (npcBtn) { selectNpc(npcBtn.dataset.npc); return; }
      const eventBtn = e.target.closest("[data-event]");
      if (eventBtn) { selectEvent(eventBtn.dataset.event); return; }
      const buffBtn = e.target.closest("[data-buff]");
      if (buffBtn) { selectBuff(buffBtn.dataset.buff); return; }
      const biomeBtn = e.target.closest("[data-biome]");
      if (biomeBtn) { selectBiome(biomeBtn.dataset.biome); return; }
      const enemyBtn = e.target.closest("[data-enemy]");
      if (enemyBtn) { selectEnemy(enemyBtn.dataset.enemy); return; }
      const openBtn = e.target.closest("[data-open]");
      if (openBtn) { selectItem(openBtn.dataset.open); return; }
      const searchBtn = e.target.closest("[data-search]");
      if (searchBtn) {
        el.searchInput.value = searchBtn.dataset.search;
        state.query = searchBtn.dataset.search;
        state.cat = "all";
        state.src = "all";
        state.sub = "all";
        state.subFilter = "all";
        state.prog = "all";
        state.modFilter = "all";
        state.clsFilter = "all";
        state.matOnly = false;
        state.dualAmmo = false;
        state.trueMeleeOnly = false;
        state.dedicatedOnly = false;
        initFilterPills();
        syncModFilterButtons();
        syncProgFilterButtons();
        syncMatToggleBtn();
        syncSrcSelect();
        el.workspace.classList.remove("mobile-detail");
        el.wikiView.classList.remove("mobile-detail-active");
        if (CD.syncMobileSearchBar) CD.syncMobileSearchBar();
        applyFilters();
      }
    });

    el.detailActions.addEventListener("click", (e) => {
      if (e.target.closest("#openInGraphBtn") && state.selected?.kind === "item") {
        CD.setView("graph", { itemName: state.selected.data.name });
        return;
      }
      const copyBtn = e.target.closest("#copyLinkBtn");
      if (copyBtn) {
        const url = location.href;
        const done = () => {
          copyBtn.textContent = "✓ Copied";
          copyBtn.classList.add("active");
          setTimeout(() => {
            if (copyBtn.isConnected) {
              copyBtn.textContent = "Link";
              copyBtn.classList.remove("active");
            }
          }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done, done);
        } else {
          const ta = document.createElement("textarea");
          ta.value = url;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); } catch { /* ignore */ }
          ta.remove();
          done();
        }
        return;
      }
      const pinBtn = e.target.closest("#pinItemBtn");
      if (!pinBtn || !state.selected) return;
      const pinKey =
        state.selected.kind === "ref"
          ? `ref:${state.selected.data.id || "modifiers"}`
          : state.selected.kind === "boss"
          ? `boss:${state.selected.data.name}`
          : state.selected.kind === "npc"
          ? `npc:${state.selected.data.name}`
          : state.selected.kind === "event"
          ? `event:${state.selected.data.name}`
          : state.selected.kind === "buff"
          ? `buff:${state.selected.data.name}`
          : state.selected.kind === "biome"
          ? `biome:${state.selected.data.name}`
          : state.selected.kind === "enemy"
          ? `enemy:${state.selected.data.name}`
          : state.selected.data.name;
      const idx = state.watchlist.indexOf(pinKey);
      if (idx >= 0) state.watchlist.splice(idx, 1);
      else state.watchlist.unshift(pinKey);
      saveWatchlist();
      renderWatchlist();
      updateNavUi();
    });

    el.backBtn.addEventListener("click", () => {
      if (state.histIdx > 0) {
        state.histIdx -= 1;
        const entry = state.history[state.histIdx];
        selectEntry(entry.kind, entry.data, { fromHistory: true });
      }
    });
    el.fwdBtn.addEventListener("click", () => {
      if (state.histIdx < state.history.length - 1) {
        state.histIdx += 1;
        const entry = state.history[state.histIdx];
        selectEntry(entry.kind, entry.data, { fromHistory: true });
      }
    });
    if (el.desktopBrowseBtn) {
      el.desktopBrowseBtn.addEventListener("click", toggleDesktopBrowse);
    }
    if (el.mobileHomeBtn) {
      el.mobileHomeBtn.addEventListener("click", () => {
        history.replaceState(null, "", location.pathname + location.search);
        renderLanding();
      });
    }
    el.mobileBackBtn.addEventListener("click", () => {
      enterMobileListMode();
      if (
        location.hash.startsWith("#item=") ||
        location.hash.startsWith("#boss=") ||
        location.hash.startsWith("#npc=") ||
        location.hash.startsWith("#event=") ||
        location.hash.startsWith("#buff=") ||
        location.hash.startsWith("#biome=") ||
        location.hash.startsWith("#enemy=") ||
        location.hash.startsWith("#ref=")
      ) {
        history.replaceState(null, "", location.pathname + location.search);
      }
    });
    el.breadcrumbs.addEventListener("click", (e) => {
      if (e.target.closest("[data-go-home]")) {
        history.replaceState(null, "", location.pathname + location.search);
        renderLanding();
        return;
      }
      const jumpCat = e.target.closest("[data-jump-cat]");
      if (jumpCat) {
        state.cat = jumpCat.dataset.jumpCat;
        resetSubStateForCatChange(state.cat);
        state.clsFilter = "all";
        state.query = "";
        el.searchInput.value = "";
        initFilterPills();
        enterMobileListMode();
        state.desktopBrowseOpen = true;
        state.desktopBrowsePinned = true;
        syncDesktopFocus();
        applyFilters();
        return;
      }
      const btn = e.target.closest("[data-hist]");
      if (!btn) return;
      const idx = Number(btn.dataset.hist);
      if (idx >= 0 && idx < state.history.length) {
        state.histIdx = idx;
        const entry = state.history[idx];
        selectEntry(entry.kind, entry.data, { fromHistory: true });
      }
    });
  }

  Object.assign(CD, {
    applyFilters,
    renderList,
    appendListChunk,
    selectEntry,
    selectItem,
    selectBoss,
    selectNpc,
    selectEvent,
    selectBuff,
    selectBiome,
    selectEnemy,
    openModifiersPage,
    openMobilityPage,
    openGuidePage,
    updateNavUi,
    updateKbFocus,
    syncDesktopFocus,
    toggleDesktopBrowse,
    renderLanding,
    renderBossDetail,
    renderNpcDetail,
    renderEventDetail,
    renderModifiersPage,
    renderMobilityPage,
    renderBuffDetail,
    renderBiomeDetail,
    renderEnemyDetail,
    renderDetail,
    initFilterPills,
    initWiki,
  });
})();
