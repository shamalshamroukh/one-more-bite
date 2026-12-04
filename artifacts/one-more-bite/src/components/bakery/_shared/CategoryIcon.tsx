import {img} from "./data";
const categoryImages:Record<string,string>={
 Croissants:"croissants",
 Muffins:"muffins",
 Cookies:"cookies",
 Rolls:"rolls",
};

export function CategoryIcon({category}:{category:string}){
 return <img src={img(`category-${categoryImages[category]}-clear.png`)} alt="" aria-hidden="true"/>;
}
