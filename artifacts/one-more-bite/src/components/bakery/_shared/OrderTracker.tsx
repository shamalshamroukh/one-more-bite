import {Check,ClipboardCheck,ChefHat,Package,Truck,CheckCircle2,Store, XCircle} from "lucide-react";
import type {BakeryOrder} from "@workspace/api-client-react";
import {useLanguage} from "./language";
import {money} from "./data";
import "../_order-tracker.css";

const labels:Record<BakeryOrder["status"],[string,string,string,string]> = {
 received:["Order received","تم استلام الطلب","We have received your order.","استلمنا طلبك."],
 baking:["Baking","قيد التحضير","Your pastries are being prepared.","يجري تحضير مخبوزاتك."],
 packed:["Packed","تم التغليف","Your order has been packed.","تم تغليف طلبك."],
 ready:["Ready","جاهز","Your order is ready.","طلبك جاهز."],
 delivered:["Delivered","تم التوصيل","Your order has been delivered.","تم توصيل طلبك."],
 cancelled:["Cancelled","ملغي","This order was cancelled.","تم إلغاء هذا الطلب."],
};
const sequence:BakeryOrder["status"][]=["received","baking","packed","ready","delivered"];

export function OrderTracker({order}:{order:BakeryOrder}){
 const {t}=useLanguage();
 const activeIndex=sequence.indexOf(order.status);
 const StatusIcon=order.status==="cancelled"?XCircle:order.status==="delivered"?CheckCircle2:order.status==="ready"?order.fulfilment==="Delivery"?Truck:Store:order.status==="packed"?Package:order.status==="baking"?ChefHat:ClipboardCheck;
 const [en,ar,copyEn,copyAr]=labels[order.status];
 return <section className="omb-order-tracker" aria-label={t("Order tracking","تتبع الطلب")} data-testid={`order-${order.id}`}>
  <div className="omb-tracker-title"><div><div className="omb-eyebrow">{t("Order","الطلب")} · {order.id}</div><h2>{t("Track your order","تتبع طلبك")}</h2></div><span className="omb-tracker-status">{t(en,ar)}</span></div>
  <p className="omb-tracker-disclaimer">{t(copyEn,copyAr)} · {order.fulfilment==="Delivery"?t("Delivery","توصيل"):t("Pickup","استلام")}</p>
  {order.status!=="cancelled"&&<div className="omb-tracker-progress" role="progressbar" aria-label={t("Order status","حالة الطلب")} aria-valuemin={1} aria-valuemax={sequence.length} aria-valuenow={Math.max(1,activeIndex+1)}><span style={{width:`${((Math.max(0,activeIndex)+1)/sequence.length)*100}%`}}/></div>}
  <ol className="omb-tracker-steps">{sequence.filter((status)=>!(order.status==="cancelled"&&status==="delivered")).map((status,index)=>{const [stepEn,stepAr]=labels[status];const current=status===order.status;const complete=activeIndex>=0&&index<activeIndex;return <li key={status} className={complete?"complete":current?"current":""} aria-current={current?"step":undefined}><span className="omb-tracker-icon">{complete?<Check size={20}/>:current?<StatusIcon size={20}/>:status==="received"?<ClipboardCheck size={20}/>:status==="baking"?<ChefHat size={20}/>:status==="packed"?<Package size={20}/>:status==="ready"?order.fulfilment==="Delivery"?<Truck size={20}/>:<Store size={20}/>:<CheckCircle2 size={20}/>}</span><span>{t(stepEn,stepAr)}</span></li>})}</ol>
  <div className="omb-tracker-current" role="status" aria-live="polite"><strong>{t(en,ar)}</strong><p>{t(copyEn,copyAr)}</p></div>
  <div className="omb-order-totals"><div><span>{t("Subtotal","المجموع الفرعي")}</span><span>{money(order.subtotal)}</span></div>{order.discount>0&&<div><span>{t("Discount","الخصم")}</span><span>−{money(order.discount)}</span></div>}<div><span>{t("Delivery","التوصيل")}</span><span>{order.deliveryFee?money(order.deliveryFee):t("Free","مجاناً")}</span></div><div className="total"><strong>{t("Total","الإجمالي")}</strong><strong>{money(order.total)}</strong></div></div>
  <p className="omb-payment-due">{order.paymentStatus==="simulated_paid"?t("Online payment simulated successfully. No real money was charged.","تمت محاكاة الدفع الإلكتروني بنجاح. لم يتم خصم أي مبلغ حقيقي."):order.status==="cancelled"?t("This order was cancelled. No payment was taken.","تم إلغاء الطلب ولم يتم تحصيل أي مبلغ."):<> {t("Payment due on","الدفع عند")}{order.paymentStatus==="pay_on_delivery"?` ${t("delivery","التوصيل")}`:` ${t("pickup","الاستلام")}`}. {t("No payment has been taken.","لم يتم تحصيل أي مبلغ.")}</>}</p>
 </section>;
}
