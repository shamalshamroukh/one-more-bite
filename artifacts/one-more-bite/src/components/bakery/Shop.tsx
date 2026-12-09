import {useMemo,useState} from "react";
import {Shell,PageHead,ProductGrid,useBakeryProducts,categoriesFor,useLanguage,arabicNames} from "./_shared";
export function Shop(){
 const {language,t}=useLanguage();
 const {data:products=[],isLoading,isError}=useBakeryProducts();
 const categories=categoriesFor(products);
 const [category,setCategory]=useState(()=>new URLSearchParams(window.location.search).get("category")||"All");
 const [query,setQuery]=useState("");
 const activeCategory=categories.includes(category)?category:"All";
 const filtered=useMemo(()=>products.filter(p=>(activeCategory==="All"||p.category===activeCategory)&&`${p.name} ${p.nameAr}`.toLowerCase().includes(query.toLowerCase())),[activeCategory,products,query]);
 return <Shell className="omb-shop"><main><PageHead tag={t("The bakery counter","مخبوزاتنا")} title={t("Good things, baked daily.","مذاق جميل، نخبزه كل يوم.")} copy={t("Find your favourite, or bring home a box to share.","اختر نكهتك المفضلة أو علبة تستحق المشاركة.")}/><div className="omb-wrap" style={{paddingBottom:85}}><div className="omb-shop-tools"><div className="omb-filters" aria-label={t("Categories","الفئات")}>{categories.map(c=><button data-testid={`filter-category-${c.toLowerCase()}`} className={`omb-chip ${activeCategory===c?"selected":""}`} key={c} onClick={()=>setCategory(c)}>{c==="All"?t(c,arabicNames[c]):language==="ar"?products.find(p=>p.category===c)?.categoryAr:c}</button>)}</div><input className="omb-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("Search…","بحث…")} aria-label={t("Search","بحث")}/></div>{isLoading?<p role="status">{t("Loading fresh treats…","جارٍ تحميل المخبوزات الطازجة…")}</p>:isError?<div className="omb-review" role="alert"><strong>{t("Products could not be loaded.","تعذر تحميل المنتجات.")}</strong><p>{t("Please refresh and try again.","يرجى تحديث الصفحة والمحاولة مجدداً.")}</p></div>:filtered.length?<ProductGrid items={filtered}/>:<div className="omb-review"><strong>{t("No products found.","لم نعثر على منتجات.")}</strong><p>{t("Try another name or category.","جرّب اسماً أو فئة أخرى.")}</p><button className="omb-btn" onClick={()=>{setCategory("All");setQuery("")}}>{t("Reset filters","إعادة التعيين")}</button></div>}</div></main></Shell>;
}
