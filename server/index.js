import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, productRow, orderRow, userRow } from './db.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = express();
const PORT = process.env.PORT || 4000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const WEBHOOK_SECRET = process.env.EMAIL_WEBHOOK_SECRET || '';
app.use(cors({ origin: (process.env.CORS_ORIGIN || '*').split(',') }));
app.use(express.json({ limit: '5mb' }));

const uid = () => 'id-' + Date.now().toString(36) + '-' + crypto.randomBytes(3).toString('hex');
// --- Auth: scrypt password hash + HMAC-signed JWT (no extra deps) ---
const JWT_SECRET = process.env.JWT_SECRET || ADMIN_PASSWORD || 'local-dev-secret-change-me';
const hashPw = pw => { const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(pw, salt, 64).toString('hex'); };
const checkPw = (pw, stored) => { const [salt, hash] = String(stored||'').split(':');
  if (!salt || !hash) return false;
  return crypto.timingSafeEqual(Buffer.from(hash,'hex'), crypto.scryptSync(pw, salt, 64)); };
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const signToken = u => { const h=b64({alg:'HS256',typ:'JWT'});
  const body=b64({sub:u.id,email:u.email,role:u.role,exp:Math.floor(Date.now()/1000)+7*86400});
  const sig=crypto.createHmac('sha256',JWT_SECRET).update(h+'.'+body).digest('base64url');
  return h+'.'+body+'.'+sig; };
function currentUser(req){ const t=(req.headers.authorization||'').replace(/^Bearer /,'');
  const parts=t.split('.'); if(parts.length!==3) return null;
  const sig=crypto.createHmac('sha256',JWT_SECRET).update(parts[0]+'.'+parts[1]).digest('base64url');
  if(sig!==parts[2]) return null;
  try{ const payload=JSON.parse(Buffer.from(parts[1],'base64url'));
    if(payload.exp < Date.now()/1000) return null;
    return db.prepare('SELECT * FROM users WHERE id=?').get(payload.sub) || null; }catch{ return null; } }
function auth(req,res,next){ // admin only: JWT role=admin, or legacy admin password
  const u=currentUser(req); if(u?.role==='admin'){req.user=u;return next();}
  if(ADMIN_PASSWORD && req.headers['x-admin-password']===ADMIN_PASSWORD) return next();
  if(!ADMIN_PASSWORD && !db.prepare("SELECT COUNT(*) c FROM users WHERE role='admin'").get().c) return next(); // first-run local only
  return res.status(401).json({error:'Admin login required'}); }
function requireLogin(req,res,next){ const u=currentUser(req);
  if(!u) return res.status(401).json({error:'Login required'}); req.user=u; next(); }
// Seed admin from env
if(process.env.ADMIN_EMAIL && ADMIN_PASSWORD &&
   !db.prepare('SELECT id FROM users WHERE lower(email)=lower(?)').get(process.env.ADMIN_EMAIL)){
  db.prepare('INSERT INTO users(id,name,email,password_hash,role) VALUES(?,?,?,?,?)')
    .run(uid(),'Admin',process.env.ADMIN_EMAIL.toLowerCase(),hashPw(ADMIN_PASSWORD),'admin'); }
app.post('/api/auth/register',(req,res)=>{ const {name='',email='',phone='',address='',password=''}=req.body||{};
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({error:'Valid email required'});
  if(password.length<6) return res.status(400).json({error:'Password must be at least 6 characters'});
  if(db.prepare('SELECT id FROM users WHERE lower(email)=lower(?)').get(email))
    return res.status(409).json({error:'Email already registered, please login'});
  const id=uid();
  db.prepare('INSERT INTO users(id,name,email,phone,address,password_hash,role) VALUES(?,?,?,?,?,?,?)')
    .run(id,name,email.toLowerCase(),phone,address,hashPw(password),'customer');
  const u=db.prepare('SELECT * FROM users WHERE id=?').get(id);
  res.status(201).json({token:signToken(u),user:userRow(u)}); });
app.post('/api/auth/login',(req,res)=>{ const {email='',password=''}=req.body||{};
  const u=db.prepare('SELECT * FROM users WHERE lower(email)=lower(?)').get(email);
  if(!u || !checkPw(password,u.password_hash)) return res.status(401).json({error:'Wrong email or password'});
  res.json({token:signToken(u),user:userRow(u)}); });
app.get('/api/auth/me',requireLogin,(req,res)=>res.json({user:userRow(req.user)}));
app.put('/api/auth/profile',requireLogin,(req,res)=>{ const {name,phone,address,password}=req.body||{};
  db.prepare('UPDATE users SET name=?,phone=?,address=? WHERE id=?')
    .run(name??req.user.name,phone??req.user.phone,address??req.user.address,req.user.id);
  if(password){ if(password.length<6) return res.status(400).json({error:'Password must be at least 6 characters'});
    db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(hashPw(password),req.user.id); }
  res.json({user:userRow(db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id))}); });
app.get('/api/users',auth,(req,res)=>res.json(db.prepare('SELECT * FROM users ORDER BY created_at DESC').all().map(userRow)));
app.get('/api/my/orders',requireLogin,(req,res)=>res.json(
  db.prepare('SELECT * FROM orders WHERE user_id=? ORDER BY created_at DESC,rowid DESC').all(req.user.id).map(orderRow)));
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
app.post('/api/orders', (req, res) => {
  const u = currentUser(req);
  const isAdmin = u?.role==='admin' || (ADMIN_PASSWORD && req.headers['x-admin-password']===ADMIN_PASSWORD);
  if (!u && !isAdmin && ADMIN_PASSWORD) return res.status(401).json({ error: 'Login required' });
  const o = req.body || {}; const id = o.id || uid();
  const linkedUser = isAdmin && o.email ? db.prepare('SELECT id FROM users WHERE lower(email)=lower(?)').get(o.email)?.id : u?.id;
  db.prepare(`INSERT INTO orders(id,customer,phone,product,size,qty,total,advance,status,due,note,source,user_id)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(id, o.customer || u?.name || '', o.phone || u?.phone || '', o.product || '', o.size || '',
    Number(o.qty || 1), Number(o.total) || 0, Number(o.advance) || 0, isAdmin ? (o.status || 'Confirmed') : 'Enquiry',
    o.due || '', o.note || '', o.source || (u ? 'website' : 'manual'), linkedUser || null);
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
