
import { useEffect, useMemo, useState } from 'react';
import StaticHtml from '../components/StaticHtml.jsx';
import { FilterList, Grid, Toolbar, ShowMore, useCatalog } from '../components/Catalog.jsx';
import { ReviewsSection, Testimonials, ReviewForm } from '../components/Reviews.jsx';
import { BrandName, BrandText } from '../components/BrandName.jsx';
import { CATS, SILK_SUBS, CHINI_SUBS, NOOLU_SUBS, TAGLINES, whatsAppLink, ORDER_EMAIL, ORDER_PHONE, silkSub, isKids } from '../lib/shop.js';
import data from '../data/products.json';
import staticHtml from '../data/staticHtml.json';

// Each product once: de-duplicate by Instagram URL, falling back to category + title.
const uniqueProducts=list=>[...new Map(list.map(p=>[p.url||`${p.cat}:${p.title.toLowerCase()}`,p])).values()];
const PRODUCTS=uniqueProducts(data.products);
export const CROCHET=PRODUCTS.filter(p=>p.cat!=='silk'&&p.cat!=='saree');
export const KUCCHU=PRODUCTS.filter(p=>p.cat==='saree');
export const SILK=PRODUCTS.filter(p=>p.cat==='silk');
export const CHINI=uniqueProducts(data.chini);
export const COUNTS={crochet:CROCHET.length,saree:KUCCHU.length,silk:SILK.length,chini:CHINI.length};
Object.keys(CATS).forEach(c=>{if(!['all','silk','saree'].includes(c))COUNTS[c]=CROCHET.filter(p=>p.cat===c).length;});

function fillCounts(html){return html.replace(/<span data-count="([a-z]+)"><\/span>/g,(m,k)=>`<span>${COUNTS[k]??''}</span>`);}
const pageHtml=name=>fillCounts(staticHtml.pages[name]);

