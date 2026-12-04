import {useEffect,useState,type ReactNode} from "react";
import {Heart,ShoppingBag} from "lucide-react";
import {useClerk,useUser} from "@clerk/react";
import {InlineBrand} from "./InlineBrand";
import {appPath,readCart} from "./data";
import {useLanguage} from "./language";
import {FirstOrderOffer} from "./FirstOrderOffer";
import {FooterSocials} from "./FooterSocials";
import "../_group.css";
import "../_brand-chrome.css";
import "../_bilingual.css";
import "../_offer-refinements.css";

export function Logo(){return <InlineBrand/>}
function AuthHeaderActions(){
 const {t}=useLanguage();const {user,isLoaded}=useUser();const {signOut}=useClerk();
 const logout=()=>{sessionStorage.removeItem("omb-checkout-draft");localStorage.removeItem("omb-checkout-draft");localStorage.removeItem("omb-cart");window.dispatchEvent(new Event("omb-cart"));void signOut({redirectUrl:appPath("/")});};
 return <div className="omb-auth-actions">{!isLoaded?<span className="omb-auth-loading"/>:user?<><a href={appPath("/account")}>{t("Account","الحساب")}</a><button type="button" onClick={logout}>{t("Sign out","تسجيل الخروج")}</button></>:<a href={appPath("/sign-in")}>{t("Sign in","تسجيل الدخول")}</a>}</div>;
}
export function Header({tagline,homeBrand=<InlineBrand/>}:{tagline?:string;homeBrand?:ReactNode}){
 const {t,language,setLanguage}=useLanguage();
 const [cart,setCart]=useState(readCart);
 useEffect(()=>{const update=()=>setCart(readCart());window.addEventListener("omb-cart",update);return()=>window.removeEventListener("omb-cart",update)},[]);
 const page=window.location.pathname.replace(import.meta.env.BASE_URL.replace(/\/$/,""),"").split("/").pop();
 const links=[["Home",t("Home","الرئيسية")],["Shop",t("Shop","المتجر")],["About",t("Our story","قصتنا")],["Contact",t("Contact","تواصل معنا")]];
 const nav=links.map(([route,label])=><a key={route} href={appPath(`/${route}`)} aria-current={page===route||(route==="Shop"&&page==="Product")?"page":undefined}>{label}</a>);
 return <><div className="omb-topline">{language==="ar"?"لقمة واحدة لا تكفي!":tagline||"One bite is never enough!"}</div><header className="omb-nav">{homeBrand}<nav className="omb-links" aria-label={t("Main navigation","القائمة الرئيسية")}>{nav}</nav><div className="omb-actions">
  <button type="button" className="omb-language" onClick={()=>setLanguage(language==="en"?"ar":"en")} aria-label={t("Switch to Arabic","Switch to English")}>{t("العربية","English")}</button>
  <a className="omb-iconbtn" href={`${appPath("/Home")}#favourites`} aria-label={t("Favourites","المفضلة")}><Heart size={22}/></a>
  <a className="omb-iconbtn" href={appPath("/Cart")} aria-label={t("Open bag","فتح السلة")}><ShoppingBag size={21}/><span className="omb-cart-count">{Object.values(cart).reduce((a,b)=>a+b,0)}</span></a>
  <a className="omb-account-link" href={appPath("/orders")}>{t("Track order","تتبع الطلب")}</a>
  <AuthHeaderActions/>
 </div></header><nav className="omb-mobile-links" aria-label={t("Mobile navigation","قائمة الهاتف")}>{nav}<a href={appPath("/orders")}>{t("Track order","تتبع الطلب")}</a></nav></>;
}
export function Footer(){
 const {t}=useLanguage();
 return <footer className="omb-footer"><div className="omb-wrap"><div className="omb-footer-grid">
  <div><Logo/><p>{t("Freshly baked in Kuwait. Made with care, shared with love.","مخبوزات طازجة في الكويت. نصنعها بعناية ونشاركها بحب.")}</p></div>
  <div><h3>{t("Explore","اكتشف")}</h3><a href={appPath("/Shop")}>{t("Shop all","تسوق الكل")}</a><a href={appPath("/About")}>{t("Our story","قصتنا")}</a><a href={appPath("/Brand")}>{t("Brand notes","هويتنا")}</a></div>
  <div><h3>{t("Find us","تواصل معنا")}</h3><a href={appPath("/Contact")}>{t("Get in touch","راسلنا")}</a><p>{t("Kuwait City, Kuwait","مدينة الكويت، الكويت")}</p><FooterSocials/></div>
 </div><div className="omb-legal"><span>© ONE MORE BITE</span><span>{t("Baked with love","مخبوز بحب")}</span></div></div></footer>;
}
export function Shell({children,className="",tagline,homeBrand}:{children:ReactNode;className?:string;tagline?:string;homeBrand?:ReactNode}){
 const {language}=useLanguage();
 const pathname=window.location.pathname.replace(import.meta.env.BASE_URL.replace(/\/$/,""),"").replace(/\/+$/,"")||"/";
 const isHome=pathname==="/Home"||pathname==="/";
 const navigation=performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming|undefined;
 const isRefresh=navigation?.type==="reload";
 return <div className={`omb ${className}`} lang={language} dir={language==="ar"?"rtl":"ltr"}><Header tagline={tagline} homeBrand={homeBrand}/>{isHome&&isRefresh&&<FirstOrderOffer/>}{children}<Footer/></div>;
}
export function PageHead({tag,title,copy}:{tag:string;title:string;copy:string}){
 return <div className="omb-pagehead omb-wrap">{tag&&<div className="omb-eyebrow">{tag}</div>}<h1>{title}</h1>{copy&&<p>{copy}</p>}</div>;
}
