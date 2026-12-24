'use client';

import {useEffect,useState} from 'react';
import {LogIn,LoaderCircle} from 'lucide-react';

const phrases=['think.','build.','code.','learn.','ship.','trust.','bet.','win.','grow.'];

export default function Hero(){
 const [connecting,setConnecting]=useState(false);
 const [index,setIndex]=useState(0);
 const [reducedMotion,setReducedMotion]=useState(false);
 useEffect(()=>{
  const reset=()=>setConnecting(false);
  window.addEventListener('pageshow',reset);
  return()=>window.removeEventListener('pageshow',reset);
 },[]);
 useEffect(()=>{
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>setReducedMotion(preference.matches);
  update();
  preference.addEventListener('change',update);
  return()=>preference.removeEventListener('change',update);
 },[]);
 useEffect(()=>{
  if(reducedMotion)return;
  const interval=setInterval(()=>setIndex(current=>current+1),4600);
  return()=>clearInterval(interval);
 },[reducedMotion]);
 return <section className="centered-hero" aria-labelledby="hero-title">
  <h1 id="hero-title" className="hero-cycle"><span className="sr-only">We think. We build. We code. We learn. We ship. We trust. We bet. We win. We grow.</span><span className="hero-fixed" aria-hidden="true">We</span><span className="hero-word-slot" aria-hidden="true">{index>0&&!reducedMotion&&<span key={index-1} className="hero-cycle-word word-out">{phrases[(index-1)%phrases.length]}</span>}<span key={index} className="hero-cycle-word word-in">{phrases[index%phrases.length]}</span></span></h1>
  <button className="landing-signin" type="button" disabled={connecting} aria-busy={connecting} onClick={()=>{if(connecting)return;setConnecting(true);window.location.assign('/api/auth/login')}}>{connecting?<LoaderCircle size={18} className="login-spinner" aria-hidden="true"/>:<LogIn size={18} aria-hidden="true"/>}<span aria-live="polite">{connecting?'Connecting…':'Login with 42'}</span></button>
 </section>;
}