export function HomePage({onQuick}){
  const titles=["Cosmopolitan Sweater","Pink Crochet Teddy Bear","Grey Crochet Teddy Bear","Calico Dress","Aria Co-ord Set","Kaleidoscope Sweater","Fan-Shaped Saree Tassels with Kundan Stones","3D Interwoven Afghan Blanket"];
  const featured=uniqueProducts(titles.map(t=>PRODUCTS.find(p=>p.title===t)).filter(Boolean));
  return <StaticHtml html={pageHtml('home')} slots={{featuredGrid:<Grid items={featured} onQuick={onQuick}/>,
    reviews:<ReviewsSection/>}}/>;
}
export function ShopPage({onQuick,initialCat}){
  const [cat,setCat]=useState(initialCat||'all');
  const [nooluSub,setNooluSub]=useState('all');
  useEffect(()=>{if(initialCat)setCat(initialCat);},[initialCat]);
  const items=useMemo(()=>{let v=cat==='all'?CROCHET:CROCHET.filter(p=>p.cat===cat);
    if(cat==='wearables'&&nooluSub==='kids')v=v.filter(isKids);
    if(cat==='wearables'&&nooluSub==='adults')v=v.filter(p=>!isKids(p));
    return v;},[cat,nooluSub]);
  const nooluCounts={all:COUNTS.wearables,kids:CROCHET.filter(isKids).length,adults:COUNTS.wearables-CROCHET.filter(isKids).length};
  const catalog=useCatalog(items,{searchText:p=>`${p.title} ${CATS[p.cat]} ${p.cat} ${isKids(p)?'kids wear children baby':''} crochet ${p.kw}`});
  const counts={all:CROCHET.length}; Object.keys(CATS).forEach(c=>{if(!['all','silk','saree'].includes(c))counts[c]=COUNTS[c];});
  const options={}; Object.keys(counts).forEach(c=>options[c]=CATS[c]);
  return <StaticHtml html={pageHtml('shop')} slots={{
    filters:<FilterList options={options} counts={counts} value={cat} onChange={setCat}/>,
    grid:<>{cat==='wearables'&&<div className="sub-filters"><p className="status"><strong>Noolu</strong> is adults only — Chiguru kids wear is a separate collection, age sizes up to 14 years.</p><FilterList options={NOOLU_SUBS} counts={nooluCounts} value={nooluSub} onChange={setNooluSub}/></div>}
      <Toolbar cat={catalog} searchPlaceholder="Search sweaters, dolls, dresses…"/>
      <p className="status">Showing {catalog.slice.length} of {catalog.visible.length} pieces{cat!=='all'&&<> in <BrandText text={CATS[cat]}/>{cat==='wearables'&&nooluSub!=='all'&&<> · {NOOLU_SUBS[nooluSub]}</>}{TAGLINES[cat]&&<> — <span className="tagline">{TAGLINES[cat]}</span></>}</>}{catalog.q?` matching "${catalog.q}"`:''}.</p>
      {catalog.slice.length?<Grid items={catalog.slice} onQuick={onQuick} cols3/>
        :<div className="empty">No pieces match that search. Try another word, or clear the filters.<br/>
          <BrandName name="Seregu"/> saree kucchu has its <a href="#/kucchu">own section</a>, keychains & clips are in <a href="#/chini"><BrandName name="Chini mini"/></a>, and <BrandName name="Reshme"/> silk thread jewellery has its <a href="#/silk">own collection</a>.</div>}
      <ShowMore cat={catalog} label="pieces"/></>}}/>;
}
export function KucchuPage({onQuick}){
  return <StaticHtml html={pageHtml('kucchu')} slots={{kucchuGrid:<>
    <p className="status"><span className="tagline">{TAGLINES.saree}</span> Showing {KUCCHU.length} <BrandName name="Seregu"/> saree kucchu designs — each available custom on your saree, or ready-made to buy.</p>
    <Grid items={KUCCHU} onQuick={onQuick} cols3/></>}}/>;
}
export function ChiniPage({onQuick}){
  const [sub,setSub]=useState('all');
  const list=sub==='all'?CHINI:CHINI.filter(p=>p.sub===sub);
  const counts={all:CHINI.length,keychains:CHINI.filter(p=>p.sub==='keychains').length,clips:CHINI.filter(p=>p.sub==='clips').length};
  return <StaticHtml html={pageHtml('chini')} slots={{
    chiniFilters:<FilterList options={CHINI_SUBS} counts={counts} value={sub} onChange={setSub}/>,
    chiniGrid:<><p className="status"><span className="tagline">{TAGLINES.chini}</span> Showing {list.length} of {CHINI.length} <BrandName name="Chini mini"/> pieces{sub!=='all'?' — '+CHINI_SUBS[sub].toLowerCase():''}.</p>
      <Grid items={list} onQuick={onQuick} cols3/></>}}/>;
}
export function SilkPage({onQuick}){
  const [sub,setSub]=useState('all');
  const items=useMemo(()=>sub==='all'?SILK:SILK.filter(p=>silkSub(p)===sub),[sub]);
  const catalog=useCatalog(items,{pageSize:24,searchText:p=>`${p.title} reshme silk thread jewellery ${p.kw}`});
  const counts={all:SILK.length}; Object.keys(SILK_SUBS).forEach(s=>{if(s!=='all')counts[s]=SILK.filter(p=>silkSub(p)===s).length;});
  return <StaticHtml html={pageHtml('silk')} slots={{
    silkFilters:<FilterList options={SILK_SUBS} counts={counts} value={sub} onChange={setSub}/>,
    silkGrid:<><Toolbar cat={catalog} searchPlaceholder="Search bangles, jhumkas, colours…" withSortType={false}/>
      <p className="status"><span className="tagline">{TAGLINES.silk}</span> Showing {catalog.slice.length} of {catalog.visible.length} <BrandName name="Reshme"/> silk thread jewellery pieces{sub!=='all'?<> — <BrandText text={SILK_SUBS[sub]}/></>:''}.</p>
      {catalog.slice.length?<Grid items={catalog.slice} onQuick={onQuick} cols3/>
        :<div className="empty">No <BrandName name="Reshme"/> pieces match that search. Try another word or colour.</div>}
      <ShowMore cat={catalog} label="Reshme pieces"/></>}}/>;
}
export function CustomPage(){
  // Original builder markup + live preview/WhatsApp logic, wired after mount.
  useEffect(()=>{
    const val=id=>document.getElementById(id)?.value.trim()||'';
    function update(){
      const item=val('item'),isKucchu=item.startsWith('Seregu');
      const cl=document.getElementById('colourLabel'),sl=document.getElementById('sizeLabel'),
            colour=document.getElementById('colour'),size=document.getElementById('size');
      if(!cl)return;
      if(item.includes('custom on my saree')){cl.textContent='Your saree colour & fabric';colour.placeholder="e.g. maroon silk with gold zari border — I'll send a photo";sl.textContent='Kucchu style you want';size.placeholder='e.g. fan-shaped with kundan stones, like the silver-grey design';}
      else if(item.includes('ready-made to buy')){cl.textContent='Your saree colour (to match)';colour.placeholder="e.g. pink with gold border — I'll send a photo";sl.textContent='Quantity';size.placeholder='e.g. 1 ready-made kucchu';}
      else{cl.textContent='Colours you love';colour.placeholder='e.g. dusty pink with cream';sl.textContent='Your size';size.placeholder="e.g. M, child's age 5 years, bangle size 2.6, medium doll";}
      const lines=["Hi Tvisha\'s! I want to Buy Now: "+item+'.'];
      if(item.includes('custom on my saree'))lines.push('I will give my saree for custom kucchu. Please tell me how to give/send it.');
      if(val('colour'))lines.push((isKucchu?'My saree: ':'Colours: ')+val('colour'));
      lines.push((item.includes('ready-made to buy')?'Quantity: ':item.includes('custom on my saree')?'Kucchu style I want: ':'Size I need: ')+(val('size')||'___'));
      if(val('when'))lines.push('Needed: '+val('when'));
      if(val('note'))lines.push(val('note'));
      lines.push('Please share the price and making time. Thank you!');
      document.getElementById('preview').textContent=lines.join('\n');
      const msg=lines.join('\n');
      const wa=document.getElementById('waSend'); wa.href=whatsAppLink(msg); wa.target='_blank'; wa.rel='noopener noreferrer';
      const em=document.getElementById('emailSend'); if(em)em.href='mailto:'+ORDER_EMAIL+'?subject="+encodeURIComponent("Custom order — Tvisha\'s Fashion")+"&body='+encodeURIComponent(msg);
      const sm=document.getElementById('smsSend'); if(sm)sm.href='sms:'+ORDER_PHONE+'?&body='+encodeURIComponent(msg);
    }
    const ids=['item','colour','size','when','note']; const els=ids.map(id=>document.getElementById(id)).filter(Boolean);
    els.forEach(el=>{el.addEventListener('input',update);el.addEventListener('change',update);});
    const copy=document.getElementById('copyBtn');
    const onCopy=async()=>{const note=document.getElementById('copied');
      try{await navigator.clipboard.writeText(document.getElementById('preview').textContent);note.textContent='Copied! Paste it into WhatsApp or your Instagram DM.';}
      catch{note.textContent='Select the message above and copy it manually.';}};
    copy?.addEventListener('click',onCopy); update();
    return ()=>{els.forEach(el=>{el.removeEventListener('input',update);el.removeEventListener('change',update);});copy?.removeEventListener('click',onCopy);};
  },[]);
  return <StaticHtml html={pageHtml('custom')}/>;
}
export function ReviewsPage(){
  return <>
    <section className="page-head"><div className="wrap">
      <p className="crumbs"><a href="#/home">Home</a> / Reviews</p>
      <h1>Reviews &amp; <em>testimonials</em></h1>
      <p className="lede">Real words from real customers — shared with permission and approved by Tvisha's
        before publishing. Bought a piece? Leave your review below; it reaches Tvisha's on WhatsApp.</p>
    </div></section>
    <section className="section"><div className="wrap">
      <div className="reviews-layout">
        <Testimonials/>
        <ReviewForm/>
      </div>
    </div></section>
  </>;
}
export const TipsPage=()=><StaticHtml html={pageHtml('tips')}/>;
export const AboutPage=()=><StaticHtml html={pageHtml('about')}/>;
