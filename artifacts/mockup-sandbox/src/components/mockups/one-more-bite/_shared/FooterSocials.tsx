import {useState} from "react";
import {Instagram} from "lucide-react";
import {useLanguage} from "./language";
export function FooterSocials(){
 const {t}=useLanguage();const [notice,setNotice]=useState(false);
 return <><div className="omb-footer-socials">
  <button type="button" title="Instagram" aria-label={t("Instagram","إنستغرام")} onClick={()=>setNotice(true)}><Instagram size={24}/></button>
  <button type="button" title="WhatsApp" aria-label={t("WhatsApp","واتساب")} onClick={()=>setNotice(true)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-4.8A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8 7.1c.4-.3.9-.1 1.1.4l.7 1.5c.1.3 0 .6-.4 1-.2.2-.3.4-.1.7.7 1.2 1.6 2 2.9 2.7.3.2.5.1.7-.1l.8-.9c.2-.2.5-.3.8-.1l1.6.8c.4.2.5.4.4.8-.3 1.3-1.2 2-2.4 1.8-3.4-.6-6.9-3.9-7.4-6.5C6.5 8.2 7.3 7.4 8 7.1Z"/></svg></button>
 </div>{notice&&<p role="status" className="omb-social-notice">{t("Social channels are not connected in this design preview.","قنوات التواصل غير متصلة في عرض التصميم.")}</p>}</>;
}
