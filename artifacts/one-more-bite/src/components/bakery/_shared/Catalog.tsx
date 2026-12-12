import {useCallback,useMemo,useRef,useState} from "react";
import {useQueryClient} from "@tanstack/react-query";
import {getListBakeryFavoritesQueryKey,useAddBakeryFavorite,useListBakeryFavorites,useRemoveBakeryFavorite,type BakeryFavorite} from "@workspace/api-client-react";
import {addCart,img,money,type Product,appPath} from "./data";
import {useLanguage} from "./language";
import {isVerifiedEmail,useAuth} from "./auth";
import {favoriteSlugSet,reconcileAddedFavorite,toggleFavoriteRows} from "./favorite-state";
import {Heart} from "lucide-react";

export function useBakeryFavorites(){
 const {user}=useAuth();const {t}=useLanguage();const queryClient=useQueryClient();const verified=isVerifiedEmail(user);
 const queryKey=useMemo(()=>[...getListBakeryFavoritesQueryKey(),user?.id??"signed-out"],[user?.id]);
 const query=useListBakeryFavorites({query:{enabled:!!user&&verified,queryKey,staleTime:0,refetchOnMount:"always",refetchOnWindowFocus:true,refetchInterval:user&&verified?15000:false,refetchIntervalInBackground:false}});
 const addFavorite=useAddBakeryFavorite();const removeFavorite=useRemoveBakeryFavorite();
 const [pendingSlugs,setPendingSlugs]=useState<Set<string>>(()=>new Set());const pendingRef=useRef(new Set<string>());const [notice,setNotice]=useState("");
 const favoriteSlugs=useMemo(()=>favoriteSlugSet(query.data??[]),[query.data]);
 const toggleFavorite=useCallback(async(slug:string,nextPath="/favorites")=>{
  if(pendingRef.current.has(slug))return;
  if(!user){window.location.assign(`${appPath("/sign-in")}?next=${encodeURIComponent(nextPath)}`);return}
  if(!verified){setNotice(t("Verify your email to save favourites.","تحقق من بريدك الإلكتروني لحفظ المفضلة."));return}
  if(query.isLoading){setNotice(t("Your favourites are still loading. Please try again in a moment.","لا تزال المفضلة قيد التحميل. حاول مجدداً بعد لحظات."));return}
  if(query.isError&&!query.data){setNotice(t("Your saved favourites could not be loaded. Please refresh and try again.","تعذر تحميل مفضلاتك. يرجى التحديث والمحاولة مجدداً."));void query.refetch();return}

  pendingRef.current.add(slug);setPendingSlugs(current=>new Set(current).add(slug));
  await queryClient.cancelQueries({queryKey});
  const previous=queryClient.getQueryData<BakeryFavorite[]>(queryKey)??query.data??[];
  const wasSaved=previous.some(favorite=>favorite.productSlug===slug);
  queryClient.setQueryData<BakeryFavorite[]>(queryKey,toggleFavoriteRows(previous,slug,wasSaved));
  try{
   if(wasSaved)await removeFavorite.mutateAsync({productSlug:slug});
   else{
    const saved=await addFavorite.mutateAsync({data:{productSlug:slug}});
    queryClient.setQueryData<BakeryFavorite[]>(queryKey,current=>reconcileAddedFavorite(current??[],saved));
   }
   setNotice("");
  }catch{
   queryClient.setQueryData(queryKey,previous);
   setNotice(wasSaved?t("Your favourite could not be removed.","تعذر إزالة المنتج من المفضلة."):t("Your favourite could not be saved.","تعذر حفظ المنتج في المفضلة."));
  }finally{
   pendingRef.current.delete(slug);
   setPendingSlugs(current=>{const next=new Set(current);next.delete(slug);return next});
   void queryClient.invalidateQueries({queryKey});
  }
 },[user,verified,t,query.isLoading,query.isError,query.data,query.refetch,queryClient,queryKey,addFavorite,removeFavorite]);
 return {query,favoriteSlugs,pendingSlugs,isLoading:!!user&&verified&&query.isLoading,notice,setNotice,toggleFavorite};
}

export function FavoriteButton({product,liked,pending,onToggle,detail=false}:{product:Product;liked:boolean;pending:boolean;onToggle:()=>void;detail?:boolean}){
 const {language,t}=useLanguage();const name=language==="ar"?product.nameAr:product.name;
 return <button type="button" className={`omb-heart ${liked?"active":""}${detail?" omb-detail-heart":""}`} data-testid={`button-favorite-${product.slug}`} aria-label={liked?t(`Remove ${name} from favourites`,`إزالة ${name} من المفضلة`):t(`Save ${name} to favourites`,`أضف ${name} إلى المفضلة`)} aria-pressed={liked} aria-busy={pending||undefined} disabled={pending} onClick={onToggle}><Heart size={19} fill={liked?"currentColor":"none"}/></button>;
}

export function ProductCard({product,onAdd,liked,onToggleFavorite,favoritePending}:{product:Product;onAdd:(name:string)=>void;liked:boolean;onToggleFavorite:()=>void;favoritePending:boolean}){
 const {language,t}=useLanguage();
 const name=language==="ar"?product.nameAr:product.name;
 const href=`${appPath("/Product")}?product=${encodeURIComponent(product.name)}`;
 return <article data-testid={`card-product-${product.slug}`}><a className="omb-photo-card" href={href}><img src={img(product.image)} alt={name}/></a><FavoriteButton product={product} liked={liked} pending={favoritePending} onToggle={onToggleFavorite}/><div className="omb-product-title"><h3>{name}</h3><span className="omb-price">{money(product.price)}</span></div><div className="omb-product-actions"><button className="omb-btn small" data-testid={`button-add-${product.slug}`} onClick={()=>onAdd(product.name)}>{t("Add to bag","أضف للسلة")}</button><a className="omb-btn small outline" href={href}>{t("Details","التفاصيل")}</a></div></article>;
}
export function ProductGrid({items}:{items:Product[]}){
 const {t}=useLanguage();const favorites=useBakeryFavorites();const [notice,setNotice]=useState("");
 return <><div className="omb-grid">{items.map(p=><ProductCard key={p.slug} product={p} liked={favorites.favoriteSlugs.has(p.slug)} favoritePending={favorites.pendingSlugs.has(p.slug)||favorites.isLoading} onToggleFavorite={()=>void favorites.toggleFavorite(p.slug)} onAdd={name=>{setNotice(addCart(name)?t("Added to your bag","تمت الإضافة للسلة"):t("Maximum 100 pieces per treat. Your bag is unchanged.","الحد الأقصى ١٠٠ قطعة لكل صنف. لم تتغير سلتك."));window.setTimeout(()=>setNotice(""),1800)}}/>)}</div>{(favorites.notice||notice)&&<div className="omb-toast" role={favorites.notice?"alert":"status"}>{favorites.notice||notice}</div>}</>;
}
