// db.js — lightweight JSON-file data layer.
// Acts as the persistence layer for the store: products, orders, and admin users
// are each kept in their own JSON file under /data, read/written atomically.
// Swappable later for Postgres/MySQL without changing route code much,
// since all access goes through the methods below.

const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "data");

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

function readTable(name) {
  const fp = filePath(name);
  if (!fs.existsSync(fp)) return [];
  const raw = fs.readFileSync(fp, "utf-8").trim();
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Failed to parse ${name}.json:`, err.message);
    return [];
  }
}

function writeTable(name, data) {
  const fp = filePath(name);
  const tmp = fp + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, fp);
}

function nextId(rows) {
  return rows.reduce((max, r) => Math.max(max, r.id || 0), 0) + 1;
}

const db = {
  // ---- generic helpers ----
  all(table) {
    return readTable(table);
  },
  find(table, predicate) {
    return readTable(table).find(predicate) || null;
  },
  filter(table, predicate) {
    return readTable(table).filter(predicate);
  },
  insert(table, record) {
    const rows = readTable(table);
    const row = { id: nextId(rows), ...record };
    rows.push(row);
    writeTable(table, rows);
    return row;
  },
  update(table, id, patch) {
    const rows = readTable(table);
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    rows[idx] = { ...rows[idx], ...patch, id };
    writeTable(table, rows);
    return rows[idx];
  },
  remove(table, id) {
    const rows = readTable(table);
    const next = rows.filter((r) => r.id !== id);
    writeTable(table, next);
    return next.length !== rows.length;
  },
  replaceAll(table, rows) {
    writeTable(table, rows);
  },
};

module.exports = db;
