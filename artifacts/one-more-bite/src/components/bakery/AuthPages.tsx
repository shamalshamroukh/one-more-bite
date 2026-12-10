import {useEffect,useRef,useState,type FormEvent, type ReactNode} from "react";
import {useLocation} from "wouter";
import {useLanguage} from "./_shared/language";
import {clearAuthNext,getAuthCallbackUrl,getSafeAuthNext,isVerifiedEmail,supabase,useAuth} from "./_shared/auth";
import {appPath} from "./_shared/data";

function AuthFrame({children}:{children:ReactNode}){
 const {language,t,setLanguage}=useLanguage();
 return <main className="omb-auth-page" lang={language} dir={language==="ar"?"rtl":"ltr"}>
  <button type="button" className="omb-auth-language" onClick={()=>setLanguage(language==="en"?"ar":"en")}>{language==="en"?"العربية":"English"}</button>
  <div className="omb-auth-backdrop"><span>ONE MORE BITE</span><p>{t("Freshly baked for sharing.","مخبوزات طازجة للمشاركة.")}</p></div>
  <section className="omb-auth-content"><div className="omb-auth-card">{children}</div></section>
 </main>;
}
function AuthFeedback({error,status}:{error:string;status:string}){
 return <>{error&&<p className="omb-auth-error" role="alert">{error}</p>}{status&&<p className="omb-auth-status" role="status">{status}</p>}</>;
}
function checkoutNext(){
 const checkoutFlow=new URLSearchParams(window.location.search).get("flow")==="checkout"||!!sessionStorage.getItem("omb-checkout-draft");
 return checkoutFlow?"/Checkout?resume=1":getSafeAuthNext("/account");
}

export function SignInPage(){
 const {t}=useLanguage();const [,setLocation]=useLocation();
 const [pending,setPending]=useState(false);const [error,setError]=useState("");const [status,setStatus]=useState("");
 const next=checkoutNext();
 const onSubmit=async(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();setPending(true);setError("");setStatus("");
  const form=new FormData(event.currentTarget);
  try{
   const {error:signInError}=await supabase.auth.signInWithPassword({email:String(form.get("email")||"").trim(),password:String(form.get("password")||"")});
   if(signInError){setError(t("We could not sign you in. Check your email and password, then try again.","تعذر تسجيل الدخول. تحقق من البريد الإلكتروني وكلمة المرور ثم حاول مجدداً."));return}
   setLocation(next);
  }catch{setError(t("The account service is unavailable. Please try again.","خدمة الحساب غير متاحة حالياً. حاول مجدداً."))}
  finally{setPending(false)}
 };
 return <AuthFrame><div className="omb-eyebrow">{t("Welcome back","مرحباً بعودتك")}</div><h1>{t("Log in to your account","سجّل الدخول إلى حسابك")}</h1>
  <form className="omb-auth-form" onSubmit={onSubmit}><label className="omb-auth-field">{t("Email address","البريد الإلكتروني")}<input type="email" name="email" autoComplete="email" required/></label><label className="omb-auth-field">{t("Password","كلمة المرور")}<input type="password" name="password" autoComplete="current-password" required/></label><AuthFeedback error={error} status={status}/><button className="omb-btn" type="submit" disabled={pending}>{pending?t("Signing in…","جارٍ تسجيل الدخول…"):t("Log in","تسجيل الدخول")}</button></form>
  <a className="omb-auth-secondary" href={appPath("/forgot-password")}>{t("Forgot your password?","هل نسيت كلمة المرور؟")}</a>
  <p className="omb-auth-switch">{t("New to One More Bite?","جديد في ون مور بايت؟")} <a href={`${appPath("/sign-up")}?next=${encodeURIComponent(next)}`}>{t("Create an account","أنشئ حساباً")}</a></p>
 </AuthFrame>;
}

