import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, productRow, orderRow } from './db.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = express();
const PORT = process.env.PORT || 4000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const WEBHOOK_SECRET = process.env.EMAIL_WEBHOOK_SECRET || '';
app.use(cors({ origin: (process.env.CORS_ORIGIN || '*').split(',') }));
app.use(express.json({ limit: '5mb' }));

const uid = () => 'id-' + Date.now().toString(36) + '-' + crypto.randomBytes(3).toString('hex');
function auth(req, res, next) {
  if (!ADMIN_PASSWORD) return next(); // local dev only; set ADMIN_PASSWORD in production
  const given = req.headers['x-admin-password'] || (req.headers.authorization || '').replace(/^Bearer /, '');
  if (given !== ADMIN_PASSWORD) return res.status(401).json({ error: 'Admin password required' });
  next();
}
app.get('/api/health', (req, res) => res.json({ ok: true, products: db.prepare('SELECT COUNT(*) c FROM products').get().c }));

// Products: public read, admin write
app.get('/api/products', (req, res) => res.json(db.prepare('SELECT * FROM products ORDER BY rowid DESC').all().map(productRow)));
app.post('/api/products', auth, (req, res) => {
  const p = req.body || {}; if (!p.title?.trim()) return res.status(400).json({ error: 'title required' });
  const id = p.id || uid();
  db.prepare(`INSERT INTO products(id,title,cat,img,size,price,qty,stock,url,kw,detail,date,local,edited)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,1,1)`).run(id, p.title, p.cat || 'chini', p.img || '', p.size || '',
    p.price ?? '', p.qty === '' || p.qty == null ? null : Number(p.qty), p.stock || 'in-stock',
    p.url || '', p.kw || '', p.detail || '', p.date || new Date().toISOString().slice(0, 10));
  res.status(201).json(productRow(db.prepare('SELECT * FROM products WHERE id=?').get(id)));
});
app.put('/api/products/:id', auth, (req, res) => {
  const old = db.prepare('SELECT * FROM products WHERE id=?').get(req.params.id);
  if (!old) return res.status(404).json({ error: 'not found' });
  const p = { ...old, ...req.body, id: old.id };
  db.prepare(`UPDATE products SET title=?,cat=?,img=?,size=?,price=?,qty=?,stock=?,url=?,kw=?,detail=?,date=?,edited=1 WHERE id=?`)
    .run(p.title, p.cat, p.img, p.size, p.price ?? '', p.qty === '' || p.qty == null ? null : Number(p.qty),
      p.stock, p.url || '', p.kw || '', p.detail || '', p.date || '', old.id);
  res.json(productRow(db.prepare('SELECT * FROM products WHERE id=?').get(old.id)));
});
app.delete('/api/products/:id', auth, (req, res) => {
  db.prepare('DELETE FROM products WHERE id=?').run(req.params.id); res.json({ ok: true });
});

// Orders
function applyStock(order) {
  if (order.stock_applied || order.status !== 'Confirmed') return order;
  const p = db.prepare('SELECT * FROM products WHERE lower(title)=lower(?) AND qty IS NOT NULL').get(order.product || '');
  if (p) {
    const qty = Math.max(0, Number(p.qty) - Number(order.qty || 1));
    db.prepare('UPDATE products SET qty=?,stock=?,edited=1 WHERE id=?')
      .run(qty, qty <= 0 ? 'out-of-stock' : p.stock, p.id);
  }
  db.prepare('UPDATE orders SET stock_applied=1 WHERE id=?').run(order.id);
  return { ...order, stock_applied: 1 };
}
app.get('/api/orders', auth, (req, res) =>
  res.json(db.prepare('SELECT * FROM orders ORDER BY created_at DESC,rowid DESC').all().map(orderRow)));
