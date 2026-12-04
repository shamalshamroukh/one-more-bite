import {useMemo,useState} from "react";
import {Shell,PageHead,ProductGrid,products,categories,useLanguage,arabicNames} from "./_shared";
export function Shop(){
 const {t}=useLanguage();
 const [category,setCategory]=useState(()=>{const c=new URLSearchParams(window.location.search).get("category");return c&&categories.includes(c)?c:"All"});
 const [query,setQuery]=useState("");
 const filtered=useMemo(()=>products.filter(p=>(category==="All"||p.category===category)&&`${p.name} ${arabicNames[p.name]}`.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>categories.indexOf(a.category)-categories.indexOf(b.category)),[category,query]);
 return <Shell className="omb-shop"><main><PageHead tag={t("The bakery counter","مخبوزاتنا")} title={t("Good things, baked daily.","مذاق جميل، نخبزه كل يوم.")} copy={t("Find your favourite, or bring home a box to share.","اختر نكهتك المفضلة أو علبة تستحق المشاركة.")}/><div className="omb-wrap" style={{paddingBottom:85}}><div className="omb-shop-tools"><div className="omb-filters" aria-label={t("Categories","الفئات")}>{categories.map(c=><button className={`omb-chip ${category===c?"selected":""}`} key={c} onClick={()=>setCategory(c)}>{t(c,arabicNames[c])}</button>)}</div><input className="omb-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("Search…","بحث…")} aria-label={t("Search","بحث")}/></div>{filtered.length?<ProductGrid items={filtered}/>:<div className="omb-review"><strong>{t("No products found.","لم نعثر على منتجات.")}</strong><p>{t("Try another name or category.","جرّب اسماً أو فئة أخرى.")}</p><button className="omb-btn" onClick={()=>{setCategory("All");setQuery("")}}>{t("Reset filters","إعادة التعيين")}</button></div>}</div></main></Shell>;
}
