/* CalamityDex — View Router, Global Shortcuts & Application Bootstrap */
(() => {
  "use strict";

  const CD = window.CalamityDex;
  if (!CD) return;

  const {
    GUIDE_IDS,
    ITEMS,
    BOSSES,
    NPCS,
    bossByName,
    bossByAlias,
    npcByName,
    npcByLower,
    eventByName,
    eventByLower,
    buffByName,
    buffByLower,
    biomeByName,
    biomeByLower,
    enemyByName,
    enemyByLower,
    state,
    el,
    resolveItemByName,
    hideTooltip,
    saveWatchlist,
    renderWatchlist,
    fullGraph,
    spotState,
    openSpotlight,
    closeSpotlight,
    renderSpotlight,
    syncSpotlightActiveRow,
    renderSpotPreview,
    openSpotlightSelection,
    ensureProgressionGridBuilt,
    applyFilters,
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
    renderLanding,
    initFilterPills,
    initGraph,
    initGrid,
    initSpotlight,
    initWiki,
  } = CD;

  const DEFAULT_TITLE = "CalamityDex";
  const DEFAULT_GRAPH_ITEM = resolveItemByName("Exoblade") ? "Exoblade" : "Zenith";

  function updatePageTitle() {
    if (state.view === "grid") {
      document.title = "Progression Grid — CalamityDex";
    } else if (state.view === "graph") {
      document.title = `${(fullGraph && fullGraph.focus) || "Crafting Graph"} (Crafting Graph) — CalamityDex`;
    } else if (state.selected) {
      document.title = `${state.selected.data.name} — CalamityDex`;
    } else {
      document.title = DEFAULT_TITLE;
    }
  }

  function syncMobileSearchBar() {
    if (!el.app) return;
    const hide = state.view !== "wiki" || el.workspace.classList.contains("mobile-detail");
    el.app.classList.toggle("mobile-hide-search", hide);
  }

  function setView(view, opts = {}) {
    state.view = view;
    for (const tab of el.modeTabs) {
      tab.classList.toggle("active", tab.dataset.view === view);
    }
    el.wikiView.classList.toggle("hidden", view !== "wiki");
    el.gridView.classList.toggle("hidden", view !== "grid");
    el.graphView.classList.toggle("hidden", view !== "graph");
    if (view !== "grid" && el.pgDrawer && !el.pgDrawer.classList.contains("hidden")) {
      el.pgDrawer.classList.add("hidden");
      CD.syncDrawerBackdrop();
    }
    syncMobileSearchBar();
    hideTooltip();

    if (view === "grid") {
      if (ensureProgressionGridBuilt) ensureProgressionGridBuilt();
      if (!opts.skipHash && !opts.fromHistory && location.hash !== "#view=grid") {
        history.pushState(null, "", "#view=grid");
      }
    } else if (view === "graph") {
      const targetName =
        opts.itemName ||
        (state.selected && state.selected.kind === "item" ? state.selected.data.name : null) ||
        (fullGraph && fullGraph.focus) ||
        DEFAULT_GRAPH_ITEM;
      if (fullGraph) {
        fullGraph.recenter(targetName, { force: true, skipAnim: true, fromHistory: opts.fromHistory });
      }
      if (!opts.skipHash && !opts.fromHistory) {
        const focusName = (fullGraph && fullGraph.focus) || targetName;
        const nextHash = `#view=graph&item=${encodeURIComponent(focusName)}`;
        if (location.hash !== nextHash) history.pushState(null, "", nextHash);
      }
    } else if (!opts.skipHash && !opts.fromHistory) {
      if (state.selected) {
        const nextHash =
          state.selected.kind === "ref"
            ? `#ref=${state.selected.data.id || "modifiers"}`
            : `${
                state.selected.kind === "boss"
                  ? "#boss="
                  : state.selected.kind === "npc"
                  ? "#npc="
                  : state.selected.kind === "event"
                  ? "#event="
                  : state.selected.kind === "buff"
                  ? "#buff="
                  : state.selected.kind === "biome"
                  ? "#biome="
                  : state.selected.kind === "enemy"
                  ? "#enemy="
                  : "#item="
              }${encodeURIComponent(state.selected.data.name)}`;
        if (location.hash !== nextHash) history.pushState(null, "", nextHash);
      } else if (location.hash) {
        history.pushState(null, "", location.pathname + location.search);
      }
    }
    updatePageTitle();
  }

  CD.setView = setView;
  CD.syncMobileSearchBar = syncMobileSearchBar;
  CD.updatePageTitle = updatePageTitle;

  function safeDecode(str) {
    try {
      return decodeURIComponent(str);
    } catch {
      return str;
    }
  }

  function initFromHash(fromHistory = false) {
    const h = location.hash || "";
    if (h.startsWith("#view=grid")) {
      setView("grid", { skipHash: true, fromHistory });
      return;
    }
    if (h.startsWith("#view=graph")) {
      const m = h.match(/item=([^&]+)/);
      setView("graph", { itemName: m ? safeDecode(m[1]) : DEFAULT_GRAPH_ITEM, skipHash: true, fromHistory });
      return;
    }
    setView("wiki", { skipHash: true, fromHistory });
    if (h.startsWith("#search=")) {
      const q = safeDecode(h.slice("#search=".length));
      state.selected = null;
      state.query = q;
      if (el.searchInput) el.searchInput.value = q;
      if (el.wikiView) el.wikiView.classList.add("search-mode");
      if (el.workspace) {
        el.workspace.classList.remove("mobile-home", "mobile-detail");
        el.wikiView.classList.remove("mobile-home-active", "mobile-detail-active");
      }
      if (applyFilters) applyFilters();
      updatePageTitle();
      return;
    }
    if (h.startsWith("#cat=")) {
      const cat = safeDecode(h.slice("#cat=".length)) || "all";
      state.selected = null;
      state.cat = cat;
      state.query = "";
      if (el.searchInput) el.searchInput.value = "";
      if (initFilterPills) initFilterPills();
      if (el.wikiView) el.wikiView.classList.add("search-mode");
      if (el.workspace) {
        el.workspace.classList.remove("mobile-home", "mobile-detail");
        el.wikiView.classList.remove("mobile-home-active", "mobile-detail-active");
      }
      if (applyFilters) applyFilters();
      updatePageTitle();
      return;
    }
    if (el.wikiView) el.wikiView.classList.remove("search-mode");
    if (h.startsWith("#ref=modifiers")) {
      const mp = h.match(/pool=([^&]+)/);
      const mq = h.match(/q=([^&]+)/);
      openModifiersPage({
        pool: mp ? safeDecode(mp[1]) : "all",
        q: mq ? safeDecode(mq[1]) : "",
        skipHash: true,
        fromHistory,
      });
      return;
    }
    if (h.startsWith("#ref=mobility")) {
      const mt = h.match(/tab=([^&]+)/);
      const mq = h.match(/q=([^&]+)/);
      openMobilityPage({
        tab: mt ? safeDecode(mt[1]) : "wings",
        q: mq ? safeDecode(mq[1]) : "",
        skipHash: true,
        fromHistory,
      });
      return;
    }
    const mg = h.match(/^#ref=([a-z0-9-]+)/);
    if (mg && GUIDE_IDS.has(mg[1])) {
      const mt = h.match(/tab=([^&]+)/);
      const mq = h.match(/q=([^&]+)/);
      openGuidePage(mg[1], {
        tab: mt ? safeDecode(mt[1]) : "",
        q: mq ? safeDecode(mq[1]) : "",
        skipHash: true,
        fromHistory,
      });
      return;
    }
    const mb = h.match(/boss=([^&]+)/);
    if (mb) {
      const name = safeDecode(mb[1]);
      if (bossByName.has(name) || bossByAlias.has(name.toLowerCase())) {
        selectBoss(name, { skipHash: true, fromHistory });
        return;
      }
    }
    const mn = h.match(/npc=([^&]+)/);
    if (mn) {
      const name = safeDecode(mn[1]);
      if (npcByName.has(name) || npcByLower.has(name.toLowerCase())) {
        selectNpc(name, { skipHash: true, fromHistory });
        return;
      }
    }
    const me = h.match(/event=([^&]+)/);
    if (me) {
      const name = safeDecode(me[1]);
      if (eventByName.has(name) || eventByLower.has(name.toLowerCase())) {
        selectEvent(name, { skipHash: true, fromHistory });
        return;
      }
    }
    const mbf = h.match(/buff=([^&]+)/);
    if (mbf) {
      const name = safeDecode(mbf[1]);
      if (buffByName.has(name) || buffByLower.has(name.toLowerCase())) {
        selectBuff(name, { skipHash: true, fromHistory });
        return;
      }
    }
    const mbm = h.match(/biome=([^&]+)/);
    if (mbm) {
      const name = safeDecode(mbm[1]);
      if (biomeByName.has(name) || biomeByLower.has(name.toLowerCase())) {
        selectBiome(name, { skipHash: true, fromHistory });
        return;
      }
    }
    const men = h.match(/enemy=([^&]+)/);
    if (men) {
      const name = safeDecode(men[1]);
      if (enemyByName.has(name) || enemyByLower.has(name.toLowerCase())) {
        selectEnemy(name, { skipHash: true, fromHistory });
        return;
      }
    }
    const mi = h.match(/item=([^&]+)/);
    if (mi) {
      const name = safeDecode(mi[1]);
      if (resolveItemByName(name)) {
        selectItem(name, { skipHash: true, fromHistory });
        return;
      }
    }
    if (renderLanding) renderLanding();
  }

  function initGlobalEvents() {
    for (const tab of el.modeTabs) {
      tab.addEventListener("click", () => setView(tab.dataset.view));
    }

    el.brandHome.addEventListener("click", () => {
      setView("wiki", { skipHash: true });
      history.replaceState(null, "", location.pathname + location.search);
      if (renderLanding) renderLanding();
    });

    el.watchlistBtn.addEventListener("click", () => {
      const closed = el.watchlistDrawer.classList.toggle("hidden");
      el.watchlistBtn.setAttribute("aria-expanded", String(!closed));
      CD.syncDrawerBackdrop();
    });
    el.closeWatchlistBtn.addEventListener("click", () => {
      el.watchlistDrawer.classList.add("hidden");
      el.watchlistBtn.setAttribute("aria-expanded", "false");
      CD.syncDrawerBackdrop();
    });
    if (el.drawerBackdrop) {
      el.drawerBackdrop.addEventListener("click", () => {
        el.watchlistDrawer.classList.add("hidden");
        el.watchlistBtn.setAttribute("aria-expanded", "false");
        if (el.pgDrawer) el.pgDrawer.classList.add("hidden");
        CD.syncDrawerBackdrop();
      });
    }
    el.watchlistBody.addEventListener("click", (e) => {
      if (e.target.closest("[data-clear-pins]")) {
        state.watchlist = [];
        saveWatchlist();
        renderWatchlist();
        if (updateNavUi) updateNavUi();
        return;
      }
      const unpin = e.target.closest("[data-unpin]");
      if (unpin) {
        state.watchlist = state.watchlist.filter((x) => x !== unpin.dataset.unpin);
        saveWatchlist();
        renderWatchlist();
        if (updateNavUi) updateNavUi();
        return;
      }
      const refPin = e.target.closest("[data-ref-open]");
      if (refPin) {
        setView("wiki", { skipHash: true });
        const rid = refPin.dataset.refOpen;
        if (rid === "modifiers") openModifiersPage({ pool: "all" });
        else if (rid === "mobility") openMobilityPage({ tab: "wings" });
        else if (GUIDE_IDS.has(rid)) openGuidePage(rid);
        el.watchlistDrawer.classList.add("hidden");
        el.watchlistBtn.setAttribute("aria-expanded", "false");
        CD.syncDrawerBackdrop();
        return;
      }
      const bossBtn = e.target.closest("[data-boss]");
      if (bossBtn) {
        setView("wiki", { skipHash: true });
        selectBoss(bossBtn.dataset.boss);
        el.watchlistDrawer.classList.add("hidden");
        el.watchlistBtn.setAttribute("aria-expanded", "false");
        CD.syncDrawerBackdrop();
        return;
      }
      const npcBtn = e.target.closest("[data-npc]");
      if (npcBtn) {
        setView("wiki", { skipHash: true });
        selectNpc(npcBtn.dataset.npc);
        el.watchlistDrawer.classList.add("hidden");
        el.watchlistBtn.setAttribute("aria-expanded", "false");
        CD.syncDrawerBackdrop();
        return;
      }
      const eventBtn = e.target.closest("[data-event]");
      if (eventBtn) {
        setView("wiki", { skipHash: true });
        selectEvent(eventBtn.dataset.event);
        el.watchlistDrawer.classList.add("hidden");
        el.watchlistBtn.setAttribute("aria-expanded", "false");
        CD.syncDrawerBackdrop();
        return;
      }
      const buffBtn = e.target.closest("[data-buff]");
      if (buffBtn) {
        setView("wiki", { skipHash: true });
        selectBuff(buffBtn.dataset.buff);
        el.watchlistDrawer.classList.add("hidden");
        el.watchlistBtn.setAttribute("aria-expanded", "false");
        CD.syncDrawerBackdrop();
        return;
      }
      const biomeBtn = e.target.closest("[data-biome]");
      if (biomeBtn) {
        setView("wiki", { skipHash: true });
        selectBiome(biomeBtn.dataset.biome);
        el.watchlistDrawer.classList.add("hidden");
        el.watchlistBtn.setAttribute("aria-expanded", "false");
        CD.syncDrawerBackdrop();
        return;
      }
      const enemyBtn = e.target.closest("[data-enemy]");
      if (enemyBtn) {
        setView("wiki", { skipHash: true });
        selectEnemy(enemyBtn.dataset.enemy);
        el.watchlistDrawer.classList.add("hidden");
        el.watchlistBtn.setAttribute("aria-expanded", "false");
        CD.syncDrawerBackdrop();
        return;
      }
      const openBtn = e.target.closest("[data-open]");
      if (openBtn) {
        setView("wiki", { skipHash: true });
        selectItem(openBtn.dataset.open);
        el.watchlistDrawer.classList.add("hidden");
        el.watchlistBtn.setAttribute("aria-expanded", "false");
        CD.syncDrawerBackdrop();
      }
    });

    // Close Pinned drawer when clicking outside on desktop
    document.addEventListener("click", (e) => {
      if (el.watchlistDrawer.classList.contains("hidden")) return;
      if (e.target.closest("#watchlistDrawer") || e.target.closest("#watchlistBtn")) return;
      el.watchlistDrawer.classList.add("hidden");
      el.watchlistBtn.setAttribute("aria-expanded", "false");
      CD.syncDrawerBackdrop();
    });

    el.closeGroupModalBtn.addEventListener("click", () => CD.closeGroupModal(true));
    el.groupModal.addEventListener("click", (e) => {
      if (e.target === el.groupModal) {
        CD.closeGroupModal(true);
        return;
      }
      const openBtn = e.target.closest("[data-open]");
      if (openBtn) {
        CD.closeGroupModal(false);
        if (state.view === "graph" && fullGraph) fullGraph.recenter(openBtn.dataset.open);
        else {
          setView("wiki", { skipHash: true });
          selectItem(openBtn.dataset.open);
        }
      }
    });

    const demoModalEl = document.getElementById("demoModal");
    const closeDemoBtn = document.getElementById("closeDemoModalBtn");
    if (closeDemoBtn) closeDemoBtn.addEventListener("click", () => CD.closeDemoModal(true));
    if (demoModalEl) {
      demoModalEl.addEventListener("click", (e) => {
        if (e.target === demoModalEl) CD.closeDemoModal(true);
      });
    }

    // Global keyboard navigation (Spotlight + Wiki)
    document.addEventListener("keydown", (e) => {
      const inInput =
        document.activeElement &&
        (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "SELECT");

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (spotState.open) closeSpotlight();
        else openSpotlight();
        return;
      }
      if (e.key === "/" && !inInput && !spotState.open) {
        e.preventDefault();
        openSpotlight();
        return;
      }
      if (e.key.toLowerCase() === "b" && !inInput && !spotState.open && state.view === "wiki" && !CD.isMobileViewport()) {
        e.preventDefault();
        if (CD.toggleDesktopBrowse) CD.toggleDesktopBrowse();
        return;
      }

      if (spotState.open) {
        if (e.key === "Escape") {
          e.preventDefault();
          if (el.spotInput.value) {
            el.spotInput.value = "";
            spotState.idx = 0;
            renderSpotlight();
          } else {
            closeSpotlight();
          }
          return;
        }
        if (e.key === "ArrowDown" && spotState.results.length) {
          e.preventDefault();
          spotState.idx = (spotState.idx + 1) % spotState.results.length;
          syncSpotlightActiveRow();
          return;
        }
        if (e.key === "ArrowUp" && spotState.results.length) {
          e.preventDefault();
          spotState.idx = (spotState.idx - 1 + spotState.results.length) % spotState.results.length;
          syncSpotlightActiveRow();
          return;
        }
        if (e.key === "ArrowRight" && document.activeElement === el.spotInput && spotState.results.length) {
          if (el.spotInput.selectionStart === el.spotInput.value.length) {
            e.preventDefault();
            renderSpotPreview(spotState.results[spotState.idx]);
          }
          return;
        }
        if (e.key === "Tab" && !el.spotPreview.classList.contains("hidden")) {
          const chips = Array.from(el.spotPreview.querySelectorAll(".spot-drill-chip"));
          if (chips.length) {
            e.preventDefault();
            const cur = chips.indexOf(document.activeElement);
            const next = e.shiftKey ? (cur <= 0 ? chips.length - 1 : cur - 1) : (cur + 1) % chips.length;
            chips[next].focus();
          }
          return;
        }
        if (e.key === "Enter") {
          if (document.activeElement && document.activeElement.classList.contains("spot-drill-chip")) {
            e.preventDefault();
            document.activeElement.click();
            return;
          }
          if (spotState.results.length) {
            e.preventDefault();
            openSpotlightSelection(spotState.results[spotState.idx]);
          }
        }
        return;
      }

      if (e.key === "Escape") {
        const dModal = document.getElementById("demoModal");
        if (dModal && !dModal.classList.contains("hidden")) {
          CD.closeDemoModal(true);
          return;
        }
        if (!el.groupModal.classList.contains("hidden")) {
          CD.closeGroupModal(true);
          return;
        }
        if (!el.watchlistDrawer.classList.contains("hidden")) {
          el.watchlistDrawer.classList.add("hidden");
          el.watchlistBtn.setAttribute("aria-expanded", "false");
          CD.syncDrawerBackdrop();
          return;
        }
        if (el.pgDrawer && !el.pgDrawer.classList.contains("hidden")) {
          el.pgDrawer.classList.add("hidden");
          CD.syncDrawerBackdrop();
          return;
        }
        if (state.query) {
          el.searchInput.value = "";
          state.query = "";
          if (applyFilters) applyFilters();
        }
        return;
      }

      if (e.altKey && e.key === "ArrowLeft" && state.view === "wiki" && state.histIdx > 0) {
        e.preventDefault();
        state.histIdx -= 1;
        const entry = state.history[state.histIdx];
        selectEntry(entry.kind, entry.data, { fromHistory: true });
        return;
      }
      if (e.altKey && e.key === "ArrowRight" && state.view === "wiki" && state.histIdx < state.history.length - 1) {
        e.preventDefault();
        state.histIdx += 1;
        const entry = state.history[state.histIdx];
        selectEntry(entry.kind, entry.data, { fromHistory: true });
        return;
      }

      if (state.view === "wiki" && (document.activeElement === el.searchInput || !inInput)) {
        if (e.key === "ArrowDown" && state.filtered.length) {
          e.preventDefault();
          state.kbIndex = Math.min(state.filtered.length - 1, state.kbIndex + 1);
          if (state.kbIndex >= state.renderedCount && appendListChunk) appendListChunk(45);
          if (updateKbFocus) updateKbFocus();
        } else if (e.key === "ArrowUp" && state.filtered.length) {
          e.preventDefault();
          state.kbIndex = Math.max(0, state.kbIndex - 1);
          if (updateKbFocus) updateKbFocus();
        } else if (e.key === "Enter" && document.activeElement === el.searchInput && state.filtered.length) {
          const idx = state.kbIndex >= 0 ? state.kbIndex : 0;
          const entry = state.filtered[idx];
          selectEntry(entry.kind, entry.data);
        }
      }
    });

    window.addEventListener("hashchange", () => initFromHash(true));
    window.addEventListener("popstate", () => initFromHash(true));
  }

  // Bootstrap
  if (el.totalBadge) {
    el.totalBadge.textContent = `${ITEMS.length.toLocaleString()} items · ${BOSSES.length} bosses · ${NPCS.length} NPCs`;
  }
  if (initFilterPills) initFilterPills();
  if (initGraph) initGraph();
  if (initGrid) initGrid();
  if (initSpotlight) initSpotlight();
  if (initWiki) initWiki();
  initGlobalEvents();
  saveWatchlist();
  renderWatchlist();
  if (applyFilters) applyFilters();
  initFromHash();
})();