app.post('/api/orders', auth, (req, res) => {
  const o = req.body || {}; const id = o.id || uid();
  db.prepare(`INSERT INTO orders(id,customer,phone,product,size,qty,total,advance,status,due,note,source)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).run(id, o.customer || '', o.phone || '', o.product || '', o.size || '',
    Number(o.qty || 1), Number(o.total) || 0, Number(o.advance) || 0, o.status || 'Confirmed',
    o.due || '', o.note || '', o.source || 'manual');
  const saved = applyStock(db.prepare('SELECT * FROM orders WHERE id=?').get(id));
  res.status(201).json(orderRow(saved));
});
app.put('/api/orders/:id', auth, (req, res) => {
  const old = db.prepare('SELECT * FROM orders WHERE id=?').get(req.params.id);
  if (!old) return res.status(404).json({ error: 'not found' });
  const o = { ...old, ...req.body, id: old.id };
  db.prepare(`UPDATE orders SET customer=?,phone=?,product=?,size=?,qty=?,total=?,advance=?,status=?,due=?,note=?,source=? WHERE id=?`)
    .run(o.customer, o.phone, o.product, o.size, Number(o.qty || 1), Number(o.total) || 0,
      Number(o.advance) || 0, o.status, o.due || '', o.note || '', o.source || 'manual', old.id);
  res.json(orderRow(applyStock(db.prepare('SELECT * FROM orders WHERE id=?').get(old.id))));
});
app.delete('/api/orders/:id', auth, (req, res) => {
  db.prepare('DELETE FROM orders WHERE id=?').run(req.params.id); res.json({ ok: true });
});

// Email webhook: point Gmail forwarding (Make/Zapier/Cloudflare Worker) here.
// Body: {subject,text} or {customer,product,size,qty,phone,total,advance}
export function parseOrderEmail(text = '') {
  const get = re => (text.match(re)?.[1] || '').trim();
  const phone = get(/(?:phone|mobile|whatsapp|contact)[:\s]*(\+?[\d\s-]{10,15})/i) || get(/(\+91[\s-]?\d{5}[\s-]?\d{5})/);
  return {
    customer: get(/(?:name|customer|from)[:\s]*([A-Za-z][A-Za-z .]{1,40})/i),
    product: get(/(?:product|item|buy now)\s*:\s*([^\n]{3,80})/i) || get(/order\s*:\s*([^\n]{3,80})/i),
    size: get(/(?:size|age)[:\s]*([^\n]{1,40})/i),
    qty: parseInt(get(/(?:qty|quantity)[:\s]*(\d+)/i) || '1', 10) || 1,
    phone: phone.replace(/[^\d+]/g, ''),
    total: parseFloat(get(/(?:total|price|amount)[:\s₹Rs.]*([\d,]+)/i).replace(/,/g, '')) || 0,
    advance: parseFloat(get(/(?:advance|paid)[:\s₹Rs.]*([\d,]+)/i).replace(/,/g, '')) || 0,
  };
}
app.post('/api/email-order', (req, res) => {
  if (WEBHOOK_SECRET && req.headers['x-webhook-secret'] !== WEBHOOK_SECRET)
    return res.status(401).json({ error: 'bad webhook secret' });
  const b = req.body || {};
  const parsed = b.product ? b : parseOrderEmail([b.subject, b.text, b.body].filter(Boolean).join('\n'));
  if (!parsed.product && !parsed.customer) return res.status(400).json({ error: 'could not parse order email' });
  const id = uid();
  db.prepare(`INSERT INTO orders(id,customer,phone,product,size,qty,total,advance,status,note,source)
    VALUES(?,?,?,?,?,?,?,?, 'Confirmed',?, 'email-webhook')`).run(id, parsed.customer || '', parsed.phone || '',
    parsed.product || '', parsed.size || '', Number(parsed.qty || 1), Number(parsed.total) || 0,
    Number(parsed.advance) || 0, b.subject || 'Added automatically from confirmed email');
  res.status(201).json(orderRow(applyStock(db.prepare('SELECT * FROM orders WHERE id=?').get(id))));
});

// Serve built frontend in production
const dist = path.join(root, 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api\/).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}
app.listen(PORT, () => console.log(`Tvisha's Fashion API http://localhost:${PORT}  admin password ${ADMIN_PASSWORD ? 'set' : 'NOT set (local only)'}`));
