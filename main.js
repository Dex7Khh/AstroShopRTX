/* ==========================================================================
   ASTROSHOPNVIDIA — CORE APPLICATION LOGIC (v2.1.26)
   ========================================================================== */

const ASTRO_APP = {
  state: {
    theme: localStorage.getItem("astro_theme") === "light" ? "light" : "dark",
    cart: JSON.parse(localStorage.getItem("astro_cart") || "[]"),
    wishlist: JSON.parse(localStorage.getItem("astro_wishlist") || "[]"),
    compare: JSON.parse(localStorage.getItem("astro_compare") || "[]"),
    filter: "all",
    search: "",
    sort: "default",
    lastOrderId: null
  },

  init() {
    this.applyTheme(this.state.theme);
    if (typeof ASTRO_I18N !== "undefined") {
      ASTRO_I18N.applyTranslations();
    }
    this.bindGlobalEvents();
    this.syncFilterTabsFromUrl();
    this.updateBadges();
    this.renderCart();
    this.renderProductsGrid();
    this.initFpsCalculator();
    this.initCountdown();
    this.renderProductDetailPage();
    this.initFaqAccordion();

    document.addEventListener("astro:langChanged", () => {
      this.renderProductsGrid();
      this.renderCart();
      this.renderProductDetailPage();
      this.initFpsCalculator(true);
      if (document.getElementById("compare-modal")?.classList.contains("open")) {
        this.openCompareModal();
      }
    });
  },

  applyTheme(theme) {
    this.state.theme = theme;
    localStorage.setItem("astro_theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
    const themeIcon = document.getElementById("theme-toggle-icon");
    if (themeIcon) {
      themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
    }
  },

  toggleTheme() {
    const next = this.state.theme === "dark" ? "light" : "dark";
    this.applyTheme(next);
    const msg = typeof ASTRO_I18N !== "undefined"
      ? ASTRO_I18N.t(next === "dark" ? "themeDarkToast" : "themeLightToast")
      : next;
    this.showToast(msg);
  },

  syncFilterTabsFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const wishParam = params.get("wishlist");
    if (wishParam === "1") {
      this.state.filter = "wishlist";
      document.querySelectorAll(".filter-tab").forEach((t) => {
        t.classList.toggle("active", t.dataset.filter === "wishlist");
      });
    }
  },

  bindGlobalEvents() {
    document.getElementById("theme-toggle-btn")?.addEventListener("click", () => this.toggleTheme());

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof ASTRO_I18N !== "undefined") ASTRO_I18N.setLang(btn.dataset.lang);
      });
    });

    const mobileBtn = document.getElementById("mobile-menu-btn");
    const navMenu = document.getElementById("nav-menu");
    if (mobileBtn && navMenu) {
      mobileBtn.setAttribute("aria-expanded", "false");
      mobileBtn.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("open");
        mobileBtn.setAttribute("aria-expanded", String(isOpen));
      });
      navMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          navMenu.classList.remove("open");
          mobileBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    window.addEventListener("scroll", () => {
      document.querySelector(".header")?.classList.toggle("scrolled", window.scrollY > 20);
    });

    document.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        this.state.filter = tab.dataset.filter || "all";
        this.renderProductsGrid();
      });
    });

    document.getElementById("catalog-search")?.addEventListener("input", (e) => {
      this.state.search = e.target.value.trim().toLowerCase();
      this.renderProductsGrid();
    });

    document.getElementById("catalog-sort")?.addEventListener("change", (e) => {
      this.state.sort = e.target.value;
      this.renderProductsGrid();
    });

    document.getElementById("open-cart-btn")?.addEventListener("click", () => this.toggleCartDrawer(true));
    document.getElementById("close-cart-btn")?.addEventListener("click", () => this.toggleCartDrawer(false));
    document.getElementById("drawer-backdrop")?.addEventListener("click", () => this.toggleCartDrawer(false));

    const compareModal = document.getElementById("compare-modal");
    document.getElementById("open-compare-btn")?.addEventListener("click", () => this.openCompareModal());
    document.getElementById("close-compare-btn")?.addEventListener("click", () => compareModal?.classList.remove("open"));
    compareModal?.addEventListener("click", (e) => {
      if (e.target === compareModal) compareModal.classList.remove("open");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        compareModal?.classList.remove("open");
        this.toggleCartDrawer(false);
        navMenu?.classList.remove("open");
      }
    });

    document.getElementById("checkout-submit-btn")?.addEventListener("click", () => this.handleCheckout());
  },

  resetFilters() {
    this.state.filter = "all";
    this.state.search = "";
    this.state.sort = "default";
    const searchEl = document.getElementById("catalog-search");
    const sortEl = document.getElementById("catalog-sort");
    if (searchEl) searchEl.value = "";
    if (sortEl) sortEl.value = "default";
    document.querySelectorAll(".filter-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.filter === "all");
    });
    this.renderProductsGrid();
  },

  getFilteredProducts() {
    if (typeof ASTRO_PRODUCTS === "undefined") return [];
    let list = [...ASTRO_PRODUCTS];

    if (this.state.filter === "rtx50") list = list.filter((p) => p.series === "RTX 50 Series");
    else if (this.state.filter === "rtx40") list = list.filter((p) => p.series === "RTX 40 Series");
    else if (this.state.filter === "amd") list = list.filter((p) => p.brand === "AMD");
    else if (this.state.filter === "sale") list = list.filter((p) => p.isSale);
    else if (this.state.filter === "wishlist") list = list.filter((p) => this.state.wishlist.includes(p.id));

    if (this.state.search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(this.state.search) ||
          p.vram.toLowerCase().includes(this.state.search) ||
          p.vendor.toLowerCase().includes(this.state.search)
      );
    }

    if (this.state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (this.state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (this.state.sort === "vram-desc") list.sort((a, b) => b.vramGb - a.vramGb);

    return list;
  },

  renderProductsGrid() {
    const grid = document.getElementById("products-grid");
    if (!grid || typeof ASTRO_PRODUCTS === "undefined") return;

    const isHomeFeatured = grid.dataset.mode === "featured";
    const items = isHomeFeatured
      ? ASTRO_PRODUCTS.filter((p) => p.isHit).slice(0, 4)
      : this.getFilteredProducts();

    if (!items.length) {
      const emptyText = typeof ASTRO_I18N !== "undefined" ? ASTRO_I18N.t("emptyCatalog") : "Ничего не найдено";
      const resetText = typeof ASTRO_I18N !== "undefined" ? ASTRO_I18N.t("resetFilters") : "Сбросить";
      grid.innerHTML = `
        <div style="grid-column:1/-1; text-align:center; padding:48px 20px; background:var(--bg-card); border:1px solid var(--border-color); border-radius:var(--radius-lg);">
          <p style="color:var(--text-secondary); margin-bottom:16px;">${emptyText}</p>
          <button type="button" class="btn btn-outline" onclick="ASTRO_APP.resetFilters()">${resetText}</button>
        </div>
      `;
      return;
    }

    const addText = typeof ASTRO_I18N !== "undefined" ? ASTRO_I18N.t("addToCart") : "В корзину";
    const inCartText = typeof ASTRO_I18N !== "undefined" ? ASTRO_I18N.t("inCart") : "В корзине";
    const detailsText = typeof ASTRO_I18N !== "undefined" ? ASTRO_I18N.t("details") : "Подробнее";

    grid.innerHTML = items
      .map((item) => {
        const isWish = this.state.wishlist.includes(item.id);
        const isComp = this.state.compare.includes(item.id);
        const inCart = this.state.cart.some((c) => c.id === item.id);
        const brandBadgeClass = item.brand === "AMD" ? "badge-amd" : "badge-rtx";
        const discountPct = item.oldPrice ? Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100) : 0;

        return `
          <article class="product-card">
            <div class="product-badges">
              <span class="badge-tag ${brandBadgeClass}">${item.series}</span>
              ${item.isSale ? `<span class="badge-tag badge-sale">-${discountPct}%</span>` : ""}
            </div>
            <div class="product-quick-actions">
              <button type="button" class="quick-action-btn ${isWish ? "active" : ""}" title="Wishlist" onclick="ASTRO_APP.toggleWishlist('${item.id}')">♥</button>
              <button type="button" class="quick-action-btn ${isComp ? "active" : ""}" title="Compare" onclick="ASTRO_APP.toggleCompare('${item.id}')">⚖</button>
            </div>
            <div class="product-img-box" onclick="ASTRO_APP.openProductPage('${item.id}')">
              <img src="${item.image}" alt="${item.name}" loading="lazy" />
            </div>
            <div class="product-vendor">${item.vendor}</div>
            <h3 class="product-title" onclick="ASTRO_APP.openProductPage('${item.id}')">${item.name}</h3>
            <div class="product-specs-mini">
              <span class="spec-pill">${item.vram}</span>
              <span class="spec-pill">${item.bus}</span>
              <span class="spec-pill">${item.tdp}W</span>
            </div>
            <div class="product-rating">★★★★★ <strong>${item.rating.toFixed(1)}</strong> <span>(${item.reviewsCount})</span></div>
            <div class="product-footer">
              <div class="price-block">
                ${item.oldPrice ? `<span class="price-old">$${item.oldPrice.toLocaleString()}</span>` : ""}
                <span class="price-current">$${item.price.toLocaleString()}</span>
              </div>
              <div style="display:flex; gap:8px;">
                <button type="button" class="btn btn-ghost btn-sm" onclick="ASTRO_APP.openProductPage('${item.id}')">${detailsText}</button>
                <button type="button" class="btn ${inCart ? "btn-outline" : "btn-primary"} btn-sm" onclick="ASTRO_APP.addToCart('${item.id}')">${inCart ? inCartText : addText}</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  },

  openProductPage(id) {
    window.location.href = `products.html?id=${encodeURIComponent(id)}`;
  },

  saveState() {
    localStorage.setItem("astro_cart", JSON.stringify(this.state.cart));
    localStorage.setItem("astro_wishlist", JSON.stringify(this.state.wishlist));
    localStorage.setItem("astro_compare", JSON.stringify(this.state.compare));
    this.updateBadges();
  },

  updateBadges() {
    const totalQty = this.state.cart.reduce((sum, entry) => sum + entry.qty, 0);
    const cartBadge = document.getElementById("cart-count-badge");
    const wishBadge = document.getElementById("wish-count-badge");
    const compBadge = document.getElementById("compare-count-badge");
    if (cartBadge) cartBadge.textContent = totalQty;
    if (wishBadge) wishBadge.textContent = this.state.wishlist.length;
    if (compBadge) compBadge.textContent = this.state.compare.length;
  },

  addToCart(productId) {
    const product = ASTRO_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    const existing = this.state.cart.find((c) => c.id === productId);
    if (existing) existing.qty += 1;
    else this.state.cart.push({ id: productId, qty: 1 });
    this.state.lastOrderId = null;
    this.saveState();
    this.renderCart();
    this.renderProductsGrid();
    this.showToast(`+ ${product.name}`);
  },

  changeCartQty(productId, delta) {
    const idx = this.state.cart.findIndex((c) => c.id === productId);
    if (idx === -1) return;
    this.state.cart[idx].qty += delta;
    if (this.state.cart[idx].qty <= 0) this.state.cart.splice(idx, 1);
    this.saveState();
    this.renderCart();
    this.renderProductsGrid();
  },

  toggleCartDrawer(open) {
    document.getElementById("cart-drawer")?.classList.toggle("open", open);
    document.getElementById("drawer-backdrop")?.classList.toggle("open", open);
  },

  renderCart() {
    const body = document.getElementById("cart-drawer-body");
    const totalEl = document.getElementById("cart-total-price");
    if (!body || typeof ASTRO_PRODUCTS === "undefined") return;

    if (this.state.cart.length === 0) {
      const emptyMsg = typeof ASTRO_I18N !== "undefined" ? ASTRO_I18N.t("cartEmpty") : "Корзина пуста";
      const orderNote = this.state.lastOrderId
        ? `<div style="margin-top:14px; padding:12px; border-radius:var(--radius-sm); background:rgba(118,185,0,0.12); border:1px solid var(--border-accent); color:var(--accent-primary); font-family:var(--font-mono); font-size:0.84rem;">${ASTRO_I18N.t("checkoutSuccess")}${this.state.lastOrderId}</div>`
        : "";
      body.innerHTML = `<p style="color:var(--text-secondary); text-align:center; padding:40px 10px;">${emptyMsg}</p>${orderNote}`;
      if (totalEl) totalEl.textContent = "$0";
      return;
    }

    let total = 0;
    const itemsHtml = this.state.cart
      .map((entry) => {
        const p = ASTRO_PRODUCTS.find((item) => item.id === entry.id);
        if (!p) return "";
        const lineSum = p.price * entry.qty;
        total += lineSum;
        return `
          <div class="cart-item">
            <img src="${p.image}" alt="${p.name}" />
            <div class="cart-item-info">
              <div style="font-weight:700; font-size:0.88rem; line-height:1.25;">${p.name}</div>
              <div style="color:var(--accent-primary); font-family:var(--font-mono); font-weight:700; margin-top:4px;">$${lineSum.toLocaleString()}</div>
              <div class="cart-qty-controls">
                <button type="button" class="qty-btn" onclick="ASTRO_APP.changeCartQty('${p.id}', -1)">−</button>
                <span style="font-family:var(--font-mono); font-weight:700;">${entry.qty}</span>
                <button type="button" class="qty-btn" onclick="ASTRO_APP.changeCartQty('${p.id}', 1)">+</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    const formHtml = `
      <div style="margin-top:8px; padding-top:14px; border-top:1px solid var(--border-color); display:flex; flex-direction:column; gap:10px;">
        <input type="text" id="checkout-name" class="input-control" placeholder="${ASTRO_I18N.t("checkoutName")}" />
        <input type="tel" id="checkout-phone" class="input-control" placeholder="${ASTRO_I18N.t("checkoutPhone")}" />
        <select id="checkout-delivery" class="input-control">
          <option value="courier">${ASTRO_I18N.t("checkoutDeliveryCourier")}</option>
          <option value="pickup">${ASTRO_I18N.t("checkoutDeliveryPickup")}</option>
        </select>
      </div>
    `;

    body.innerHTML = itemsHtml + formHtml;
    if (totalEl) totalEl.textContent = `$${total.toLocaleString()}`;
  },

  handleCheckout() {
    if (this.state.cart.length === 0) return;
    const name = document.getElementById("checkout-name")?.value.trim() || "";
    const phone = document.getElementById("checkout-phone")?.value.trim() || "";
    if (name.length < 2 || phone.replace(/\D/g, "").length < 9) {
      this.showToast(ASTRO_I18N.t("checkoutError"));
      return;
    }
    const orderId = `ASN-${Date.now().toString().slice(-6)}`;
    this.state.lastOrderId = orderId;
    this.state.cart = [];
    this.saveState();
    this.renderCart();
    this.renderProductsGrid();
    this.showToast(`${ASTRO_I18N.t("checkoutSuccess")}${orderId}`);
  },

  toggleWishlist(productId) {
    const idx = this.state.wishlist.indexOf(productId);
    if (idx === -1) {
      this.state.wishlist.push(productId);
      this.showToast("♥");
    } else {
      this.state.wishlist.splice(idx, 1);
    }
    this.saveState();
    this.renderProductsGrid();
  },

  toggleCompare(productId) {
    const idx = this.state.compare.indexOf(productId);
    if (idx === -1) {
      if (this.state.compare.length >= 3) this.state.compare.shift();
      this.state.compare.push(productId);
      this.showToast("⚖");
    } else {
      this.state.compare.splice(idx, 1);
    }
    this.saveState();
    this.renderProductsGrid();
  },

  clearCompare() {
    this.state.compare = [];
    this.saveState();
    this.renderProductsGrid();
    this.openCompareModal();
  },

  openCompareModal() {
    const modal = document.getElementById("compare-modal");
    const container = document.getElementById("compare-table-container");
    if (!modal || !container) return;

    const selected = this.state.compare
      .map((id) => ASTRO_PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);

    if (selected.length < 2) {
      const msg = typeof ASTRO_I18N !== "undefined" ? ASTRO_I18N.t("compareEmpty") : "Выберите минимум 2 карты";
      container.innerHTML = `<p style="color:var(--text-secondary); padding:24px 0;">${msg}</p>`;
    } else {
      container.innerHTML = `
        <div class="compare-table-wrap">
          <table class="compare-table">
            <tr><th>GPU</th>${selected.map((p) => `<td><strong>${p.name}</strong></td>`).join("")}</tr>
            <tr><th>Price</th>${selected.map((p) => `<td style="color:var(--accent-primary); font-weight:800;">$${p.price}</td>`).join("")}</tr>
            <tr><th>VRAM</th>${selected.map((p) => `<td>${p.vram} (${p.bus})</td>`).join("")}</tr>
            <tr><th>Boost</th>${selected.map((p) => `<td>${p.boostClock}</td>`).join("")}</tr>
            <tr><th>Upscaling</th>${selected.map((p) => `<td>${p.dlss}</td>`).join("")}</tr>
            <tr><th>Interface</th>${selected.map((p) => `<td>${p.interface}</td>`).join("")}</tr>
            <tr><th>TDP / PSU</th>${selected.map((p) => `<td>${p.tdp}W / ${p.recommendedPsu}W</td>`).join("")}</tr>
            <tr><th>Cyberpunk (2K)</th>${selected.map((p) => `<td><strong>${p.fpsBase1440p.cyberpunk} FPS</strong></td>`).join("")}</tr>
            <tr><th>Action</th>${selected.map((p) => `<td><button type="button" class="btn btn-primary btn-sm" onclick="ASTRO_APP.addToCart('${p.id}')">${ASTRO_I18N.t("addToCart")}</button></td>`).join("")}</tr>
          </table>
        </div>
        <div style="margin-top:16px; display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-ghost btn-sm" onclick="ASTRO_APP.clearCompare()">${ASTRO_I18N.t("clearCompare")}</button>
        </div>
      `;
    }
    modal.classList.add("open");
  },

  initFpsCalculator(preserveSelection = false) {
    const gpuSelect = document.getElementById("calc-gpu-select");
    const cpuSelect = document.getElementById("calc-cpu-select");
    const resSelect = document.getElementById("calc-res-select");
    if (!gpuSelect || !cpuSelect || !resSelect || typeof ASTRO_PRODUCTS === "undefined") return;

    const prevGpu = preserveSelection ? gpuSelect.value : null;
    const prevCpu = preserveSelection ? cpuSelect.value : null;

    gpuSelect.innerHTML = ASTRO_PRODUCTS.map((g) => `<option value="${g.id}">${g.name} ($${g.price})</option>`).join("");
    cpuSelect.innerHTML = ASTRO_CPUS.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
    if (prevGpu && ASTRO_PRODUCTS.some((g) => g.id === prevGpu)) gpuSelect.value = prevGpu;
    if (prevCpu && ASTRO_CPUS.some((c) => c.id === prevCpu)) cpuSelect.value = prevCpu;

    const recalculate = () => {
      const gpu = ASTRO_PRODUCTS.find((g) => g.id === gpuSelect.value) || ASTRO_PRODUCTS[0];
      const cpu = ASTRO_CPUS.find((c) => c.id === cpuSelect.value) || ASTRO_CPUS[0];
      const res = ASTRO_RESOLUTIONS[resSelect.value] || ASTRO_RESOLUTIONS["1440p"];
      const factor = cpu.multiplier * res.factor;

      this.setBar("fps-cp", Math.round(gpu.fpsBase1440p.cyberpunk * factor), 260);
      this.setBar("fps-cs", Math.round(gpu.fpsBase1440p.cs2 * factor), 650);
      this.setBar("fps-aw", Math.round(gpu.fpsBase1440p.alanWake2 * factor), 200);
      this.setBar("fps-bm", Math.round(gpu.fpsBase1440p.blackMyth * factor), 180);

      const psuEl = document.getElementById("calc-psu-output");
      const rawLoad = gpu.tdp + cpu.tdp + 150;
      const totalWatt = Math.max(gpu.recommendedPsu, Math.ceil(rawLoad / 50) * 50);
      const headroomPct = Math.round(((totalWatt - rawLoad) / totalWatt) * 100);
      if (psuEl) psuEl.textContent = `${totalWatt}W 80+ Gold (+${headroomPct}% запас)`;
    };

    gpuSelect.onchange = recalculate;
    cpuSelect.onchange = recalculate;
    resSelect.onchange = recalculate;
    recalculate();
  },

  copyBuildSummary() {
    const gpu = ASTRO_PRODUCTS.find((g) => g.id === document.getElementById("calc-gpu-select")?.value) || ASTRO_PRODUCTS[0];
    const cpu = ASTRO_CPUS.find((c) => c.id === document.getElementById("calc-cpu-select")?.value) || ASTRO_CPUS[0];
    const res = document.getElementById("calc-res-select")?.value || "1440p";
    const psu = document.getElementById("calc-psu-output")?.textContent || "";
    const text = `AstroShopNvidia Build: ${gpu.name} + ${cpu.name} @ ${res} | PSU: ${psu}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    this.showToast(ASTRO_I18N.t("buildCopied"));
  },

  setBar(prefix, value, max) {
    const valEl = document.getElementById(`${prefix}-val`);
    const barEl = document.getElementById(`${prefix}-bar`);
    if (valEl) valEl.textContent = `${value} FPS`;
    if (barEl) barEl.style.width = `${Math.min(100, Math.max(8, Math.round((value / max) * 100)))}%`;
  },

  initCountdown() {
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-mins");
    const sEl = document.getElementById("cd-secs");
    if (!dEl || !hEl || !mEl || !sEl) return;

    const target = Date.now() + 3 * 24 * 60 * 60 * 1000 + 14 * 3600 * 1000;
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      dEl.textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
      hEl.textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
      mEl.textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
      sEl.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
    };
    tick();
    setInterval(tick, 1000);
  },

  renderProductDetailPage() {
    const wrap = document.getElementById("product-detail-container");
    if (!wrap || typeof ASTRO_PRODUCTS === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const p = ASTRO_PRODUCTS.find((item) => item.id === params.get("id")) || ASTRO_PRODUCTS[0];
    const lang = typeof ASTRO_I18N !== "undefined" ? ASTRO_I18N.currentLang : "ru";
    const desc = p.description[lang] || p.description.ru;
    const highlights = p.highlights[lang] || p.highlights.ru;
    const addText = typeof ASTRO_I18N !== "undefined" ? ASTRO_I18N.t("addToCart") : "В корзину";

    wrap.innerHTML = `
      <div class="builder-grid" style="align-items:center;">
        <div class="hero-gpu-card">
          <span class="hero-gpu-badge">${p.series} • ${p.vendor}</span>
          <div class="hero-gpu-img-wrap" style="height:340px;">
            <img src="${p.image}" alt="${p.name}" style="max-height:300px;" />
          </div>
          <div class="hero-gpu-specs">
            <div class="hero-spec-box"><strong>${p.vram}</strong><span>VRAM</span></div>
            <div class="hero-spec-box"><strong>${p.boostClock}</strong><span>Boost</span></div>
            <div class="hero-spec-box"><strong>${p.recommendedPsu}W</strong><span>PSU</span></div>
          </div>
        </div>
        <div>
          <span class="section-badge">${p.brand} OFFICIAL</span>
          <h1 class="section-title" style="margin-bottom:14px;">${p.name}</h1>
          <div class="product-rating" style="font-size:1rem;">★★★★★ <strong>${p.rating.toFixed(1)}</strong> <span>(${p.reviewsCount} reviews)</span></div>
          <p style="color:var(--text-secondary); margin-bottom:22px; font-size:1.05rem;">${desc}</p>
          <ul style="display:flex; flex-direction:column; gap:10px; margin-bottom:28px;">
            ${highlights.map((h) => `<li style="display:flex; gap:10px;"><span style="color:var(--accent-primary);">✔</span><span>${h}</span></li>`).join("")}
          </ul>
          <div style="display:flex; align-items:center; gap:20px; flex-wrap:wrap; padding:20px; background:var(--bg-card); border-radius:var(--radius-lg); border:1px solid var(--border-accent);">
            <div>
              ${p.oldPrice ? `<div class="price-old">$${p.oldPrice.toLocaleString()}</div>` : ""}
              <div class="price-current" style="font-size:2rem;">$${p.price.toLocaleString()}</div>
            </div>
            <button type="button" class="btn btn-primary btn-lg" onclick="ASTRO_APP.addToCart('${p.id}')">${addText}</button>
            <button type="button" class="btn btn-outline" onclick="ASTRO_APP.toggleCompare('${p.id}')">⚖ Compare</button>
          </div>
        </div>
      </div>
    `;
  },

  initFaqAccordion() {
    document.querySelectorAll(".faq-question").forEach((btn) => {
      btn.addEventListener("click", () => btn.closest(".faq-item")?.classList.toggle("active"));
    });
  },

  showToast(message) {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    const icon = document.createElement("span");
    icon.style.color = "var(--accent-primary)";
    icon.textContent = "⚡";
    const text = document.createElement("span");
    text.textContent = String(message);
    toast.append(icon, text);
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(40px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  }
};

document.addEventListener("DOMContentLoaded", () => ASTRO_APP.init());

