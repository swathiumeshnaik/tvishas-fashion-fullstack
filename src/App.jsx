import { useEffect, useMemo, useState } from 'react';
import Admin from './admin/Admin.jsx';
import Auth,{getUser} from './auth/Auth.jsx';
import { loadLocalProducts } from './lib/db.js';
import data from './data/products.json';
import { buyLink, emailLink, smsLink, cardNote, cardCat, isKids, sizeOptions, ORDER_EMAIL } from './lib/shop.js';

// One-page customer shop matching the HTML site (hero photos, collection
// tiles, filter chips, mobile bottom bar) — not the older multi-page shop.
// Chiguru (kids wear) is a top-level collection separate from Noolu
// (adults only); 'small' pieces sit in Chini mini.
const SEED_ALL=[...data.products.map(p=>p.cat==='small'?{...p,cat:'chini'}:isKids(p)?{...p,cat:'chiguru'}:p),...data.chini];
const LOCAL=loadLocalProducts();
const ALL=[...LOCAL.filter(p=>!SEED_ALL.some(x=>x.title===p.title)),...SEED_ALL.map(p=>LOCAL.find(x=>x.title===p.title)||p)];
const CATS={
  all:{name:'All designs',short:'All',tag:'All handmade designs.',desc:'Noolu, Chiguru, Chinni, Sanchi, Gruha, Seregu, Chini mini and Reshme — all made to order.'},
  wearables:{name:'Noolu',short:'Noolu · Wearables',tag:'Sweaters, tops & dresses for adults',desc:'Wearables for adults — sweaters, tops & dresses, made in your size and colours, with clothing sizes S–3XL. Kids wear is in Chiguru, its own collection.'},
  chiguru:{name:'Chiguru',short:'Chiguru · Kids wear',tag:'Little sprouts, handmade to grow',desc:'Kids wear — sweaters, dresses & sets for children, sized by age up to 14 years and made in your colours.'},
  toys:{name:'Chinni',short:'Chinni · Amigurumi dolls',tag:'Amigurumi dolls to hug',desc:'Amigurumi dolls — soft handmade friends, made gift-ready in your colours and size.'},
  bags:{name:'Sanchi',short:'Sanchi · Bags',tag:'Handbags & sling bags',desc:'Bags — handbags & sling bags, made to order.'},
  home:{name:'Gruha',short:'Gruha · Home & Art',tag:'Blankets, lippan, mandala, paintings & punch needle art',desc:'Home decor — crochet blankets & cosy home pieces, plus lippan mirror art, mandala art, punch needle hoop art and paintings from @acrylgemalde, made to order in your colours and size.'},
  saree:{name:'Seregu',short:'Seregu · Kucchu',tag:'Saree kucchu tassels',desc:'Saree kucchu in two ways: give your saree for custom kucchu hand-knotted on its pallu, or buy a ready-made design matched to your saree. Message a photo of your saree first either way.'},
  chini:{name:'Chini mini',short:'Chini mini · Small things',tag:'Keychains, hair clips, scrunchies & pouches',desc:'Keychains, hair clips, scrunchies, pouches & little things — i-cord alphabet keychains, stethoscope keychains, crochet flower clips, teal scrunchies, flower pouches, headbands and small handmade pieces, made in your colours.'},
  silk:{name:'Reshme',short:'Reshme · Silk jewellery',tag:'Silk thread bangles & jhumkas',desc:'Silk thread jewellery — bridal bangle sets, necklaces and jhumkas, remade in your colours and bangle size.'},
};
const ORDER=['all','wearables','chiguru','toys','bags','home','saree','chini','silk'];
const WA="https://wa.me/918217532531?text="+encodeURIComponent("Hi Tvisha's! I'd like to order a handmade piece.");
const scrollTo=id=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'});

