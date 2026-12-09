import {Shell,img,ProductGrid,useBakeryProducts,useLanguage} from "./_shared";
import {BiteLogo} from "./_shared/BiteLogo";
import {CategoryIcon} from "./_shared/CategoryIcon";
import "./_home-refinements.css";

const shop=`${import.meta.env.BASE_URL.replace(/\/$/,"")}/Shop`;
export function Home(){
 const {language,t}=useLanguage();
 const {data:products=[],isLoading,isError}=useBakeryProducts();
 const categoryProducts=products.filter((product,index)=>products.findIndex(candidate=>candidate.category===product.category)===index);
 const featured=products.filter(product=>product.isFeatured).sort((a,b)=>(a.featuredOrder??999)-(b.featuredOrder??999));
 return <Shell className="omb-home omb-home-refined"><main>
  <section className="omb-hero omb-hero-logo-only"><div className="omb-hero-copy omb-hero-brand"><BiteLogo/><a className="omb-btn omb-order-now" href={shop}>{t("Order Now","اطلب الآن")} <span aria-hidden="true">→</span></a></div></section>
  <section className="omb-section omb-wrap"><div className="omb-heading"><div><div className="omb-eyebrow">{t("Something for every craving","لكل رغبة مذاق")}</div><h2>{t("Pick your kind of joy.","اختر سعادتك المفضلة.")}</h2></div><a className="omb-btn omb-browse-btn" href={shop}>{t("See all","عرض الكل")} <span>→</span></a></div>
   <div className="omb-icon-categories">{categoryProducts.map(product=><a className="omb-icon-category" href={`${shop}?category=${encodeURIComponent(product.category)}`} key={product.category}><div className="omb-category-square"><CategoryIcon category={product.category}/></div><span>{language==="ar"?product.categoryAr:product.category}</span></a>)}</div>
  </section>
  <section className="omb-full-menu omb-wrap" aria-label={t("Our complete bakery menu","قائمة المخبوزات الكاملة")}><img src={img("bakery-menu.webp")} alt={t("Our full menu: croissants, muffins, cookies and rolls","قائمتنا الكاملة: كرواسون ومافن وكوكيز ورولز")}/></section>
  <section id="favourites" className="omb-section omb-home-favourites" style={{background:"#f1e7da"}}><div className="omb-wrap"><div className="omb-heading"><div className="omb-favourites-heading"><div className="omb-eyebrow">{t("The ones you come back for","نكهات تستحق العودة")}</div><h2>{t("Little favourites.","مفضلاتنا الصغيرة.")}</h2></div><a className="omb-btn omb-browse-btn" href={shop}>{t("See all","عرض الكل")} <span>→</span></a></div>{isLoading?<p role="status">{t("Loading fresh treats…","جارٍ تحميل المخبوزات الطازجة…")}</p>:isError?<p role="alert">{t("Products could not be loaded. Please refresh and try again.","تعذر تحميل المنتجات. يرجى تحديث الصفحة والمحاولة مجدداً.")}</p>:<ProductGrid items={featured}/>}</div></section>
   <section className="omb-story-band"><img src={img("cookie-box.webp")} alt={t("Fresh cookies in our bakery box","كوكيز طازج في علبتنا")}/><div className="omb-story-copy"><div className="omb-eyebrow">{t("A good day starts in the oven","يوم جميل يبدأ من الفرن")}</div><h2>{t("Made to be passed around.","مخبوزات تستحق المشاركة.")}</h2><p>{t("Freshly baked with quality ingredients and care. Our pastries bring a little warmth to every gathering.","نخبز بعناية وبمكونات مختارة لنضيف الدفء لكل لقاء، مع مخبوزات طازجة تحلو مشاركتها.")}</p><a className="omb-btn outline mt-[10px] mb-[10px]" href={`${import.meta.env.BASE_URL.replace(/\/$/,"")}/About`}>{t("A little about us","تعرّف علينا")}</a></div></section>
  <section className="omb-section omb-wrap"><div className="omb-promo"><div><div className="omb-eyebrow" style={{color:"#e9bd66"}}>{t("Bring a little sweet along","شارك لحظات حلوة")}</div><h2>{t("The perfect box for your next get-together.","علبتك المثالية للقاء القادم.")}</h2></div><a className="omb-btn light" href={shop}>{t("Find your box","اختر علبتك")} →</a></div></section>
   <section className="omb-section omb-wrap"><div className="omb-heading"><div><div className="omb-eyebrow">{t("A few kind words — Reviews","كلمات محبة — الآراء")}</div><h2>{t("Love at first bite.","حب من أول لقمة.")}</h2></div></div><div className="omb-reviews">
   {[
     [t("“A box that disappears fast.”","«علبة تنتهي بسرعة.»"),t("Fresh, buttery, and beautifully packed. Perfect for sharing.","طازجة وغنية بالزبدة وتغليفها جميل. مثالية للمشاركة."),t("Noor","نور")],
     [t("“The cinnamon roll.”","«رول القرفة لا يُقاوم.»"),t("Soft, warm, and just the right amount of sweet.","طري ودافئ بحلاوة متوازنة."),t("Dana","دانة")],
     [t("“One more, always.”","«دائماً نطلب المزيد.»"),t("Generous cookies with plenty of chocolate in every bite.","كوكيز غني بقطع الشوكولاتة في كل لقمة."),t("Mariam","مريم")],
    ].map(([title,copy,name])=><div className="omb-review" key={title}><span className="omb-review-heart" aria-hidden="true">♥</span><strong>{title}</strong><p>{copy}</p><span className="omb-review-name">— {name}</span></div>)}
  </div></section>
 </main></Shell>;
}
