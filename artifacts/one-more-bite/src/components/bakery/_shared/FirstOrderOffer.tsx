import {useEffect,useState} from "react";
import {X} from "lucide-react";
import {useLanguage} from "./language";
import {CRUNCH_FINISHED_EVENT} from "./events";
import {appPath,img} from "./data";

export function FirstOrderOffer(){
 const {t,language}=useLanguage();
 const [dismissed,setDismissed]=useState(false);
 const [crunchFinished,setCrunchFinished]=useState(false);
 useEffect(()=>{
  const reveal=()=>setCrunchFinished(true);
  const player=document.querySelector<HTMLAudioElement>("audio[data-bakery-crunch]");
  // Reveal after the bite even when autoplay or audio loading is blocked.
  // If sound is playing normally, its actual ended event still reveals the ad.
  const fallback=window.setTimeout(()=>{
   if(!player||player.paused||player.error||player.readyState<3)reveal();
  },3500);
  window.addEventListener(CRUNCH_FINISHED_EVENT,reveal,{once:true});
  return()=>{window.clearTimeout(fallback);window.removeEventListener(CRUNCH_FINISHED_EVENT,reveal)};
 },[]);
 if(dismissed||!crunchFinished)return null;
 return <aside className="omb-first-offer" aria-label={t("First-order offer","عرض أول طلب")}>
  <a href={`${appPath("/Checkout")}?promo=WELCOME10`}><picture><source media="(max-width:620px)" srcSet={img(`first-order-offer-${language}-mobile.svg`)}/><img src={img(`first-order-offer-${language}.svg`)} alt={t("Your first bite is on us: 10% off your first order and free delivery. Use WELCOME10.","أول طلب أحلى معنا: خصم ١٠٪ على طلبك الأول مع توصيل مجاني. استخدم WELCOME10.")}/></picture></a>
  <button type="button" className="omb-offer-close" aria-label={t("Dismiss offer","إغلاق العرض")} onClick={()=>setDismissed(true)}><X size={20}/></button>
 </aside>;
}
