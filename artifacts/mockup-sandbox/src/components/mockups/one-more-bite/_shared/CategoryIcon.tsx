import {Croissant,Cookie} from "lucide-react";

export function CategoryIcon({category}:{category:string}){
 if(category==="Croissants")return <Croissant aria-hidden="true" strokeWidth={1.35}/>;
 if(category==="Cookies")return <Cookie aria-hidden="true" strokeWidth={1.35}/>;
 return <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  {category==="Muffins"?<>
   <path d="M22 40h36l-6 27H28L22 40Z" fill="#e9bd6640"/>
   <path d="M22 40c-15-5-10-22 2-23 3-15 25-15 29 0 14-1 20 18 5 23M32 47l2 13m14-13-2 13M29 25h.1M43 19h.1M51 30h.1"/>
  </>:<>
   <path d="M12 43v11c0 12 56 12 56 0V43" fill="#e9bd6640"/>
   <ellipse cx="40" cy="38" rx="28" ry="21"/>
   <path d="M58 34c-2-13-32-16-36-1-6 21 36 22 33 6-2-11-26-11-25 0 1 6 17 7 16 0M15 52c13 8 36 9 51 0"/>
  </>}
 </svg>
}
