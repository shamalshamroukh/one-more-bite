import { useEffect, useState, type ReactNode } from "react";
import { Heart, ShoppingBag } from "lucide-react";
import "./../_group.css";

export type Product={name:string;category:string;price:number;image:string;desc:string};
export const products:Product[]=[
 {name:"Plain Croissant",category:"Croissants",price:1.25,image:"plain-croissant.webp",desc:"A delicate, deeply golden croissant with crisp, buttery layers and a soft honeycomb centre."},
 {name:"Zaatar Croissant",category:"Croissants",price:1.5,image:"zaatar-croissant.webp",desc:"Flaky pastry meets fragrant zaatar: a savory little twist on a bakery classic."},
 {name:"Cheese Croissant",category:"Croissants",price:1.65,image:"cheese-croissant.webp",desc:"Warm, buttery folds wrapped around a generous savoury cheese filling."},
 {name:"Chocolate Croissant",category:"Croissants",price:1.75,image:"chocolate-croissant.webp",desc:"Laminated pastry with a mellow ribbon of chocolate tucked inside."},
 {name:"Almond Croissant",category:"Croissants",price:1.85,image:"almond-croissant.webp",desc:"Golden pastry finished with toasted almonds and a soft almond centre."},
 {name:"Cocoa Muffin",category:"Muffins",price:1.25,image:"cocoa-muffin.webp",desc:"A tender cocoa muffin with generous chocolate pieces in every bite."},
 {name:"Berry Muffin",category:"Muffins",price:1.35,image:"berry-muffin.webp",desc:"Soft, gently sweet muffin studded with bright berry pockets."},
 {name:"Kinder Cookies",category:"Cookies",price:1.5,image:"kinder-cookie.webp",desc:"Thick, soft-baked cookies with chocolate chunks and a creamy centre."},
 {name:"Milk Chocolate Cookies",category:"Cookies",price:1.35,image:"milk-chocolate-cookie.webp",desc:"A generous, chewy cookie loaded with milk chocolate pieces."},
 {name:"White Chocolate Cookies",category:"Cookies",price:1.4,image:"white-chocolate-cookie.webp",desc:"A soft-baked cookie with creamy white chocolate in every corner."},
 {name:"Dark Chocolate Cookies",category:"Cookies",price:1.45,image:"dark-chocolate-cookie.webp",desc:"Rich cocoa and dark chocolate for a beautifully bittersweet bite."},
 {name:"Classic Cinnamon Roll",category:"Rolls",price:1.75,image:"classic-cinnamon-roll.webp",desc:"Pillowy swirls, warm cinnamon and a glossy vanilla glaze."},
 {name:"Red Velvet Muffin",category:"Muffins",price:1.5,image:"red-velvet-muffin.webp",desc:"A soft red velvet muffin with a delicate cocoa flavour and a creamy finishing drizzle."},
 {name:"Vanilla Muffin",category:"Muffins",price:1.25,image:"vanilla-muffin.webp",desc:"A golden, fluffy vanilla muffin with a tender centre and a lightly crisp top."},
 {name:"Kinder Roll",category:"Rolls",price:2,image:"kinder-roll.webp",desc:"Soft pastry swirls topped with milk chocolate, creamy Kinder pieces and a chocolate drizzle."},
 {name:"Caramel Roll",category:"Rolls",price:1.95,image:"caramel-roll.webp",desc:"A soft, buttery roll coated in a rich, glossy caramel glaze."},
 {name:"Pecan Roll",category:"Rolls",price:2.1,image:"pecan-roll.webp",desc:"Warm pastry swirls finished with caramel and a generous scattering of toasted pecans."},
 {name:"Pizza Croissant",category:"Croissants",price:1.85,image:"pizza-croissant.webp",desc:"Flaky, golden croissant pastry with tomato, melted cheese and a sprinkle of herbs."},
];
export const img=(file:string)=>`/__mockup/images/${file}`;
export const money=(v:number)=>`KWD ${v.toFixed(3)}`;
export const categories=["All","Croissants","Muffins","Cookies","Rolls"];
export function readCart():Record<string,number>{try{return JSON.parse(localStorage.getItem("omb-cart")||'{"Kinder Cookies":2,"Classic Cinnamon Roll":1}') as Record<string,number>}catch{return {}}}
export function saveCart(cart:Record<string,number>){localStorage.setItem("omb-cart",JSON.stringify(cart));window.dispatchEvent(new Event("omb-cart"))}
export function addCart(name:string,qty=1){const c=readCart();c[name]=(c[name]||0)+qty;saveCart(c)}
export function Logo(){return <a href="/__mockup/preview/one-more-bite/Home" aria-label="One More Bite home"><img className="omb-logo" src={img("omb-logo.webp")} alt="ONE MORE BITE, baked with love"/></a>}
export function Header({tagline="One bite is never enough!",homeBrand}:{tagline?:string;homeBrand?:ReactNode}){
 const [cart,setCart]=useState(readCart);
 useEffect(()=>{const update=()=>setCart(readCart());window.addEventListener("omb-cart",update);return()=>window.removeEventListener("omb-cart",update)},[]);
 const count=Object.values(cart).reduce((a,b)=>a+b,0);
 const page=window.location.pathname.split("/").pop()||"Home";
 const links=[["Home","Home"],["Shop","Shop"],["About","Our story"],["Contact","Contact"]];
 const navLinks=links.map(([route,label])=><a key={route} href={`/__mockup/preview/one-more-bite/${route}`} aria-current={page===route||(route==="Shop"&&page==="Product")||(route==="Home"&&page==="HomeNewLogo")?"page":undefined}>{label}</a>);
 return <><div className="omb-topline">{tagline}</div><header className="omb-nav">{homeBrand}<nav className="omb-links" aria-label="Main navigation">{navLinks}</nav><div className="omb-actions">{homeBrand?<a className="omb-iconbtn" aria-label="View favourites section" title="Favourites" href="#favourites"><Heart size={23} strokeWidth={1.8}/></a>:<a className="omb-nav-plain" href="/__mockup/preview/one-more-bite/Shop">Find your favourite</a>}<a className="omb-iconbtn" aria-label="Open sample cart" href="/__mockup/preview/one-more-bite/Cart"><ShoppingBag size={21} strokeWidth={1.7}/><span className="omb-cart-count">{count}</span></a></div></header><nav className="omb-mobile-links" aria-label="Mobile navigation">{navLinks}</nav></>
}
export function Footer(){return <footer className="omb-footer"><div className="omb-wrap"><div className="omb-footer-grid"><div><Logo/><p>A little joy, folded, swirled and baked fresh in Kuwait.<br/>One bite is never enough.</p></div><div><h3>Explore</h3><a href="/__mockup/preview/one-more-bite/Shop">Shop all</a><a href="/__mockup/preview/one-more-bite/About">Our story</a><a href="/__mockup/preview/one-more-bite/Brand">Brand notes</a></div><div><h3>Find us</h3><a href="/__mockup/preview/one-more-bite/Contact">Get in touch</a><a href="/__mockup/preview/one-more-bite/Contact">Instagram · preview</a><a href="/__mockup/preview/one-more-bite/Contact">WhatsApp · placeholder</a></div><div><h3>Fresh notes</h3><p>Good things are best shared. This is a design preview; channels shown are placeholders.</p></div></div><div className="omb-legal"><span>© ONE MORE BITE · Design concept</span><span>Sample prices shown in KWD · No orders are sent</span></div></div></footer>}
export function Shell({children,className="",tagline,homeBrand}:{children:ReactNode;className?:string;tagline?:string;homeBrand?:ReactNode}){return <div className={`omb ${className}`}><Header tagline={tagline} homeBrand={homeBrand}/>{children}{homeBrand&&<div className="omb-home-footer-brand">{homeBrand}</div>}<Footer/></div>}
export function PageHead({tag,title,copy}:{tag:string;title:string;copy:string}){return <div className="omb-pagehead omb-wrap"><div className="omb-eyebrow">{tag}</div><h1>{title}</h1><p>{copy}</p></div>}
export function ProductCard({product,onAdd}:{product:Product;onAdd:(name:string)=>void}){const [liked,setLiked]=useState(false);const href=`/__mockup/preview/one-more-bite/Product?product=${encodeURIComponent(product.name)}`;return <article><a className="omb-photo-card" href={href}><img src={img(product.image)} alt={product.name}/></a><button className={`omb-heart ${liked?"active":""}`} aria-label={liked?"Remove from favourites":"Add to favourites"} onClick={()=>setLiked(!liked)}>{liked?"♥":"♡"}</button><div className="omb-product-title"><h3>{product.name}</h3><span className="omb-price">{money(product.price)}</span></div><div className="omb-product-actions"><button className="omb-btn small" onClick={()=>onAdd(product.name)}>Add to bag</button><a className="omb-btn small outline" href={href}>Details</a></div></article>}
export function ProductGrid({items=products}:{items?:Product[]}){const [notice,setNotice]=useState("");const add=(n:string)=>{addCart(n);setNotice(`${n} added to sample bag`);window.setTimeout(()=>setNotice(""),1800)};return <><div className="omb-grid">{items.map((p)=><ProductCard key={p.name} product={p} onAdd={add}/>)}</div>{notice&&<div className="omb-toast" role="status">{notice} · preview only</div>}</>}
export function PriceRows({cart,delivery=true}:{cart:Record<string,number>;delivery?:boolean}){const subtotal=Object.entries(cart).reduce((sum,[name,q])=>sum+(products.find(p=>p.name===name)?.price||0)*q,0);const deliveryFee=delivery?1:0;return <><div className="omb-total"><span>Subtotal</span><span>{money(subtotal)}</span></div><div className="omb-total"><span>{delivery?"Delivery estimate":"Pickup"}</span><span>{delivery?money(deliveryFee):"No fee"}</span></div><div className="omb-total"><span>Total · sample</span><span>{money(subtotal+deliveryFee)}</span></div></>}
