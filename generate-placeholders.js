// generate-placeholders.js — creates on-brand SVG placeholder images for each
// product so the storefront has visuals without needing real product photography.
const fs = require("fs");
const path = require("path");

const OUT_DIR = path.join(__dirname, "public", "images", "products");

const palette = [
  ["#FF2D78", "#7B2FF7"],
  ["#FFC700", "#FF2D78"],
  ["#7B2FF7", "#1A1A2E"],
  ["#1A1A2E", "#FF2D78"],
  ["#FF2D78", "#FFC700"],
  ["#7B2FF7", "#FFC700"],
];

const items = [
  { file: "kurti-sunset.svg", label: "Sunset\nKurti", icon: "dress" },
  { file: "coord-hangu.svg", label: "Co-ord\nSet", icon: "dress" },
  { file: "denim-jacket.svg", label: "Denim\nJacket", icon: "jacket" },
  { file: "maxi-marigold.svg", label: "Marigold\nMaxi", icon: "dress" },
  { file: "trousers-wide.svg", label: "Wide-Leg\nTrousers", icon: "trousers" },
  { file: "suit-layla.svg", label: "Layla\nSuit", icon: "dress" },
  { file: "lip-set.svg", label: "Lip\nSet", icon: "lipstick" },
  { file: "foundation-glass.svg", label: "Glass Skin\nFoundation", icon: "bottle" },
  { file: "eyeliner-duo.svg", label: "Eyeliner\nDuo", icon: "pencil" },
  { file: "highlighter-rose.svg", label: "Rosewater\nHighlighter", icon: "compact" },
  { file: "brow-kit.svg", label: "Brow\nKit", icon: "compact" },
  { file: "compact-saffron.svg", label: "Saffron\nPowder", icon: "compact" },
];

function iconPath(icon) {
  switch (icon) {
    case "dress":
      return `<path d="M155 70 L130 110 L140 280 L260 280 L270 110 L245 70 L225 95 L170 95 Z" fill="rgba(255,255,255,0.9)"/>`;
    case "jacket":
      return `<path d="M120 90 L155 65 L175 85 L225 85 L245 65 L280 90 L270 150 L250 140 L250 280 L150 280 L150 140 L130 150 Z" fill="rgba(255,255,255,0.9)"/>`;
    case "trousers":
      return `<path d="M150 70 L250 70 L260 280 L215 280 L200 150 L185 280 L140 280 Z" fill="rgba(255,255,255,0.9)"/>`;
    case "lipstick":
      return `<rect x="178" y="60" width="44" height="70" rx="6" fill="rgba(255,255,255,0.9)"/><rect x="170" y="120" width="60" height="120" rx="10" fill="rgba(255,255,255,0.75)"/>`;
    case "bottle":
      return `<rect x="165" y="100" width="70" height="150" rx="14" fill="rgba(255,255,255,0.9)"/><rect x="185" y="70" width="30" height="40" rx="6" fill="rgba(255,255,255,0.75)"/>`;
    case "pencil":
      return `<rect x="190" y="60" width="20" height="180" rx="8" fill="rgba(255,255,255,0.9)"/><path d="M190 240 L200 270 L210 240 Z" fill="rgba(255,255,255,0.9)"/>`;
    case "compact":
      return `<circle cx="200" cy="170" r="90" fill="rgba(255,255,255,0.9)"/><circle cx="200" cy="170" r="55" fill="none" stroke="rgba(0,0,0,0.08)" stroke-width="3"/>`;
    default:
      return "";
  }
}

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

items.forEach((item, i) => {
  const [c1, c2] = palette[i % palette.length];
  const lines = item.label.split("\n");
  const svg = `<svg width="400" height="400" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g${i}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect width="400" height="400" fill="url(#g${i})"/>
  <g opacity="0.5">${iconPath(item.icon)}</g>
  <text x="200" y="${lines.length > 1 ? 350 : 360}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="26" fill="white" letter-spacing="0.5">
    ${lines.map((l, idx) => `<tspan x="200" dy="${idx === 0 ? 0 : 30}">${l}</tspan>`).join("")}
  </text>
</svg>`;
  fs.writeFileSync(path.join(OUT_DIR, item.file), svg.trim());
});

console.log(`Generated ${items.length} placeholder images in ${OUT_DIR}`);
