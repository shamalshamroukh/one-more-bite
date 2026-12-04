import {useLanguage} from "./language";
import "../_order-tracker.css";
export function OrderTracker({delivery}:{delivery:boolean}){
 const {t}=useLanguage();
 return <section className="omb-order-tracker" aria-label={t("Order tracking","تتبع الطلب")}><h2>{t("Track your order","تتبع طلبك")}</h2><p>{delivery?t("Follow your bakery delivery from your account.","تابع توصيل مخبوزاتك من حسابك."):t("Check when your box is ready for pickup.","تابع موعد جاهزية طلبك للاستلام.")}</p><p>{t("No payment has been taken.","لم يتم تحصيل أي مبلغ.")}</p><a href="/orders" className="omb-btn">{t("Track order","تتبع الطلب")}</a></section>;
}
