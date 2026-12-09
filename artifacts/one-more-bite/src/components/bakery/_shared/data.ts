import {useListBakeryProducts,type BakeryProduct} from "@workspace/api-client-react";

export type Product=BakeryProduct;
export function useBakeryProducts(){
 return useListBakeryProducts({query:{staleTime:60_000,retry:1}});
}
export function categoriesFor(products:Product[]){
 return ["All",...new Set(products.map(product=>product.category))];
}
export const appPath=(path:string)=>`${import.meta.env.BASE_URL.replace(/\/$/,"")}${path.startsWith("/")?path:`/${path}`}`;
export const img=(file:string)=>appPath(`/images/${file}`);
export const money=(v:number)=>`KWD ${v.toFixed(3)}`;
export function readCart():Record<string,number>{try{
 const value:unknown=JSON.parse(localStorage.getItem("omb-cart")||"{}");
 if(!value||typeof value!=="object"||Array.isArray(value))return {};
 return Object.fromEntries(Object.entries(value).filter(([name,quantity])=>name.length>0&&typeof quantity==="number"&&Number.isInteger(quantity)&&quantity>0&&quantity<=100));
}catch{return {}}}
export function saveCart(cart:Record<string,number>){localStorage.setItem("omb-cart",JSON.stringify(cart));window.dispatchEvent(new Event("omb-cart"))}
export function addCart(name:string,qty=1){const cart=readCart();const quantity=(cart[name]||0)+qty;if(quantity>100)return false;cart[name]=quantity;saveCart(cart);return true}
