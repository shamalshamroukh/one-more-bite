import {useState} from "react";
import {addCart,img,money,type Product,appPath} from "./data";
import {useLanguage} from "./language";
import {Heart} from "lucide-react";

export function ProductCard({product,onAdd}:{product:Product;onAdd:(name:string)=>void}){
 const {language,t}=useLanguage();const [liked,setLiked]=useState(false);
 const name=language==="ar"?product.nameAr:product.name;
 const href=`${appPath("/Product")}?product=${encodeURIComponent(product.name)}`;
 return <article data-testid={`card-product-${product.slug}`}><a className="omb-photo-card" href={href}><img src={img(product.image)} alt={name}/></a><button className={`omb-heart ${liked?"active":""}`} aria-label={t("Toggle favourite","إضافة إلى المفضلة")} aria-pressed={liked} onClick={()=>setLiked(!liked)}><Heart size={19} fill={liked?"currentColor":"none"}/></button><div className="omb-product-title"><h3>{name}</h3><span className="omb-price">{money(product.price)}</span></div><div className="omb-product-actions"><button className="omb-btn small" data-testid={`button-add-${product.slug}`} onClick={()=>onAdd(product.name)}>{t("Add to bag","أضف للسلة")}</button><a className="omb-btn small outline" href={href}>{t("Details","التفاصيل")}</a></div></article>;
}
export function ProductGrid({items}:{items:Product[]}){
 const {t}=useLanguage();const [notice,setNotice]=useState("");
 return <><div className="omb-grid">{items.map(p=><ProductCard key={p.name} product={p} onAdd={name=>{setNotice(addCart(name)?t("Added to your bag","تمت الإضافة للسلة"):t("Maximum 100 pieces per treat. Your bag is unchanged.","الحد الأقصى ١٠٠ قطعة لكل صنف. لم تتغير سلتك."));window.setTimeout(()=>setNotice(""),1800)}}/>)}</div>{notice&&<div className="omb-toast" role="status">{notice}</div>}</>;
}
