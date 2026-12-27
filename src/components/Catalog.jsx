
import { useMemo, useState } from 'react';
import ProductCard from './ProductCard.jsx';
import { BrandText } from './BrandName.jsx';
export function FilterList({options,counts,value,onChange}){
  return <div className="cat-list" role="group">{Object.entries(options).map(([k,label])=>
    counts[k] ? <button key={k} type="button" className="cat-btn" aria-pressed={value===k} onClick={()=>onChange(k)}>
      <span><BrandText text={label}/></span><small>{counts[k]}</small></button> : null)}</div>;
}
export function Grid({items,onQuick,cols3}){
  return <div className={'grid'+(cols3?' cols3':'')}>{items.map((p,i)=>
    <ProductCard key={(p.n||p.title)+i} p={p} list={items} onQuick={onQuick}/>)}</div>;
}
export function useCatalog(items,{pageSize=36,searchText}={}){
  const [q,setQ]=useState(''); const [sort,setSort]=useState('new'); const [shown,setShown]=useState(pageSize);
  const visible=useMemo(()=>{let v=items.filter(p=>{
      if(q){const hay=searchText(p).toLowerCase(); return q.toLowerCase().split(/\s+/).every(w=>hay.includes(w));}
      return true;});
    if(sort==='old')v=[...v].reverse();
    if(sort==='az')v=[...v].sort((a,b)=>a.title.localeCompare(b.title));
    return v;},[items,q,sort]);
  return {q,setQ:v=>{setQ(v);setShown(pageSize);},sort,setSort:v=>{setSort(v);setShown(pageSize);},
    shown,setShown,visible,slice:visible.slice(0,shown)};
}
export function Toolbar({cat,searchPlaceholder,withSortType=true}){
  return <div className="toolbar">
    <div className="search"><input type="search" placeholder={searchPlaceholder} value={cat.q} onChange={e=>cat.setQ(e.target.value)} aria-label="Search"/></div>
    {withSortType && <>
      <select value={cat.sort} onChange={e=>cat.setSort(e.target.value)} aria-label="Sort">
        <option value="new">Newest first</option><option value="old">Oldest first</option><option value="az">Name A–Z</option></select></>}
  </div>;
}
export function ShowMore({cat,label}){
  if(cat.visible.length<=cat.shown)return null;
  return <div className="showmore"><button type="button" className="btn ghost" onClick={()=>cat.setShown(cat.shown+36)}>
    Show more {label} ({cat.visible.length-cat.shown} left)</button></div>;
}
