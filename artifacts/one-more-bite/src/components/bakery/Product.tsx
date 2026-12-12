import {useEffect,useState} from "react";
import {Shell,img,ProductGrid,money,addCart,useBakeryFavorites,useBakeryProducts,useLanguage,FavoriteButton} from "./_shared";
export function Product(){
 const {language,t}=useLanguage();const {data:products=[],isLoading,isError}=useBakeryProducts();const favorites=useBakeryFavorites();const [qty,setQty]=useState(1);const [pack,setPack]=useState(1);const [notice,setNotice]=useState(false);const [limit,setLimit]=useState(false);
 const selected=new URLSearchParams(window.location.search).get("product");const p=products.find(item=>item.name===selected||item.slug===selected);
 useEffect(()=>{if(p&&!p.quantityOptions.includes(pack)){setPack(p.quantityOptions[0]??1);setQty(1)}},[pack,p]);
 if(isLoading)return <Shell><main className="omb-wrap"><p role="status">{t("Loading product…","جارٍ تحميل المنتج…")}</p></main></Shell>;
 if(isError)return <Shell><main className="omb-wrap"><div className="omb-review" role="alert"><strong>{t("Products could not be loaded.","تعذر تحميل المنتجات.")}</strong><p>{t("Please refresh and try again.","يرجى تحديث الصفحة والمحاولة مجدداً.")}</p></div></main></Shell>;
 if(!p)return <Shell><main className="omb-wrap"><div className="omb-review"><strong>{t("This treat is not available.","هذا المنتج غير متوفر.")}</strong></div></main></Shell>;
 const name=language==="ar"?p.nameAr:p.name;
 const quantityLabel=(value:number)=>value===1?t("Single","قطعة واحدة"):value===6?t("Half Dozen","نصف درزن"):value===12?t("Dozen","درزن"):t(`${value} pieces`,`${value} قطع`);
 const recommended=products.filter(item=>item.slug!==p.slug).slice(0,4);
  const basePath=import.meta.env.BASE_URL.replace(/\/$/,"");const currentPath=`${window.location.pathname.startsWith(basePath)?window.location.pathname.slice(basePath.length)||"/":window.location.pathname}${window.location.search}`;
  return <Shell><main className="omb-wrap"><div className="omb-detail"><div className="omb-detail-image"><img src={img(p.image)} alt={name}/></div><div className="omb-detail-copy"><div className="omb-eyebrow">{language==="ar"?p.categoryAr:p.category}</div><div className="omb-detail-title-row"><h1>{name}</h1><FavoriteButton product={p} liked={favorites.favoriteSlugs.has(p.slug)} pending={favorites.pendingSlugs.has(p.slug)||favorites.isLoading} detail onToggle={()=>void favorites.toggleFavorite(p.slug,currentPath)}/></div>{favorites.notice&&<p role="alert" className="omb-favorite-error">{favorites.notice}</p>}<p>{language==="ar"?p.descriptionAr:p.description}</p><div className="omb-detail-price omb-price" aria-live="polite">{money(p.price*pack*qty)}</div>
  <fieldset className="omb-pack-options"><legend>{t("Choose your box","اختر الكمية")}</legend>{p.quantityOptions.map(value=><button type="button" key={value} aria-pressed={pack===value} className={`omb-chip ${pack===value?"selected":""}`} onClick={()=>{setPack(value);setQty(quantity=>Math.min(quantity,Math.floor(100/value)))}}>{quantityLabel(value)}</button>)}</fieldset>
  <div className="omb-quantity"><button onClick={()=>setQty(Math.max(1,qty-1))} aria-label={t("Decrease quantity","تقليل الكمية")}>−</button><span>{qty}</span><button disabled={(qty+1)*pack>100} onClick={()=>setQty(qty+1)} aria-label={t("Increase quantity","زيادة الكمية")}>+</button></div><button className="omb-btn" onClick={()=>{setLimit(!addCart(p.name,qty*pack));setNotice(true)}}>{t("Add to bag","أضف للسلة")}</button>
  {notice&&<p role="status" style={{marginTop:14}}>{limit?t("You can order up to 100 pieces of each treat. Your bag is unchanged.","يمكنك طلب حتى ١٠٠ قطعة من كل صنف. لم تتغير سلتك."):t("Added to your bag.","تمت الإضافة للسلة.")}</p>}
  <p style={{marginTop:25}}>{t("Baked fresh · Made for sharing","مخبوز طازجاً · للمشاركة")}</p>
 </div></div><section className="omb-section"><div className="omb-heading"><h2>{t("Pairs well with.","نكهات تكمل اختيارك.")}</h2></div><ProductGrid items={recommended}/></section></main></Shell>;
}
