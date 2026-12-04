export type Product={name:string;category:string;price:number;image:string;desc:string};
export const products:Product[]=[
 {name:"Plain Croissant",category:"Croissants",price:1.25,image:"plain-croissant.webp",desc:"Golden croissant with crisp, buttery layers and a soft centre."},
 {name:"Zaatar Croissant",category:"Croissants",price:1.5,image:"zaatar-croissant.webp",desc:"Flaky croissant pastry finished with fragrant zaatar."},
 {name:"Cheese Croissant",category:"Croissants",price:1.65,image:"cheese-croissant.webp",desc:"Buttery croissant filled with savoury cheese."},
 {name:"Chocolate Croissant",category:"Croissants",price:1.75,image:"chocolate-croissant.webp",desc:"Crisp croissant pastry with a smooth chocolate filling."},
 {name:"Almond Croissant",category:"Croissants",price:1.85,image:"almond-croissant.webp",desc:"Golden pastry with toasted almonds and a soft almond centre."},
 {name:"Cocoa Muffin",category:"Muffins",price:1.25,image:"cocoa-muffin.webp",desc:"Soft cocoa muffin with generous chocolate pieces."},
 {name:"Berry Muffin",category:"Muffins",price:1.35,image:"berry-muffin.webp",desc:"Tender muffin baked with bright, juicy berries."},
 {name:"Kinder Cookies",category:"Cookies",price:1.5,image:"kinder-cookie.webp",desc:"Soft-baked cookies with chocolate chunks and a creamy Kinder centre."},
 {name:"Milk Chocolate Cookies",category:"Cookies",price:1.35,image:"milk-chocolate-cookie.webp",desc:"Chewy cookies filled with milk chocolate pieces."},
 {name:"White Chocolate Cookies",category:"Cookies",price:1.4,image:"white-chocolate-cookie.webp",desc:"Soft-baked cookies with creamy white chocolate."},
 {name:"Dark Chocolate Cookies",category:"Cookies",price:1.45,image:"dark-chocolate-cookie.webp",desc:"Rich cocoa cookies with dark chocolate pieces."},
 {name:"Classic Cinnamon Roll",category:"Rolls",price:1.75,image:"classic-cinnamon-roll.webp",desc:"Soft cinnamon swirls finished with vanilla glaze."},
 {name:"Red Velvet Muffin",category:"Muffins",price:1.5,image:"red-velvet-muffin.webp",desc:"Soft red velvet muffin with a delicate cocoa flavour and a creamy drizzle."},
 {name:"Vanilla Muffin",category:"Muffins",price:1.25,image:"vanilla-muffin.webp",desc:"Golden vanilla muffin with a light, tender centre."},
 {name:"Kinder Roll",category:"Rolls",price:2,image:"kinder-roll.webp",desc:"Soft pastry swirls topped with milk chocolate and creamy Kinder pieces."},
 {name:"Caramel Roll",category:"Rolls",price:1.95,image:"caramel-roll.webp",desc:"Buttery pastry roll coated in a rich caramel glaze."},
 {name:"Pecan Roll",category:"Rolls",price:2.1,image:"pecan-roll.webp",desc:"Soft pastry swirls with caramel and toasted pecans."},
 {name:"Pizza Croissant",category:"Croissants",price:1.85,image:"pizza-croissant.webp",desc:"Golden croissant with tomato, melted cheese and herbs."},
];
export const categories=["All","Croissants","Muffins","Cookies","Rolls"];
export const appPath=(path:string)=>`${import.meta.env.BASE_URL.replace(/\/$/,"")}${path.startsWith("/")?path:`/${path}`}`;
export const img=(file:string)=>appPath(`/images/${file}`);
export const money=(v:number)=>`KWD ${v.toFixed(3)}`;
export function readCart():Record<string,number>{try{
 const value:unknown=JSON.parse(localStorage.getItem("omb-cart")||"{}");
 if(!value||typeof value!=="object"||Array.isArray(value))return {};
 return Object.fromEntries(Object.entries(value).filter(([name,quantity])=>products.some(product=>product.name===name)&&typeof quantity==="number"&&Number.isInteger(quantity)&&quantity>0&&quantity<=100));
}catch{return {}}}
export function saveCart(cart:Record<string,number>){localStorage.setItem("omb-cart",JSON.stringify(cart));window.dispatchEvent(new Event("omb-cart"))}
export function addCart(name:string,qty=1){const cart=readCart();const quantity=(cart[name]||0)+qty;if(quantity>100)return false;cart[name]=quantity;saveCart(cart);return true}
