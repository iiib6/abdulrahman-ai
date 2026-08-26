/* ============================================================
   تكنو ستور | TechnoStore - Main JavaScript Logic
   إدارة المنتجات، السلة، المفضلة، الفلترة، والشراء
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  // Application State
  let products = [];
  let cart = JSON.parse(localStorage.getItem("techno_cart") || "[]");
  let wishlist = JSON.parse(localStorage.getItem("techno_wishlist") || "[]");
  let activeCategory = "all";
  let searchQuery = "";
  let currentSort = "default";
  let activeQuickProduct = null;

  // DOM Elements
  const productsContainer = document.getElementById("productsGrid");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartBtn = document.getElementById("cartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartItemsList = document.getElementById("cartItemsList");
  const cartCountBadge = document.getElementById("cartCountBadge");
  const wishlistCountBadge = document.getElementById("wishlistCountBadge");
  const cartSubtotalEl = document.getElementById("cartSubtotal");
  const cartTotalEl = document.getElementById("cartTotal");
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const categoryPills = document.querySelectorAll(".category-pill");
  const quickViewModal = document.getElementById("quickViewModal");
  const closeQuickViewBtn = document.getElementById("closeQuickViewBtn");
  const checkoutModal = document.getElementById("checkoutModal");
  const closeCheckoutBtn = document.getElementById("closeCheckoutBtn");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const checkoutForm = document.getElementById("checkoutForm");
  const receiptModal = document.getElementById("receiptModal");
  const closeReceiptBtn = document.getElementById("closeReceiptBtn");
  const themeToggleBtn = document.getElementById("themeToggleBtn");

  // Initial Load
  init();

  async function init() {
    setupEventListeners();
    updateBadges();
    await loadProducts();
    setupTheme();
  }

  // Load Products Data
  async function loadProducts() {
    try {
      const res = await fetch("data/products.json");
      if (!res.ok) throw new Error("Failed to load products file");
      products = await res.json();
    } catch (err) {
      console.warn("Using fallback local dataset", err);
      products = getFallbackProducts();
    }
    renderProducts();
  }

  // Render Products Grid
  function renderProducts() {
    if (!productsContainer) return;

    let filtered = products.filter((p) => {
      const matchesCategory = activeCategory === "all" || p.category === activeCategory;
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    // Apply Sorting
    if (currentSort === "price-low") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (currentSort === "price-high") {
      filtered.sort((a, b) => b.price - a.price);
    } else if (currentSort === "rating") {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    if (filtered.length === 0) {
      productsContainer.innerHTML = `
        <div class="empty-state">
          <i class="bi bg-box-seam"></i>
          <h3>لم يتم العثور على منتجات!</h3>
          <p>جرّب البحث باسم آخر أو تغيير قسم الفلترة.</p>
        </div>
      `;
      return;
    }

    productsContainer.innerHTML = filtered.map((p) => createProductCardHTML(p)).join("");

    // Attach event listeners for product actions
    document.querySelectorAll(".btn-add-cart").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const pid = e.currentTarget.dataset.id;
        addToCart(pid);
      });
    });

    document.querySelectorAll(".wishlist-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const pid = e.currentTarget.dataset.id;
        toggleWishlist(pid);
      });
    });

    document.querySelectorAll(".btn-quick-view").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const pid = e.currentTarget.dataset.id;
        openQuickView(pid);
      });
    });
  }

  // Create Product Card HTML
  function createProductCardHTML(p) {
    const isWishlisted = wishlist.includes(p.id);
    return `
      <div class="product-card" data-id="${p.id}">
        <div class="product-thumb">
          ${p.badge ? `<span class="badge-tag">${p.badge}</span>` : ""}
          <button class="wishlist-btn ${isWishlisted ? "active" : ""}" data-id="${p.id}" title="إضافة للمفضلة">
            <i class="bi ${isWishlisted ? "bi-heart-fill" : "bi-heart"}"></i>
          </button>
          <img src="${p.image}" alt="${p.name}" loading="lazy" />
        </div>
        <div class="product-body">
          <span class="product-brand">${p.brand}</span>
          <h3 class="product-name">${p.name}</h3>
          <div class="product-rating">
            <i class="bi bi-star-fill"></i>
            <strong>${p.rating}</strong>
            <span>(${p.reviewsCount} تقييم)</span>
          </div>
          <div class="product-footer">
            <div class="price-box">
              <span class="current-price">$${p.price}</span>
              ${p.oldPrice ? `<span class="old-price">$${p.oldPrice}</span>` : ""}
            </div>
            <div class="card-actions">
              <button class="btn-quick-view" data-id="${p.id}" title="معاينة سريعة">
                <i class="bi bi-eye"></i>
              </button>
              <button class="btn-add-cart" data-id="${p.id}">
                <i class="bi bi-cart-plus"></i> إضافة
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Cart Functions
  function addToCart(productId, qty = 1) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const existingIndex = cart.findIndex((item) => item.id === productId);
    if (existingIndex > -1) {
      cart[existingIndex].quantity += qty;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: qty,
      });
    }

    saveCart();
    showToast(`تمت إضافة "${product.name}" إلى السلة`, "success");
    openCartDrawer();
  }

  function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCart();
    renderCart();
    showToast("تم إزالة المنتج من السلة", "info");
  }

  function updateQuantity(productId, delta) {
    const item = cart.find((item) => item.id === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
      removeFromCart(productId);
    } else {
      saveCart();
      renderCart();
    }
  }

  function saveCart() {
    localStorage.setItem("techno_cart", JSON.stringify(cart));
    updateBadges();
    renderCart();
  }

  function updateBadges() {
    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCountBadge) cartCountBadge.textContent = totalQty;
    if (wishlistCountBadge) wishlistCountBadge.textContent = wishlist.length;
  }

  function renderCart() {
    if (!cartItemsList) return;

    if (cart.length === 0) {
      cartItemsList.innerHTML = `
        <div style="text-align:center; padding: 3rem 1rem; color: var(--text-muted);">
          <i class="bi bi-cart-x" style="font-size:3rem; display:block; margin-bottom:1rem; opacity:0.5;"></i>
          <p>سلة التسوق فارغة حالياً</p>
        </div>
      `;
      if (cartSubtotalEl) cartSubtotalEl.textContent = "$0";
      if (cartTotalEl) cartTotalEl.textContent = "$0";
      return;
    }

    cartItemsList.innerHTML = cart
      .map(
        (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img" />
        <div class="cart-item-info">
          <h4 class="cart-item-title">${item.name}</h4>
          <span class="cart-item-price">$${item.price}</span>
          <div class="qty-controls">
            <button class="qty-btn" onclick="updateQty('${item.id}', -1)"><i class="bi bi-dash"></i></button>
            <span class="qty-num">${item.quantity}</span>
            <button class="qty-btn" onclick="updateQty('${item.id}', 1)"><i class="bi bi-plus"></i></button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="removeCartItem('${item.id}')" title="حذف">
          <i class="bi bi-trash3"></i>
        </button>
      </div>
    `
      )
      .join("");

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal > 500 ? 0 : 15; // Free shipping over $500
    const total = subtotal + (subtotal > 0 ? shipping : 0);

    if (cartSubtotalEl) cartSubtotalEl.textContent = `$${subtotal.toLocaleString()}`;
    if (cartTotalEl) cartTotalEl.textContent = `$${total.toLocaleString()}`;
  }

  // Expose global window helpers for inline HTML onclicks
  window.updateQty = (id, delta) => updateQuantity(id, delta);
  window.removeCartItem = (id) => removeFromCart(id);

  // Wishlist Logic
  function toggleWishlist(productId) {
    const index = wishlist.indexOf(productId);
    if (index > -1) {
      wishlist.splice(index, 1);
      showToast("تم إزالة المنتج من المفضلة", "info");
    } else {
      wishlist.push(productId);
      showToast("تمت إضافة المنتج للمفضلة", "success");
    }
    localStorage.setItem("techno_wishlist", JSON.stringify(wishlist));
    updateBadges();
    renderProducts();
  }

  // Drawers & Modals Control
  function openCartDrawer() {
    renderCart();
    cartDrawer?.classList.add("active");
    cartOverlay?.classList.add("active");
  }

  function closeCartDrawer() {
    cartDrawer?.classList.remove("active");
    cartOverlay?.classList.remove("active");
  }

  function openQuickView(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    activeQuickProduct = product;
    const modalContent = document.getElementById("qvModalContent");
    if (!modalContent) return;

    const specsHTML = Object.entries(product.specs || {})
      .map(
        ([key, val]) => `
      <div class="qv-spec-item">
        <span class="qv-spec-key">${key}</span>
        <span class="qv-spec-val"><strong>${val}</strong></span>
      </div>
    `
      )
      .join("");

    modalContent.innerHTML = `
      <div class="qv-grid">
        <div class="qv-img-box">
          <img src="${product.image}" alt="${product.name}" />
        </div>
        <div class="qv-details">
          <span class="product-brand">${product.brand}</span>
          <h2>${product.name}</h2>
          <div class="product-rating" style="margin-bottom:0.8rem;">
            <i class="bi bi-star-fill"></i> <strong>${product.rating}</strong> <span>(${product.reviewsCount} تقييم)</span>
          </div>
          <div class="qv-price">$${product.price} ${product.oldPrice ? `<span class="old-price" style="font-size:1rem; text-decoration:line-through; color:var(--text-dim); margin-right:0.5rem;">$${product.oldPrice}</span>` : ""}</div>
          <p class="qv-desc">${product.description}</p>
          <div class="qv-specs">
            <h4 style="font-size:0.9rem; margin-bottom:0.5rem; color:var(--primary);">المواصفات التقنية:</h4>
            ${specsHTML}
          </div>
          <button class="btn-primary" id="qvAddToCartBtn" style="width:100%; justify-content:center;">
            <i class="bi bi-cart-plus"></i> إضافة للسلة
          </button>
        </div>
      </div>
    `;

    document.getElementById("qvAddToCartBtn")?.addEventListener("click", () => {
      addToCart(product.id);
      closeModal(quickViewModal);
    });

    openModal(quickViewModal);
  }

  function openModal(modal) {
    modal?.classList.add("active");
    cartOverlay?.classList.add("active");
  }

  function closeModal(modal) {
    modal?.classList.remove("active");
    cartOverlay?.classList.remove("active");
  }

  function closeAllModals() {
    closeCartDrawer();
    closeModal(quickViewModal);
    closeModal(checkoutModal);
    closeModal(receiptModal);
  }

  // Event Listeners
  function setupEventListeners() {
    cartBtn?.addEventListener("click", openCartDrawer);
    closeCartBtn?.addEventListener("click", closeCartDrawer);
    cartOverlay?.addEventListener("click", closeAllModals);

    closeQuickViewBtn?.addEventListener("click", () => closeModal(quickViewModal));
    closeCheckoutBtn?.addEventListener("click", () => closeModal(checkoutModal));
    closeReceiptBtn?.addEventListener("click", () => closeModal(receiptModal));

    // Search Input
    searchInput?.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim();
      renderProducts();
    });

    // Category Filter Pills
    categoryPills.forEach((pill) => {
      pill.addEventListener("click", (e) => {
        categoryPills.forEach((p) => p.classList.remove("active"));
        e.currentTarget.classList.add("active");
        activeCategory = e.currentTarget.dataset.category;
        renderProducts();
      });
    });

    // Sort Select
    sortSelect?.addEventListener("change", (e) => {
      currentSort = e.target.value;
      renderProducts();
    });

    // Checkout Flow
    checkoutBtn?.addEventListener("click", () => {
      if (cart.length === 0) {
        showToast("سلتك فارغة، أضف بعض المنتجات أولاً", "warning");
        return;
      }
      closeCartDrawer();
      openModal(checkoutModal);
    });

    // Payment Option Selectors
    document.querySelectorAll(".payment-option").forEach((opt) => {
      opt.addEventListener("click", (e) => {
        document.querySelectorAll(".payment-option").forEach((o) => o.classList.remove("active"));
        e.currentTarget.classList.add("active");
      });
    });

    // Checkout Form Submit
    checkoutForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const customerName = document.getElementById("custName")?.value || "العميل";
      const customerPhone = document.getElementById("custPhone")?.value || "";
      const customerAddress = document.getElementById("custAddress")?.value || "";

      // Order Details
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const shipping = subtotal > 500 ? 0 : 15;
      const total = subtotal + shipping;
      const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);

      // Generate Receipt HTML
      const receiptContent = document.getElementById("receiptContent");
      if (receiptContent) {
        receiptContent.innerHTML = `
          <div class="receipt-box">
            <div class="receipt-icon"><i class="bi bi-check-lg"></i></div>
            <h2 style="font-size:1.4rem; margin-bottom:0.3rem;">تم إتمام الطلب بنجاح!</h2>
            <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1.5rem;">رقم الطلب: <strong>${orderId}</strong></p>
            <div style="background:var(--bg-card); padding:1rem; border-radius:var(--radius-md); text-align:right; font-size:0.9rem; margin-bottom:1.5rem;">
              <p><strong>اسم العميل:</strong> ${customerName}</p>
              <p><strong>رقم الهاتف:</strong> ${customerPhone}</p>
              <p><strong>العنوان:</strong> ${customerAddress}</p>
              <p><strong>إجمالي المبلغ:</strong> <span style="color:var(--primary); font-weight:800; font-size:1.1rem;">$${total.toLocaleString()}</span></p>
            </div>
            <p style="font-size:0.85rem; color:var(--text-dim);">سيتم التواصل معك هاتفياً لتأكيد موعد التوصيل خلال أقل من 24 ساعة.</p>
          </div>
        `;
      }

      // Clear Cart
      cart = [];
      saveCart();
      closeModal(checkoutModal);
      openModal(receiptModal);
      showToast("تم إرسال طلبك بنجاح!", "success");
    });
  }

  // Toast Notification System
  function showToast(message, type = "info") {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const iconMap = {
      success: "bi-check-circle-fill",
      info: "bi-info-circle-fill",
      warning: "bi-exclamation-triangle-fill",
      danger: "bi-x-circle-fill",
    };

    const colorMap = {
      success: "var(--success)",
      info: "var(--primary)",
      warning: "var(--warning)",
      danger: "var(--danger)",
    };

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.style.borderLeftColor = colorMap[type] || "var(--primary)";
    toast.innerHTML = `
      <i class="bi ${iconMap[type] || "bi-bell"}" style="color:${colorMap[type]}; font-size:1.2rem;"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      toast.style.transition = "all 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // Theme Toggle
  function setupTheme() {
    const savedTheme = localStorage.getItem("techno_theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);

    themeToggleBtn?.addEventListener("click", () => {
      const currentTheme = document.documentElement.getAttribute("data-theme");
      const newTheme = currentTheme === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", newTheme);
      localStorage.setItem("techno_theme", newTheme);
      showToast(`تم التغيير للوضع ${newTheme === "light" ? "المضيء" : "الليلي"}`, "info");
    });
  }

  // Fallback Product Dataset
  function getFallbackProducts() {
    return [
      {
        id: "p1",
        name: "آيفون 15 برو ماكس - 256 جيجابايت",
        category: "phones",
        brand: "Apple",
        price: 1199,
        oldPrice: 1299,
        rating: 4.9,
        reviewsCount: 128,
        badge: "الأكثر مبيعاً",
        image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80",
        description: "هاتف آيفون 15 برو ماكس بهيكل من التيتانيوم وشريحة A17 Pro.",
        specs: { "الشاشة": "6.7 بوصة", "المعالج": "A17 Pro", "الذاكرة": "256GB" },
      },
      {
        id: "p2",
        name: "سامسونج جالاكسي S24 ألترا",
        category: "phones",
        brand: "Samsung",
        price: 1249,
        oldPrice: 1399,
        rating: 4.8,
        reviewsCount: 94,
        badge: "خصم ممتاز",
        image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80",
        description: "سامسونج S24 ألترا يدعم الذكاء الاصطناعي Galaxy AI مع قلم S Pen.",
        specs: { "الشاشة": "6.8 بوصة", "المعالج": "Snapdragon 8 Gen 3", "الذاكرة": "512GB" },
      },
    ];
  }
});
