import {useState} from "react";
import {products,addCart,img,money,type Product} from "./data";
import {useLanguage,arabicNames} from "./language";
import {calculateOrderTotals} from "./pricing";

export function ProductCard({product,onAdd}:{product:Product;onAdd:(name:string)=>void}){
 const {t}=useLanguage();const [liked,setLiked]=useState(false);
 const href=`/__mockup/preview/one-more-bite/Product?product=${encodeURIComponent(product.name)}`;
 return <article><a className="omb-photo-card" href={href}><img src={img(product.image)} alt={t(product.name,arabicNames[product.name])}/></a><button className={`omb-heart ${liked?"active":""}`} aria-label={t("Toggle favourite","إضافة إلى المفضلة")} onClick={()=>setLiked(!liked)}>{liked?"♥":"♡"}</button><div className="omb-product-title"><h3>{t(product.name,arabicNames[product.name])}</h3><span className="omb-price">{money(product.price)}</span></div><div className="omb-product-actions"><button className="omb-btn small" onClick={()=>onAdd(product.name)}>{t("Add to bag","أضف للسلة")}</button><a className="omb-btn small outline" href={href}>{t("Details","التفاصيل")}</a></div></article>;
}
export function ProductGrid({items=products}:{items?:Product[]}){
 const {t}=useLanguage();const [notice,setNotice]=useState("");
 return <><div className="omb-grid">{items.map(p=><ProductCard key={p.name} product={p} onAdd={name=>{addCart(name);setNotice(t("Added to your bag","تمت الإضافة للسلة"));window.setTimeout(()=>setNotice(""),1800)}}/>)}</div>{notice&&<div className="omb-toast" role="status">{notice}</div>}</>;
}
export function PriceRows({cart,delivery=true,firstOrderOffer=false}:{cart:Record<string,number>;delivery?:boolean;firstOrderOffer?:boolean}){
 const {t}=useLanguage();const subtotal=Object.entries(cart).reduce((sum,[name,q])=>sum+(products.find(p=>p.name===name)?.price||0)*q,0);
 const totals=calculateOrderTotals(subtotal,delivery,firstOrderOffer);
 return <><div className="omb-total"><span>{t("Subtotal","المجموع الفرعي")}</span><span>{money(subtotal)}</span></div>{firstOrderOffer&&<div className="omb-total omb-discount-row"><span>{t("First order · 10% off","أول طلب · خصم ١٠٪")}</span><span>−{money(totals.discount)}</span></div>}<div className="omb-total"><span>{delivery?t("Delivery","التوصيل"):t("Pickup","الاستلام")}</span><span>{totals.deliveryFee?money(totals.deliveryFee):t("Free","مجاناً")}</span></div><div className="omb-total"><span>{t("Total","الإجمالي")}</span><span>{money(totals.total)}</span></div></>;
}
