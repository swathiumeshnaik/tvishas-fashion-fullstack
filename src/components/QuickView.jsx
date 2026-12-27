
import { useEffect, useState } from 'react';
import { BrandText } from './BrandName.jsx';
import { buyLink, emailLink, smsLink, cardCat, cardNote, isKids, sizeOptions } from '../lib/shop.js';
export default function QuickView({item,onClose,onNav}){
  const [size,setSize]=useState(''); const [colour,setColour]=useState('');
  useEffect(()=>{setSize('');setColour('');},[item]);
  useEffect(()=>{const h=e=>{if(e.key==='Escape')onClose(); if(e.key==='ArrowLeft')onNav(-1); if(e.key==='ArrowRight')onNav(1);};
    document.addEventListener('keydown',h); return ()=>document.removeEventListener('keydown',h);},[onClose,onNav]);
  if(!item)return null; const p=item; const so=sizeOptions(p);
  return <div className="modal open" role="dialog" aria-modal="true" aria-label="Product quick view" onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div className="modal-box">
      <button className="modal-close" type="button" aria-label="Close" onClick={onClose}>×</button>
      <div className="modal-media"><img src={p.img} alt={p.alt||p.title}/></div>
      <div className="modal-body">
        <span className="card-cat"><BrandText text={cardCat(p)}/></span>
        <h3>{p.title}</h3>
        <p className="card-note">{cardNote(p)}</p>
        <p className="card-price">Price on WhatsApp / email / SMS <span>{p.cat==='saree'?'· confirmed for your kucchu before making':isKids(p)?'· confirmed for that age before making':'· confirmed for your size before making'}</span></p>
        <p className="size-label">{so.label}</p>
        <div className="size-pills" role="group" aria-label="Choose your size">
          {so.options.map(o=><button key={o} type="button" className="size-pill" aria-pressed={size===o} onClick={()=>setSize(size===o?'':o)}>{o}</button>)}
        </div>
        <input className="colour-input" type="text" value={colour} onChange={e=>setColour(e.target.value)}
          placeholder={p.cat==='saree'?'Your saree colour & fabric (e.g. maroon silk) — send a photo on WhatsApp':"Colours you'd like (optional)"}/>
        <div className="modal-links">
          <a className="buy" href={buyLink(p,size,colour.trim())} target="_blank" rel="noopener noreferrer">Buy Now on WhatsApp</a>
          <a href={emailLink(p,size,colour.trim())}>Order by email</a>
          <a href={smsLink(p,size,colour.trim())}>SMS / iMessage</a>
          <a href={p.url||'https://www.instagram.com/tvishas.fashion/'} target="_blank" rel="noopener noreferrer">{p.url?'See it on Instagram':'@tvishas.fashion'}</a>
        </div>
        <div className="modal-nav"><button type="button" onClick={()=>onNav(-1)}>← Prev</button><button type="button" onClick={()=>onNav(1)}>Next →</button></div>
      </div>
    </div></div>;
}
