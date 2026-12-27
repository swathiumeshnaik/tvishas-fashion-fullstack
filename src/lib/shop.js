
export const WA_PHONE = '918217532531';
export const WA = 'https://wa.me/'+WA_PHONE+'?text=';
// Netlify hosting is a normal website (not a sandboxed frame), so Buy Now
// uses the standard https://wa.me link opened in a new tab — the phone
// routes it to the WhatsApp app, desktop to WhatsApp Web.
export function waMeLink(message){return WA+encodeURIComponent(message);}
export function whatsAppLink(message){return waMeLink(message);}
export const ORDER_PHONE = '+918217532531';
export const ORDER_EMAIL = 'tvishasfashion@gmail.com';
export const CATS = {all:'All crochet',wearables:'Noolu',chiguru:'Chiguru',toys:'Chinni',bags:'Sanchi',saree:'Seregu',home:'Gruha',chini:'Chini mini',small:'Little things',silk:'Reshme'};
export const SILK_SUBS = {all:'All Reshme',bangles:'Bangles & bridal sets',necklaces:'Necklaces & sets',earrings:'Earrings & jhumkas',hairbands:'Hairbands'};
// Noolu is adults only — Chiguru (kids wear) is its own top-level collection.
export const NOOLU_SUBS = {all:'All Noolu',adults:'Adults'};
export const CHINI_SUBS = {all:'All Chini mini',keychains:'Keychains',clips:'Hair clips',scrunchies:'Scrunchies',pouches:'Pouches'};
export const TAGLINES = {
  toys:'A little friend, handmade to hug.',
  wearables:'Thread of radiance.',
  chiguru:'Little sprouts, handmade to grow.',
  bags:'Carry handmade, carry your story.',
  chini:'Small things, big smiles.',
  silk:'Silk thread, festive shine.',
  saree:'Your saree, finished with grace.',
  home:'Handmade warmth for your home.',
};
const KIDS_TITLES = ["Aria Set","Bubble Sundress","Rainbow of Dreams Dress","Craspedia Shirt Dress","Periwinkle Dress","Camellia Dress and Headband","Cosmos Floret Tutu Dress","Sweet Sorbet Apparel","Sundae Stroll Top","Floraline Top","Taffy Delight Yoke","Spirit Tee","Dewdrops Cardigan","Dewdrops Beanie Set","Dino Stitch Sweater","Mogra Junior Top","Kids Catalina Cardigan","Every Which Way Beanie & Kids Catalina Cardigan","A cute sweater done for my friend's nephew","Amelia Sweater — Kids"];
export const KIDS_AGES = ["0–6 months","6–12 months","1–2 years","2–3 years","3–4 years","4–6 years","6–8 years","8–10 years","10–12 years","12–14 years"];
export const isKids = p => p.cat==='chiguru' || (p.cat==='wearables' && (KIDS_TITLES.includes(p.title) || /\b(baby|kids|junior)\b/i.test(p.title) || /years/.test(p.size||'')));
export function silkSub(p){const t=p.title.toLowerCase(); if(t.includes('hairband'))return'hairbands'; if(t.includes('bangle'))return'bangles'; if(t.includes('necklace'))return'necklaces'; if(t.includes('jhumka')||t.includes('earring'))return'earrings'; return'necklaces';}
export function sizeOptions(p){
  if(p.cat==='chini')return{label:'Quantity',options:['1','2','3','4+']};
  if(isKids(p))return{label:"Child's age — up to 14 years",options:KIDS_AGES};
  if(p.cat==='wearables')return{label:'Your size',options:['S','M','L','XL','2XL','3XL','Custom measurement']};
  if(p.cat==='silk')return{label:'Your size',options:['Bangle 2.4','Bangle 2.6','Bangle 2.8','Necklace length','Not sure — help me']};
  if(p.cat==='saree')return{label:'How would you like it?',options:['Custom — on my saree','Ready-made kucchu']};
  if(p.cat==='home'&&/painting|mandala|lippan|punch needle|hoop art/i.test(p.title))return{label:'Artwork size',options:[p.size||'As shown','12×12','12×16','Custom size']};
  if(p.cat==='home')return{label:'Your size',options:['Baby','Single','Double','Custom size']};
  return{label:'Your size',options:['Small','Medium','Large']};
}
function sizeLine(p,chosen){
  if(p.cat==='saree'){
    if(chosen==='Custom — on my saree')return "How I want it: Custom kucchu — I will give my saree for it.\nMy saree colour & fabric: ___ (I will send a photo)\nPlease tell me how to give/send my saree.";
    if(chosen==='Ready-made kucchu')return "How I want it: Ready-made kucchu to buy (I am not giving my saree).\nMy saree colour: ___ (I will send a photo)\nQuantity: ___";
    return "How I want it: ___ (custom kucchu on my saree — I will give my saree / ready-made kucchu to buy)\nMy saree colour & fabric: ___ (I will send a photo)";
  }
  if(p.cat==='chini')return 'Quantity I need: '+(chosen||'___')+(p.promptExtra?'\n'+p.promptExtra.replace(/\\n/g,'\n'):'');
  if(isKids(p)){let l='Age I need: '+(chosen||"___ (child's age, up to 14 years)"); if(p.size)l='Size shown: '+p.size+'.\n'+l; return l;}
  const hints={wearables:'S / M / L / XL / 2XL / 3XL, or chest measurement',chiguru:"child's age, up to 14 years",toys:'small / medium / large',silk:'bangle size / necklace length',bags:'small / medium / large',small:'size / quantity',home:'length x width, if you know it'};
  let l='Size I need: '+(chosen||'___ ('+(hints[p.cat]||'your size')+')'); if(p.size)l='Size shown: '+p.size+'.\n'+l; return l;
}
export function orderMessage(p,chosenSize,colour){
  const where=p.cat==='chini'?' (Chini mini)':p.cat==='silk'?' (Reshme)':p.cat==='saree'?' (Seregu)':p.cat==='toys'?' (Chinni)':p.cat==='chiguru'||isKids(p)?' (Chiguru)':p.cat==='wearables'?' (Noolu)':p.cat==='bags'?' (Sanchi)':p.cat==='home'?' (Gruha)':'';
  let msg='Hi Tvisha\'s! I want to Buy Now: '+p.title+where+'.\n'+sizeLine(p,chosenSize);
  if(colour)msg+='\nColours: '+colour;
  msg+='\nPlease share the price and making time'+(p.cat==='saree'?' for this kucchu.':isKids(p)?' for that age.':' for my size.');
  if(p.url)msg+='\n'+p.url;
  return msg;
}
export function buyLink(p,chosenSize,colour){return whatsAppLink(orderMessage(p,chosenSize,colour));}
export function emailLink(p,chosenSize,colour){
  const subject='Order: '+p.title+' — Tvisha\'s Fashion';
  return 'mailto:'+ORDER_EMAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(orderMessage(p,chosenSize,colour));
}
export function smsLink(p,chosenSize,colour){
  // ?&body= works for iPhone iMessage/SMS and Android Messages
  return 'sms:'+ORDER_PHONE+'?&body='+encodeURIComponent(orderMessage(p,chosenSize,colour));
}
export const genericEmailLink='mailto:'+ORDER_EMAIL+'?subject='+encodeURIComponent('Order — Tvisha\'s Fashion')+'&body='+encodeURIComponent("Hi Tvisha\'s! I'd like to order a handmade piece.");
export const genericSmsLink='sms:'+ORDER_PHONE+'?&body='+encodeURIComponent("Hi Tvisha\'s! I'd like to order a handmade piece.");
export function cardNote(p){
  if(p.cat==='chini')return p.detail;
  if(p.cat==='saree')return 'Custom on your saree · or ready-made to buy';
  if(p.cat==='silk')return 'Made to order · your colours & bangle size';
  if(isKids(p))return 'Made to order · age sizes up to 14 years · your colours'+(p.size?' · shown: '+p.size:'');
  if(p.cat==='wearables')return 'Made to order · sizes S–3XL · your colours'+(p.size?' · shown: '+p.size:'');
  return 'Made to order · your size & colours'+(p.size?' · shown: '+p.size:'');
}
export function cardCat(p){
  if(p.cat==='chini')return 'Chini mini · '+(CHINI_SUBS[p.sub]||'small things');
  if(p.cat==='saree')return 'Seregu · saree kucchu';
  if(p.cat==='silk')return 'Reshme · '+SILK_SUBS[silkSub(p)];
  if(p.cat==='toys')return 'Chinni · amigurumi dolls';
  if(p.cat==='chiguru'||isKids(p))return 'Chiguru · kids wear';
  if(p.cat==='wearables')return 'Noolu · wearables';
  if(p.cat==='bags')return 'Sanchi · bags';
  if(p.cat==='home')return 'Gruha · blankets, lippan art, mandala, paintings & punch needle art';
  return CATS[p.cat];
}
