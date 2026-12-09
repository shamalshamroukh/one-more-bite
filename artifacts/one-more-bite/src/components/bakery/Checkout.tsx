import {useEffect,useMemo,useRef,useState,type FormEvent} from "react";
import {useUser} from "@clerk/react";
import {useQueryClient} from "@tanstack/react-query";
import {useCreateBakeryOrder,getGetBakeryProfileQueryKey,getListBakeryOrdersQueryKey,useGetBakeryProfile,useSaveBakeryProfile} from "@workspace/api-client-react";
import type {BakeryCustomerInput,BakeryOrder,BakeryOrderInputFulfilment} from "@workspace/api-client-react";
import {useLocation} from "wouter";
import {Shell,PageHead,readCart,img,money,useBakeryProducts,useLanguage} from "./_shared";
import {SignInPreview} from "./_shared/SignInPreview";
import {OrderTracker} from "./_shared/OrderTracker";
import {appPath} from "./_shared/data";
import {SimulatedPayment} from "./_shared/SimulatedPayment";

type CheckoutDraft={profile:BakeryCustomerInput;email:string;fulfilment:BakeryOrderInputFulfilment;cart:Record<string,number>;promotionCode:string;requestId:string;payment?:"cash"|"simulated_online"};
const draftKey="omb-checkout-draft";
const blankProfile:BakeryCustomerInput={name:"",phone:"",district:"",area:"",address:"",notes:""};
function readDraft():Partial<CheckoutDraft>{try{return JSON.parse(sessionStorage.getItem(draftKey)||"{}") as Partial<CheckoutDraft>}catch{return {}}}
function apiError(error:unknown,fallback:string){if(error&&typeof error==="object"&&"data" in error){const data=(error as {data?:{error?:unknown}}).data;if(typeof data?.error==="string")return data.error;}return fallback;}

