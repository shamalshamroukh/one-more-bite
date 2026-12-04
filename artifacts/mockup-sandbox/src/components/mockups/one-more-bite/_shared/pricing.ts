export const FIRST_ORDER_CODE="WELCOME10";
export function calculateOrderTotals(subtotal:number,delivery:boolean,firstOrderOffer:boolean){
 const round=(value:number)=>Math.round(value*1000)/1000;
 const discount=firstOrderOffer?round(subtotal*.1):0;
 const deliveryFee=delivery&&subtotal>0&&!firstOrderOffer?1:0;
 return {subtotal,discount,deliveryFee,total:round(subtotal-discount+deliveryFee)};
}
