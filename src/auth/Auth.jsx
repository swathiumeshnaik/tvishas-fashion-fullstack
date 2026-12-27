import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
export const getUser=()=>{try{return JSON.parse(localStorage.getItem('tvishas_user'))}catch{return null}};
export const setSession=(token,user)=>{localStorage.setItem('tvishas_token',token);localStorage.setItem('tvishas_user',JSON.stringify(user));};
export const logout=()=>{localStorage.removeItem('tvishas_token');localStorage.removeItem('tvishas_user');location.hash='#top';location.reload();};

export default function Auth({mode}){
  const [form,setForm]=useState({name:'',email:'',phone:'',address:'',password:''});
  const [user,setUser]=useState(getUser()); const [orders,setOrders]=useState([]); const [err,setErr]=useState('');
  useEffect(()=>{ if(mode==='profile'&&user){ api('/api/auth/me').then(r=>{setUser(r.user);setForm({...form,...r.user,password:''});}).catch(()=>{});
    api('/api/my/orders').then(setOrders).catch(()=>{}); } },[]);
  const submit=async e=>{e.preventDefault();setErr('');
    try{ const r=await api('/api/auth/'+mode,{method:'POST',body:JSON.stringify(form)});
      setSession(r.token,r.user); location.hash=r.user.role==='admin'?'#/admin':'#/profile'; location.reload();
    }catch(x){setErr(x.message==='Failed to fetch'?'Backend not running. Start: npm run dev':x.message);}};
  const saveProfile=async e=>{e.preventDefault();setErr('');
    try{const r=await api('/api/auth/profile',{method:'PUT',body:JSON.stringify(form)});
      localStorage.setItem('tvishas_user',JSON.stringify(r.user));setUser(r.user);alert('Profile saved in database.');}
    catch(x){setErr(x.message);}};
  const F=({label,...p})=><label style={{display:'block',margin:'10px 0'}}>{label}<input {...p}/></label>;
  if(mode==='profile'){
    if(!user)return <main className="wrap" style={{padding:24}}><h1>Profile</h1><p>Please <a href="#/login">login</a> first.</p></main>;
    return <main className="wrap" style={{padding:'24px 16px 80px'}}><h1>My profile</h1>
      <p>{user.email} · {user.role} {user.role==='admin'&&<>· <a href="#/admin">Open admin</a></>}</p>
      {err&&<p style={{color:'crimson'}}>{err}</p>}
      <form className="form-card" style={{maxWidth:560}} onSubmit={saveProfile}>
        <F label="Name" type="text" value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})}/>
        <F label="Phone / WhatsApp" type="tel" value={form.phone||''} onChange={e=>setForm({...form,phone:e.target.value})}/>
        <F label="Address" type="text" value={form.address||''} onChange={e=>setForm({...form,address:e.target.value})}/>
        <F label="New password (leave blank to keep)" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
        <button className="btn gold">Save profile</button>{' '}
        <button className="btn ghost" type="button" onClick={logout}>Logout</button></form>
      <h2 style={{marginTop:28}}>My orders ({orders.length})</h2>
      {orders.map(o=><div key={o.id} className="form-card" style={{marginBottom:10}}><b>{o.product}</b> ×{o.qty} · {o.status}<br/>
        <small>Total ₹{o.total||0} · Advance ₹{o.advance||0} · Balance ₹{o.balance}{o.due?' · Due '+o.due:''}</small></div>)}
      {!orders.length&&<p>No orders linked to your account yet.</p>}
      <p><a href="#top">← Back to shop</a></p></main>;
  }
  return <main className="wrap" style={{padding:'24px 16px 80px'}}><h1>{mode==='login'?'Login':'Create account'}</h1>
    {err&&<p style={{color:'crimson'}}>{err}</p>}
    <form className="form-card" style={{maxWidth:560}} onSubmit={submit}>
      {mode==='register'&&<><F label="Name" type="text" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
      <F label="Phone / WhatsApp" type="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
      <F label="Address" type="text" value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/></>}
      <F label="Email" type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
      <F label="Password" type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
      <button className="btn gold">{mode==='login'?'Login':'Register'}</button>
      <p>{mode==='login'?<>New here? <a href="#/register">Create account</a></>:<>Already registered? <a href="#/login">Login</a></>}</p>
    </form></main>;
}
