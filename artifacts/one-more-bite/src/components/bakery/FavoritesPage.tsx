import {useMemo} from "react";
import {useListBakeryFavorites} from "@workspace/api-client-react";
import {useAuth,isVerifiedEmail} from "./_shared/auth";
import {useBakeryProducts,useLanguage,Shell,PageHead,ProductGrid} from "./_shared";
import {appPath} from "./_shared/data";

export function FavoritesPage(){
 const {t}=useLanguage();const {user,isLoading:authLoading}=useAuth();
 const favoritesQuery=useListBakeryFavorites({query:{enabled:!authLoading&&!!user&&isVerifiedEmail(user)}});
 const productsQuery=useBakeryProducts();
 const products=useMemo(()=>{
  const saved=new Set((favoritesQuery.data??[]).map(favorite=>favorite.productSlug));
  return (productsQuery.data??[]).filter(product=>saved.has(product.slug));
 },[favoritesQuery.data,productsQuery.data]);
 const loading=authLoading||favoritesQuery.isLoading||productsQuery.isLoading;
 const error=favoritesQuery.isError||productsQuery.isError;
 return <Shell><main><PageHead tag={t("Saved for later","محفوظة لك")} title={t("Your favourites.","مفضلاتك.")} copy={t("The treats you saved are ready when you are.","مخبوزاتك المفضلة بانتظارك.")}/><section className="omb-wrap omb-customer-panel">
  {loading?<div className="omb-customer-skeleton" aria-label={t("Loading favourites","جارٍ تحميل المفضلة")}><i/><i/><i/></div>:error?<div className="omb-review" role="alert"><strong>{t("Your favourites could not be loaded.","تعذر تحميل المفضلة.")}<a href={appPath("/favorites")}>{t("Try again","حاول مرة أخرى")}</a></strong></div>:!isVerifiedEmail(user)?<div className="omb-review"><strong>{t("Verify your email to see your saved treats.","تحقق من بريدك الإلكتروني لعرض مفضلاتك.")}</strong></div>:!products.length?<div className="omb-review"><strong>{t("No favourites saved yet.","لم تحفظ أي مفضلات بعد.")}</strong><p>{t("Tap the heart on a treat to save it here.","اضغط على القلب بجانب المنتج لحفظه هنا.")}</p><a className="omb-btn" href={appPath("/Shop")}>{t("Explore the shop","تصفح المتجر")}</a></div>:<ProductGrid items={products}/>}
 </section></main></Shell>;
}
