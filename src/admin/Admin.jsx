import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import data from '../data/products.json';
import { loadDB, saveDB, uid, parseOrderEmail } from '../lib/db.js';
import { cardCat, cardNote, isKids } from '../lib/shop.js';
import { getUser, logout } from '../auth/Auth.jsx';

const SEED=[...data.products.map(p=>p.cat==='small'?{...p,cat:'chini'}:isKids(p)?{...p,cat:'chiguru'}:p),...data.chini];
const CATS={wearables:'Noolu · Wearables',chiguru:'Chiguru · Kids wear',toys:'Chinni · Amigurumi dolls',bags:'Sanchi · Bags',home:'Gruha · Home & Art',saree:'Seregu · Kucchu',chini:'Chini mini · Small things',silk:'Reshme · Silk jewellery'};
const STATUSES=['Enquiry','Confirmed','Making','Ready','Packed','Shipped','Delivered','Cancelled'];
const blankP={id:'',title:'',cat:'chini',img:'',size:'',price:'',qty:'',stock:'in-stock',detail:'',kw:''};
const blankO={id:'',customer:'',phone:'',product:'',size:'',qty:1,total:'',advance:'',status:'Confirmed',due:'',note:'',source:'manual'};

export default function Admin(){
  const [db,setDb]=useState(()=>loadDB(SEED));
  const [backend,setBackend]=useState(false);
  useEffect(()=>{ (async()=>{ try{
      const [products,orders]=await Promise.all([api('/api/products'),api('/api/orders')]);
      setDb({products,orders}); setBackend(true);
    }catch(e){ try{ await api('/api/health'); setBackend(true); }catch{} }
  })(); },[]);
  const [tab,setTab]=useState('products');
  const [form,setForm]=useState(blankP);
  const [order,setOrder]=useState(blankO);
  const [emailText,setEmailText]=useState('');
  const [q,setQ]=useState('');
  const save=next=>{setDb(next);saveDB(next);}; // local cache; backend writes below
  const preview={...form,title:form.title||'Your product name',img:form.img||'/assets/logo.jpg',date:new Date().toISOString().slice(0,10)};
  const list=useMemo(()=>db.products.filter(p=>!q||(p.title+' '+CATS[p.cat]).toLowerCase().includes(q.toLowerCase())),[db,q]);
  const balance=o=>(Number(o.total)||0)-(Number(o.advance)||0);

  const saveProduct=e=>{e.preventDefault(); if(!form.title.trim())return alert('Give product name');
    const p={...form,id:form.id||uid(),local:true,edited:true,qty:form.qty===''?'':Number(form.qty),price:form.price};
    save({...db,products:form.id?db.products.map(x=>x.id===form.id?p:x):[p,...db.products]});
    if(backend) api(form.id?'/api/products/'+form.id:'/api/products',{method:form.id?'PUT':'POST',body:JSON.stringify(p)}).catch(e=>alert('Backend save failed: '+e.message));
    setForm(blankP); alert('Saved. It now appears in shop on this browser.');};
  const delProduct=id=>{if(confirm('Delete this product?')){save({...db,products:db.products.filter(p=>p.id!==id)}); if(backend)api('/api/products/'+id,{method:'DELETE'}).catch(()=>{});}};
  const onImage=f=>{if(!f)return; const r=new FileReader(); r.onload=()=>setForm({...form,img:r.result}); r.readAsDataURL(f);};

  const saveOrder=(o)=>{ let products=db.products;
    const prev=db.orders.find(x=>x.id===o.id);
    // Decrement stock once, when order first becomes Confirmed
    if(o.status==='Confirmed'&&(!prev||prev.status!=='Confirmed')){
      products=products.map(p=>p.title.toLowerCase()===String(o.product).toLowerCase()&&p.qty!==''?{...p,qty:Math.max(0,Number(p.qty)-Number(o.qty||1)),stock:Number(p.qty)-Number(o.qty||1)<=0?'out-of-stock':p.stock,edited:true}:p);
    }
    const savedOrder={...o,id:o.id||uid()};
    save({...db,products,orders:o.id&&prev?db.orders.map(x=>x.id===o.id?savedOrder:x):[savedOrder,...db.orders]});
    if(backend) api(prev?'/api/orders/'+savedOrder.id:'/api/orders',{method:prev?'PUT':'POST',body:JSON.stringify(savedOrder)}).catch(e=>alert('Backend save failed: '+e.message));
  };
  const importEmail=()=>{const p=parseOrderEmail(emailText);
    if(!p.product&&!p.customer)return alert('Could not read order. Paste full email text.');
    saveOrder({...blankO,...p,status:'Confirmed',source:'email-import',note:'Imported from pasted order email'});
    setEmailText(''); setTab('orders'); alert('Order added to tracker from email. Check details.');};
  const exportJSON=()=>{const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));
    a.download='tvishas-fashion-database.json';a.click();};
  const importJSON=f=>{if(!f)return; f.text().then(t=>{try{const d=JSON.parse(t);
    if(!Array.isArray(d.products)||!Array.isArray(d.orders))throw 0; save(d);alert('Database imported.');}
    catch(e){alert('Wrong JSON file.');}});};

  const me=getUser();
  if(backend && me?.role!=='admin' && !sessionStorage.getItem('tvishas_admin_password'))
    return <main className="wrap" style={{padding:24}}><h1>Admin login required</h1>
      <p>Only the admin account can open this page.</p>
      <p><a className="btn gold" href="#/login">Login as admin</a></p>
      <p><button onClick={()=>{const pw=prompt('Or enter admin password');if(pw){sessionStorage.setItem('tvishas_admin_password',pw);location.reload();}}}>Use admin password</button></p></main>;
  const F=({label,children})=><label style={{display:'block',margin:'10px 0'}}>{label}{children}</label>;
  return <main className="wrap" style={{padding:'24px 16px 80px'}}>
    <h1>Tvisha's Admin</h1>
    <p>Private page — admin only. {me&&<>Logged in as {me.email} ({me.role}) <button onClick={logout}>Logout</button></>}  {backend?<b>Node backend + SQLite connected.</b>:<b>Backend not running — saving in this browser.</b>} Export JSON for backup. <a href="#top">← Back to shop</a></p>
    <div className="filters">{[['products','Products & stock'],['orders','Order tracker'],['email','Email order import']].map(([k,l])=>
      <button key={k} className={'chip'+(tab===k?' active':'')} onClick={()=>setTab(k)}>{l}</button>)}
      <button className="chip" onClick={exportJSON}>Export JSON</button>
      <label className="chip" style={{cursor:'pointer'}}>Import JSON<input type="file" accept=".json" hidden onChange={e=>importJSON(e.target.files[0])}/></label>
    </div>

    {tab==='products'&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:24,alignItems:'start'}}>
      <form className="form-card" onSubmit={saveProduct}>
        <h3>{form.id?'Edit product':'Add product manually'}</h3>
        <F label="Product name"><input type="text" required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Pink Flower Scrunchie"/></F>
        <F label="Collection"><select className="field" value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}>
          {Object.entries(CATS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></F>
        <F label="Image URL"><input type="text" value={form.img?.startsWith('data:')?'':form.img} onChange={e=>setForm({...form,img:e.target.value})} placeholder="/assets/... or https://..."/></F>
        <F label="…or upload image"><input type="file" accept="image/*" onChange={e=>onImage(e.target.files[0])}/></F>
        <F label="Size"><input type="text" value={form.size} onChange={e=>setForm({...form,size:e.target.value})} placeholder="S–3XL / age / bangle size"/></F>
        <F label="Price ₹"><input type="text" inputMode="numeric" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} placeholder="e.g. 499"/></F>
        <F label="Quantity available"><input type="number" min="0" value={form.qty} onChange={e=>setForm({...form,qty:e.target.value})} placeholder="e.g. 5"/></F>
        <F label="Stock status"><select className="field" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}>
          <option value="in-stock">In stock</option><option value="made-to-order">Made to order</option>
          <option value="low-stock">Low stock</option><option value="out-of-stock">Out of stock</option></select></F>
        <F label="Short detail"><input type="text" value={form.detail} onChange={e=>setForm({...form,detail:e.target.value})}/></F>
        <button className="btn gold" type="submit">{form.id?'Save changes':'Add to shop'}</button>
        {form.id&&<button className="btn ghost" type="button" onClick={()=>setForm(blankP)}>Cancel edit</button>}
      </form>
      <div>
        <h3>Preview — how it looks</h3>
        <article className="card" style={{maxWidth:340}}><img src={preview.img} alt={preview.title} style={{width:'100%',aspectRatio:'4/5',objectFit:'cover'}}/>
          <div className="card-body"><p className="card-cat">{cardCat(preview)}</p><h3>{preview.title}</h3>
          <p className="card-note">{preview.detail||cardNote(preview)}</p>
          <p>{preview.price?'₹'+preview.price+' · ':''}{preview.qty!==''?preview.qty+' available · ':''}{preview.stock}</p>
          <span className="btn wa">Buy Now on WhatsApp</span></div></article>
        <h3 style={{marginTop:28}}>All products ({db.products.length})</h3>
        <input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search product…"/>
        <div style={{maxHeight:520,overflow:'auto'}}>{list.slice(0,100).map(p=><div key={p.id} style={{display:'flex',gap:10,alignItems:'center',padding:'8px 0',borderBottom:'1px solid #ddd'}}>
          <img src={p.img} alt="" width="44" height="44" style={{objectFit:'cover',borderRadius:8}}/>
          <span style={{flex:1}}><b>{p.title}</b><br/><small>{CATS[p.cat]} · qty {p.qty===''?'—':p.qty} · {p.stock}{p.price?' · ₹'+p.price:''}</small></span>
          <button onClick={()=>setForm({...blankP,...p})}>Edit</button>
          <button onClick={()=>delProduct(p.id)}>Delete</button></div>)}
        </div>{list.length>100&&<p>Showing 100 — search to narrow.</p>}
      </div></div>}

    {tab==='orders'&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:24,alignItems:'start'}}>
      <form className="form-card" onSubmit={e=>{e.preventDefault();saveOrder(order);setOrder(blankO);}}>
        <h3>{order.id?'Edit order':'Add order'}</h3>
        {[['customer','Customer name'],['phone','Phone / WhatsApp'],['product','Product (exact name = stock decrements)'],['size','Size / age'],['due','Due date']].map(([k,l])=>
          <F key={k} label={l}><input type="text" value={order[k]} onChange={e=>setOrder({...order,[k]:e.target.value})}/></F>)}
        <F label="Quantity"><input type="number" min="1" value={order.qty} onChange={e=>setOrder({...order,qty:e.target.value})}/></F>
        <F label="Total ₹"><input type="number" value={order.total} onChange={e=>setOrder({...order,total:e.target.value})}/></F>
        <F label="Advance paid ₹"><input type="number" value={order.advance} onChange={e=>setOrder({...order,advance:e.target.value})}/></F>
        <p>Balance: <b>₹{balance(order)}</b></p>
        <F label="Status"><select className="field" value={order.status} onChange={e=>setOrder({...order,status:e.target.value})}>
          {STATUSES.map(s=><option key={s}>{s}</option>)}</select></F>
        <F label="Note"><textarea value={order.note} onChange={e=>setOrder({...order,note:e.target.value})}/></F>
        <button className="btn gold" type="submit">Save order</button>
      </form>
      <div><h3>Orders ({db.orders.length}) · Balance pending ₹{db.orders.filter(o=>o.status!=='Delivered'&&o.status!=='Cancelled').reduce((s,o)=>s+balance(o),0)}</h3>
        {db.orders.map(o=><div key={o.id} className="form-card" style={{marginBottom:12}}>
          <b>{o.customer||'Customer'}</b> — {o.product} ×{o.qty} {o.size&&'· '+o.size}<br/>
          <small>{o.phone} · {o.status} · Total ₹{o.total||0} · Advance ₹{o.advance||0} · <b>Balance ₹{balance(o)}</b>{o.due?' · Due '+o.due:''} · {o.source}</small>
          <div style={{display:'flex',gap:8,marginTop:8,flexWrap:'wrap'}}>
            <select className="field" style={{width:'auto'}} value={o.status} onChange={e=>saveOrder({...o,status:e.target.value})}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select>
            <button onClick={()=>setOrder({...blankO,...o})}>Edit</button>
            <button onClick={()=>saveOrder({...o,advance:o.total})}>Mark balance paid</button>
            <button onClick={()=>confirm('Delete order?')&&save({...db,orders:db.orders.filter(x=>x.id!==o.id)})}>Delete</button>
          </div></div>)}
        {!db.orders.length&&<p>No orders yet. Add manually or import from email tab.</p>}
      </div></div>}

    {tab==='email'&&<div className="form-card" style={{maxWidth:720}}>
      <h3>Add order from email</h3>
      <p>Paste the confirmed order email from <b>tvishasfashion@gmail.com</b> here — name, product, size, quantity and phone are read and added to the tracker as Confirmed (stock decrements).</p>
      <textarea rows="10" value={emailText} onChange={e=>setEmailText(e.target.value)}
        placeholder={'Name: Priya\nProduct: Teal Scrunchies\nSize: —\nQuantity: 2\nPhone: +91 …\nTotal: 998\nAdvance: 500'}/>
      <button className="btn gold" onClick={importEmail}>Add to order tracker</button>
      <p><small>True automatic adding the moment an email arrives needs a backend webhook connected to Gmail — setup steps are in README. This page alone cannot read your inbox.</small></p>
    </div>}
  </main>;
}
