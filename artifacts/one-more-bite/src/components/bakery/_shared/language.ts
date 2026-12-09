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
 "All":"الكل","Croissants":"الكرواسون","Muffins":"المافن","Cookies":"الكوكيز","Rolls":"الرولز",
};
