import {useState} from "react";
import {Shell,img,products,ProductGrid,money,addCart,useLanguage,arabicNames,arabicDescriptions} from "./_shared";
export function Product(){
 const {t}=useLanguage();const [qty,setQty]=useState(1);const [pack,setPack]=useState(1);const [notice,setNotice]=useState(false);
 const selected=new URLSearchParams(window.location.search).get("product");const p=products.find(item=>item.name===selected)||products[11];
 return <Shell><main className="omb-wrap"><div className="omb-detail"><div className="omb-detail-image"><img src={img(p.image)} alt={t(p.name,arabicNames[p.name])}/></div><div className="omb-detail-copy"><div className="omb-eyebrow">{t(p.category,arabicNames[p.category])}</div><h1>{t(p.name,arabicNames[p.name])}</h1><p>{t(p.desc,arabicDescriptions[p.name])}</p><div className="omb-detail-price omb-price">{money(p.price*pack)}</div>
  <fieldset className="omb-pack-options"><legend>{t("Choose your box","اختر الكمية")}</legend>{[[1,t("Single piece","قطعة واحدة")],[6,t("1/2 dozen","نصف درزن")],[12,t("Dozen","درزن")]].map(([value,label])=><button type="button" key={value} aria-pressed={pack===value} className={`omb-chip ${pack===value?"selected":""}`} onClick={()=>setPack(Number(value))}>{label}</button>)}</fieldset>
  <div className="omb-quantity"><button onClick={()=>setQty(Math.max(1,qty-1))} aria-label={t("Decrease quantity","تقليل الكمية")}>−</button><span>{qty}</span><button onClick={()=>setQty(qty+1)} aria-label={t("Increase quantity","زيادة الكمية")}>+</button></div><button className="omb-btn" onClick={()=>{addCart(p.name,qty*pack);setNotice(true)}}>{t("Add to bag","أضف للسلة")}</button>
  {notice&&<p role="status" style={{marginTop:14}}>{t("Added to your bag.","تمت الإضافة للسلة.")}</p>}
  <p style={{marginTop:25}}>{t("Baked fresh · Made for sharing","مخبوز طازجاً · للمشاركة")}</p>
 </div></div><section className="omb-section"><div className="omb-heading"><h2>{t("Pairs well with.","نكهات تكمل اختيارك.")}</h2></div><ProductGrid items={[products[7],products[0],products[5],products[10]]}/></section></main></Shell>;
}
