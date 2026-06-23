// seed.js — populates initial products, categories, and the admin account.
// Run with: npm run seed
const bcrypt = require("bcryptjs");
const db = require("./db");

const products = [
  // --- Clothing ---
  {
    name: "Sangher Sunset Kurti",
    category: "clothes",
    subcategory: "Kurtis",
    price: 2450,
    compareAtPrice: 2950,
    stock: 18,
    description:
      "An embroidered kurti in warm ombre tones, finished with mirror-work along the neckline. Breathable lawn fabric, cut for an easy everyday fit.",
    image: "/images/products/kurti-sunset.svg",
    badge: "Bestseller",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Coral", "Mustard"],
  },
  {
    name: "Hangu Hills Co-ord Set",
    category: "clothes",
    subcategory: "Co-ords",
    price: 3600,
    compareAtPrice: null,
    stock: 12,
    description:
      "A two-piece crop top and flared trouser set in brushed cotton. Pulls together in under a minute, dresses up or down.",
    image: "/images/products/coord-hangu.svg",
    badge: "New",
    sizes: ["S", "M", "L"],
    colors: ["Teal", "Charcoal"],
  },
  {
    name: "Orakzai Denim Jacket",
    category: "clothes",
    subcategory: "Outerwear",
    price: 4200,
    compareAtPrice: 4800,
    stock: 9,
    description:
      "Heavyweight stonewash denim with oversized stitched pockets. The one jacket that goes over everything else in your closet.",
    image: "/images/products/denim-jacket.svg",
    badge: null,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Light Wash", "Black Wash"],
  },
  {
    name: "Marigold Pleated Maxi",
    category: "clothes",
    subcategory: "Dresses",
    price: 3950,
    compareAtPrice: null,
    stock: 7,
    description:
      "Floor-length pleated maxi with a fitted waist tie. Soft drape, statement color, zero ironing required.",
    image: "/images/products/maxi-marigold.svg",
    badge: "Trending",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Marigold", "Berry"],
  },
  {
    name: "Everyday Wide-Leg Trousers",
    category: "clothes",
    subcategory: "Bottoms",
    price: 2100,
    compareAtPrice: null,
    stock: 25,
    description:
      "High-rise wide-leg trousers in stretch twill. The pair you reach for when nothing else feels right.",
    image: "/images/products/trousers-wide.svg",
    badge: null,
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Sand", "Black", "Olive"],
  },
  {
    name: "Layla Lawn Suit (3-piece)",
    category: "clothes",
    subcategory: "Suits",
    price: 5200,
    compareAtPrice: 6100,
    stock: 6,
    description:
      "Unstitched 3-piece lawn suit — shirt, trouser, and dupatta — in a hand-blocked floral print. Tailor it your way.",
    image: "/images/products/suit-layla.svg",
    badge: "Bestseller",
    sizes: ["Unstitched"],
    colors: ["Rose Print", "Sky Print"],
  },

  // --- Cosmetics ---
  {
    name: "Velvet Matte Lip Set (4 shades)",
    category: "cosmetics",
    subcategory: "Lips",
    price: 1850,
    compareAtPrice: 2200,
    stock: 30,
    description:
      "Four long-wear matte liquid lipsticks, no touch-up needed past lunch. Transfer-proof, not drying.",
    image: "/images/products/lip-set.svg",
    badge: "Bestseller",
    sizes: null,
    colors: ["Set of 4"],
  },
  {
    name: "Glass Skin Dewy Foundation",
    category: "cosmetics",
    subcategory: "Face",
    price: 2300,
    compareAtPrice: null,
    stock: 20,
    description:
      "Buildable medium coverage with a lit-from-within finish. SPF 25, blends with fingers, brush, or sponge.",
    image: "/images/products/foundation-glass.svg",
    badge: "New",
    sizes: ["Shade 1", "Shade 2", "Shade 3", "Shade 4"],
    colors: null,
  },
  {
    name: "Kohl-to-Go Eyeliner Duo",
    category: "cosmetics",
    subcategory: "Eyes",
    price: 950,
    compareAtPrice: null,
    stock: 40,
    description:
      "Intense black kohl pencil paired with a precision felt-tip liner. Smudge it or sharpen it — your call.",
    image: "/images/products/eyeliner-duo.svg",
    badge: null,
    sizes: null,
    colors: ["Jet Black"],
  },
  {
    name: "Rosewater Glow Highlighter",
    category: "cosmetics",
    subcategory: "Face",
    price: 1400,
    compareAtPrice: 1650,
    stock: 22,
    description:
      "A pressed highlighter with a fine-pearl finish — rosewater pink with gold shift. Cheekbones, collarbones, anywhere that catches light.",
    image: "/images/products/highlighter-rose.svg",
    badge: "Trending",
    sizes: null,
    colors: ["Rosewater"],
  },
  {
    name: "Brow Architect Pomade Kit",
    category: "cosmetics",
    subcategory: "Brows",
    price: 1250,
    compareAtPrice: null,
    stock: 28,
    description:
      "Waterproof pomade with a dual-ended angled brush and spoolie. Builds brows that hold through a full day.",
    image: "/images/products/brow-kit.svg",
    badge: null,
    sizes: ["Light", "Medium", "Dark"],
    colors: null,
  },
  {
    name: "Saffron Silk Compact Powder",
    category: "cosmetics",
    subcategory: "Face",
    price: 1700,
    compareAtPrice: null,
    stock: 16,
    description:
      "Translucent-finish compact powder infused with saffron extract. Mattifies without flattening your skin's natural glow.",
    image: "/images/products/compact-saffron.svg",
    badge: "New",
    sizes: null,
    colors: ["Universal"],
  },
];

function seed() {
  db.replaceAll("products", []);
  products.forEach((p) => db.insert("products", p));
  console.log(`Seeded ${products.length} products.`);

  const existingAdmins = db.all("admins");
  if (existingAdmins.length === 0) {
    const passwordHash = bcrypt.hashSync("orakzai2026", 10);
    db.insert("admins", {
      username: "admin",
      passwordHash,
    });
    console.log("Seeded admin account -> username: admin / password: orakzai2026");
  }

  if (!db.all("orders").length) {
    db.replaceAll("orders", []);
  }

  console.log("Seed complete.");
}

seed();
