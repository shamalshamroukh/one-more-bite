import {useState} from "react";
import {useQueryClient} from "@tanstack/react-query";
import {getListBakeryFavoritesQueryKey,useAddBakeryFavorite,useListBakeryFavorites,useRemoveBakeryFavorite} from "@workspace/api-client-react";
import {addCart,img,money,type Product,appPath} from "./data";
import {useLanguage} from "./language";
import {isVerifiedEmail,useAuth} from "./auth";
import {Heart} from "lucide-react";

export function ProductCard({product,onAdd,liked,onToggleFavorite,favoritePending}:{product:Product;onAdd:(name:string)=>void;liked:boolean;onToggleFavorite:()=>void;favoritePending:boolean}){
 const {language,t}=useLanguage();
 const name=language==="ar"?product.nameAr:product.name;
 const href=`${appPath("/Product")}?product=${encodeURIComponent(product.name)}`;
 return <article data-testid={`card-product-${product.slug}`}><a className="omb-photo-card" href={href}><img src={img(product.image)} alt={name}/></a><button className={`omb-heart ${liked?"active":""}`} aria-label={liked?t("Remove from favourites","إزالة من المفضلة"):t("Save to favourites","أضف إلى المفضلة")} aria-pressed={liked} disabled={favoritePending} onClick={onToggleFavorite}><Heart size={19} fill={liked?"currentColor":"none"}/></button><div className="omb-product-title"><h3>{name}</h3><span className="omb-price">{money(product.price)}</span></div><div className="omb-product-actions"><button className="omb-btn small" data-testid={`button-add-${product.slug}`} onClick={()=>onAdd(product.name)}>{t("Add to bag","أضف للسلة")}</button><a className="omb-btn small outline" href={href}>{t("Details","التفاصيل")}</a></div></article>;
}
export function ProductGrid({items}:{items:Product[]}){
 const {t}=useLanguage();const {user}=useAuth();const queryClient=useQueryClient();const [notice,setNotice]=useState("");
 const verified=isVerifiedEmail(user);
 const favoritesQuery=useListBakeryFavorites({query:{enabled:!!user&&verified}});
 const addFavorite=useAddBakeryFavorite();
 const removeFavorite=useRemoveBakeryFavorite();
 const favoriteSlugs=new Set((favoritesQuery.data??[]).map(favorite=>favorite.productSlug));
 const toggleFavorite=(slug:string)=>{
  if(!user){window.location.assign(`${appPath("/sign-in")}?next=${encodeURIComponent("/favorites")}`);return}
  if(!verified){setNotice(t("Verify your email to save favourites.","تحقق من بريدك الإلكتروني لحفظ المفضلة."));return}
  const onSuccess=()=>{void queryClient.invalidateQueries({queryKey:getListBakeryFavoritesQueryKey()})};
  if(favoriteSlugs.has(slug))removeFavorite.mutate({productSlug:slug},{onSuccess,onError:()=>setNotice(t("Your favourite could not be removed.","تعذر إزالة المنتج من المفضلة."))});
  else addFavorite.mutate({data:{productSlug:slug}},{onSuccess,onError:()=>setNotice(t("Your favourite could not be saved.","تعذر حفظ المنتج في المفضلة."))});
 };
 return <><div className="omb-grid">{items.map(p=><ProductCard key={p.name} product={p} liked={favoriteSlugs.has(p.slug)} favoritePending={addFavorite.isPending||removeFavorite.isPending} onToggleFavorite={()=>toggleFavorite(p.slug)} onAdd={name=>{setNotice(addCart(name)?t("Added to your bag","تمت الإضافة للسلة"):t("Maximum 100 pieces per treat. Your bag is unchanged.","الحد الأقصى ١٠٠ قطعة لكل صنف. لم تتغير سلتك."));window.setTimeout(()=>setNotice(""),1800)}}/>)}</div>{notice&&<div className="omb-toast" role="status">{notice}</div>}</>;
}
