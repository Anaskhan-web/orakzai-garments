// partials.js — injects the shared header, cart drawer, and footer markup
// into every page so nav/cart stays consistent without a templating engine.

function renderHeader(activePage) {
  const nav = [
    { href: "/index.html", label: "Home", key: "home" },
    { href: "/shop.html?category=all", label: "Shop All", key: "shop" },
    { href: "/shop.html?category=clothes", label: "Clothes", key: "clothes" },
    { href: "/shop.html?category=cosmetics", label: "Cosmetics", key: "cosmetics" },
    { href: "/track.html", label: "Track Order", key: "track" },
  ];

  return `
  <header class="site-header">
    <div class="header-inner">
      <a href="/index.html" class="logo">
        Orakzai<span class="dot">.</span>
        <span class="logo-sub">Garments</span>
      </a>
      <nav class="main-nav" data-nav>
        ${nav
          .map(
            (n) =>
              `<a href="${n.href}" class="${n.key === activePage ? "active" : ""}">${n.label}</a>`
          )
          .join("")}
      </nav>
      <div class="header-actions">
        <button class="icon-btn" data-cart-toggle aria-label="Open cart">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>
          <span class="cart-count" data-cart-count style="display:none">0</span>
        </button>
        <button class="nav-toggle" data-nav-toggle aria-label="Toggle menu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </div>
  </header>
  `;
}

function renderCartDrawerMarkup() {
  return `
  <div class="overlay" data-overlay></div>
  <aside class="drawer" data-drawer aria-label="Shopping bag">
    <div class="drawer-head">
      <h3>Your Bag</h3>
      <button class="drawer-close" data-drawer-close aria-label="Close bag">&times;</button>
    </div>
    <div class="drawer-body" data-drawer-body></div>
    <div class="drawer-foot">
      <div class="drawer-total-row">
        <span>Total</span>
        <span class="price" data-drawer-total>Rs 0</span>
      </div>
      <button class="btn btn-primary btn-block" data-checkout-btn>Checkout</button>
    </div>
  </aside>
  `;
}

function renderFooter() {
  return `
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <div class="footer-logo">Orakzai<span class="dot">.</span></div>
        <p>Trendy clothes and cosmetics for girls who set the pace, not follow it. Based in Sangher, Hangu — shipping across Pakistan.</p>
      </div>
      <div>
        <h4>Shop</h4>
        <ul>
          <li><a href="/shop.html?category=clothes">Clothes</a></li>
          <li><a href="/shop.html?category=cosmetics">Cosmetics</a></li>
          <li><a href="/shop.html?category=all">New arrivals</a></li>
        </ul>
      </div>
      <div>
        <h4>Help</h4>
        <ul>
          <li><a href="/track.html">Track an order</a></li>
          <li><a href="/checkout.html">Checkout</a></li>
          <li><a href="#contact">Contact us</a></li>
        </ul>
      </div>
      <div>
        <h4>Visit</h4>
        <ul>
          <li>Sangher, Hangu</li>
          <li>Khyber Pakhtunkhwa, Pakistan</li>
          <li>Open daily 10am – 8pm</li>
        </ul>
      </div>
    </div>
    <div class="wrap footer-bottom">
      <span>&copy; ${new Date().getFullYear()} Orakzai Garments</span>
      <span>Made with care in Hangu</span>
    </div>
  </footer>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  const headerSlot = document.querySelector("[data-slot-header]");
  const footerSlot = document.querySelector("[data-slot-footer]");
  const drawerSlot = document.querySelector("[data-slot-drawer]");

  if (headerSlot) headerSlot.outerHTML = renderHeader(headerSlot.dataset.active || "");
  if (drawerSlot) drawerSlot.outerHTML = renderCartDrawerMarkup();
  if (footerSlot) footerSlot.outerHTML = renderFooter();

  // re-bind after injecting since DOMContentLoaded already fired for cart.js listeners
  document.querySelector("[data-cart-toggle]")?.addEventListener("click", () => {
    document.querySelector("[data-overlay]")?.classList.add("open");
    document.querySelector("[data-drawer]")?.classList.add("open");
    if (typeof renderCartDrawer === "function") renderCartDrawer();
  });
  document.querySelector("[data-drawer-close]")?.addEventListener("click", () => {
    document.querySelector("[data-overlay]")?.classList.remove("open");
    document.querySelector("[data-drawer]")?.classList.remove("open");
  });
  document.querySelector("[data-overlay]")?.addEventListener("click", () => {
    document.querySelector("[data-overlay]")?.classList.remove("open");
    document.querySelector("[data-drawer]")?.classList.remove("open");
  });
  document.querySelector("[data-nav-toggle]")?.addEventListener("click", () => {
    document.querySelector("[data-nav]")?.classList.toggle("open");
  });
  document.querySelector("[data-checkout-btn]")?.addEventListener("click", () => {
    if (typeof getCart === "function" && getCart().length === 0) {
      if (typeof showToast === "function") showToast("Add something to your bag first");
      return;
    }
    window.location.href = "/checkout.html";
  });

  if (typeof updateCartBadge === "function") updateCartBadge();
});
