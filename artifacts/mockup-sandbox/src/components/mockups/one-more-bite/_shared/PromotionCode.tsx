import {useState} from "react";
import {useLanguage} from "./language";
import {FIRST_ORDER_CODE} from "./pricing";
export function PromotionCode({applied,onApply}:{applied:boolean;onApply:(value:boolean)=>void}){
 const {t}=useLanguage();const [code,setCode]=useState(applied?FIRST_ORDER_CODE:"");const [error,setError]=useState(false);
 const apply=()=>{const valid=code.trim().toUpperCase()===FIRST_ORDER_CODE;setError(!valid);if(valid)onApply(true)};
 return <div className="omb-promo-code"><label className="omb-field" htmlFor="omb-promotion-code">{t("Promotion code","رمز الخصم")}</label><div className="omb-promo-code-entry"><input id="omb-promotion-code" value={code} disabled={applied} placeholder={t("Enter code","أدخل الرمز")} aria-invalid={error} aria-describedby="omb-promo-code-status" onChange={e=>{setCode(e.target.value);setError(false)}} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();apply()}}}/><button type="button" className="omb-btn" onClick={()=>{if(applied){onApply(false);setCode("");setError(false)}else apply()}}>{applied?t("Remove","إزالة"):t("Apply","تطبيق")}</button></div><p id="omb-promo-code-status" role="status">{error?t("Code not recognised. Try WELCOME10 for the first-order offer.","رمز غير صالح. جرّب WELCOME10 لعرض الطلب الأول."):applied?t("WELCOME10: 10% off + free delivery, subject to first-order eligibility.","WELCOME10: خصم ١٠٪ وتوصيل مجاني بشرط أهلية الطلب الأول."):t("First order? Use WELCOME10 for 10% off and free delivery.","طلبك الأول؟ استخدم WELCOME10 لخصم ١٠٪ وتوصيل مجاني.")}</p></div>;
}
