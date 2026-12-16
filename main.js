/* ==========================================================================
   ASTROSHOPNVIDIA — CORE APPLICATION LOGIC
   Features: Theme Switcher, Cart Drawer, Compare Modal, FPS/PSU Lab, Filters
   ========================================================================== */

const ASTRO_APP = {
  state: {
    theme: localStorage.getItem("astro_theme") || "dark",
    cart: JSON.parse(localStorage.getItem("astro_cart") || "[]"),
    wishlist: JSON.parse(localStorage.getItem("astro_wishlist") || "[]"),
    compare: JSON.parse(localStorage.getItem("astro_compare") || "[]"),
    filter: "all",
    search: "",
    sort: "default"
  },

  init() {
    this.applyTheme(this.state.theme);
    if (typeof ASTRO_I18N !== "undefined") {
      ASTRO_I18N.applyTranslations();
    }
    this.bindGlobalEvents();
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
    });
  },

  /* ------------------------------------------------------------------------
     1. DARK / LIGHT THEME ENGINE
     ------------------------------------------------------------------------ */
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
    this.showToast(
      next === "dark"
        ? "AstroShopNvidia: Dark Space Mode"
        : "AstroShopNvidia: Titanium Light Mode"
    );
  },

  /* ------------------------------------------------------------------------
     2. GLOBAL EVENT LISTENERS
     ------------------------------------------------------------------------ */
  bindGlobalEvents() {
    const themeBtn = document.getElementById("theme-toggle-btn");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => this.toggleTheme());
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof ASTRO_I18N !== "undefined") {
          ASTRO_I18N.setLang(btn.dataset.lang);
        }
      });
    });

    const mobileBtn = document.getElementById("mobile-menu-btn");
    const navMenu = document.getElementById("nav-menu");
    if (mobileBtn && navMenu) {
      mobileBtn.addEventListener("click", () => {
        navMenu.classList.toggle("open");
      });
    }

    window.addEventListener("scroll", () => {
      const header = document.querySelector(".header");
      if (header) {
        header.classList.toggle("scrolled", window.scrollY > 20);
      }
    });

    // Catalog Filter Tabs
    document.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        this.state.filter = tab.dataset.filter || "all";
        this.renderProductsGrid();
      });
    });

    // Search & Sort
    const searchInput = document.getElementById("catalog-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.state.search = e.target.value.trim().toLowerCase();
        this.renderProductsGrid();
      });
    }

    const sortSelect = document.getElementById("catalog-sort");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        this.state.sort = e.target.value;
        this.renderProductsGrid();
      });
    }

    // Cart Drawer Triggers
    const openCartBtn = document.getElementById("open-cart-btn");
    const closeCartBtn = document.getElementById("close-cart-btn");
    const drawerBackdrop = document.getElementById("drawer-backdrop");
    if (openCartBtn) openCartBtn.addEventListener("click", () => this.toggleCartDrawer(true));
    if (closeCartBtn) closeCartBtn.addEventListener("click", () => this.toggleCartDrawer(false));
    if (drawerBackdrop) drawerBackdrop.addEventListener("click", () => this.toggleCartDrawer(false));

    // Compare Modal Triggers
    const openCompareBtn = document.getElementById("open-compare-btn");
    const closeCompareBtn = document.getElementById("close-compare-btn");
    const compareModal = document.getElementById("compare-modal");
    if (openCompareBtn) openCompareBtn.addEventListener("click", () => this.openCompareModal());
    if (closeCompareBtn && compareModal) {
      closeCompareBtn.addEventListener("click", () => compareModal.classList.remove("open"));
    }

    // Checkout Form Submit
    const checkoutBtn = document.getElementById("checkout-submit-btn");
    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", () => this.handleCheckout());
    }
  },

  /* ------------------------------------------------------------------------
     3. PRODUCTS RENDERING, FILTERING & SORTING
     ------------------------------------------------------------------------ */
  getFilteredProducts() {
    if (typeof ASTRO_PRODUCTS === "undefined") return [];
    let list = [...ASTRO_PRODUCTS];

    if (this.state.filter === "rtx50") {
      list = list.filter((p) => p.series === "RTX 50 Series");
    } else if (this.state.filter === "rtx40") {
      list = list.filter((p) => p.series === "RTX 40 Series");
    } else if (this.state.filter === "amd") {
      list = list.filter((p) => p.brand === "AMD");
    } else if (this.state.filter === "sale") {
      list = list.filter((p) => p.isSale);
    }

    if (this.state.search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(this.state.search) ||
          p.vram.toLowerCase().includes(this.state.search) ||
          p.vendor.toLowerCase().includes(this.state.search)
      );
    }

    if (this.state.sort === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (this.state.sort === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (this.state.sort === "vram-desc") {
      list.sort((a, b) => b.vramGb - a.vramGb);
    }

    return list;
  },

  renderProductsGrid() {
    const grid = document.getElementById("products-grid");
    if (!grid || typeof ASTRO_PRODUCTS === "undefined") return;

    const isHomeFeatured = grid.dataset.mode === "featured";
    let items = isHomeFeatured
      ? ASTRO_PRODUCTS.filter((p) => p.isHit).slice(0, 4)
      : this.getFilteredProducts();

    const addText = typeof ASTRO_I18N !== "undefined" ? ASTRO_I18N.t("addToCart") : "В корзину";
    const detailsText = typeof ASTRO_I18N !== "undefined" ? ASTRO_I18N.t("details") : "Подробнее";

    grid.innerHTML = items
      .map((item) => {
        const isWish = this.state.wishlist.includes(item.id);
        const isComp = this.state.compare.includes(item.id);
        const brandBadgeClass = item.brand === "AMD" ? "badge-amd" : "badge-rtx";
        const discountPct = item.oldPrice
          ? Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100)
          : 0;

        return `
          <article class="product-card">
            <div class="product-badges">
              <span class="badge-tag ${brandBadgeClass}">${item.series}</span>
              ${item.isSale ? `<span class="badge-tag badge-sale">-${discountPct}%</span>` : ""}
            </div>

            <div class="product-quick-actions">
              <button class="quick-action-btn ${isWish ? "active" : ""}" 
                      title="Wishlist" 
                      onclick="ASTRO_APP.toggleWishlist('${item.id}')">♥</button>
              <button class="quick-action-btn ${isComp ? "active" : ""}" 
                      title="Compare" 
                      onclick="ASTRO_APP.toggleCompare('${item.id}')">⚖</button>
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

            <div class="product-rating">
              ★★★★★ <strong>${item.rating.toFixed(1)}</strong> <span>(${item.reviewsCount})</span>
            </div>

            <div class="product-footer">
              <div class="price-block">
                ${item.oldPrice ? `<span class="price-old">$${item.oldPrice.toLocaleString()}</span>` : ""}
                <span class="price-current">$${item.price.toLocaleString()}</span>
              </div>
              <div style="display:flex; gap:8px;">
                <button class="btn btn-ghost btn-sm" onclick="ASTRO_APP.openProductPage('${item.id}')">${detailsText}</button>
                <button class="btn btn-primary btn-sm" onclick="ASTRO_APP.addToCart('${item.id}')">${addText}</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  },

  openProductPage(id) {
    window.location.href = `product.html?id=${encodeURIComponent(id)}`;
  },

  /* ------------------------------------------------------------------------
     4. CART, WISHLIST & COMPARISON LOGIC
     ------------------------------------------------------------------------ */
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
    if (existing) {
      existing.qty += 1;
    } else {
      this.state.cart.push({ id: productId, qty: 1 });
    }

    this.saveState();
    this.renderCart();
    this.showToast(`+ ${product.name}`);
  },

  changeCartQty(productId, delta) {
    const idx = this.state.cart.findIndex((c) => c.id === productId);
    if (idx === -1) return;

    this.state.cart[idx].qty += delta;
    if (this.state.cart[idx].qty <= 0) {
      this.state.cart.splice(idx, 1);
    }
    this.saveState();
    this.renderCart();
  },

  toggleCartDrawer(open) {
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (drawer) drawer.classList.toggle("open", open);
    if (backdrop) backdrop.classList.toggle("open", open);
  },

  renderCart() {
    const body = document.getElementById("cart-drawer-body");
    const totalEl = document.getElementById("cart-total-price");
    if (!body || typeof ASTRO_PRODUCTS === "undefined") return;

    if (this.state.cart.length === 0) {
      const emptyMsg = typeof ASTRO_I18N !== "undefined" ? ASTRO_I18N.t("cartEmpty") : "Корзина пуста";
      body.innerHTML = `<p style="color:var(--text-secondary); text-align:center; padding:40px 10px;">${emptyMsg}</p>`;
      if (totalEl) totalEl.textContent = "$0";
      return;
    }

    let total = 0;
    body.innerHTML = this.state.cart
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
              <div style="color:var(--accent-primary); font-family:var(--font-mono); font-weight:700; margin-top:4px;">
                $${lineSum.toLocaleString()}
              </div>
              <div class="cart-qty-controls">
                <button class="qty-btn" onclick="ASTRO_APP.changeCartQty('${p.id}', -1)">−</button>
                <span style="font-family:var(--font-mono); font-weight:700;">${entry.qty}</span>
                <button class="qty-btn" onclick="ASTRO_APP.changeCartQty('${p.id}', 1)">+</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    if (totalEl) totalEl.textContent = `$${total.toLocaleString()}`;
  },

  handleCheckout() {
    if (this.state.cart.length === 0) return;
    this.state.cart = [];
    this.saveState();
    this.renderCart();
    this.toggleCartDrawer(false);
    this.showToast("AstroShopNvidia: Заказ принят! Менеджер свяжется с вами.");
  },

  toggleWishlist(productId) {
    const idx = this.state.wishlist.indexOf(productId);
    if (idx === -1) {
      this.state.wishlist.push(productId);
      this.showToast("Добавлено в избранное ♥");
    } else {
      this.state.wishlist.splice(idx, 1);
      this.showToast("Удалено из избранного");
    }
    this.saveState();
    this.renderProductsGrid();
  },

  toggleCompare(productId) {
    const idx = this.state.compare.indexOf(productId);
    if (idx === -1) {
      if (this.state.compare.length >= 3) {
        this.state.compare.shift();
      }
      this.state.compare.push(productId);
      this.showToast("Добавлено к сравнению ⚖");
    } else {
      this.state.compare.splice(idx, 1);
    }
    this.saveState();
    this.renderProductsGrid();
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
            <tr>
              <th>Модель</th>
              ${selected.map((p) => `<td><strong>${p.name}</strong></td>`).join("")}
            </tr>
            <tr>
              <th>Цена</th>
              ${selected.map((p) => `<td style="color:var(--accent-primary); font-weight:800;">$${p.price}</td>`).join("")}
            </tr>
            <tr>
              <th>Видеопамять</th>
              ${selected.map((p) => `<td>${p.vram} (${p.bus})</td>`).join("")}
            </tr>
            <tr>
              <th>Boost Clock</th>
              ${selected.map((p) => `<td>${p.boostClock}</td>`).join("")}
            </tr>
            <tr>
              <th>TDP / БП</th>
              ${selected.map((p) => `<td>${p.tdp}W / от ${p.recommendedPsu}W</td>`).join("")}
            </tr>
            <tr>
              <th>Cyberpunk 2077 (2K)</th>
              ${selected.map((p) => `<td><strong>${p.fpsBase1440p.cyberpunk} FPS</strong></td>`).join("")}
            </tr>
          </table>
        </div>
      `;
    }

    modal.classList.add("open");
  },

  /* ------------------------------------------------------------------------
     5. INTERACTIVE FPS & PSU CALCULATOR
     ------------------------------------------------------------------------ */
  initFpsCalculator() {
    const gpuSelect = document.getElementById("calc-gpu-select");
    const cpuSelect = document.getElementById("calc-cpu-select");
    const resSelect = document.getElementById("calc-res-select");

    if (!gpuSelect || !cpuSelect || !resSelect || typeof ASTRO_PRODUCTS === "undefined") return;

    gpuSelect.innerHTML = ASTRO_PRODUCTS.map(
      (g) => `<option value="${g.id}">${g.name} ($${g.price})</option>`
    ).join("");

    cpuSelect.innerHTML = ASTRO_CPUS.map(
      (c) => `<option value="${c.id}">${c.name}</option>`
    ).join("");

    const recalculate = () => {
      const gpu = ASTRO_PRODUCTS.find((g) => g.id === gpuSelect.value) || ASTRO_PRODUCTS[0];
      const cpu = ASTRO_CPUS.find((c) => c.id === cpuSelect.value) || ASTRO_CPUS[0];
      const res = ASTRO_RESOLUTIONS[resSelect.value] || ASTRO_RESOLUTIONS["1440p"];

      const factor = cpu.multiplier * res.factor;
      const fpsCp = Math.round(gpu.fpsBase1440p.cyberpunk * factor);
      const fpsCs = Math.round(gpu.fpsBase1440p.cs2 * factor);
      const fpsAw = Math.round(gpu.fpsBase1440p.alanWake2 * factor);
      const fpsBm = Math.round(gpu.fpsBase1440p.blackMyth * factor);

      this.setBar("fps-cp", fpsCp, 260);
      this.setBar("fps-cs", fpsCs, 650);
      this.setBar("fps-aw", fpsAw, 200);
      this.setBar("fps-bm", fpsBm, 180);

      const psuEl = document.getElementById("calc-psu-output");
      if (psuEl) {
        const totalWatt = Math.max(gpu.recommendedPsu, Math.ceil((gpu.tdp + cpu.tdp + 150) / 50) * 50);
        psuEl.textContent = `${totalWatt}W 80+ Gold`;
      }
    };

    gpuSelect.addEventListener("change", recalculate);
    cpuSelect.addEventListener("change", recalculate);
    resSelect.addEventListener("change", recalculate);
    recalculate();
  },

  setBar(prefix, value, max) {
    const valEl = document.getElementById(`${prefix}-val`);
    const barEl = document.getElementById(`${prefix}-bar`);
    if (valEl) valEl.textContent = `${value} FPS`;
    if (barEl) {
      const pct = Math.min(100, Math.max(8, Math.round((value / max) * 100)));
      barEl.style.width = `${pct}%`;
    }
  },

  /* ------------------------------------------------------------------------
     6. PROMO COUNTDOWN TIMER & PRODUCT DETAIL PAGE
     ------------------------------------------------------------------------ */
  initCountdown() {
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-mins");
    const sEl = document.getElementById("cd-secs");
    if (!dEl || !hEl || !mEl || !sEl) return;

    const target = Date.now() + 3 * 24 * 60 * 60 * 1000 + 14 * 3600 * 1000;
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      dEl.textContent = String(days).padStart(2, "0");
      hEl.textContent = String(hours).padStart(2, "0");
      mEl.textContent = String(mins).padStart(2, "0");
      sEl.textContent = String(secs).padStart(2, "0");
    };
    tick();
    setInterval(tick, 1000);
  },

  renderProductDetailPage() {
    const wrap = document.getElementById("product-detail-container");
    if (!wrap || typeof ASTRO_PRODUCTS === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || ASTRO_PRODUCTS[0].id;
    const p = ASTRO_PRODUCTS.find((item) => item.id === id) || ASTRO_PRODUCTS[0];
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
          <div class="product-rating" style="font-size:1rem;">
            ★★★★★ <strong>${p.rating.toFixed(1)}</strong> <span>(${p.reviewsCount} reviews)</span>
          </div>
          <p style="color:var(--text-secondary); margin-bottom:22px; font-size:1.05rem;">${desc}</p>

          <ul style="display:flex; flex-direction:column; gap:10px; margin-bottom:28px;">
            ${highlights.map((h) => `<li style="display:flex; gap:10px;"><span style="color:var(--accent-primary);">✔</span><span>${h}</span></li>`).join("")}
          </ul>

          <div style="display:flex; align-items:center; gap:20px; flex-wrap:wrap; padding:20px; background:var(--bg-card); border-radius:var(--radius-lg); border:1px solid var(--border-accent);">
            <div>
              ${p.oldPrice ? `<div class="price-old">$${p.oldPrice.toLocaleString()}</div>` : ""}
              <div class="price-current" style="font-size:2rem;">$${p.price.toLocaleString()}</div>
            </div>
            <button class="btn btn-primary btn-lg" onclick="ASTRO_APP.addToCart('${p.id}')">${addText}</button>
            <button class="btn btn-outline" onclick="ASTRO_APP.toggleCompare('${p.id}')">⚖ Compare</button>
          </div>
        </div>
      </div>
    `;
  },

  initFaqAccordion() {
    document.querySelectorAll(".faq-question").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        if (item) item.classList.toggle("active");
      });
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
    toast.innerHTML = `<span style="color:var(--accent-primary);">⚡</span><span>${message}</span>`;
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
