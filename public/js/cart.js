// cart.js — shared cart state, persisted in-memory + localStorage is avoided
// per artifact constraints elsewhere, but this is a real static/server site
// (not a Claude artifact), so localStorage is appropriate and safe here.
const CART_KEY = "orakzai_cart_v1";

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function cartLineKey(productId, size, color) {
  return `${productId}__${size || ""}__${color || ""}`;
}

function addToCart(product, quantity = 1, size = null, color = null) {
  const cart = getCart();
  const key = cartLineKey(product.id, size, color);
  const existing = cart.find((l) => cartLineKey(l.productId, l.size, l.color) === key);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size,
      color,
      quantity,
    });
  }
  saveCart(cart);
  showToast(`Added ${product.name} to your bag`);
}

function updateCartLineQty(productId, size, color, delta) {
  const cart = getCart();
  const key = cartLineKey(productId, size, color);
  const line = cart.find((l) => cartLineKey(l.productId, l.size, l.color) === key);
  if (!line) return;
  line.quantity += delta;
  const next = cart.filter((l) => l.quantity > 0);
  saveCart(line.quantity > 0 ? cart : next);
  renderCartDrawer();
}

function removeCartLine(productId, size, color) {
  const cart = getCart();
  const key = cartLineKey(productId, size, color);
  saveCart(cart.filter((l) => cartLineKey(l.productId, l.size, l.color) !== key));
  renderCartDrawer();
}

function cartTotal() {
  return getCart().reduce((sum, l) => sum + l.price * l.quantity, 0);
}

function cartItemCount() {
  return getCart().reduce((sum, l) => sum + l.quantity, 0);
}

function formatPKR(amount) {
  return `Rs ${Number(amount).toLocaleString("en-PK")}`;
}

function updateCartBadge() {
  const badge = document.querySelector("[data-cart-count]");
  if (!badge) return;
  const count = cartItemCount();
  badge.textContent = count;
  badge.style.display = count > 0 ? "flex" : "none";
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span class="dot"></span><span class="toast-msg"></span>`;
    document.body.appendChild(toast);
  }
  toast.querySelector(".toast-msg").textContent = message;
  toast.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

/* ---------- Cart drawer rendering ---------- */
function renderCartDrawer() {
  const body = document.querySelector("[data-drawer-body]");
  const footTotal = document.querySelector("[data-drawer-total]");
  if (!body) return;

  const cart = getCart();

  if (cart.length === 0) {
    body.innerHTML = `<div class="cart-empty">Your bag is empty.<br>Find something you love.</div>`;
  } else {
    body.innerHTML = cart
      .map(
        (l) => `
      <div class="cart-line">
        <img src="${l.image}" alt="${l.name}" />
        <div class="cart-line-info">
          <div class="cart-line-name">${l.name}</div>
          <div class="cart-line-meta">${[l.size, l.color].filter(Boolean).join(" / ") || "—"}</div>
          <div class="cart-line-row">
            <div class="qty-control">
              <button type="button" aria-label="Decrease quantity" data-qty-minus data-pid="${l.productId}" data-size="${l.size || ""}" data-color="${l.color || ""}">−</button>
              <span>${l.quantity}</span>
              <button type="button" aria-label="Increase quantity" data-qty-plus data-pid="${l.productId}" data-size="${l.size || ""}" data-color="${l.color || ""}">+</button>
            </div>
            <button type="button" class="cart-line-remove" data-remove data-pid="${l.productId}" data-size="${l.size || ""}" data-color="${l.color || ""}">Remove</button>
          </div>
        </div>
        <div class="price">${formatPKR(l.price * l.quantity)}</div>
      </div>
    `
      )
      .join("");
  }

  if (footTotal) footTotal.textContent = formatPKR(cartTotal());

  body.querySelectorAll("[data-qty-plus]").forEach((btn) =>
    btn.addEventListener("click", () =>
      updateCartLineQty(Number(btn.dataset.pid), btn.dataset.size || null, btn.dataset.color || null, 1)
    )
  );
  body.querySelectorAll("[data-qty-minus]").forEach((btn) =>
    btn.addEventListener("click", () =>
      updateCartLineQty(Number(btn.dataset.pid), btn.dataset.size || null, btn.dataset.color || null, -1)
    )
  );
  body.querySelectorAll("[data-remove]").forEach((btn) =>
    btn.addEventListener("click", () => removeCartLine(Number(btn.dataset.pid), btn.dataset.size || null, btn.dataset.color || null))
  );
}

function openCartDrawer() {
  document.querySelector("[data-overlay]")?.classList.add("open");
  document.querySelector("[data-drawer]")?.classList.add("open");
  renderCartDrawer();
}
function closeCartDrawer() {
  document.querySelector("[data-overlay]")?.classList.remove("open");
  document.querySelector("[data-drawer]")?.classList.remove("open");
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();

  document.querySelector("[data-cart-toggle]")?.addEventListener("click", openCartDrawer);
  document.querySelector("[data-drawer-close]")?.addEventListener("click", closeCartDrawer);
  document.querySelector("[data-overlay]")?.addEventListener("click", closeCartDrawer);

  document.querySelector("[data-nav-toggle]")?.addEventListener("click", () => {
    document.querySelector("[data-nav]")?.classList.toggle("open");
  });

  document.querySelector("[data-checkout-btn]")?.addEventListener("click", () => {
    if (getCart().length === 0) {
      showToast("Add something to your bag first");
      return;
    }
    window.location.href = "/checkout.html";
  });
});
