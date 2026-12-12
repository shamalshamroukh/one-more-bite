import type {BakeryFavorite} from "@workspace/api-client-react";

export function favoriteSlugSet(favorites:readonly BakeryFavorite[]){
 return new Set(favorites.map(favorite=>favorite.productSlug));
}

export function toggleFavoriteRows(favorites:readonly BakeryFavorite[],productSlug:string,wasSaved:boolean,createdAt=new Date().toISOString()):BakeryFavorite[]{
 if(wasSaved)return favorites.filter(favorite=>favorite.productSlug!==productSlug);
 return [...favorites.filter(favorite=>favorite.productSlug!==productSlug),{productSlug,createdAt}];
}

export function reconcileAddedFavorite(favorites:readonly BakeryFavorite[],saved:BakeryFavorite):BakeryFavorite[]{
 return [...favorites.filter(favorite=>favorite.productSlug!==saved.productSlug),saved];
}
