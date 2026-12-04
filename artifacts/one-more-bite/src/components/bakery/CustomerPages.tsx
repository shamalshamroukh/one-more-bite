import {useMemo,type FormEvent} from "react";
import {useUser} from "@clerk/react";
import {useQueryClient} from "@tanstack/react-query";
import {useGetBakeryProfile,useSaveBakeryProfile,getGetBakeryProfileQueryKey,useListBakeryOrders,getListBakeryOrdersQueryKey} from "@workspace/api-client-react";
import type {BakeryCustomerInput} from "@workspace/api-client-react";
import {useLanguage} from "./_shared/language";
import {Shell,PageHead} from "./_shared";
import {OrderTracker} from "./_shared/OrderTracker";
import {appPath} from "./_shared/data";

function apiError(error:unknown,fallback:string){
 if(error&&typeof error==="object"&&"data" in error){const data=(error as {data?:{error?:unknown}}).data;if(typeof data?.error==="string")return data.error;}
 return fallback;
}

export function AccountPage(){
 const {t}=useLanguage();const {user,isLoaded}=useUser();const client=useQueryClient();
 const emailVerified=user?.primaryEmailAddress?.verification.status==="verified";
 const profileQuery=useGetBakeryProfile({query:{enabled:isLoaded&&!!user&&emailVerified,queryKey:getGetBakeryProfileQueryKey()},request:{credentials:"include"}});
 const save=useSaveBakeryProfile({request:{credentials:"include"}});
 const profile=profileQuery.data;
 const fields: (keyof BakeryCustomerInput)[]=["name","phone","district","area","address","notes"];
 const submit=(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();const form=new FormData(event.currentTarget);
  const data:BakeryCustomerInput={name:String(form.get("name")||""),phone:String(form.get("phone")||""),district:String(form.get("district")||""),area:String(form.get("area")||""),address:String(form.get("address")||""),notes:String(form.get("notes")||"")};
  save.mutate({data},{onSuccess:(result)=>client.setQueryData(getGetBakeryProfileQueryKey(),result)});
 };
 return <Shell><main><PageHead tag={t("Your account","حسابك")} title={t("A little more personal.","مساحتك الخاصة.")} copy={t("Keep your details close and follow every box from our oven.","احفظ بياناتك وتابع كل طلب من فرننا.")}/><section className="omb-wrap omb-customer-panel">
  {!isLoaded||profileQuery.isLoading?<div className="omb-customer-skeleton" aria-label={t("Loading account","جارٍ تحميل الحساب")}><i/><i/><i/></div>:!emailVerified?<div className="omb-review" role="alert"><strong>{t("Verify your email to view your bakery profile.","تحقق من بريدك الإلكتروني لعرض ملفك.")}</strong></div>:profileQuery.isError?<div className="omb-review" role="alert"><strong>{apiError(profileQuery.error,t("Your profile could not be loaded.","تعذر تحميل ملفك."))}</strong><button className="omb-btn" onClick={()=>void profileQuery.refetch()}>{t("Try again","حاول مرة أخرى")}</button></div>:profile&&<form className="omb-customer-form" onSubmit={submit}><div className="omb-eyebrow">{t("Saved details","البيانات المحفوظة")}</div><p className="omb-account-email">{profile.email}</p><div className="omb-form-grid">{fields.map((key)=>{const labels:Record<keyof BakeryCustomerInput,[string,string,string]>={name:["Full name","الاسم الكامل",""],phone:["Phone number","رقم الهاتف","+965"],district:["District","المحافظة",""],area:["Area","المنطقة",""],address:["Street and building","الشارع والمبنى",""],notes:["Delivery notes","ملاحظات التوصيل",""]};const [en,ar,placeholder]=labels[key];return <label key={key} className={`omb-field ${key==="address"||key==="notes"?"full":""}`}>{t(en,ar)}{key==="notes"?<textarea name={key} defaultValue={profile[key]} placeholder={placeholder}/>:<input name={key} defaultValue={profile[key]} placeholder={placeholder} required={key==="name"}/>}</label>})}</div>{save.isError&&<p role="alert">{apiError(save.error,t("Your details could not be saved.","تعذر حفظ بياناتك."))}</p>}{save.isSuccess&&<p role="status">{t("Your details are saved.","تم حفظ بياناتك.")}</p>}<button className="omb-btn" disabled={save.isPending}>{save.isPending?t("Saving…","جارٍ الحفظ…"):t("Save details","حفظ البيانات")}</button></form>}
 </section></main></Shell>;
}

export function OrdersPage(){
 const {t}=useLanguage();const {isLoaded,user}=useUser();const verified=user?.primaryEmailAddress?.verification.status==="verified";
 const ordersQuery=useListBakeryOrders({query:{enabled:isLoaded&&!!user&&verified,queryKey:getListBakeryOrdersQueryKey(),refetchInterval:30_000,refetchOnWindowFocus:true},request:{credentials:"include"}});
 const orders=useMemo(()=>ordersQuery.data??[],[ordersQuery.data]);
 return <Shell><main><PageHead tag={t("From our oven to you","من فرننا إليك")} title={t("Your orders.","طلباتك.")} copy={t("The latest status comes directly from the bakery.","تظهر هنا آخر حالة مؤكدة من المخبز.")}/><section className="omb-wrap omb-customer-panel">
  {!isLoaded||ordersQuery.isLoading?<div className="omb-customer-skeleton" aria-label={t("Loading orders","جارٍ تحميل الطلبات")}><i/><i/><i/></div>:!verified?<div className="omb-review" role="alert"><strong>{t("Sign in with a verified email to view your orders.","سجّل الدخول ببريد موثق لعرض طلباتك.")}</strong><a className="omb-btn" href={appPath("/sign-in")}>{t("Sign in","تسجيل الدخول")}</a></div>:ordersQuery.isError?<div className="omb-review" role="alert"><strong>{apiError(ordersQuery.error,t("Your orders could not be loaded.","تعذر تحميل طلباتك."))}</strong><button className="omb-btn" onClick={()=>void ordersQuery.refetch()}>{t("Try again","حاول مرة أخرى")}</button></div>:orders.length===0?<div className="omb-review"><strong>{t("No orders yet.","لا توجد طلبات بعد.")}</strong><p>{t("When you place an order, its confirmed progress will appear here.","عند إرسال طلبك ستظهر حالته المؤكدة هنا.")}<a href={appPath("/Shop")}>{t("Visit the bakery counter","تصفح المخبوزات")}</a></p></div>:orders.map(order=><OrderTracker key={order.id} order={order}/>)}
 </section></main></Shell>;
}
