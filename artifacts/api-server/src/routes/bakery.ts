import {Router,type IRouter,type Request,type Response,type NextFunction} from "express";
import {clerkClient,getAuth} from "@clerk/express";
import {rateLimit,ipKeyGenerator} from "express-rate-limit";
import {and,eq,desc,count} from "drizzle-orm";
import {db,bakeryCustomers,bakeryOrders,bakeryProducts} from "@workspace/db";
import {SaveBakeryProfileBody,GetBakeryProfileResponse,SaveBakeryProfileResponse,CreateBakeryOrderBody,CreateBakeryOrderResponse,ListBakeryOrdersResponse,ListBakeryProductsResponse} from "@workspace/api-zod";
import {priceBakeryOrder} from "../lib/bakery-pricing";

const router:IRouter=Router();
type Customer=typeof bakeryCustomers.$inferSelect;
type Order=typeof bakeryOrders.$inferSelect;
router.use("/bakery",rateLimit({windowMs:60_000,limit:90,keyGenerator:req=>getAuth(req).userId??ipKeyGenerator(req.ip||"unknown"),standardHeaders:"draft-8",legacyHeaders:false,message:{error:"Too many requests. Please try again shortly."}}));
router.use("/bakery",(req:Request,res:Response,next:NextFunction)=>{
 res.setHeader("Cache-Control","private, no-store");
 if(req.method==="POST"||req.method==="PUT"){
  const origin=req.get("origin");
  const hosts=[req.get("host"),req.get("x-forwarded-host")?.split(",")[0].trim()].filter(Boolean);
  if(origin&&!hosts.some(host=>{try{return new URL(origin).host===host}catch{return false}})){res.status(403).json({error:"Request origin not allowed."});return}
 }
 next();
});
router.get("/bakery/products",async(_req,res):Promise<void>=>{
 const rows=await db.select().from(bakeryProducts).where(eq(bakeryProducts.isActive,true)).orderBy(bakeryProducts.sortOrder);
 res.setHeader("Cache-Control","public, max-age=60, stale-while-revalidate=300");
 res.json(ListBakeryProductsResponse.parse(rows.map(product=>({
  slug:product.slug,
  name:product.nameEn,
  nameAr:product.nameAr,
  description:product.descriptionEn,
  descriptionAr:product.descriptionAr,
  category:product.categoryEn,
  categoryAr:product.categoryAr,
  image:product.imagePath,
  price:product.priceFils/1000,
  quantityOptions:product.quantityOptions,
  isFeatured:product.isFeatured,
  featuredOrder:product.featuredOrder,
 }))));
});
router.use("/bakery",async(req:Request,res:Response,next:NextFunction):Promise<void>=>{
 const id=getAuth(req).userId;
 if(!id){res.status(401).json({error:"Please sign in to access your account."});return}
 try{
  const user=await clerkClient.users.getUser(id);
  const email=user.emailAddresses.find(value=>value.id===user.primaryEmailAddressId);
  if(!email||email.verification?.status!=="verified"){res.status(403).json({error:"Please verify your email before continuing."});return}
  const [customer]=await db.insert(bakeryCustomers).values({id,email:email.emailAddress,name:[user.firstName,user.lastName].filter(Boolean).join(" ")}).onConflictDoUpdate({target:bakeryCustomers.id,set:{email:email.emailAddress}}).returning();
  res.locals.customer=customer;
  next();
 }catch{
  req.log.error("Customer account lookup failed");
  res.status(503).json({error:"Account service is temporarily unavailable. Please try again."});
 }
});
const profileResponse=(customer:Customer,firstOrder:boolean)=>({id:customer.id,email:customer.email,name:customer.name,phone:customer.phone,district:customer.district,area:customer.area,address:customer.address,notes:customer.notes,firstOrder});
const orderResponse=(order:Order)=>({id:order.id,status:order.status,createdAt:order.createdAt.toISOString(),updatedAt:order.updatedAt.toISOString(),fulfilment:order.fulfilment,paymentStatus:order.paymentStatus,items:order.items,subtotal:order.subtotalFils/1000,discount:order.discountFils/1000,deliveryFee:order.deliveryFils/1000,total:order.totalFils/1000});
async function isFirstOrder(id:string){const [row]=await db.select({value:count()}).from(bakeryOrders).where(eq(bakeryOrders.customerId,id));return row.value===0}
function validProfile(profile:{name:string;phone:string}){return !!profile.name.trim()&&/^[+\d ()-]+$/.test(profile.phone)&&profile.phone.replace(/\D/g,"").length>=8&&profile.phone.replace(/\D/g,"").length<=15}
router.get("/bakery/profile",async(_req,res):Promise<void>=>{
 const customer=res.locals.customer as Customer;
 res.json(GetBakeryProfileResponse.parse(profileResponse(customer,await isFirstOrder(customer.id))));
});
router.put("/bakery/profile",async(req,res):Promise<void>=>{
 const parsed=SaveBakeryProfileBody.safeParse(req.body);
 if(!parsed.success||!validProfile(parsed.data)){res.status(400).json({error:"Enter your name and a valid phone number."});return}
 const customer=res.locals.customer as Customer;
 const [saved]=await db.update(bakeryCustomers).set(parsed.data).where(eq(bakeryCustomers.id,customer.id)).returning();
 res.json(SaveBakeryProfileResponse.parse(profileResponse(saved,await isFirstOrder(customer.id))));
});
router.get("/bakery/orders",async(_req,res):Promise<void>=>{
 const customer=res.locals.customer as Customer;
 const orders=await db.select().from(bakeryOrders).where(eq(bakeryOrders.customerId,customer.id)).orderBy(desc(bakeryOrders.createdAt));
 res.json(ListBakeryOrdersResponse.parse(orders.map(orderResponse)));
});
router.post("/bakery/orders",async(req,res):Promise<void>=>{
 const parsed=CreateBakeryOrderBody.safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:"Check your order details and try again."});return}
 const input=parsed.data;
 if(!validProfile(input.profile)){res.status(400).json({error:"Enter your name and a valid phone number."});return}
 if(input.fulfilment==="Delivery"&&(!input.profile.district.trim()||!input.profile.area.trim()||!input.profile.address.trim())){res.status(400).json({error:"Enter your delivery district, area and address."});return}
 const customer=res.locals.customer as Customer;
 try{
  const order=await db.transaction(async tx=>{
   // Serialise first-order eligibility and duplicate requests for this customer.
   await tx.select({id:bakeryCustomers.id}).from(bakeryCustomers).where(eq(bakeryCustomers.id,customer.id)).for("update");
   const [existing]=await tx.select().from(bakeryOrders).where(and(eq(bakeryOrders.customerId,customer.id),eq(bakeryOrders.requestId,input.requestId)));
   if(existing)return existing;
   const [previous]=await tx.select({value:count()}).from(bakeryOrders).where(eq(bakeryOrders.customerId,customer.id));
   const catalogRows=await tx.select({name:bakeryProducts.nameEn,priceFils:bakeryProducts.priceFils,image:bakeryProducts.imagePath}).from(bakeryProducts).where(eq(bakeryProducts.isActive,true));
   const catalog=Object.fromEntries(catalogRows.map(product=>[product.name,{priceFils:product.priceFils,image:product.image}]));
   const pricing=priceBakeryOrder(input,previous.value===0,catalog);
   await tx.update(bakeryCustomers).set(input.profile).where(eq(bakeryCustomers.id,customer.id));
   const [created]=await tx.insert(bakeryOrders).values({...pricing,customerId:customer.id,requestId:input.requestId,fulfilment:input.fulfilment,paymentStatus:input.payment==="simulated_online"?"simulated_paid":input.fulfilment==="Delivery"?"pay_on_delivery":"pay_on_pickup",deliveryDetails:input.profile}).returning();
   return created;
  });
  res.status(201).json(CreateBakeryOrderResponse.parse(orderResponse(order)));
 }catch(error){
  if(error instanceof Error&&["Invalid product or quantity.","Promotion code not recognised.","WELCOME10 is available on your first order only."].includes(error.message)){res.status(400).json({error:error.message});return}
  req.log.error("Order creation failed");
  res.status(503).json({error:"Your order could not be saved. Please try again."});
 }
});
export default router;