export function SignUpPage(){
 const {t}=useLanguage();const [,setLocation]=useLocation();
 const [pending,setPending]=useState(false);const [error,setError]=useState("");const [status,setStatus]=useState("");
 let draft:{profile?:{name?:string};email?:string}|undefined;
 try{draft=JSON.parse(sessionStorage.getItem("omb-checkout-draft")||"undefined") as typeof draft}catch{draft=undefined}
 const next=checkoutNext();
 const onSubmit=async(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();setPending(true);setError("");setStatus("");
  const form=new FormData(event.currentTarget);
  const name=String(form.get("name")||"").trim();
  const email=String(form.get("email")||"").trim();
  const password=String(form.get("password")||"");
  try{
   const {data,error:signUpError}=await supabase.auth.signUp({
    email,password,
    options:{data:{full_name:name},emailRedirectTo:getAuthCallbackUrl(next)},
   });
   if(signUpError){setError(t("We could not create your account. Check your details and try again.","تعذر إنشاء الحساب. تحقق من بياناتك ثم حاول مجدداً."));return}
   if(data.session&&isVerifiedEmail(data.user)){clearAuthNext();setLocation(next);return}
   setStatus(t("Check your email for a verification link. Your saved checkout will remain on this device until you verify.","تحقق من بريدك الإلكتروني لفتح رابط التفعيل. ستبقى بيانات طلبك المحفوظة على هذا الجهاز حتى التحقق."));
  }catch{setError(t("The account service is unavailable. Please try again.","خدمة الحساب غير متاحة حالياً. حاول مجدداً."))}
  finally{setPending(false)}
 };
 return <AuthFrame><div className="omb-eyebrow">{t("A little more personal","حسابك يقرّبنا أكثر")}</div><h1>{t("Create your account","أنشئ حسابك")}</h1>
  {new URLSearchParams(window.location.search).get("flow")==="checkout"&&<p className="omb-auth-note">{t("Verify your email to keep your order details and tracking together. Existing bakery records are linked only when the verified email matches.","تحقق من بريدك لحفظ تفاصيل الطلب وتتبعها. نربط السجلات السابقة فقط عند تطابق البريد الموثق.")}</p>}
  <form className="omb-auth-form" onSubmit={onSubmit}><label className="omb-auth-field">{t("Full name","الاسم الكامل")}<input type="text" name="name" autoComplete="name" defaultValue={draft?.profile?.name||""} required maxLength={100}/></label><label className="omb-auth-field">{t("Email address","البريد الإلكتروني")}<input type="email" name="email" autoComplete="email" defaultValue={draft?.email||""} required/></label><label className="omb-auth-field">{t("Password","كلمة المرور")}<input type="password" name="password" autoComplete="new-password" minLength={8} required/><small>{t("Use at least 8 characters.","استخدم ٨ أحرف على الأقل.")}</small></label><AuthFeedback error={error} status={status}/><button className="omb-btn" type="submit" disabled={pending}>{pending?t("Creating account…","جارٍ إنشاء الحساب…"):t("Sign up","إنشاء الحساب")}</button></form>
  <p className="omb-auth-switch">{t("Already have an account?","لديك حساب بالفعل؟")} <a href={`${appPath("/sign-in")}?next=${encodeURIComponent(next)}`}>{t("Log in","تسجيل الدخول")}</a></p>
 </AuthFrame>;
}

export function ForgotPasswordPage(){
 const {t}=useLanguage();const [pending,setPending]=useState(false);const [error,setError]=useState("");const [status,setStatus]=useState("");
 const onSubmit=async(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();setPending(true);setError("");setStatus("");
  const email=String(new FormData(event.currentTarget).get("email")||"").trim();
  try{
   const {error:resetError}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:getAuthCallbackUrl("/reset-password")});
   if(resetError){setError(t("We could not send a reset link. Please try again shortly.","تعذر إرسال رابط إعادة التعيين. حاول مجدداً بعد قليل."));return}
   setStatus(t("If this email has an account, a password reset link is on its way.","إذا كان لهذا البريد حساب، فسيصلك رابط إعادة تعيين كلمة المرور."));
  }catch{setError(t("The account service is unavailable. Please try again.","خدمة الحساب غير متاحة حالياً. حاول مجدداً."))}
  finally{setPending(false)}
 };
 return <AuthFrame><div className="omb-eyebrow">{t("Account help","مساعدة الحساب")}</div><h1>{t("Reset your password","إعادة تعيين كلمة المرور")}</h1><p>{t("We will email you a secure link to choose a new password.","سنرسل إليك رابطاً آمناً لاختيار كلمة مرور جديدة.")}</p><form className="omb-auth-form" onSubmit={onSubmit}><label className="omb-auth-field">{t("Email address","البريد الإلكتروني")}<input name="email" type="email" autoComplete="email" required/></label><AuthFeedback error={error} status={status}/><button className="omb-btn" type="submit" disabled={pending}>{pending?t("Sending…","جارٍ الإرسال…"):t("Send reset link","إرسال رابط التعيين")}</button></form><p className="omb-auth-switch"><a href={appPath("/sign-in")}>{t("Back to log in","العودة لتسجيل الدخول")}</a></p></AuthFrame>;
}

