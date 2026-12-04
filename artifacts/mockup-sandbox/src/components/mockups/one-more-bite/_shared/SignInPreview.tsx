import {useLanguage} from "./language";
export function SignInPreview(){
 const {t}=useLanguage();
 return <div className="omb-sign-in"><span>{t("Already have an account?","لديك حساب؟")} </span><a className="omb-chip" href="/sign-in">{t("Sign in","تسجيل الدخول")}</a><a className="omb-chip" href="/orders">{t("Track order","تتبع الطلب")}</a></div>;
}
