/* CalamityDex — Keyboard-First Spotlight Search Overlay */
(() => {
  "use strict";

  const CD = window.CalamityDex;
  if (!CD) return;

  const {
    RECENT_KEY,
    GUIDE_IDS,
    REFERENCE_PAGES,
    ICONIC_ITEMS,
    KEY_BOSSES,
    MODIFIERS,
    MOBILITY,
    FISHING_GUIDE,
    byName,
    bossByName,
    usedIn,
    npcShopMap,
    eventDropsMap,
    buffSourcesMap,
    biomeDropsMap,
    enemyDropsMap,
    state,
    el,
    saveJson,
    standardRecipes,
    exhumeRecipes,
    pickPrimaryRecipe,
    getQuickHint,
    getSubMeta,
    parseQueryOperators,
    queryItemsAndBosses,
    searchModifiers,
    searchMobility,
    searchGuides,
    esc,
    spriteHtml,
    rarityClass,
    rarityStyleAttr,
    modBadgeHtml,
    primaryStatChip,
  } = CD;

  const spotState = {
    open: false,
    results: [],
    idx: 0,
    previewEntry: null,
    lastFocus: null,
  };

  function spotModBadge(entry) {
    if (!entry) return "";
    if (entry.mod === "calamity") return '<span class="spot-mod-badge">CAL</span>';
    if (entry.mod === "modified") return '<span class="spot-mod-badge modified">MOD</span>';
    return "";
  }

  function spotSubBadge(it) {
    if (!it || typeof getSubMeta !== "function") return "";
    const meta = getSubMeta(it);
    if (!meta || !meta.pillLabel) return "";
    return `<span class="spot-sub-badge" title="${esc(meta.label)}">${esc(meta.pillLabel)}</span>`;
  }

  function formatModStatSummary(stats) {
    return Object.entries(stats || {})
      .map(([k, v]) => {
        if (k === "pigion") return `${v}× Pigions`;
        const sign = v > 0 ? "+" : "";
        if (k === "def") return `${sign}${v} DEF`;
        if (k === "maxMana" || k === "mana") return `${sign}${v} Max Mana`;
        if (k === "maxLife") return `${sign}${v} Max HP`;
        if (k === "regen") return `${sign}${v} HP/s`;
        if (k === "ap") return `${sign}${v} AP`;
        if (k === "luck") return `${sign}${v} Luck`;
        if (k === "dr") return `${sign}${v}% DR`;
        if (k === "mspd" || k === "moveSpd") return `${sign}${v}% Move`;
        if (k === "aspd" || k === "meleeSpd") return `${sign}${v}% Melee Spd`;
        if (k === "stealthDmg") return `${sign}${v}% Stealth DMG`;
        if (k === "stealthGen") return `${sign}${v}% Stealth Gen`;
        if (k === "magicDmg") return `${sign}${v}% Magic DMG`;
        if (k === "manaCost") return `${sign}${v}% Mana Cost`;
        return `${sign}${v}% ${k.toUpperCase()}`;
      })
      .join(" · ");
  }

  function recordRecentQuery(q) {
    const clean = q.trim();
    if (!clean) return;
    state.recentQueries = [
      clean,
      ...state.recentQueries.filter((x) => x.toLowerCase() !== clean.toLowerCase()),
    ].slice(0, 8);
    saveJson(RECENT_KEY, state.recentQueries);
  }

  function openSpotlight(initialQuery) {
    spotState.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    spotState.open = true;
    spotState.previewEntry = null;
    el.spotShell.classList.remove("split-open");
    el.spotPreview.classList.add("hidden");
    el.spotBackdrop.classList.remove("hidden");
    if (typeof initialQuery === "string") el.spotInput.value = initialQuery;
    renderSpotlight();
    setTimeout(() => {
      el.spotInput.focus();
      el.spotInput.select();
    }, 10);
  }

  function closeSpotlight(restoreFocus = true) {
    spotState.open = false;
    el.spotBackdrop.classList.add("hidden");
    if (restoreFocus && spotState.lastFocus && spotState.lastFocus.isConnected) {
      spotState.lastFocus.focus();
    }
    spotState.lastFocus = null;
  }

  // O(1) active row update without re-querying or rebuilding the DOM list
  function syncSpotlightActiveRow() {
    const prev = el.spotList.querySelector(".spot-row.active");
    if (prev) {
      prev.classList.remove("active");
      prev.setAttribute("aria-selected", "false");
    }
    const next = el.spotList.querySelector(`.spot-row[data-sidx="${spotState.idx}"]`);
    if (next) {
      next.classList.add("active");
      next.setAttribute("aria-selected", "true");
      next.scrollIntoView({ block: "nearest" });
    }
    if (el.spotShell.classList.contains("split-open") && spotState.results[spotState.idx]) {
      renderSpotPreview(spotState.results[spotState.idx]);
    }
  }

  function renderSpotlight() {
    const raw = el.spotInput.value;
    el.spotClearBtn.classList.toggle("hidden", !raw);

    if (!raw.trim() && state.recentQueries.length) {
      el.spotRecent.classList.remove("hidden");
      el.spotRecent.innerHTML =
        '<span class="spot-hint-lbl">Recent</span>' +
        state.recentQueries.map((rq) => `<button type="button" class="op-chip" data-srec="${esc(rq)}">${esc(rq)}</button>`).join("");
    } else {
      el.spotRecent.classList.add("hidden");
    }

    const mobilityCount =
      (MOBILITY.wings || []).length + (MOBILITY.hooks || []).length + (MOBILITY.mounts || []).length;
    const crateCount = (FISHING_GUIDE.cratePairs || []).length * 2;
    const parsedQuery = raw.trim() ? parseQueryOperators(raw) : null;
    const qText = parsedQuery ? parsedQuery.text : "";

    let entries = [];
    let totalMatches = 0;
    if (!raw.trim()) {
      const guides = REFERENCE_PAGES.map((rp, idx) => ({
        kind: "ref",
        data: { ...rp, q: "" },
        score: 20 - idx * 0.5,
      }));
      const topItems = ICONIC_ITEMS.slice(0, 6)
        .map((n) => byName.get(n))
        .filter(Boolean)
        .map((it) => ({ kind: "item", data: it, score: 5 }));
      const topBosses = KEY_BOSSES.slice(0, 4)
        .map((n) => bossByName.get(n))
        .filter(Boolean)
        .map((b) => ({ kind: "boss", data: b, score: 4 }));
      entries = [...guides, ...topItems, ...topBosses];
      totalMatches = entries.length;
    } else {
      const { results } = queryItemsAndBosses(raw, { cat: "all", src: "any", prog: "all" });
      const modHits = searchModifiers ? searchModifiers(raw) : [];
      if (modHits.length) results.push(...modHits);
      const mobHits = searchMobility ? searchMobility(raw) : [];
      if (mobHits.length) results.push(...mobHits);
      const guideHits = searchGuides ? searchGuides(raw) : [];
      if (guideHits.length) results.push(...guideHits);
      results.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (a.kind !== b.kind) return a.kind === "boss" ? -1 : 1;
        if (a.kind === "item" && b.kind === "item") {
          const ra = CD.raritySortRank(a.data.r);
          const rb = CD.raritySortRank(b.data.r);
          if (rb !== ra) return rb - ra;
        }
        return a.data.name.localeCompare(b.data.name);
      });
      totalMatches = results.length;
      entries = results.slice(0, 36);
    }

    spotState.results = entries;
    if (spotState.idx >= entries.length) spotState.idx = 0;

    if (!entries.length) {
      el.spotList.innerHTML =
        '<div class="empty-note">No matches. Try <code>@"draedon\'s forge"</code>, <code>#rogue</code>, <code>sub:wings</code>, <code>sub:boss-summon</code>, <code>is:material</code>, <code>src:exhume</code>, <code>cat:consumables</code>, <code>mod:calamity</code>, <code>tier:postml</code>, <code>!calamitas</code>, <code>$bandit</code>, or <code>~acid</code>.</div>';
      return;
    }

    const countBar =
      totalMatches > entries.length
        ? `<div class="spot-count-bar">Showing ${entries.length} of ${totalMatches.toLocaleString()} matches — type more to narrow</div>`
        : "";

    el.spotList.innerHTML =
      countBar +
      entries
        .map((entry, i) => {
          const isAct = i === spotState.idx;
          const active = isAct ? " active" : "";
          if (entry.kind === "ref") {
            const r = entry.data;
            if (GUIDE_IDS.has(r.id)) {
              return `
                <button type="button" role="option" aria-selected="${isAct}" class="spot-row${active}" data-sidx="${i}">
                  <span class="sprite-box" style="color:${esc(r.color || "var(--accent)")};font-size:16px;">${esc(r.icon || "✦")}</span>
                  <span class="row-main">
                    <div class="spot-row-head">
                      <span class="row-title" style="display:flex;align-items:center;gap:6px;color:${esc(r.color || "var(--accent)")};">
                        <span>${esc(r.name)}</span>
                        <span class="mod-pool-pill">GUIDE</span>
                      </span>
                      <span class="stat-chip">Reference</span>
                    </div>
                    <div class="spot-row-line">${esc(r.sub || "")}</div>
                  </span>
                </button>
              `;
            }
            if (r.id === "mobility") {
              return `
                <button type="button" role="option" aria-selected="${isAct}" class="spot-row${active}" data-sidx="${i}">
                  <span class="sprite-box" style="color:var(--accent);font-size:16px;">✦</span>
                  <span class="row-main">
                    <div class="spot-row-head">
                      <span class="row-title" style="display:flex;align-items:center;gap:6px;color:var(--accent);">
                        <span>${esc(r.name)}</span>
                        <span class="mod-pool-pill">COMPARE</span>
                      </span>
                      <span class="stat-chip def">${mobilityCount} items</span>
                    </div>
                    <div class="spot-row-line">Compare flight time, height, speed, tracers, hover, hook reach &amp; mounts</div>
                  </span>
                </button>
              `;
            }
            const m = r.mod;
            const statSummary = m
              ? formatModStatSummary(m.stats)
              : `All ${MODIFIERS.length} prefixes (incl. Rogue), 6-tier reforge, Vouchers & Enchantments`;
            return `
              <button type="button" role="option" aria-selected="${isAct}" class="spot-row${active}" data-sidx="${i}">
                <span class="sprite-box" style="color:var(--gold);font-size:16px;">⚒</span>
                <span class="row-main">
                  <div class="spot-row-head">
                    <span class="row-title" style="display:flex;align-items:center;gap:6px;color:var(--gold);">
                      <span>${esc(m ? m.name : r.name)}</span>
                      <span class="mod-pool-pill">${esc(m ? m.pool : "REF")}</span>
                      ${m?.bis ? '<span class="mod-bis-tag">BiS</span>' : ""}
                      ${m ? spotModBadge(m) : ""}
                    </span>
                    <span class="stat-chip">${esc(m ? m.val : `${MODIFIERS.length} prefixes`)}</span>
                  </div>
                  <div class="spot-row-line">${esc(statSummary)}</div>
                </span>
              </button>
            `;
          }
          if (entry.kind === "boss") {
            const b = entry.data;
            return `
              <button type="button" role="option" aria-selected="${isAct}" class="spot-row${active}" data-sidx="${i}">
                <span class="sprite-box">${spriteHtml(b)}</span>
                <span class="row-main">
                  <div class="spot-row-head">
                    <span class="row-title" style="display:flex;align-items:center;gap:6px;">
                      <span>${esc(b.name)}</span>
                      <span class="boss-pill">${esc(b.tier)}</span>
                      ${spotModBadge(b)}
                    </span>
                    ${b.hp ? `<span class="stat-chip boss-hp">${esc(b.hp.split(" / ")[0])} HP</span>` : ""}
                  </div>
                  <div class="spot-row-line">${esc(b.shortSpawn)}</div>
                </span>
              </button>
            `;
          }
          if (entry.kind === "npc") {
            const n = entry.data;
            const shopCount = (npcShopMap.get(n.name) || []).length;
            return `
              <button type="button" role="option" aria-selected="${isAct}" class="spot-row${active}" data-sidx="${i}">
                <span class="sprite-box">${spriteHtml(n)}</span>
                <span class="row-main">
                  <div class="spot-row-head">
                    <span class="row-title" style="display:flex;align-items:center;gap:6px;">
                      <span>${esc(n.name)}</span>
                      <span class="npc-pill">${esc(n.tier)}</span>
                      ${spotModBadge(n)}
                    </span>
                    ${shopCount ? `<span class="stat-chip npc-shop">${shopCount} sold</span>` : '<span class="stat-chip npc-shop">NPC</span>'}
                  </div>
                  <div class="spot-row-line">${esc(n.shortUnlock)}</div>
                </span>
              </button>
            `;
          }
          if (entry.kind === "event") {
            const ev = entry.data;
            const lootCount = (eventDropsMap.get(ev.name) || []).length;
            return `
              <button type="button" role="option" aria-selected="${isAct}" class="spot-row${active}" data-sidx="${i}">
                <span class="sprite-box">${spriteHtml(ev)}</span>
                <span class="row-main">
                  <div class="spot-row-head">
                    <span class="row-title" style="display:flex;align-items:center;gap:6px;">
                      <span>${esc(ev.name)}</span>
                      <span class="event-pill">${esc(ev.tier)}</span>
                      ${spotModBadge(ev)}
                    </span>
                    ${lootCount ? `<span class="stat-chip event-drops">${lootCount} drops</span>` : '<span class="stat-chip event-drops">EVENT</span>'}
                  </div>
                  <div class="spot-row-line">${esc(ev.shortTrigger)}</div>
                </span>
              </button>
            `;
          }
          if (entry.kind === "buff") {
            const bf = entry.data;
            const srcCount = (buffSourcesMap.get(bf.name) || []).length;
            const pCls = bf.kind === "Debuff" ? "buff-pill debuff" : bf.kind === "Flask" ? "buff-pill flask" : "buff-pill";
            return `
              <button type="button" role="option" aria-selected="${isAct}" class="spot-row${active}" data-sidx="${i}">
                <span class="sprite-box">${spriteHtml(bf)}</span>
                <span class="row-main">
                  <div class="spot-row-head">
                    <span class="row-title" style="display:flex;align-items:center;gap:6px;">
                      <span>${esc(bf.name)}</span>
                      <span class="${pCls}">${esc(bf.kind)}</span>
                      ${spotModBadge(bf)}
                    </span>
                    ${srcCount ? `<span class="stat-chip">${srcCount} items</span>` : ""}
                  </div>
                  <div class="spot-row-line">${esc(bf.shortEffect)}</div>
                </span>
              </button>
            `;
          }
          if (entry.kind === "biome") {
            const bm = entry.data;
            const dropCount = (biomeDropsMap.get(bm.name) || []).length;
            return `
              <button type="button" role="option" aria-selected="${isAct}" class="spot-row${active}" data-sidx="${i}">
                <span class="sprite-box">${spriteHtml(bm)}</span>
                <span class="row-main">
                  <div class="spot-row-head">
                    <span class="row-title" style="display:flex;align-items:center;gap:6px;">
                      <span>${esc(bm.name)}</span>
                      <span class="biome-pill">${esc(bm.tier)}</span>
                      ${spotModBadge(bm)}
                    </span>
                    ${bm.isFishingHub ? `<span class="stat-chip def">${crateCount} crates</span>` : dropCount ? `<span class="stat-chip def">${dropCount} drops</span>` : ""}
                  </div>
                  <div class="spot-row-line">${esc(bm.shortDesc)}</div>
                </span>
              </button>
            `;
          }
          if (entry.kind === "enemy") {
            const en = entry.data;
            const dropCount = (enemyDropsMap.get(en.name) || []).length;
            return `
              <button type="button" role="option" aria-selected="${isAct}" class="spot-row${active}" data-sidx="${i}">
                <span class="sprite-box">${spriteHtml(en)}</span>
                <span class="row-main">
                  <div class="spot-row-head">
                    <span class="row-title" style="display:flex;align-items:center;gap:6px;">
                      <span>${esc(en.name)}</span>
                      <span class="enemy-pill">${esc(en.kind === "Mini-Boss" ? "MINI-BOSS" : en.kind === "Critter" ? "CRITTER" : "ENEMY")}</span>
                      ${spotModBadge(en)}
                    </span>
                    ${en.hp ? `<span class="stat-chip dmg">${esc(en.hp.split(" / ")[0])} HP</span>` : `<span class="stat-chip">${dropCount} drops</span>`}
                  </div>
                  <div class="spot-row-line">${esc(en.env || "Various")}${en.note ? ` · ${esc(en.note)}` : ""}</div>
                </span>
              </button>
            `;
          }
          const it = entry.data;
          const rec = pickPrimaryRecipe(it);
          const matchedAlias =
            qText && Array.isArray(it.aliases)
              ? it.aliases.find((a) => a.toLowerCase().includes(qText))
              : "";
          const aliasTag = matchedAlias ? ` <span class="spot-mini-chip">was: ${esc(matchedAlias)}</span>` : "";
          const ingChips = rec
            ? `<div class="spot-ing-chips">${rec.ings
                .slice(0, 4)
                .map(([n, q]) => `<span class="spot-mini-chip">${q}× ${esc(n)}</span>`)
                .join("")}${rec.ings.length > 4 ? `<span class="spot-mini-chip">+${rec.ings.length - 4} more</span>` : ""}</div>`
            : "";
          return `
            <button type="button" role="option" aria-selected="${isAct}" class="spot-row${active}" data-sidx="${i}">
              <span class="sprite-box">${spriteHtml(it)}</span>
              <span class="row-main">
                <div class="spot-row-head">
                  <span class="row-title" style="display:flex;align-items:center;gap:5px;min-width:0;">
                    <span class="${rarityClass(it.r, it.customColor)}" ${rarityStyleAttr(it)}>${esc(it.name)}</span>
                    ${spotSubBadge(it)}
                    ${spotModBadge(it)}
                  </span>
                  ${primaryStatChip(it)}
                </div>
                <div class="spot-row-line">${esc(getQuickHint(it.name))}${aliasTag}</div>
                ${ingChips}
              </span>
            </button>
          `;
        })
        .join("");
  }

  function renderSpotPreview(entry) {
    if (!entry) return;
    spotState.previewEntry = entry;
    el.spotShell.classList.add("split-open");
    el.spotPreview.classList.remove("hidden");

    if (entry.kind === "ref") {
      const r = entry.data;
      if (GUIDE_IDS.has(r.id)) {
        el.spotPreview.innerHTML = `
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="hero-sprite" style="width:48px;height:48px;font-size:22px;color:${esc(r.color || "var(--accent)")};">${esc(r.icon || "✦")}</div>
            <div>
              <div style="font-size:16px;font-weight:800;color:${esc(r.color || "var(--accent)")};text-shadow:var(--outline);">${esc(r.name)}</div>
              <div style="font-size:12px;color:var(--muted);">Player Reference Guide</div>
            </div>
          </div>
          <div style="font-size:13px;color:var(--muted);">${esc(r.sub || "")}</div>
          <button type="button" class="t-btn active" data-sopen="1" style="justify-content:center;">Open Full Guide (Enter)</button>
        `;
        return;
      }
      if (r.id === "mobility") {
        const wCount = (MOBILITY.wings || []).length;
        const hCount = (MOBILITY.hooks || []).length;
        const mCount = (MOBILITY.mounts || []).length;
        el.spotPreview.innerHTML = `
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="hero-sprite" style="width:48px;height:48px;font-size:22px;color:var(--accent);">✦</div>
            <div>
              <div style="font-size:16px;font-weight:800;color:var(--accent);text-shadow:var(--outline);">${esc(r.name)}</div>
              <div style="font-size:12px;color:var(--muted);">${wCount} Wings &amp; Tracers · ${hCount} Hooks · ${mCount} Mounts</div>
            </div>
          </div>
          <div style="font-size:13px;color:var(--muted);">Sortable comparison of flight time, max height, horizontal speed, Tracer run speed, hover ability, hook reach, and mount speeds.</div>
          <button type="button" class="t-btn active" data-sopen="1" style="justify-content:center;">Open Comparison Table (Enter)</button>
        `;
        return;
      }
      const m = r.mod;
      el.spotPreview.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="hero-sprite" style="width:48px;height:48px;font-size:22px;color:var(--gold);">⚒</div>
          <div>
            <div style="font-size:16px;font-weight:800;color:var(--gold);text-shadow:var(--outline);">${esc(m ? `${m.name} Modifier` : "Modifiers, Reforging & Enchantments")}</div>
            <div style="font-size:12px;color:var(--muted);">${esc(m ? `${m.pool.toUpperCase()} pool · Value ${m.val}` : "Goblin Tinkerer, Vouchers & Brimstone Witch")}</div>
          </div>
        </div>
        <div style="font-size:13px;color:var(--muted);">${
          m
            ? esc(formatModStatSummary(m.stats) || m.reworkNote || "")
            : `Compare all ${MODIFIERS.length} prefixes (incl. Rogue), 6-tier Remove Reforge RNG, 5 Tinkerer Vouchers, and 12 Brimstone Witch Enchantments.`
        }</div>
        <button type="button" class="t-btn active" data-sopen="1" style="justify-content:center;">Open Reforging &amp; Enchants (Enter)</button>
      `;
      return;
    }

    if (entry.kind === "boss") {
      const b = entry.data;
      el.spotPreview.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="hero-sprite boss-sprite" style="width:48px;height:48px;">${spriteHtml(b, b.name, true)}</div>
          <div>
            <div style="font-size:16px;font-weight:800;color:var(--boss);text-shadow:var(--outline);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span>${esc(b.name)}</span>${modBadgeHtml(b)}
            </div>
            <div style="font-size:12px;color:var(--muted);">${esc(b.biome)} · ${esc(b.time)}${b.dr ? ` · ${esc(b.dr)} DR` : ""}</div>
          </div>
        </div>
        <div style="font-size:13px;">${esc(b.shortSpawn)}</div>
        ${
          b.summonItems?.length
            ? `<div style="display:flex;flex-wrap:wrap;gap:5px;">${b.summonItems
                .map((sn) => `<button type="button" class="spot-drill-chip" data-sdrill="${esc(sn)}">${esc(sn)}</button>`)
                .join("")}</div>`
            : ""
        }
        <button type="button" class="t-btn active" data-sopen="1" style="justify-content:center;">Open Full Boss Page (Enter)</button>
      `;
      return;
    }

    if (entry.kind === "npc") {
      const n = entry.data;
      const shop = npcShopMap.get(n.name) || [];
      el.spotPreview.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="hero-sprite npc-sprite" style="width:48px;height:48px;">${spriteHtml(n, n.name, true)}</div>
          <div>
            <div style="font-size:16px;font-weight:800;color:var(--npc);text-shadow:var(--outline);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span>${esc(n.name)}</span>${modBadgeHtml(n)}
            </div>
            <div style="font-size:12px;color:var(--muted);">${esc(n.tier)} · ${esc(n.role)}</div>
          </div>
        </div>
        <div style="font-size:13px;">${esc(n.shortUnlock)}</div>
        ${n.bestSetup ? `<div class="best-setup-box" style="margin-top:0;"><strong>Best setup:</strong> ${esc(n.bestSetup)}</div>` : ""}
        ${
          shop.length
            ? `<div>
                <div class="cond-lbl" style="margin-bottom:4px;">Top Shop Items (${shop.length})</div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;">
                  ${shop.slice(0, 6).map((s) => `<button type="button" class="spot-drill-chip" data-sdrill="${esc(s.item.name)}">${esc(s.item.name)}</button>`).join("")}
                </div>
              </div>`
            : ""
        }
        <button type="button" class="t-btn active" data-sopen="1" style="justify-content:center;">Open Full NPC Page (Enter)</button>
      `;
      return;
    }

    if (entry.kind === "event") {
      const ev = entry.data;
      const loot = eventDropsMap.get(ev.name) || [];
      el.spotPreview.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="hero-sprite event-sprite" style="width:48px;height:48px;">${spriteHtml(ev, ev.name, true)}</div>
          <div>
            <div style="font-size:16px;font-weight:800;color:var(--event);text-shadow:var(--outline);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span>${esc(ev.name)}</span>${modBadgeHtml(ev)}
            </div>
            <div style="font-size:12px;color:var(--muted);">${esc(ev.time)} · ${esc(ev.prereq)}</div>
          </div>
        </div>
        <div style="font-size:13px;">${esc(ev.shortTrigger)}</div>
        ${
          ev.summonItems?.length
            ? `<div>
                <div class="cond-lbl" style="margin-bottom:4px;">Summon Items</div>
                <div style="display:flex;flex-wrap:wrap;gap:5px;">${ev.summonItems
                  .map((sn) => `<button type="button" class="spot-drill-chip" data-sdrill="${esc(sn)}">${esc(sn)}</button>`)
                  .join("")}</div>
              </div>`
            : ""
        }
        ${
          loot.length
            ? `<div>
                <div class="cond-lbl" style="margin-bottom:4px;">Notable Loot (${loot.length} total)</div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;">
                  ${loot.slice(0, 6).map((d) => `<button type="button" class="spot-drill-chip" data-sdrill="${esc(d.item.name)}">${esc(d.item.name)}</button>`).join("")}
                </div>
              </div>`
            : ""
        }
        <button type="button" class="t-btn active" data-sopen="1" style="justify-content:center;">Open Full Event Page (Enter)</button>
      `;
      return;
    }

    if (entry.kind === "buff") {
      const bf = entry.data;
      const srcs = buffSourcesMap.get(bf.name) || [];
      const isDebuff = bf.kind === "Debuff";
      el.spotPreview.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="hero-sprite ${isDebuff ? "debuff-sprite" : "buff-sprite"}" style="width:48px;height:48px;">${spriteHtml(bf, bf.name, true)}</div>
          <div>
            <div style="font-size:16px;font-weight:800;color:${isDebuff ? "var(--debuff)" : "var(--buff)"};text-shadow:var(--outline);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span>${esc(bf.name)}</span>${modBadgeHtml(bf)}
            </div>
            <div style="font-size:12px;color:var(--muted);">${esc(bf.kind)}${bf.element ? ` · ${esc(bf.element)}` : ""} · ${esc(bf.duration || "—")}</div>
          </div>
        </div>
        <div style="font-size:13px;">${esc(bf.effect || bf.shortEffect || "")}</div>
        ${
          srcs.length
            ? `<div>
                <div class="cond-lbl" style="margin-bottom:4px;">Sources (${srcs.length})</div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;">
                  ${srcs.slice(0, 6).map((it) => `<button type="button" class="spot-drill-chip" data-sdrill="${esc(it.name)}">${esc(it.name)}</button>`).join("")}
                </div>
              </div>`
            : ""
        }
        <button type="button" class="t-btn active" data-sopen="1" style="justify-content:center;">Open Full ${esc(bf.kind)} Page (Enter)</button>
      `;
      return;
    }

    if (entry.kind === "biome") {
      const bm = entry.data;
      el.spotPreview.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="hero-sprite biome-sprite" style="width:48px;height:48px;">${spriteHtml(bm, bm.name, true)}</div>
          <div>
            <div style="font-size:16px;font-weight:800;color:var(--biome);text-shadow:var(--outline);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span>${esc(bm.name)}</span>${modBadgeHtml(bm)}
            </div>
            <div style="font-size:12px;color:var(--muted);">${esc(bm.tier)}${bm.pylon ? ` · ${esc(bm.pylon)}` : ""}</div>
          </div>
        </div>
        <div style="font-size:13px;">${esc(bm.shortDesc)}</div>
        ${
          bm.crates?.length
            ? `<div>
                <div class="cond-lbl" style="margin-bottom:4px;">Biome Crates</div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;">
                  ${bm.crates.slice(0, 6).map((c) => `<button type="button" class="spot-drill-chip" data-sdrill="${esc(c)}">${esc(c)}</button>`).join("")}
                </div>
              </div>`
            : ""
        }
        <button type="button" class="t-btn active" data-sopen="1" style="justify-content:center;">Open Full Biome Page (Enter)</button>
      `;
      return;
    }

    if (entry.kind === "enemy") {
      const en = entry.data;
      const drops = enemyDropsMap.get(en.name) || [];
      el.spotPreview.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="hero-sprite enemy-sprite" style="width:48px;height:48px;">${spriteHtml(en, en.name, true)}</div>
          <div>
            <div style="font-size:16px;font-weight:800;color:var(--enemy);text-shadow:var(--outline);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span>${esc(en.name)}</span>${modBadgeHtml(en)}
            </div>
            <div style="font-size:12px;color:var(--muted);">${esc(en.env || "Various")}${en.hp ? ` · ${esc(en.hp.split(" / ")[0])} HP` : ""}</div>
          </div>
        </div>
        ${en.note ? `<div style="font-size:13px;">${esc(en.note)}</div>` : ""}
        ${
          drops.length
            ? `<div>
                <div class="cond-lbl" style="margin-bottom:4px;">Notable Drops (${drops.length})</div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;">
                  ${drops.slice(0, 6).map((d) => `<button type="button" class="spot-drill-chip" data-sdrill="${esc(d.item.name)}">${esc(d.item.name)}</button>`).join("")}
                </div>
              </div>`
            : ""
        }
        <button type="button" class="t-btn active" data-sopen="1" style="justify-content:center;">Open Full Enemy Page (Enter)</button>
      `;
      return;
    }

    const it = entry.data;
    const std = standardRecipes(it);
    const exh = exhumeRecipes(it);
    const primaryRec = pickPrimaryRecipe(it);
    const uses = usedIn.get(it.name) || [];
    el.spotPreview.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="hero-sprite" style="width:48px;height:48px;">${spriteHtml(it, it.name, true)}</div>
        <div style="min-width:0;flex:1;">
          <div style="font-size:16px;font-weight:800;text-shadow:var(--outline);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="${rarityClass(it.r, it.customColor)}" ${rarityStyleAttr(it)}>${esc(it.name)}</span>
            ${modBadgeHtml(it)}
          </div>
          <div style="margin-top:3px;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
            ${primaryStatChip(it)}
            ${spotSubBadge(it)}
            ${it.st?.trueMelee ? '<span class="tag-badge true-melee">True Melee</span>' : ""}
            ${it.aliases?.length ? `<span class="spot-mini-chip">aka ${esc(it.aliases.join(", "))}</span>` : ""}
          </div>
        </div>
      </div>
      ${
        primaryRec
          ? `<div>
              <div class="cond-lbl" style="margin-bottom:5px;">${exh.length && !std.length ? "Exhume" : "Craft"} @ ${esc(primaryRec.st)} (Tab / Enter to drill)</div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                ${primaryRec.ings.map(([n, q]) => `<button type="button" class="spot-drill-chip" data-sdrill="${esc(n)}">${q}× ${esc(n)}</button>`).join("")}
              </div>
            </div>`
          : `<div style="font-size:12.5px;color:var(--muted);">${esc(getQuickHint(it.name))}</div>`
      }
      ${it.calOverrides?.summary ? `<div style="font-size:12px;color:var(--mod-v);">Calamity: ${esc(it.calOverrides.summary)}</div>` : ""}
      ${it.drops?.length ? `<div><div class="cond-lbl" style="margin-bottom:4px;">Top Drops</div>${it.drops.slice(0, 4).map((d) => `<div style="font-size:12px;">• ${esc(d.src)} (${esc(d.rate)})</div>`).join("")}</div>` : ""}
      ${
        uses.length
          ? `<div>
              <div class="cond-lbl" style="margin-bottom:4px;">Used in (${uses.length})</div>
              <div style="display:flex;flex-wrap:wrap;gap:4px;">
                ${uses.slice(0, 8).map((u) => `<button type="button" class="spot-drill-chip" data-sdrill="${esc(u.item.name)}">${esc(u.item.name)}</button>`).join("")}
              </div>
            </div>`
          : ""
      }
      <div style="display:flex;gap:8px;">
        <button type="button" class="t-btn active" data-sopen="1" style="flex:1;justify-content:center;">Open Wiki Page (Enter)</button>
        <button type="button" class="t-btn" data-sgraph="${esc(it.name)}" style="justify-content:center;">Crafting Graph →</button>
      </div>
    `;
  }

  function openSpotlightSelection(entry) {
    if (!entry) return;
    recordRecentQuery(el.spotInput.value);
    closeSpotlight(false);
    if (entry.kind === "item" && state.view === "graph") {
      CD.fullGraph.recenter(entry.data.name);
      return;
    }
    if (entry.kind === "ref") {
      CD.setView("wiki", { skipHash: true });
      if (GUIDE_IDS.has(entry.data.id)) {
        CD.openGuidePage(entry.data.id, { tab: entry.data.tab || "", q: entry.data.q || "" });
      } else if (entry.data.id === "mobility") {
        CD.openMobilityPage({ tab: entry.data.tab || "wings", q: entry.data.q || "" });
      } else {
        CD.openModifiersPage({ pool: entry.data.pool || "all", q: entry.data.q || "" });
      }
      return;
    }
    CD.setView("wiki", { skipHash: true });
    CD.selectEntry(entry.kind, entry.data);
  }

  function initSpotlight() {
    el.openSpotlightBtn.addEventListener("click", () => openSpotlight());
    el.spotBackdrop.addEventListener("click", (e) => {
      if (e.target === el.spotBackdrop) closeSpotlight();
    });
    if (el.spotCloseBtn) {
      el.spotCloseBtn.addEventListener("click", closeSpotlight);
    }
    el.spotClearBtn.addEventListener("click", () => {
      el.spotInput.value = "";
      spotState.idx = 0;
      renderSpotlight();
      el.spotInput.focus();
    });
    let spotTimer = null;
    el.spotInput.addEventListener("input", () => {
      clearTimeout(spotTimer);
      spotTimer = setTimeout(() => {
        spotState.idx = 0;
        renderSpotlight();
        if (el.spotShell.classList.contains("split-open") && spotState.results.length) {
          renderSpotPreview(spotState.results[0]);
        }
      }, 45);
    });
    el.spotHints.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-op]");
      if (!chip) return;
      const op = chip.dataset.op;
      el.spotInput.value = op === "!" || op === "$" || op === "~" ? op : `${op} `;
      spotState.idx = 0;
      renderSpotlight();
      el.spotInput.focus();
    });
    el.spotRecent.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-srec]");
      if (!chip) return;
      el.spotInput.value = chip.dataset.srec;
      spotState.idx = 0;
      renderSpotlight();
      el.spotInput.focus();
    });
    el.spotList.addEventListener("click", (e) => {
      const row = e.target.closest("[data-sidx]");
      if (!row) return;
      openSpotlightSelection(spotState.results[Number(row.dataset.sidx)]);
    });
    el.spotPreview.addEventListener("click", (e) => {
      if (e.target.closest("[data-sopen]")) {
        openSpotlightSelection(spotState.previewEntry);
        return;
      }
      const gBtn = e.target.closest("[data-sgraph]");
      if (gBtn) {
        recordRecentQuery(el.spotInput.value);
        closeSpotlight();
        CD.setView("graph", { itemName: gBtn.dataset.sgraph });
        return;
      }
      const drill = e.target.closest("[data-sdrill]");
      if (drill) {
        el.spotInput.value = drill.dataset.sdrill;
        spotState.idx = 0;
        renderSpotlight();
        if (spotState.results.length) renderSpotPreview(spotState.results[0]);
        el.spotInput.focus();
      }
    });
  }

  Object.assign(CD, {
    spotState,
    openSpotlight,
    closeSpotlight,
    renderSpotlight,
    syncSpotlightActiveRow,
    renderSpotPreview,
    openSpotlightSelection,
    initSpotlight,
  });
})();
