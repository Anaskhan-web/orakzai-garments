// routes/products.js — public product listing/detail + admin CRUD endpoints.
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../db");
const { requireAdmin } = require("./auth");

const router = express.Router();

// --- image upload setup (admin: add/edit product photos) ---
const uploadDir = path.join(__dirname, "..", "public", "images", "products");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    const base = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .slice(0, 40);
    cb(null, `${base}-${Date.now()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = /image\/(jpeg|png|webp|svg\+xml|gif)/.test(file.mimetype);
    cb(ok ? null : new Error("Only image files are allowed"), ok);
  },
});

// --- public: list products, with optional filters ---
router.get("/", (req, res) => {
  const { category, q, sort } = req.query;
  let products = db.all("products");

  if (category && category !== "all") {
    products = products.filter((p) => p.category === category);
  }
  if (q) {
    const needle = q.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        (p.subcategory || "").toLowerCase().includes(needle) ||
        (p.description || "").toLowerCase().includes(needle)
    );
  }
  if (sort === "price-asc") products = [...products].sort((a, b) => a.price - b.price);
  if (sort === "price-desc") products = [...products].sort((a, b) => b.price - a.price);
  if (sort === "newest") products = [...products].sort((a, b) => b.id - a.id);

  res.json({ products });
});

// --- public: single product detail ---
router.get("/:id", (req, res) => {
  const product = db.find("products", (p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.json({ product });
});

// --- admin: create product ---
router.post("/", requireAdmin, upload.single("image"), (req, res) => {
  const body = req.body;
  if (!body.name || !body.price || !body.category) {
    return res.status(400).json({ error: "Name, price, and category are required." });
  }

  const product = db.insert("products", {
    name: body.name,
    category: body.category,
    subcategory: body.subcategory || "",
    price: Number(body.price),
    compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : null,
    stock: body.stock ? Number(body.stock) : 0,
    description: body.description || "",
    image: req.file ? `/images/products/${req.file.filename}` : body.imageUrl || "/images/products/placeholder.svg",
    badge: body.badge || null,
    sizes: body.sizes ? body.sizes.split(",").map((s) => s.trim()).filter(Boolean) : null,
    colors: body.colors ? body.colors.split(",").map((s) => s.trim()).filter(Boolean) : null,
  });

  res.status(201).json({ product });
});

// --- admin: update product ---
router.put("/:id", requireAdmin, upload.single("image"), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.find("products", (p) => p.id === id);
  if (!existing) return res.status(404).json({ error: "Product not found." });

  const body = req.body;
  const patch = {};
  if (body.name !== undefined) patch.name = body.name;
  if (body.category !== undefined) patch.category = body.category;
  if (body.subcategory !== undefined) patch.subcategory = body.subcategory;
  if (body.price !== undefined) patch.price = Number(body.price);
  if (body.compareAtPrice !== undefined)
    patch.compareAtPrice = body.compareAtPrice ? Number(body.compareAtPrice) : null;
  if (body.stock !== undefined) patch.stock = Number(body.stock);
  if (body.description !== undefined) patch.description = body.description;
  if (body.badge !== undefined) patch.badge = body.badge || null;
  if (body.sizes !== undefined)
    patch.sizes = body.sizes ? body.sizes.split(",").map((s) => s.trim()).filter(Boolean) : null;
  if (body.colors !== undefined)
    patch.colors = body.colors ? body.colors.split(",").map((s) => s.trim()).filter(Boolean) : null;
  if (req.file) patch.image = `/images/products/${req.file.filename}`;
  else if (body.imageUrl) patch.image = body.imageUrl;

  const updated = db.update("products", id, patch);
  res.json({ product: updated });
});

// --- admin: delete product ---
router.delete("/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const ok = db.remove("products", id);
  if (!ok) return res.status(404).json({ error: "Product not found." });
  res.json({ success: true });
});

module.exports = router;
