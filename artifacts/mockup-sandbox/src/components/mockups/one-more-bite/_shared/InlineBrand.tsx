import {useId} from "react";

export function InlineBrand(){
 const artwork="/__mockup/images/omb-logo-clean.png";
 const clip=useId().replace(/:/g,"");
 return <a className="omb-inline-brand" href="/__mockup/preview/one-more-bite/Home" aria-label="ONE MORE BITE home">
  <svg viewBox="0 0 1330 180" role="img" aria-label="ONE MORE BITE">
   <svg x="0" y="0" width="410" height="180" viewBox="99 24 410 180">
    <defs><clipPath id={`${clip}-one`}><path d="M99 24H510V170L230 191H99Z"/></clipPath></defs>
    <image href={artwork} width="560" height="555" clipPath={`url(#${clip}-one)`}/>
   </svg>
   <svg x="425" y="0" width="490" height="180" viewBox="37 163 490 180">
    <defs><clipPath id={`${clip}-more`}><path d="M35 191H178V329H35ZM335 171H530V309L335 319Z"/></clipPath></defs>
    <image href={artwork} width="560" height="555" clipPath={`url(#${clip}-more)`}/>
    <path d="M286 183a74 74 0 1 0 43 47c-12 2-22-5-22-17-14 2-25-12-21-30Z" fill="#e8bd69" stroke="#593720" strokeWidth="10"/>
    {[[230,219,7],[215,246,9],[252,250,8],[225,282,7],[265,286,10],[291,265,8]].map(([cx,cy,r],i)=><circle key={i} cx={cx} cy={cy} r={r} fill="#593720"/>)}
   </svg>
   <svg x="930" y="0" width="400" height="180" viewBox="125 309 420 180">
    <defs><clipPath id={`${clip}-bite`}><path d="M125 334L265 325 545 309V489H125Z"/></clipPath></defs>
    <image href={artwork} width="560" height="555" clipPath={`url(#${clip}-bite)`}/>
   </svg>
  </svg>
 </a>
}
