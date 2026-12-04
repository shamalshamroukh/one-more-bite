import {useState} from "react";
import {useLanguage} from "./language";
export function SignInPreview(){
 const {t}=useLanguage();const [open,setOpen]=useState(false);const [notice,setNotice]=useState(false);
 return <div className="omb-sign-in"><span>{t("Already have an account?","لديك حساب؟")} </span><button type="button" className="omb-chip" aria-expanded={open} onClick={()=>setOpen(!open)}>{t("Sign in","تسجيل الدخول")}</button>{open&&<div className="omb-sign-in-panel"><p>{t("Sign-in design preview. No account service is connected.","معاينة لتصميم تسجيل الدخول. خدمة الحسابات غير متصلة.")}</p><label className="omb-field">{t("Email","البريد الإلكتروني")}<input type="email" placeholder="you@example.com"/></label><label className="omb-field">{t("Password","كلمة المرور")}<input type="password" autoComplete="current-password"/></label><button type="button" className="omb-btn" onClick={()=>setNotice(true)}>{t("Sign in","تسجيل الدخول")}</button>{notice&&<p role="status">{t("Sign-in is not available in this design preview.","تسجيل الدخول غير متاح في عرض التصميم.")}</p>}</div>}</div>;
}
