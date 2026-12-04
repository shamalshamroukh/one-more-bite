import {useCallback,useEffect,useId,useRef,useState} from "react";

export function BiteLogo(){
 const audio=useRef<HTMLAudioElement>(null);
 const [bitten,setBitten]=useState(false);
 const [blocked,setBlocked]=useState(false);
 const mask=useId();
 const frame=useRef(0);
 const play=useCallback(()=>{
  if(!audio.current)return;
  audio.current.currentTime=0;
  audio.current.volume=.65;
  void audio.current.play().then(()=>setBlocked(false)).catch(()=>setBlocked(true));
 },[]);
 const replay=useCallback(()=>{
  setBitten(false);
  play();
  cancelAnimationFrame(frame.current);
  frame.current=requestAnimationFrame(()=>{frame.current=requestAnimationFrame(()=>setBitten(true))});
 },[play]);
 useEffect(()=>{
  const timer=window.setTimeout(()=>{setBitten(true);play()},1000);
  return()=>{clearTimeout(timer);cancelAnimationFrame(frame.current)};
 },[play]);
 useEffect(()=>{
  if(!blocked)return;
  const unlock=(event:Event)=>{
   if(event.target instanceof Element&&event.target.closest(".omb-logo-crunch"))return;
   replay();
  };
  window.addEventListener("pointerdown",unlock,{once:true});
  window.addEventListener("keydown",unlock,{once:true});
  return()=>{window.removeEventListener("pointerdown",unlock);window.removeEventListener("keydown",unlock)};
 },[blocked,replay]);
 return <>
  <h1 className="omb-hero-wordmark">
   <button className={`omb-logo-crunch ${bitten?"omb-has-bite":""}`} onClick={replay} aria-label="ONE MORE BITE — replay the cookie bite with crunch sound">
    <span className="omb-logo-art">
     <img src="/__mockup/images/omb-logo-cookie-space.png" alt="ONE MORE BITE — baked with love"/>
     <svg className="omb-cookie-overlay" viewBox="0 0 560 555" aria-hidden="true">
      <defs><mask id={mask} maskUnits="userSpaceOnUse" x="170" y="160" width="180" height="180"><rect x="170" y="160" width="180" height="180" fill="white"/><g className="omb-cookie-bite" style={{opacity:bitten?1:0}} fill="black"><circle cx="291" cy="176" r="25"/><circle cx="317" cy="195" r="25"/><circle cx="333" cy="218" r="22"/></g></mask></defs>
      <g mask={`url(#${mask})`}>
       <circle cx="255" cy="250" r="74" fill="#e8bd69" stroke="#593720" strokeWidth="10"/>
       {[[230,219,7],[215,246,9],[252,250,8],[225,282,7],[265,286,10],[291,265,8],[279,217,7],[305,238,6]].map(([cx,cy,r],i)=><circle key={i} cx={cx} cy={cy} r={r} fill="#593720"/>)}
      </g>
      <g className={bitten?"omb-cookie-crumbs is-bitten":"omb-cookie-crumbs"} fill="#593720"><ellipse cx="310" cy="188" rx="4" ry="7" transform="rotate(35 310 188)"/><circle cx="326" cy="204" r="4"/><circle cx="302" cy="213" r="3"/></g>
     </svg>
    </span>
   </button>
  </h1>
  <audio ref={audio} src="/__mockup/images/cookie-crunch.mp3" preload="auto"/>
  <span className="omb-crunch-hint" role="status">{blocked?"Tap anywhere to enable the crunch sound":"One more bite? Tap the cookie to replay."}</span>
 </>;
}
