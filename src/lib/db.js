// Local database (browser localStorage). Seeded from products.json on first
// admin visit. This is per-browser only — export JSON to back up / move.
// For shared/multi-device + live email auto-add, plug a backend (see README
// "Admin, stock & order tracker" — Supabase/Firebase + email webhook).
const KEY='tvishas_admin_v1';
export const uid=()=> 'id-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
export function loadDB(seedProducts){
  try{const raw=localStorage.getItem(KEY); if(raw){const db=JSON.parse(raw);
    if(Array.isArray(db.products)&&Array.isArray(db.orders))return db;}}catch(e){}
  const db={products:seedProducts.map(p=>({id:p.id||('seed-'+(p.n??p.title)),title:p.title,cat:p.cat,img:p.img,size:p.size||'',price:p.price||'',qty:p.qty??'',stock:p.stock||'made-to-order',url:p.url||'',kw:p.kw||'',detail:p.detail||'',date:p.date||'',local:false})),orders:[]};
  saveDB(db); return db;
}
export function saveDB(db){try{localStorage.setItem(KEY,JSON.stringify(db));}catch(e){alert('Storage full — export JSON and use smaller images.');}}
export function loadLocalProducts(){
  try{const db=JSON.parse(localStorage.getItem(KEY)||'null');
    if(db&&Array.isArray(db.products))return db.products.filter(p=>p.local||p.edited);
  }catch(e){} return [];
}
export function parseOrderEmail(text){
  const t=text||''; const get=(re)=>{const m=t.match(re);return m?m[1].trim():'';};
  const phone=get(/(?:phone|mobile|whatsapp|contact)[:\s]*(\+?[\d\s-]{10,15})/i)||get(/(\+91[\s-]?\d{5}[\s-]?\d{5})/);
  return {
    customer:get(/(?:name|customer|from)[:\s]*([A-Za-z][A-Za-z .]{1,40})/i),
    product:get(/(?:product|item|buy now)\s*:\s*([^\n]{3,80})/i)||get(/order\s*:\s*([^\n]{3,80})/i),
    size:get(/(?:size|age)[:\s]*([^\n]{1,40})/i),
    qty:parseInt(get(/(?:qty|quantity)[:\s]*(\d+)/i)||'1',10)||1,
    phone:phone.replace(/[^\d+]/g,''),
    total:parseFloat(get(/(?:total|price|amount)[:\s₹Rs.]*([\d,]+)/i).replace(/,/g,''))||'',
    advance:parseFloat(get(/(?:advance|paid)[:\s₹Rs.]*([\d,]+)/i).replace(/,/g,''))||'',
  };
}
