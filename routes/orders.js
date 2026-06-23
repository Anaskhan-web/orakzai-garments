// routes/orders.js — checkout (create order) + admin order management.
const express = require("express");
const db = require("../db");
const { requireAdmin } = require("./auth");

const router = express.Router();

function generateOrderRef() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `OG-${stamp}-${rand}`;
}

// --- public: place an order (checkout) ---
router.post("/", (req, res) => {
  const { customer, items, paymentMethod } = req.body;

  if (!customer || !customer.name || !customer.phone || !customer.address) {
    return res.status(400).json({ error: "Name, phone, and address are required to place an order." });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Your cart is empty." });
  }

  const products = db.all("products");
  let total = 0;
  const lineItems = [];

  for (const item of items) {
    const product = products.find((p) => p.id === Number(item.productId));
    if (!product) {
      return res.status(400).json({ error: `Product #${item.productId} no longer exists.` });
    }
    const qty = Math.max(1, Number(item.quantity) || 1);
    if (product.stock < qty) {
      return res.status(400).json({ error: `${product.name} only has ${product.stock} left in stock.` });
    }
    const lineTotal = product.price * qty;
    total += lineTotal;
    lineItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: qty,
      size: item.size || null,
      color: item.color || null,
      lineTotal,
    });
  }

  // decrement stock
  for (const li of lineItems) {
    const product = products.find((p) => p.id === li.productId);
    db.update("products", product.id, { stock: product.stock - li.quantity });
  }

  const order = db.insert("orders", {
    ref: generateOrderRef(),
    customer: {
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      city: customer.city || "Hangu",
      notes: customer.notes || "",
    },
    items: lineItems,
    total,
    paymentMethod: paymentMethod || "cod",
    status: "pending",
    createdAt: new Date().toISOString(),
  });

  res.status(201).json({ order });
});

// --- public: look up an order by reference (order confirmation / tracking) ---
router.get("/track/:ref", (req, res) => {
  const order = db.find("orders", (o) => o.ref === req.params.ref);
  if (!order) return res.status(404).json({ error: "We couldn't find an order with that reference." });
  res.json({ order });
});

// --- admin: list all orders ---
router.get("/", requireAdmin, (req, res) => {
  const orders = [...db.all("orders")].sort((a, b) => b.id - a.id);
  res.json({ orders });
});

// --- admin: update order status ---
router.patch("/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;
  const allowed = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${allowed.join(", ")}` });
  }
  const updated = db.update("orders", id, { status });
  if (!updated) return res.status(404).json({ error: "Order not found." });
  res.json({ order: updated });
});

module.exports = router;
