import {useState} from "react";
import {Check,ClipboardCheck,ChefHat,Package,Truck,CheckCircle2,Store} from "lucide-react";
import {useLanguage} from "./language";
import "../_order-tracker.css";

export function OrderTracker({delivery}:{delivery:boolean}){
 const {t}=useLanguage();const [stage,setStage]=useState(0);
 const steps=[
  {label:t("Order received","تم استلام الطلب"),copy:t("Your order details are confirmed.","تم تأكيد تفاصيل الطلب."),Icon:ClipboardCheck},
  {label:t("Baking with love","نخبز بكل حب"),copy:t("Your treats are being freshly prepared.","نحضّر مخبوزاتك طازجة."),Icon:ChefHat},
  {label:t("Packed and ready","جاهز ومغلف"),copy:t("Your bakery box is carefully packed.","تم تغليف طلبك بعناية."),Icon:Package},
  {label:delivery?t("On the way","في الطريق إليك"):t("Ready for pickup","جاهز للاستلام"),copy:delivery?t("Your treats are on their way to you.","مخبوزاتك في الطريق إليك."):t("Your box is ready to collect in Kuwait City.","طلبك جاهز للاستلام في مدينة الكويت."),Icon:delivery?Truck:Store},
  {label:delivery?t("Delivered","تم التوصيل"):t("Collected","تم الاستلام"),copy:t("Enjoy every bite.","استمتع بكل لقمة."),Icon:CheckCircle2},
 ];
 return <section className="omb-order-tracker" aria-label={t("Order tracker preview","معاينة تتبع الطلب")}>
  <div className="omb-tracker-title"><div><div className="omb-eyebrow">{t("From our oven to you","من فرننا إليك")}</div><h2>{t("Track your order","تتبع طلبك")}</h2></div><span className="omb-tracker-demo">{t("Design preview","عرض التصميم")}</span></div>
  <p className="omb-tracker-disclaimer">{t("Example tracking only. No real order has been placed or payment taken.","هذا مثال للتتبع فقط. لم يتم إرسال طلب حقيقي أو تحصيل أي مبلغ.")}</p>
  <div className="omb-tracker-progress" role="progressbar" aria-label={t("Order progress","مراحل الطلب")} aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={stage+1}><span style={{width:`${((stage+1)/steps.length)*100}%`}}/></div>
  <ol className="omb-tracker-steps">{steps.map(({label,Icon},index)=><li key={index} className={index<stage?"complete":index===stage?"current":""} aria-current={index===stage?"step":undefined}><span className="omb-tracker-icon">{index<stage?<Check size={20}/>:<Icon size={20}/>}</span><span>{label}</span></li>)}</ol>
  <div className="omb-tracker-current" role="status" aria-live="polite"><strong>{steps[stage].label}</strong><p>{steps[stage].copy}</p></div>
  <div className="omb-tracker-controls"><button type="button" className="omb-btn" disabled={stage===steps.length-1} onClick={()=>setStage(value=>Math.min(value+1,steps.length-1))}>{stage===steps.length-1?t("Completed","مكتمل"):t("Preview next stage","معاينة المرحلة التالية")}</button><button type="button" className="omb-chip" onClick={()=>setStage(0)}>{t("Restart preview","إعادة المعاينة")}</button></div>
 </section>;
}