export function Checkout(){
 const {language,t}=useLanguage();const {data:products=[],isLoading:productsLoading,isError:productsError}=useBakeryProducts();const {isLoaded,user}=useUser();const [,setLocation]=useLocation();const queryClient=useQueryClient();
 const [cart,setCart]=useState<Record<string,number>>(()=>readCart());
 const [fulfil,setFulfil]=useState<BakeryOrderInputFulfilment>(()=>readDraft().fulfilment||"Delivery");
 const [profile,setProfile]=useState<BakeryCustomerInput>(()=>({...blankProfile,...readDraft().profile}));
 const [email,setEmail]=useState(()=>readDraft().email||"");
 const [draftTouched,setDraftTouched]=useState(false);
 const [payment,setPayment]=useState<"cash"|"simulated_online">(()=>readDraft().payment||"cash");
 const [paymentDialog,setPaymentDialog]=useState(false);
 const paymentApproved=useRef(false);
 const submitting=useRef(false);
 const form=useRef<HTMLFormElement>(null);
 const [promo,setPromo]=useState(()=>new URLSearchParams(window.location.search).get("promo")==="WELCOME10"||readDraft().promotionCode==="WELCOME10"?"WELCOME10":"");
 const requestId=useRef(readDraft().requestId||crypto.randomUUID());
 const [placedOrder,setPlacedOrder]=useState<BakeryOrder|null>(null);
 const [formError,setFormError]=useState("");
 const verified=user?.primaryEmailAddress?.verification.status==="verified";
 const profileQuery=useGetBakeryProfile({query:{enabled:isLoaded&&!!user&&verified,queryKey:getGetBakeryProfileQueryKey()},request:{credentials:"include"}});
 const saveProfile=useSaveBakeryProfile({request:{credentials:"include"}});
 const createOrder=useCreateBakeryOrder({request:{credentials:"include"}});
 const items=useMemo(()=>Object.entries(cart).filter(([,quantity])=>quantity>0).map(([name,quantity])=>({name,quantity})),[cart]);
 const restoredDraftSaved=useRef(false);
 const subtotal=items.reduce((sum,item)=>sum+(products.find(product=>product.name===item.name)?.price||0)*item.quantity,0);
 const missingProducts=items.some(item=>!products.some(product=>product.name===item.name));
 const eligiblePromo=promo.trim().toUpperCase()==="WELCOME10"&&(!user||profileQuery.data?.firstOrder===true);
 const discount=eligiblePromo?Math.round(subtotal*100)/1000:0;
 const deliveryFee=fulfil==="Delivery"&&items.length&&!eligiblePromo?1:0;
 const estimatedTotal=subtotal-discount+deliveryFee;

 useEffect(()=>{
  const draft=readDraft();
  if(restoredDraftSaved.current||!verified||!user||!draft.profile||draft.email?.toLowerCase()!==user.primaryEmailAddress?.emailAddress.toLowerCase())return;
  if(!draft.profile.name.trim()||draft.profile.phone.replace(/\D/g,"").length<8)return;
  restoredDraftSaved.current=true;
  saveProfile.mutate({data:draft.profile},{onSuccess:saved=>queryClient.setQueryData(getGetBakeryProfileQueryKey(),saved),onError:error=>setFormError(apiError(error,t("Your details could not be saved. Please try again.","تعذر حفظ بياناتك. حاول مجدداً.")))});
 },[verified,user?.id]);

 useEffect(()=>{
  if(profileQuery.data&&!sessionStorage.getItem(draftKey)){
   const {name,phone,district,area,address,notes}=profileQuery.data;setProfile({name,phone,district,area,address,notes});
  }
 },[profileQuery.data]);
 useEffect(()=>{
  if(!draftTouched||placedOrder)return;
  const draft:CheckoutDraft={profile,email,fulfilment:fulfil,cart,promotionCode:promo,requestId:requestId.current,payment};
  sessionStorage.setItem(draftKey,JSON.stringify(draft));
 },[draftTouched,profile,email,fulfil,cart,promo,payment,placedOrder]);

 const update=(key:keyof BakeryCustomerInput,value:string)=>{setDraftTouched(true);setProfile(current=>({...current,[key]:value}));};
 const rememberDraft=()=>{const draft:CheckoutDraft={profile,email,fulfilment:fulfil,cart,promotionCode:promo,requestId:requestId.current,payment};sessionStorage.setItem(draftKey,JSON.stringify(draft));};
 const place=async(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();setFormError("");
  if(submitting.current)return;
  if(productsLoading||productsError||missingProducts){setFormError(t("Product details are still loading or unavailable. Please refresh and try again.","تفاصيل المنتجات غير جاهزة أو غير متاحة. يرجى تحديث الصفحة والمحاولة مجدداً."));return;}
  if(!items.length){setFormError(t("Your bag is empty. Add a pastry before checkout.","سلتك فارغة. أضف مخبوزات قبل إتمام الطلب."));return;}
  if(!isLoaded){setFormError(t("Checking your account…","جارٍ التحقق من حسابك…"));return;}
  if(!user||!verified){
   if(!user&&!email.trim()){setFormError(t("Enter your email address to continue.","أدخل بريدك الإلكتروني للمتابعة."));return;}
   if(!profile.name.trim()){setFormError(t("Enter your full name to continue.","أدخل اسمك الكامل للمتابعة."));return;}
   rememberDraft();
   if(user&&!verified){setFormError(t("Verify your email before placing this order. Your bag and details are saved on this device.","تحقق من بريدك الإلكتروني قبل إرسال الطلب. تم حفظ السلة والبيانات على هذا الجهاز."));return;}
   setLocation("/sign-up?flow=checkout");
   return;
  }
  const details:BakeryCustomerInput={...profile};
  if(!details.name.trim()){setFormError(t("Enter your full name to continue.","أدخل اسمك الكامل للمتابعة."));return;}
  if(fulfil==="Delivery"&&(!details.district.trim()||!details.area.trim()||!details.address.trim())){setFormError(t("Add your district, area and street address for delivery.","أضف المحافظة والمنطقة وعنوان الشارع للتوصيل."));return;}
  if(details.phone.replace(/\D/g,"").length<8){setFormError(t("Enter a valid phone number.","أدخل رقم هاتف صحيحاً."));return;}
  if(payment==="simulated_online"&&!paymentApproved.current){rememberDraft();setPaymentDialog(true);return;}
  submitting.current=true;
  rememberDraft();
  const sendOrder=()=>createOrder.mutate({data:{requestId:requestId.current,profile:details,items,fulfilment:fulfil,payment,...(promo.trim()?{promotionCode:promo.trim()}:{})}},{onSuccess:(order)=>{
   setPlacedOrder(order);saveCart({});
   setDraftTouched(false);
   sessionStorage.removeItem(draftKey);
   void queryClient.invalidateQueries({queryKey:getGetBakeryProfileQueryKey()});
   void queryClient.invalidateQueries({queryKey:getListBakeryOrdersQueryKey()});
  },onError:(error)=>{submitting.current=false;paymentApproved.current=false;setFormError(apiError(error,t("Your order could not be placed. Your bag and details are still here; you can retry safely.","تعذر إرسال طلبك. سلتك وبياناتك محفوظة ويمكنك المحاولة مجدداً.")))}});
  if(details.phone.trim().length>=6){
   saveProfile.mutate({data:details},{onSuccess:(saved)=>{queryClient.setQueryData(getGetBakeryProfileQueryKey(),saved);sendOrder();},onError:(error)=>{submitting.current=false;paymentApproved.current=false;setFormError(apiError(error,t("Your details could not be saved. Your bag is unchanged; please review and retry.","تعذر حفظ بياناتك. لم تتغير سلتك؛ راجع بياناتك وحاول مجدداً.")))}});
  }else sendOrder();
 };

 return <Shell className="omb-checkout-page"><main><PageHead tag="" title={t("A few little details.","تفاصيل بسيطة.")} copy=""/><div className="omb-wrap omb-cart-layout"><form ref={form} className="omb-summary" onSubmit={place} noValidate>
  <SignInPreview/><div className="omb-eyebrow">{t("Your details","بياناتك")}</div><div className="omb-form-grid">
   <label className="omb-field full">{t("Full name","الاسم الكامل")}<input value={profile.name} onChange={e=>update("name",e.target.value)} required autoComplete="name" placeholder={t("Your name","اسمك")}/></label>
   <label className="omb-field">{t("Phone number","رقم الهاتف")}<input type="tel" value={profile.phone} onChange={e=>update("phone",e.target.value)} autoComplete="tel" placeholder="+965"/></label>
   <label className="omb-field">{t("Email address","البريد الإلكتروني")}<input type="email" value={user?.primaryEmailAddress?.emailAddress||email} onChange={e=>{setDraftTouched(true);setEmail(e.target.value)}} readOnly={!!user} required autoComplete="email" placeholder="you@example.com"/></label>
  </div>
  {!user&&<p className="omb-auth-explanation">{t("An account is created to verify your email and keep your order details and tracking together. Your bag and these details will be restored after verification.","سيتم إنشاء حساب للتحقق من بريدك الإلكتروني وحفظ تفاصيل الطلب وتتبعها. ستُستعاد سلتك وبياناتك بعد التحقق.")}</p>}
  {user&&!verified&&<p role="status" className="omb-auth-explanation">{t("Email verification is required before an order can be placed. Your checkout is saved while you verify.","يلزم التحقق من البريد الإلكتروني قبل إرسال الطلب. سنحفظ تفاصيل طلبك أثناء التحقق.")}</p>}
  {profileQuery.isLoading&&<p role="status">{t("Loading your saved details…","جارٍ تحميل بياناتك المحفوظة…")}</p>}
  {profileQuery.isError&&<p role="alert">{apiError(profileQuery.error,t("Saved details could not be loaded. You can still enter them below.","تعذر تحميل البيانات المحفوظة. يمكنك إدخالها أدناه.") )}</p>}
  <div className="omb-eyebrow" style={{marginTop:26}}>{t("How would you like it?","كيف تحب تستلم طلبك؟")}</div>
  <div className="omb-options omb-options-row">{(["Delivery","Pickup"] as const).map(choice=><label className={`omb-option ${fulfil===choice?"selected":""}`} key={choice}><input type="radio" name="fulfilment" checked={fulfil===choice} onChange={()=>{setDraftTouched(true);setFulfil(choice)}}/>{choice==="Delivery"?t("Delivery","توصيل"):t("Pickup","استلام")}</label>)}</div>
  {fulfil==="Delivery"&&<div className="omb-form-grid"><label className="omb-field">{t("District","المحافظة")}<input value={profile.district} onChange={e=>update("district",e.target.value)} autoComplete="address-level1" required placeholder={t("District","المحافظة")}/></label><label className="omb-field">{t("Area","المنطقة")}<input value={profile.area} onChange={e=>update("area",e.target.value)} required placeholder={t("Area","المنطقة")}/></label><label className="omb-field full">{t("Block, street and building","القطعة والشارع والمبنى")}<input value={profile.address} onChange={e=>update("address",e.target.value)} autoComplete="street-address" required placeholder={t("Delivery address","عنوان التوصيل")}/></label><label className="omb-field full">{t("Delivery note","ملاحظات التوصيل")}<textarea value={profile.notes} onChange={e=>update("notes",e.target.value)} placeholder={t("Optional","اختياري")}/></label></div>}
  <div className="omb-promotion-input"><label className="omb-field">{t("Promotion code","رمز الخصم")}<input value={promo} onChange={e=>{setDraftTouched(true);setPromo(e.target.value.toUpperCase())}} placeholder={t("If you have a code","إن كان لديك رمز")}/></label><p>{t("WELCOME10 gives 10% off and free delivery on your first order. Eligibility is checked against your account.","يمنحك WELCOME10 خصم ١٠٪ وتوصيلاً مجانياً لطلبك الأول. يتم التحقق من الأهلية عبر حسابك.")}</p></div>
  <div className="omb-eyebrow" style={{marginTop:26}}>{t("Payment preference","طريقة الدفع")}</div>
  <div className="omb-options omb-options-row omb-payment-options"><label className={`omb-option ${payment==="cash"?"selected":""}`}><input type="radio" name="payment" checked={payment==="cash"} onChange={()=>{setPayment("cash");setDraftTouched(true);paymentApproved.current=false}}/>{t("Cash on","الدفع نقداً عند")} {fulfil==="Delivery"?t("delivery","التوصيل"):t("pickup","الاستلام")}</label><label className={`omb-option ${payment==="simulated_online"?"selected":""}`}><input type="radio" name="payment" checked={payment==="simulated_online"} onChange={()=>{setPayment("simulated_online");setDraftTouched(true);paymentApproved.current=false}}/>{t("Online payment (simulated)","دفع إلكتروني (محاكاة)")}</label></div>
  <p className="omb-payment-copy">{payment==="cash"?t("Payment is due at delivery or pickup. No payment is collected online.","الدفع عند التوصيل أو الاستلام. لا يتم تحصيل أي مبلغ عبر الإنترنت."):t("A simulated payment confirmation opens before your order is placed. No real money is charged.","تظهر خطوة تأكيد الدفع بالمحاكاة قبل إرسال الطلب. لن يتم خصم أي مبلغ حقيقي.")}</p>
  {formError&&<p role="alert" className="omb-checkout-error">{formError}</p>}
  {createOrder.isError&&!formError&&<p role="alert">{apiError(createOrder.error,t("Your order could not be placed.","تعذر إرسال طلبك."))}</p>}
  {saveProfile.isError&&!formError&&<p role="alert">{apiError(saveProfile.error,t("Your details could not be saved.","تعذر حفظ بياناتك."))}</p>}
  {placedOrder?<><p role="status">{t("Your order is confirmed!","تم تأكيد طلبك!")}</p><OrderTracker order={placedOrder}/><a href={appPath("/orders")} className="omb-btn outline">{t("View all orders","عرض كل الطلبات")}</a></>:<button className="omb-btn" type="submit" disabled={createOrder.isPending||saveProfile.isPending||!items.length||productsLoading||productsError||missingProducts}>{createOrder.isPending||saveProfile.isPending?t("Saving your details and order…","جارٍ حفظ بياناتك وطلبك…"):!items.length?t("Your bag is empty","سلتك فارغة"):productsLoading?t("Loading products…","جارٍ تحميل المنتجات…"):productsError||missingProducts?t("Products unavailable","المنتجات غير متاحة"):t("Place order","تأكيد الطلب")}</button>}
  {paymentDialog&&<SimulatedPayment total={estimatedTotal} onCancel={()=>{setPaymentDialog(false);paymentApproved.current=false}} onConfirm={()=>{paymentApproved.current=true;setPaymentDialog(false);form.current?.requestSubmit()}}/>}
  </form><aside className="omb-summary omb-checkout-bag"><div className="omb-eyebrow">{t("Your bag","سلتك")}</div><h2>{t("Order summary","ملخص الطلب")}</h2>{productsLoading?<p role="status">{t("Loading your treats…","جارٍ تحميل مخبوزاتك…")}</p>:productsError?<p role="alert">{t("Product details could not be loaded.","تعذر تحميل تفاصيل المنتجات.")}</p>:items.length?items.map(({name,quantity})=>{const p=products.find(x=>x.name===name);if(!p)return <div className="omb-line" key={name}><span>{t("This treat is no longer available.","هذا المنتج لم يعد متوفراً.")}</span></div>;const label=language==="ar"?p.nameAr:p.name;return <div className="omb-line" key={name}><img src={img(p.image)} alt={label}/><div><span>{label} × {quantity}</span><b>{money(p.price*quantity)}</b></div></div>}):<div className="omb-review"><strong>{t("Your bag is empty.","سلتك فارغة.")}</strong><p>{t("Add fresh pastries before checkout.","أضف مخبوزات طازجة قبل إتمام الطلب.")}</p></div>}
 <div className="omb-order-totals"><div><span>{t("Subtotal","المجموع الفرعي")}</span><span>{money(placedOrder?.subtotal??subtotal)}</span></div>{(placedOrder?.discount??discount)>0&&<div><span>{t("First-order discount","خصم الطلب الأول")}</span><span>−{money(placedOrder?.discount??discount)}</span></div>}<div><span>{t("Delivery","التوصيل")}</span><span>{(placedOrder?.deliveryFee??deliveryFee)?money(placedOrder?.deliveryFee??deliveryFee):t("Free","مجاناً")}</span></div><div className="total"><strong>{t("Total","الإجمالي")}</strong><strong>{money(placedOrder?.total??estimatedTotal)}</strong></div></div>
 {!user&&eligiblePromo&&<p className="omb-server-total-note">{t("First-order offer is subject to email verification and account eligibility.","عرض الطلب الأول مرتبط بالتحقق من البريد الإلكتروني وأهلية الحساب.")}</p>}</aside></div></main></Shell>;
}

function saveCart(cart:Record<string,number>){localStorage.setItem("omb-cart",JSON.stringify(cart));window.dispatchEvent(new Event("omb-cart"));}
