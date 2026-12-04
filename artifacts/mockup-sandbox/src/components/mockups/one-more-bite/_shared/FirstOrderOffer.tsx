import {useEffect,useState} from "react";
import {X} from "lucide-react";
import {useLanguage} from "./language";
import {CRUNCH_FINISHED_EVENT} from "./events";

export function FirstOrderOffer(){
 const {t,language}=useLanguage();
 const [dismissed,setDismissed]=useState(false);
 const [crunchFinished,setCrunchFinished]=useState(false);
 useEffect(()=>{
  const reveal=()=>setCrunchFinished(true);
  window.addEventListener(CRUNCH_FINISHED_EVENT,reveal,{once:true});
  return()=>window.removeEventListener(CRUNCH_FINISHED_EVENT,reveal);
 },[]);
 if(dismissed||!crunchFinished)return null;
 return <aside className="omb-first-offer" aria-label={t("First-order offer","عرض أول طلب")}>
  <a href="/__mockup/preview/one-more-bite/Checkout?promo=WELCOME10"><picture><source media="(max-width:620px)" srcSet={`/__mockup/images/first-order-offer-${language}-mobile.svg`}/><img src={`/__mockup/images/first-order-offer-${language}.svg`} alt={t("Your first bite is on us: 10% off your first order and free delivery. Use WELCOME10.","أول طلب أحلى معنا: خصم ١٠٪ على طلبك الأول مع توصيل مجاني. استخدم WELCOME10.")}/></picture></a>
  <button type="button" className="omb-offer-close" aria-label={t("Dismiss offer","إغلاق العرض")} onClick={()=>setDismissed(true)}><X size={20}/></button>
 </aside>;
}
