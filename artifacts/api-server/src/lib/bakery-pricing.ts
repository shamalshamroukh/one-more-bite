export const bakeryCatalog:Record<string,{priceFils:number;image:string}>={
 "Plain Croissant":{priceFils:1250,image:"plain-croissant.webp"},
 "Zaatar Croissant":{priceFils:1500,image:"zaatar-croissant.webp"},
 "Cheese Croissant":{priceFils:1650,image:"cheese-croissant.webp"},
 "Chocolate Croissant":{priceFils:1750,image:"chocolate-croissant.webp"},
 "Almond Croissant":{priceFils:1850,image:"almond-croissant.webp"},
 "Cocoa Muffin":{priceFils:1250,image:"cocoa-muffin.webp"},
 "Berry Muffin":{priceFils:1350,image:"berry-muffin.webp"},
 "Kinder Cookies":{priceFils:1500,image:"kinder-cookie.webp"},
 "Milk Chocolate Cookies":{priceFils:1350,image:"milk-chocolate-cookie.webp"},
 "White Chocolate Cookies":{priceFils:1400,image:"white-chocolate-cookie.webp"},
 "Dark Chocolate Cookies":{priceFils:1450,image:"dark-chocolate-cookie.webp"},
 "Classic Cinnamon Roll":{priceFils:1750,image:"classic-cinnamon-roll.webp"},
 "Red Velvet Muffin":{priceFils:1500,image:"red-velvet-muffin.webp"},
 "Vanilla Muffin":{priceFils:1250,image:"vanilla-muffin.webp"},
 "Kinder Roll":{priceFils:2000,image:"kinder-roll.webp"},
 "Caramel Roll":{priceFils:1950,image:"caramel-roll.webp"},
 "Pecan Roll":{priceFils:2100,image:"pecan-roll.webp"},
 "Pizza Croissant":{priceFils:1850,image:"pizza-croissant.webp"},
};
export function priceBakeryOrder(input:{items:{name:string;quantity:number}[];fulfilment:string;promotionCode?:string},firstOrder:boolean){
 const names=new Set<string>();
 const items=input.items.map(({name,quantity})=>{
  const product=bakeryCatalog[name];
  if(!product||!Object.hasOwn(bakeryCatalog,name)||!Number.isInteger(quantity)||quantity<1||quantity>100||names.has(name))throw new Error("Invalid product or quantity.");
  names.add(name);
  return {name,quantity,price:product.priceFils/1000,image:product.image};
 });
 const subtotalFils=items.reduce((sum,item)=>sum+bakeryCatalog[item.name].priceFils*item.quantity,0);
 const code=input.promotionCode?.trim().toUpperCase()||"";
 if(code&&code!=="WELCOME10")throw new Error("Promotion code not recognised.");
 if(code&&!firstOrder)throw new Error("WELCOME10 is available on your first order only.");
 const discountFils=code?Math.round(subtotalFils*.1):0;
 const deliveryFils=input.fulfilment==="Delivery"&&!code?1000:0;
 return {items,subtotalFils,discountFils,deliveryFils,totalFils:subtotalFils-discountFils+deliveryFils};
}
