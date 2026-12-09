export type BakeryPriceEntry={priceFils:number;image:string};
export function priceBakeryOrder(input:{items:{name:string;quantity:number}[];fulfilment:string;promotionCode?:string},firstOrder:boolean,catalog:Record<string,BakeryPriceEntry>){
 const names=new Set<string>();
 const items=input.items.map(({name,quantity})=>{
  const product=catalog[name];
  if(!product||!Object.hasOwn(catalog,name)||!Number.isInteger(quantity)||quantity<1||quantity>100||names.has(name))throw new Error("Invalid product or quantity.");
  names.add(name);
  return {name,quantity,price:product.priceFils/1000,image:product.image};
 });
 const subtotalFils=items.reduce((sum,item)=>sum+catalog[item.name].priceFils*item.quantity,0);
 const code=input.promotionCode?.trim().toUpperCase()||"";
 if(code&&code!=="WELCOME10")throw new Error("Promotion code not recognised.");
 if(code&&!firstOrder)throw new Error("WELCOME10 is available on your first order only.");
 const discountFils=code?Math.round(subtotalFils*.1):0;
 const deliveryFils=input.fulfilment==="Delivery"&&!code?1000:0;
 return {items,subtotalFils,discountFils,deliveryFils,totalFils:subtotalFils-discountFils+deliveryFils};
}
