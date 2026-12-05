import {useCallback,useEffect,useId,useRef,useState} from "react";
import {CRUNCH_FINISHED_EVENT} from "./events";
import {img} from "./data";
import {useLanguage} from "./language";

export function BiteLogo(){
  const {t}=useLanguage();
 const audio=useRef<HTMLAudioElement>(null);
 const [stage,setStage]=useState(0);
 const [blocked,setBlocked]=useState(false);
 const mask=useId();
 const play=useCallback(()=>{
  if(!audio.current)return;
  audio.current.currentTime=0;
  audio.current.volume=.2;
  void audio.current.play().then(()=>setBlocked(false)).catch(()=>setBlocked(true));
 },[]);
 useEffect(()=>{
  const timers=[1].map((step,index)=>window.setTimeout(()=>{
   setStage(step);
   if(!document.hidden)play();
  },1000+index*900));
  return()=>{timers.forEach(window.clearTimeout)};
 },[play]);
 useEffect(()=>{const player=audio.current;return()=>player?.pause()},[]);
 useEffect(()=>{
  if(!blocked)return;
  const unlock=(event:Event)=>{
    if(event.target instanceof Element&&event.target.closest(".omb-logo-crunch, .omb-sound-enable"))return;
   play();
  };
  window.addEventListener("pointerdown",unlock,{once:true});
  window.addEventListener("keydown",unlock,{once:true});
  return()=>{window.removeEventListener("pointerdown",unlock);window.removeEventListener("keydown",unlock)};
 },[blocked,play]);
 return <>
  <h1 className="omb-hero-wordmark">
    <button className={`omb-logo-crunch ${stage>0?"omb-has-bite":""}`} onClick={()=>{if(blocked)play()}} aria-label={t("ONE MORE BITE logo — crunchy cookie animation","شعار ون مور بايت — حركة الكوكيز المقرمشة")}>
    <span className="omb-logo-art">
     <img src={img("omb-logo-clean.png")} alt="ONE MORE BITE — baked with love"/>
     <svg key={stage} className="omb-cookie-overlay" viewBox="0 0 560 555" aria-hidden="true">
      <defs><mask id={mask} maskUnits="userSpaceOnUse" x="170" y="160" width="180" height="180">
       <rect x="170" y="160" width="180" height="180" fill="white"/>
       <g className="omb-cookie-bite" style={{opacity:stage>=1?1:0}} fill="black"><circle cx="291" cy="176" r="25"/><circle cx="317" cy="195" r="25"/><circle cx="333" cy="218" r="22"/></g>
       {stage>=2&&<g fill="black"><circle cx="203" cy="198" r="43"/><circle cx="235" cy="180" r="38"/><circle cx="193" cy="235" r="33"/></g>}
       {stage>=3&&<g fill="black"><circle cx="319" cy="277" r="51"/><circle cx="287" cy="316" r="39"/><circle cx="270" cy="251" r="32"/></g>}
      </mask></defs>
      <g mask={`url(#${mask})`} opacity={stage===4?0:1}>
       <circle cx="255" cy="250" r="74" fill="#e8bd69" stroke="#593720" strokeWidth="10"/>
       {[[230,219,7],[215,246,9],[252,250,8],[225,282,7],[265,286,10],[291,265,8],[279,217,7],[305,238,6]].map(([cx,cy,r],i)=><circle key={i} cx={cx} cy={cy} r={r} fill="#593720"/>)}
      </g>
      <g transform={stage===2?"translate(-95 10)":stage===3?"translate(-10 80)":stage===4?"translate(-65 55)":undefined}><g className={stage>0?"omb-cookie-crumbs is-bitten":"omb-cookie-crumbs"} fill="#593720"><ellipse cx="310" cy="188" rx="4" ry="7" transform="rotate(35 310 188)"/><circle cx="326" cy="204" r="4"/><circle cx="302" cy="213" r="3"/></g></g>
     </svg>
     <svg className="omb-logo-heart" viewBox="0 0 24 24" aria-hidden="true"><path fill="#cf343b" d="M12 21s-8.5-5.2-8.5-12A4.8 4.8 0 0 1 12 5.9 4.8 4.8 0 0 1 20.5 9C20.5 15.8 12 21 12 21Z"/></svg>
    </span>
   </button>
  </h1>
  <audio ref={audio} data-bakery-crunch="true" src={img("cookie-crunch.mp3")} preload="auto" onEnded={()=>window.dispatchEvent(new Event(CRUNCH_FINISHED_EVENT))}/>
  {blocked&&<button type="button" className="omb-sound-enable" onClick={play}>{t("Enable the crunch sound","فعّل صوت قرمشة الكوكيز")}</button>}
 </>;
}
