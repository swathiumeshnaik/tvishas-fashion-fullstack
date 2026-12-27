
import { buyLink, emailLink, smsLink, cardCat, cardNote } from '../lib/shop.js';
import { BrandText } from './BrandName.jsx';
const WA_ICON=<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z"/></svg>;
const IG_ICON=<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg>;
export default function ProductCard({p,list,onQuick}){
  const kind=p.cat==='silk'?'silk thread jewellery':p.cat==='chini'?'Chini mini piece':p.cat==='saree'?'saree kucchu':'crochet piece';
  const alt=p.alt||`${p.title} — handmade ${kind} by Tvisha's Fashion`;
  return <article className="card">
    <div className="card-media">
      <button className="ph" type="button" aria-label={'Quick view: '+p.title} onClick={()=>onQuick(p,list)}><img loading="lazy" src={p.img} alt={alt}/></button>
      <span className="badge">Made to order</span>
      <button className="quick" type="button" onClick={()=>onQuick(p,list)}>{p.cat==='saree'?'Quick view — custom or ready-made':'Quick view & choose size'}</button>
    </div>
    <div className="card-body"><span className="card-cat"><BrandText text={cardCat(p)}/></span>
      <h3><button type="button" className="title-btn" onClick={()=>onQuick(p,list)}>{p.title}</button></h3>
      <p className="card-note">{cardNote(p)}</p><p className="card-price">Price on WhatsApp / email / SMS</p></div>
    <div className="card-actions">
      <a className="buy" href={buyLink(p)} target="_blank" rel="noopener noreferrer">{WA_ICON}Buy Now</a>
      {p.url && <a className="iglink" href={p.url} target="_blank" rel="noopener noreferrer" aria-label={'See '+p.title+' on Instagram'}>{IG_ICON}</a>}
    </div>
    <div className="alt-actions">
      <a href={emailLink(p)} aria-label={'Order '+p.title+' by email'}>Order by email</a>
      <a href={smsLink(p)} aria-label={'Order '+p.title+' by SMS or iMessage'}>SMS / iMessage</a>
    </div>
  </article>;
}