function Card({p,onQuick}){
  return <article className="card">
    <button type="button" onClick={()=>onQuick(p)} style={{padding:0,border:0,background:'none',cursor:'pointer',display:'block',width:'100%'}}>
      <img src={p.img} alt={p.alt||p.title} loading="lazy"/></button>
    <div className="card-body">
      <p className="card-cat">{cardCat(p)}</p>
      <h3>{p.title}</h3>
      <p className="card-note">{cardNote(p)}</p>{(p.price||p.qty!=='')&&<p className="card-note">{p.price?'₹'+p.price+' · ':''}{p.qty!==''&&p.qty!=null?p.qty+' available':''}</p>}
      <a className="btn wa" href={buyLink(p)} target="_blank" rel="noopener">Buy Now on WhatsApp</a>
      <p className="alt-order">
        <a href={emailLink(p)}>Order by email</a><span aria-hidden="true">·</span>
        <a href={smsLink(p)}>SMS / iMessage</a>
        {p.url&&<><span aria-hidden="true">·</span><a href={p.url} target="_blank" rel="noopener">See on Instagram</a></>}
      </p>
    </div>
  </article>;
}

export default function App(){
  const [hash,setHash]=useState(location.hash);
  useEffect(()=>{const h=()=>setHash(location.hash);addEventListener('hashchange',h);return()=>removeEventListener('hashchange',h);},[]);
  if(hash.startsWith('#/admin'))return <Admin/>;
  if(hash.startsWith('#/login'))return <Auth mode="login"/>;
  if(hash.startsWith('#/register'))return <Auth mode="register"/>;
  if(hash.startsWith('#/profile'))return <Auth mode="profile"/>;
  const [cat,setCat]=useState('all');
  const [q,setQ]=useState(''); const [sort,setSort]=useState('new');
  const [shown,setShown]=useState(24); const [quick,setQuick]=useState(null);
  const [size,setSize]=useState(''); const [colour,setColour]=useState('');
  const [custom,setCustom]=useState({item:'Noolu — crochet sweater / top / dress (sizes up to 3XL)',colour:'',yarn:'',size:'',note:''});
  const [review,setReview]=useState({name:'',product:'',rating:5,text:'',share:false});
  const counts=useMemo(()=>{const c={all:ALL.length};ORDER.slice(1).forEach(k=>c[k]=ALL.filter(p=>p.cat===k).length);return c;},[]);
  const pick=c=>{setCat(c);setShown(24);scrollTo('shop');};
  const items=useMemo(()=>{
    let v=cat==='all'?ALL:ALL.filter(p=>p.cat===cat);
    if(q)v=v.filter(p=>(p.title+' '+(p.kw||'')+' '+CATS[p.cat].name+' '+CATS[p.cat].short).toLowerCase().includes(q.toLowerCase()));
    v=[...v]; if(sort==='az')v.sort((a,b)=>a.title.localeCompare(b.title));
    if(sort==='old')v.sort((a,b)=>(a.date||'').localeCompare(b.date||''));
    if(sort==='new')v.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
    return v;
  },[cat,q,sort]);
  const tileImg=c=>ALL.find(p=>p.cat===c)?.img;
  const kucchuCustom=custom.item.includes('custom on my saree'), kucchuReady=custom.item.includes('ready-made to buy'), isKucchu=kucchuCustom||kucchuReady;
  const customMsg=`Hi Tvisha's! I want to order: ${custom.item}.${kucchuCustom?'\nI will give my saree for custom kucchu. Please tell me how to give/send it.':kucchuReady?'\nI want a ready-made kucchu to buy (I am not giving my saree).':''}\n${isKucchu?'My saree':'Colours'}: ${custom.colour||'___'}${isKucchu?'':'\nType of yarn: '+(custom.yarn||'___')}\n${kucchuReady?'Quantity':kucchuCustom?'Kucchu style I want':'Size'}: ${custom.size||'___'}${custom.note?'\n'+custom.note:''}\nPlease share the price and making time. Thank you!`;
  const reviewMsg=`Hi Tvisha's! Review from ${review.name||'___'} for ${review.product||'___'}: ${'★'.repeat(review.rating)}\n${review.text}\nShare permission: ${review.share?'Yes':'No'}`;
  const openQuick=p=>{setQuick(p);setSize('');setColour('');};

  return <>
  <header className="site"><div className="wrap"><div className="header-in">
    <a className="brand" href="#top" onClick={e=>{e.preventDefault();scrollTo('top');}}>
      <img src="/assets/logo-mark.jpg" alt="Tvisha's Fashion logo"/>
      <span><b>Tvisha's <span>Fashion</span></b><small>Yarn becomes your story</small></span></a>
    <nav className="site-nav" aria-label="Site">
      {[['shop','Shop'],['how','How to order'],['about','About'],['custom','Custom']].map(([id,label])=>
        <a key={id} href={'#'+id} onClick={e=>{e.preventDefault();scrollTo(id);}}>{label}</a>)}
      <a href="#shop" onClick={e=>{e.preventDefault();pick('chiguru');}}>Chiguru</a>
      <a href={getUser()?'#/profile':'#/login'}>{getUser()?'Profile':'Login'}</a>
    </nav>
    <a className="wa-head" href={WA} target="_blank" rel="noopener"><span>Order now</span></a>
  </div></div></header>

  <section className="hero" id="top"><div className="wrap hero-in">
    <div>
      <h1>Yarn becomes <em>your story.</em></h1>
      <p className="lede">Sweaters, Chiguru kids’ wear, amigurumi dolls, bags, saree kucchu, scrunchies and little gifts — every piece crocheted by hand in Bengaluru, in your size and your colours. You choose your colour, type of yarn, size and design. Tap a design, tap Buy Now, done.</p>
      <div className="hero-actions">
        <a className="btn gold" href="#shop" onClick={e=>{e.preventDefault();scrollTo('shop');}}>Shop {ALL.length} designs</a>
        <a className="btn ghost" href="#custom" onClick={e=>{e.preventDefault();scrollTo('custom');}}>Order something custom</a>
      </div>
      <div className="hero-trust">
        <span>Crocheting since 2016</span><span>Sizes up to 3XL</span><span>Kids up to 14 years</span>
        <span>Shipping across India</span><span>Corporate &amp; bulk orders taken</span>
      </div>
    </div>
    <div className="hero-media">
      <a href="#shop" onClick={e=>{e.preventDefault();pick('wearables');}} aria-label="Shop Noolu sweaters and wearables"><img src="/assets/ig/006.jpg" alt="Dusty pink handmade crochet Cosmopolitan sweater"/></a>
      <a href="#shop" onClick={e=>{e.preventDefault();pick('toys');}} aria-label="Shop Chinni amigurumi dolls"><img src="/assets/ig/002.jpg" alt="Grey handmade crochet teddy bear with a white bow"/></a>
      <a href="#shop" onClick={e=>{e.preventDefault();pick('chini');}} aria-label="Shop Chini mini hair clips and keychains"><img src="/assets/flower-clips.jpg" alt="Handmade crochet sunflower and flower hair clips"/></a>
    </div>
  </div></section>

  <section className="section" style={{paddingBottom:0}}><div className="wrap">
    <div className="section-head"><h2>What are you <em>looking for?</em></h2>
      <p className="lede">Tap a collection — you’ll see only those designs.</p></div>
    <div className="collections">
      {ORDER.slice(1).map(c=><button key={c} type="button" className="collection" onClick={()=>pick(c)}>
        <img src={tileImg(c)} alt={CATS[c].name} loading="lazy"/>
        <span className="tile-body" style={{display:'block'}}><h3>{CATS[c].name}</h3>
        <p>{CATS[c].tag}</p><p className="count">{counts[c]} designs</p></span>
      </button>)}
    </div>
  </div></section>

  <section className="section" id="shop"><div className="wrap">
    <div className="section-head"><h2>Shop <em>handmade</em></h2>
      <p className="lede">Tap <strong>Buy Now</strong> and your order opens ready to send. Price and making time are confirmed for your size before I start — no surprises. No WhatsApp? Email or text links sit under every design.</p></div>
    <div className="shop-tools">
      <label className="search"><input type="search" value={q} onChange={e=>{setQ(e.target.value);setShown(24);}} placeholder="Search sweater, doll, bag, kucchu, scrunchie…" aria-label="Search designs"/></label>
      <select className="sort" value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort designs">
        <option value="new">Newest first</option><option value="old">Oldest first</option><option value="az">Name A–Z</option>
      </select>
    </div>
    <div className="filters" role="group" aria-label="Filter by collection">
      {ORDER.map(c=><button key={c} type="button" aria-pressed={cat===c} className={'chip'+(cat===c?' active':'')} onClick={()=>{setCat(c);setShown(24);}}>{CATS[c].short} ({counts[c]})</button>)}
    </div>
    <div className="cat-info"><strong>{CATS[cat].name}</strong> — {CATS[cat].desc}</div>
    <p className="status" aria-live="polite">Showing {Math.min(shown,items.length)} of {items.length} designs</p>
    {items.length?<div className="grid">{items.slice(0,shown).map((p,i)=><Card key={p.url||p.title+i} p={p} onQuick={openQuick}/>)}</div>
      :<div className="empty"><h3>Nothing matches that search</h3><p>Try another word — or send me a reference photo and I’ll make it for you.</p>
        <a className="btn wa" href={WA} target="_blank" rel="noopener">Send a reference photo</a></div>}
    {shown<items.length&&<button className="btn ghost show-more" type="button" onClick={()=>setShown(s=>s+24)}>Show more designs</button>}
  </div></section>

  <section className="section soft" id="how"><div className="wrap">
    <div className="section-head"><h2>How ordering <em>works</em></h2></div>
    <div className="steps">
      <div className="step"><span className="num">1</span><h3>Pick &amp; tap Buy Now</h3><p>Choose a design — or send a reference photo of your own idea. WhatsApp opens with the design ready; email and text work too.</p></div>
      <div className="step"><span className="num">2</span><h3>Made by hand for you</h3><p>Price and making time confirmed first, then I crochet it stitch by stitch in your size and colours, with progress photos. You choose your colour, type of yarn, size and design.</p></div>
      <div className="step"><span className="num">3</span><h3>Packed &amp; shipped</h3><p>Carefully packed and sent to you — <strong>shipping available across India</strong> — ready to gift or keep.</p></div>
    </div>
    <p className="lede" style={{marginTop:24}}>Clothing sizes <strong>up to 3XL</strong> · kids sized by age <strong>up to 14 years</strong> · saree kucchu custom on your saree, or ready-made to buy. <strong>Corporate and bulk orders are also taken</strong> — message me with what you need and the quantity.</p>
  </div></section>

  <section className="section" id="about"><div className="wrap about">
    <img src="/assets/logo.jpg" alt="Tvisha's Fashion gold logo on black"/>
    <div><h2>About <em>Tvisha's Fashion</em></h2>
      <p>Tvisha's Fashion is a handmade crochet brand from Bengaluru, crafting since <strong>2016</strong> and launched in <strong>April 2021</strong>. The brand is handled by Swathi, and every piece is made by hand — no machines, no mass production — with pattern-tested fit and finish.</p>
      <p>Our collections: <strong>Noolu</strong> wearables, <strong>Chiguru</strong> kids wear, <strong>Chinni</strong> amigurumi dolls, <strong>Sanchi</strong> bags, <strong>Gruha</strong> blankets, lippan mirror art, mandala art, paintings &amp; punch needle art, <strong>Seregu</strong> saree kucchu, <strong>Chini mini</strong> keychains, hair clips, scrunchies &amp; pouches, and <strong>Reshme</strong> silk thread jewellery.</p>
      <div className="hero-actions">
        <a className="btn gold" href="#shop" onClick={e=>{e.preventDefault();scrollTo('shop');}}>Shop crochet</a>
        <a className="btn ghost" href="https://www.instagram.com/tvishas.fashion/" target="_blank" rel="noopener">Follow @tvishas.fashion</a>
        <a className="btn ghost" href="https://www.instagram.com/acrylgemalde/" target="_blank" rel="noopener">Art @acrylgemalde</a>
      </div></div>
  </div></section>

  <section className="section soft" id="custom"><div className="wrap">
    <div className="section-head"><h2>Want something <em>made just for you?</em></h2>
      <p className="lede"><strong>You choose your colour, type of yarn, size and design.</strong> Corporate and bulk orders are also taken. Send on WhatsApp or by text to +91 821 753 2531, or by email to {ORDER_EMAIL} — everything is filled in for you, just tap send.</p></div>
    <div className="forms">
      <form className="form-card" onSubmit={e=>e.preventDefault()}>
        <h3>Order something custom</h3>
        <p>You choose your colour, type of yarn, size and design. A design from the shop, an idea of your own, or a corporate / bulk order — mention the quantity in the notes.</p>
        <label>What would you like?</label>
        <select className="field" value={custom.item} onChange={e=>setCustom({...custom,item:e.target.value})}>
          {['Noolu — crochet sweater / top / dress (sizes up to 3XL)','Chiguru — kids’ crochet sweater / dress / set (age up to 14 years)','Chinni — amigurumi doll','Sanchi — crochet bag','Gruha — crochet blanket / home piece','Gruha — lippan mirror wall art','Gruha — mandala art','Gruha — acrylic / oil pastel painting','Gruha — punch needle hoop art','Seregu — saree kucchu, custom on my saree (I will give my saree)','Seregu — saree kucchu, ready-made to buy','Chini mini — flower hair clips','Chini mini — alphabet keychain','Chini mini — stethoscope keychain','Chini mini — scrunchies','Chini mini — flower pouch','Reshme — silk thread jewellery (bangles / necklace / jhumkas)','Corporate / bulk order','Something custom (my own idea)'].map(o=><option key={o}>{o}</option>)}
        </select>
        <label>{kucchuCustom?'Your saree colour & fabric':kucchuReady?'Your saree colour (to match)':'Colours you love'}</label>
        <input type="text" value={custom.colour} onChange={e=>setCustom({...custom,colour:e.target.value})} placeholder={isKucchu?"e.g. maroon silk with gold zari border — I'll send a photo":'e.g. dusty pink and cream'}/>
        {!isKucchu&&<><label>Type of yarn</label>
        <input type="text" value={custom.yarn} onChange={e=>setCustom({...custom,yarn:e.target.value})} placeholder="Cotton, acrylic, wool — or leave it to me"/></>}
        <label>{kucchuReady?'Quantity':kucchuCustom?'Kucchu style you want':'Your size'}</label>
        <input type="text" value={custom.size} onChange={e=>setCustom({...custom,size:e.target.value})} placeholder={kucchuReady?'e.g. 1 ready-made kucchu':kucchuCustom?'e.g. gold & black stone, like the design in the shop':'S / M / L / XL / 2XL / 3XL, child’s age (up to 14 years), or bangle size'}/>
        <label>Anything else?</label>
        <textarea value={custom.note} onChange={e=>setCustom({...custom,note:e.target.value})} placeholder="When you need it, who it’s for, a reference photo you’ll send…"/>
        <a className="btn wa" href={'https://wa.me/918217532531?text='+encodeURIComponent(customMsg)} target="_blank" rel="noopener">Send custom order on WhatsApp</a>
        <div className="form-alt">
          <a className="btn ghost" href={'mailto:'+ORDER_EMAIL+'?subject='+encodeURIComponent("Custom order — Tvisha's Fashion")+'&body='+encodeURIComponent(customMsg)}>Order by email</a>
          <a className="btn ghost" href={'sms:+918217532531?&body='+encodeURIComponent(customMsg)}>Text the number</a>
        </div>
      </form>
      <form className="form-card" onSubmit={e=>e.preventDefault()}>
        <h3 id="review">Leave a review</h3>
        <p>No reviews shared here yet — yours could be the first. Tvisha's reads and approves every review before it appears here.</p>
        <label>Your name</label>
        <input type="text" value={review.name} onChange={e=>setReview({...review,name:e.target.value})} placeholder="Your first name"/>
        <label>Product you bought</label>
        <input type="text" list="productNames" value={review.product} onChange={e=>setReview({...review,product:e.target.value})} placeholder="Start typing the design name"/>
        <datalist id="productNames">{ALL.map(p=><option key={p.title} value={p.title}/>)}</datalist>
        <label>Your rating</label>
        <div className="stars" role="radiogroup" aria-label="Your rating">
          {[1,2,3,4,5].map(n=><button key={n} type="button" aria-label={n+' stars'} onClick={()=>setReview({...review,rating:n})} style={{color:n<=review.rating?'#b8860b':'#ccc',background:'none',border:0,fontSize:28,cursor:'pointer'}}>★</button>)}
        </div>
        <label>Your review</label>
        <textarea value={review.text} onChange={e=>setReview({...review,text:e.target.value})} placeholder="How was your handmade piece?"/>
        <label className="check"><input type="checkbox" checked={review.share} onChange={e=>setReview({...review,share:e.target.checked})}/>
          <span>Tvisha's may share my review (with my first name) on this website and Instagram.</span></label>
        <a className="btn wa" href={'https://wa.me/918217532531?text='+encodeURIComponent(reviewMsg)} target="_blank" rel="noopener">Send review on WhatsApp</a>
        <div className="form-alt">
          <a className="btn ghost" href={'mailto:'+ORDER_EMAIL+'?subject='+encodeURIComponent("Review — Tvisha\'s Fashion")+'&body='+encodeURIComponent(reviewMsg)}>Send review by email</a>
          <a className="btn ghost" href={'sms:+918217532531?&body='+encodeURIComponent(reviewMsg)}>Text the review</a>
        </div>
      </form>
    </div>
  </div></section>

  <footer className="site"><div className="wrap">
    <div className="footer-in">
      <div><img className="footer-logo" src="/assets/logo.jpg" alt="Tvisha's Fashion logo"/>
        <p>Yarn becomes your story.<br/>Handmade in Bengaluru, made to order in your size and colours —<br/>clothing sizes up to 3XL, kids up to 14 years.<br/>
        <strong style={{color:'#f3e9d2'}}>Shipping available across India.</strong><br/>
        Corporate &amp; bulk orders also taken.<br/>Crocheting since 2016, brand since April 2021.</p></div>
      <div><h3>Collections</h3>
        {ORDER.slice(1).map(c=><a key={c} href="#shop" onClick={e=>{e.preventDefault();pick(c);}}>{CATS[c].name} — {CATS[c].tag.toLowerCase()}</a>)}
      </div>
      <div><h3>Contact</h3>
        <a href="https://wa.me/918217532531" target="_blank" rel="noopener">WhatsApp · +91 821 753 2531</a>
        <a href="tel:+918217532531">Call · +91 821 753 2531</a>
        <a href={"sms:+918217532531?&body="+encodeURIComponent("Hi Tvisha's! I'd like to order a handmade piece.")}>Text / SMS · +91 821 753 2531</a>
        <a href={'mailto:'+ORDER_EMAIL} style={{overflowWrap:'anywhere'}}>Email · {ORDER_EMAIL}</a>
        <a href="https://www.instagram.com/tvishas.fashion/" target="_blank" rel="noopener">Instagram · @tvishas.fashion</a>
        <a href="https://www.instagram.com/acrylgemalde/" target="_blank" rel="noopener">Art Instagram · @acrylgemalde</a>
        <a href="#custom" onClick={e=>{e.preventDefault();scrollTo('custom');}}>Custom &amp; corporate orders</a>
        <a href="#review" onClick={e=>{e.preventDefault();scrollTo('custom');}}>Leave a review</a>
        <p>Bengaluru, India</p></div>
    </div>
    <p className="footer-note">© {new Date().getFullYear()} Tvisha's Fashion · Noolu · Chiguru · Chinni · Sanchi · Gruha · Seregu · Chini mini · Reshme · Shipping available across India · Made by hand, one stitch at a time</p>
  </div></footer>

  <nav className="mobile-bar" aria-label="Quick order">
    <a href="#shop" onClick={e=>{e.preventDefault();scrollTo('shop');}}>Shop</a>
    <a className="wa" href={WA} target="_blank" rel="noopener">Order now</a>
    <a href="#custom" onClick={e=>{e.preventDefault();scrollTo('custom');}}>Custom</a>
  </nav>

  {quick&&<div className="modal-back" onClick={()=>setQuick(null)}>
    <div className="modal-card" onClick={e=>e.stopPropagation()}>
      <button type="button" onClick={()=>setQuick(null)} style={{float:'right',border:0,background:'none',fontSize:24,cursor:'pointer'}} aria-label="Close">×</button>
      <img src={quick.img} alt={quick.alt||quick.title}/>
      <p className="card-cat">{cardCat(quick)}</p><h3>{quick.title}</h3>
      <p className="card-note">{cardNote(quick)}</p>
      <label>{sizeOptions(quick).label}</label>
      <select className="field" value={size} onChange={e=>setSize(e.target.value)}>
        <option value="">Choose…</option>{sizeOptions(quick).options.map(o=><option key={o}>{o}</option>)}
      </select>
      <label>Colours you love</label>
      <input type="text" value={colour} onChange={e=>setColour(e.target.value)} placeholder="e.g. dusty pink and cream"/>
      <a className="btn wa" href={buyLink(quick,size,colour)} target="_blank" rel="noopener">Buy Now on WhatsApp</a>
      <div className="form-alt">
        <a className="btn ghost" href={emailLink(quick,size,colour)}>Order by email</a>
        <a className="btn ghost" href={smsLink(quick,size,colour)}>SMS / iMessage</a>
      </div>
      <p>{quick.url&&<a href={quick.url} target="_blank" rel="noopener">See on Instagram</a>}</p>
    </div></div>}
  </>;
}