export function ResetPasswordPage(){
 const {t}=useLanguage();const {user,isLoading,clearPasswordRecovery}=useAuth();const [,setLocation]=useLocation();
 const [pending,setPending]=useState(false);const [error,setError]=useState("");const [status,setStatus]=useState("");
 const onSubmit=async(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();setPending(true);setError("");setStatus("");
  const password=String(new FormData(event.currentTarget).get("password")||"");
  try{
   const {error:updateError}=await supabase.auth.updateUser({password});
   if(updateError){setError(t("Your password could not be updated. Request a fresh reset link and try again.","تعذر تحديث كلمة المرور. اطلب رابطاً جديداً ثم حاول مجدداً."));return}
   clearAuthNext();clearPasswordRecovery();
   setStatus(t("Your password has been updated.","تم تحديث كلمة المرور."));
   window.setTimeout(()=>setLocation("/account"),700);
  }catch{setError(t("The account service is unavailable. Please try again.","خدمة الحساب غير متاحة حالياً. حاول مجدداً."))}
  finally{setPending(false)}
 };
 if(isLoading)return <AuthFrame><div className="omb-auth-loading"/></AuthFrame>;
 if(!user)return <AuthFrame><div className="omb-eyebrow">{t("Account help","مساعدة الحساب")}</div><h1>{t("This reset link is no longer valid","انتهت صلاحية رابط التعيين")}</h1><p>{t("Request a fresh password reset email to continue.","اطلب رسالة جديدة لإعادة تعيين كلمة المرور.")}</p><a className="omb-btn" href={appPath("/forgot-password")}>{t("Request a new link","طلب رابط جديد")}</a></AuthFrame>;
 return <AuthFrame><div className="omb-eyebrow">{t("Account help","مساعدة الحساب")}</div><h1>{t("Choose a new password","اختر كلمة مرور جديدة")}</h1><form className="omb-auth-form" onSubmit={onSubmit}><label className="omb-auth-field">{t("New password","كلمة المرور الجديدة")}<input type="password" name="password" autoComplete="new-password" minLength={8} required/><small>{t("Use at least 8 characters.","استخدم ٨ أحرف على الأقل.")}</small></label><AuthFeedback error={error} status={status}/><button className="omb-btn" type="submit" disabled={pending}>{pending?t("Updating…","جارٍ التحديث…"):t("Update password","تحديث كلمة المرور")}</button></form></AuthFrame>;
}

export function AuthCallbackPage(){
 const {t}=useLanguage();const {user,session,isLoading,isPasswordRecovery}=useAuth();const [,setLocation]=useLocation();
 const didRedirect=useRef(false);
 const target=isPasswordRecovery?"/reset-password":getSafeAuthNext("/account");
 useEffect(()=>{
  if(!didRedirect.current&&!isLoading&&user&&session&&isVerifiedEmail(user)){
   didRedirect.current=true;
   setLocation(target);
   clearAuthNext();
  }
 },[isLoading,user?.id,session?.access_token,isPasswordRecovery,target,setLocation]);
 if(!isLoading&&user&&session&&isVerifiedEmail(user))return null;
 if(isLoading)return <AuthFrame><div className="omb-auth-loading" aria-label={t("Verifying your email…","جارٍ التحقق من بريدك…")}/></AuthFrame>;
 return <AuthFrame><div className="omb-eyebrow">{t("Account verification","تأكيد الحساب")}</div><h1>{t("Your email link could not be verified","تعذر التحقق من رابط البريد")}</h1><p>{t("The link may have expired. Sign in or request a new verification email.","ربما انتهت صلاحية الرابط. سجّل الدخول أو اطلب رسالة تحقق جديدة.")}</p><a className="omb-btn" href={appPath("/sign-in")}>{t("Log in","تسجيل الدخول")}</a></AuthFrame>;
}
