import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dbPath = process.env.DATABASE_PATH || path.join(root, 'server', 'data', 'tvishas.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
export const db = new DatabaseSync(dbPath);
db.exec(`
CREATE TABLE IF NOT EXISTS products(
 id TEXT PRIMARY KEY, title TEXT NOT NULL, cat TEXT, img TEXT, size TEXT,
 price TEXT, qty INTEGER, stock TEXT DEFAULT 'made-to-order', url TEXT,
 kw TEXT, detail TEXT, date TEXT, local INTEGER DEFAULT 0, edited INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS users(
 id TEXT PRIMARY KEY, name TEXT, email TEXT UNIQUE NOT NULL, phone TEXT, address TEXT,
 password_hash TEXT NOT NULL, role TEXT DEFAULT 'customer', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS orders(
 id TEXT PRIMARY KEY, customer TEXT, phone TEXT, product TEXT, size TEXT,
 qty INTEGER DEFAULT 1, total REAL, advance REAL, status TEXT DEFAULT 'Confirmed',
 due TEXT, note TEXT, source TEXT DEFAULT 'manual', stock_applied INTEGER DEFAULT 0,
 created_at TEXT DEFAULT CURRENT_TIMESTAMP);
`);

const count = db.prepare('SELECT COUNT(*) c FROM products').get().c;
if (!count) {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'src/data/products.json'), 'utf8'));
  const seed = [...(data.products || []), ...(data.chini || [])];
  const ins = db.prepare(`INSERT OR IGNORE INTO products
    (id,title,cat,img,size,price,qty,stock,url,kw,detail,date,local,edited)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,0)`);
  db.exec('BEGIN');
  for (const p of seed) ins.run(String(p.id || ('seed-' + (p.n ?? p.title))), p.title || '', p.cat || '',
    p.img || '', p.size || '', p.price ?? '', p.qty ?? null, p.stock || 'made-to-order',
    p.url || '', p.kw || '', p.detail || '', p.date || '');
  db.exec('COMMIT');
}
export const productRow = r => r && ({ ...r, local: !!r.local, edited: !!r.edited, qty: r.qty ?? '' });
export const orderRow = r => r && ({ ...r, balance: (Number(r.total) || 0) - (Number(r.advance) || 0) });

// migration: link orders to users
try{db.exec('ALTER TABLE orders ADD COLUMN user_id TEXT REFERENCES users(id)');}catch{}
export const userRow=r=>r&&({id:r.id,name:r.name,email:r.email,phone:r.phone||'',address:r.address||'',role:r.role,created_at:r.created_at});
