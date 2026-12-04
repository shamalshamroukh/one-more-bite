import {useCallback,useEffect,useId,useRef,useState} from "react";

export function BiteLogo(){
 const audio=useRef<HTMLAudioElement>(null);
 const [stage,setStage]=useState(0);
 const [cycle,setCycle]=useState(0);
 const [blocked,setBlocked]=useState(false);
 const mask=useId();
 const play=useCallback(()=>{
  if(!audio.current)return;
  audio.current.currentTime=0;
  audio.current.volume=.2;
  void audio.current.play().then(()=>setBlocked(false)).catch(()=>setBlocked(true));
 },[]);
 const replay=useCallback(()=>{
  play();
  setCycle(value=>value+1);
 },[play]);
 useEffect(()=>{
  const timers:number[]=[];
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const begin=(first=false)=>{
   timers.forEach(window.clearTimeout);
   timers.length=0;
   setStage(0);
   const delay=first&&cycle>0?70:1000;
   [1,2,3,4].forEach((step)=>{
    timers.push(window.setTimeout(()=>{
     setStage(step);
     if(!(first&&cycle>0&&step===1)&&!document.hidden)play();
    },delay+(step-1)*800));
   });
   if(!reduced)timers.push(window.setTimeout(()=>begin(),delay+4400));
  };
  begin(true);
  return()=>{timers.forEach(window.clearTimeout)};
 },[play,cycle]);
 useEffect(()=>{const player=audio.current;return()=>player?.pause()},[]);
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
   <button className={`omb-logo-crunch ${stage>0?"omb-has-bite":""}`} onClick={replay} aria-label="ONE MORE BITE — restart the repeating cookie-eating animation">
    <span className="omb-logo-art">
     <img src="/__mockup/images/omb-logo-cookie-space.png" alt="ONE MORE BITE — baked with love"/>
     <svg key={`${cycle}-${stage}`} className="omb-cookie-overlay" viewBox="0 0 560 555" aria-hidden="true">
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
    </span>
   </button>
  </h1>
  <audio ref={audio} src="/__mockup/images/cookie-crunch.mp3" preload="auto"/>
  <span className="omb-crunch-hint" role="status">{blocked?"Tap anywhere to enable the crunch sound":"One bite is never enough · tap to restart"}</span>
 </>;
}
