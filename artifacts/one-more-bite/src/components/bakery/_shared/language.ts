import {useSyncExternalStore} from "react";

const event="omb-language";
if(typeof window!=="undefined"){
 const requested=new URLSearchParams(window.location.search).get("lang");
 if(requested==="en"||requested==="ar")localStorage.setItem(event,requested);
}
function getLanguage():"en"|"ar"{return localStorage.getItem(event)==="ar"?"ar":"en"}
function subscribe(callback:()=>void){window.addEventListener(event,callback);window.addEventListener("storage",callback);return()=>{window.removeEventListener(event,callback);window.removeEventListener("storage",callback)}}
export function useLanguage(){
 const language=useSyncExternalStore(subscribe,getLanguage,()=>"en" as const);
 return {language,t:(en:string,ar:string)=>language==="ar"?ar:en,setLanguage:(value:"en"|"ar")=>{localStorage.setItem(event,value);window.dispatchEvent(new Event(event))}};
}
export const arabicNames:Record<string,string>={
 "Plain Croissant":"كرواسون سادة","Zaatar Croissant":"كرواسون زعتر","Cheese Croissant":"كرواسون جبن","Chocolate Croissant":"كرواسون شوكولاتة","Almond Croissant":"كرواسون لوز","Pizza Croissant":"كرواسون بيتزا",
 "Cocoa Muffin":"مافن الكاكاو","Berry Muffin":"مافن التوت","Red Velvet Muffin":"مافن ريد فيلفيت","Vanilla Muffin":"مافن الفانيلا",
 "Kinder Cookies":"كوكيز كيندر","Milk Chocolate Cookies":"كوكيز شوكولاتة الحليب","White Chocolate Cookies":"كوكيز الشوكولاتة البيضاء","Dark Chocolate Cookies":"كوكيز الشوكولاتة الداكنة",
 "Classic Cinnamon Roll":"رول القرفة الكلاسيكي","Kinder Roll":"رول كيندر","Caramel Roll":"رول الكراميل","Pecan Roll":"رول البيكان",
 "All":"الكل","Croissants":"الكرواسون","Muffins":"المافن","Cookies":"الكوكيز","Rolls":"الرولز",
};
export const arabicDescriptions:Record<string,string>={
 "Plain Croissant":"كرواسون ذهبي بطبقات زبدية هشة وقلب طري.",
 "Zaatar Croissant":"طبقات هشة من الكرواسون مع نكهة الزعتر الغنية.",
 "Cheese Croissant":"كرواسون زبدي محشو بالجبن اللذيذ.",
 "Chocolate Croissant":"كرواسون هش محشو بالشوكولاتة الناعمة.",
 "Almond Croissant":"كرواسون ذهبي مع اللوز المحمص وحشوة لوز طرية.",
 "Pizza Croissant":"كرواسون ذهبي مع الطماطم والجبن الذائب والأعشاب.",
 "Cocoa Muffin":"مافن كاكاو طري غني بقطع الشوكولاتة.",
 "Berry Muffin":"مافن طري بحبات التوت ونكهة متوازنة.",
 "Red Velvet Muffin":"مافن ريد فيلفيت طري بلمسة كاكاو وتزيين كريمي.",
 "Vanilla Muffin":"مافن فانيلا ذهبي بقلب خفيف وطري.",
 "Kinder Cookies":"كوكيز طري غني بالشوكولاتة وحشوة كيندر الكريمية.",
 "Milk Chocolate Cookies":"كوكيز طري غني بقطع شوكولاتة الحليب.",
 "White Chocolate Cookies":"كوكيز طازج بقطع الشوكولاتة البيضاء الكريمية.",
 "Dark Chocolate Cookies":"كوكيز كاكاو غني بقطع الشوكولاتة الداكنة.",
 "Classic Cinnamon Roll":"رول طري بلفائف القرفة وصوص الفانيلا.",
 "Kinder Roll":"رول طري مع شوكولاتة الحليب وقطع كيندر.",
 "Caramel Roll":"رول زبدي طري مغطى بصوص الكراميل الغني.",
 "Pecan Roll":"رول طري بالكراميل وكمية سخية من البيكان المحمص.",
};
