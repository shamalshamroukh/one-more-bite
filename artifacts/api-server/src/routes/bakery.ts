import {Router,type IRouter,type Request,type Response,type NextFunction} from "express";
import {rateLimit,ipKeyGenerator} from "express-rate-limit";
import {and,eq,desc,count,isNull,sql} from "drizzle-orm";
import {db,bakeryCustomers,bakeryOrders,bakeryProducts,bakeryFavorites} from "@workspace/db";
import {SaveBakeryProfileBody,GetBakeryProfileResponse,SaveBakeryProfileResponse,CreateBakeryOrderBody,CreateBakeryOrderResponse,ListBakeryOrdersResponse,ListBakeryProductsResponse,AddBakeryFavoriteBody,AddBakeryFavoriteResponse,ListBakeryFavoritesResponse,RemoveBakeryFavoriteParams} from "@workspace/api-zod";
import {priceBakeryOrder} from "../lib/bakery-pricing";
import {isConfiguredFrontendOrigin} from "../lib/allowed-origins";

const router:IRouter=Router();
type Customer=typeof bakeryCustomers.$inferSelect;
type Order=typeof bakeryOrders.$inferSelect;
type AuthUser={id:string;email?:string|null;email_confirmed_at?:string|null;confirmed_at?:string|null;user_metadata?:Record<string,unknown>};
const supabaseUrl=process.env.VITE_SUPABASE_URL;
const supabasePublishableKey=process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
router.use("/bakery",rateLimit({windowMs:60_000,limit:90,keyGenerator:req=>ipKeyGenerator(req.ip||"unknown"),standardHeaders:"draft-8",legacyHeaders:false,message:{error:"Too many requests. Please try again shortly."}}));
router.use("/bakery",(req:Request,res:Response,next:NextFunction)=>{
 res.setHeader("Cache-Control","private, no-store");
 if(req.method==="POST"||req.method==="PUT"){
  const origin=req.get("origin");
  const hosts=[req.get("host"),req.get("x-forwarded-host")?.split(",")[0].trim()].filter(Boolean);
   if(origin){
    let allowed=isConfiguredFrontendOrigin(origin);
    if(!allowed){
     try{const originHost=new URL(origin).host.toLowerCase();allowed=hosts.some(host=>host?.toLowerCase()===originHost)}catch{allowed=false}
    }
    if(!allowed){res.status(403).json({error:"Request origin not allowed."});return}
   }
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
async function linkVerifiedCustomer(user:AuthUser):Promise<Customer>{
 const email=user.email;
 if(!email)throw new Error("A verified email address is required.");
 return db.transaction(async tx=>{
  const [alreadyLinked]=await tx.select().from(bakeryCustomers).where(eq(bakeryCustomers.userId,user.id)).for("update");
  if(alreadyLinked)return alreadyLinked;
  const matches=await tx.select().from(bakeryCustomers).where(sql`lower(${bakeryCustomers.email}) = lower(${email})`).for("update");
  if(matches.length>1)throw new Error("This email matches more than one legacy profile. Please contact the bakery to link the account safely.");
  const match=matches[0];
  if(match){
   if(match.userId&&match.userId!==user.id)throw new Error("This customer profile is already linked to another account.");
   const [conflictingOrder]=await tx.select({id:bakeryOrders.id}).from(bakeryOrders).where(and(eq(bakeryOrders.customerId,match.id),sql`${bakeryOrders.userId} IS NOT NULL AND ${bakeryOrders.userId} <> ${user.id}`)).limit(1);
   if(conflictingOrder)throw new Error("This profile has order history linked to another account.");
   const [customer]=await tx.update(bakeryCustomers).set({userId:user.id}).where(eq(bakeryCustomers.id,match.id)).returning();
   await tx.update(bakeryOrders).set({userId:user.id}).where(and(eq(bakeryOrders.customerId,customer.id),isNull(bakeryOrders.userId)));
   return customer;
  }
  const metadataName=user.user_metadata?.full_name;
  const [created]=await tx.insert(bakeryCustomers).values({
   id:user.id,
   userId:user.id,
   email,
   name:typeof metadataName==="string"?metadataName.slice(0,100):"",
  }).onConflictDoNothing({target:bakeryCustomers.id}).returning();
  if(created)return created;
  const [retried]=await tx.select().from(bakeryCustomers).where(eq(bakeryCustomers.userId,user.id)).for("update");
  if(retried)return retried;
  throw new Error("Could not safely link this customer account.");
 });
}
router.use("/bakery",async(req:Request,res:Response,next:NextFunction):Promise<void>=>{
 const token=req.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
 if(!token){res.status(401).json({error:"Please sign in to access your account."});return}
 if(!supabaseUrl||!supabasePublishableKey){req.log.error("Supabase Auth is not configured");res.status(503).json({error:"Account service is temporarily unavailable. Please try again."});return}
 try{
  const verification=await fetch(`${supabaseUrl.replace(/\/+$/,"")}/auth/v1/user`,{headers:{apikey:supabasePublishableKey,authorization:`Bearer ${token}`}});
  if(!verification.ok){res.status(401).json({error:"Your session is invalid or expired. Please sign in again."});return}
  const user=await verification.json() as AuthUser;
  if(!user.id||!user.email||!(user.email_confirmed_at||user.confirmed_at)){res.status(403).json({error:"Please verify your email before continuing."});return}
  const customer=await linkVerifiedCustomer(user);
  res.locals.authUser=user;
  res.locals.customer=customer;
  next();
 }catch(error){
  if(error instanceof Error&&error.message.startsWith("This ")){res.status(409).json({error:error.message});return}
  req.log.error("Supabase customer authentication failed");
  res.status(503).json({error:"Account service is temporarily unavailable. Please try again."});
 }
});
const profileResponse=(customer:Customer,firstOrder:boolean)=>({id:customer.id,email:customer.email,name:customer.name,phone:customer.phone,district:customer.district,area:customer.area,address:customer.address,notes:customer.notes,firstOrder});
const orderResponse=(order:Order)=>({id:order.id,status:order.status,createdAt:order.createdAt.toISOString(),updatedAt:order.updatedAt.toISOString(),fulfilment:order.fulfilment,paymentStatus:order.paymentStatus,items:order.items,subtotal:order.subtotalFils/1000,discount:order.discountFils/1000,deliveryFee:order.deliveryFils/1000,total:order.totalFils/1000});
async function isFirstOrder(userId:string){const [row]=await db.select({value:count()}).from(bakeryOrders).where(eq(bakeryOrders.userId,userId));return row.value===0}
function validProfile(profile:{name:string;phone:string}){return !!profile.name.trim()&&/^[+\d ()-]+$/.test(profile.phone)&&profile.phone.replace(/\D/g,"").length>=8&&profile.phone.replace(/\D/g,"").length<=15}
router.get("/bakery/favorites",async(_req,res):Promise<void>=>{
 const user=res.locals.authUser as AuthUser;
 const favorites=await db.select().from(bakeryFavorites).where(eq(bakeryFavorites.userId,user.id)).orderBy(desc(bakeryFavorites.createdAt));
 res.json(ListBakeryFavoritesResponse.parse(favorites.map(favorite=>({productSlug:favorite.productSlug,createdAt:favorite.createdAt.toISOString()}))));
});
router.post("/bakery/favorites",async(req,res):Promise<void>=>{
 const parsed=AddBakeryFavoriteBody.safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:"Choose a valid bakery product."});return}
 const user=res.locals.authUser as AuthUser;
 const [product]=await db.select({slug:bakeryProducts.slug}).from(bakeryProducts).where(and(eq(bakeryProducts.slug,parsed.data.productSlug),eq(bakeryProducts.isActive,true)));
 if(!product){res.status(404).json({error:"This bakery product is not available."});return}
 const [inserted]=await db.insert(bakeryFavorites).values({userId:user.id,productSlug:product.slug}).onConflictDoNothing().returning();
 const favorite=inserted??(await db.select().from(bakeryFavorites).where(and(eq(bakeryFavorites.userId,user.id),eq(bakeryFavorites.productSlug,product.slug))))[0];
 if(!favorite){res.status(503).json({error:"Your favorite could not be saved. Please try again."});return}
 res.status(201).json(AddBakeryFavoriteResponse.parse({productSlug:favorite.productSlug,createdAt:favorite.createdAt.toISOString()}));
});
router.delete("/bakery/favorites/:productSlug",async(req,res):Promise<void>=>{
 const params=RemoveBakeryFavoriteParams.safeParse(req.params);
 if(!params.success){res.status(400).json({error:"Choose a valid bakery product."});return}
 const user=res.locals.authUser as AuthUser;
 await db.delete(bakeryFavorites).where(and(eq(bakeryFavorites.userId,user.id),eq(bakeryFavorites.productSlug,params.data.productSlug)));
 res.sendStatus(204);
});
router.get("/bakery/profile",async(_req,res):Promise<void>=>{
 const customer=res.locals.customer as Customer;
 const user=res.locals.authUser as AuthUser;
 res.json(GetBakeryProfileResponse.parse(profileResponse(customer,await isFirstOrder(user.id))));
});
router.put("/bakery/profile",async(req,res):Promise<void>=>{
 const parsed=SaveBakeryProfileBody.safeParse(req.body);
 if(!parsed.success||!validProfile(parsed.data)){res.status(400).json({error:"Enter your name and a valid phone number."});return}
 const customer=res.locals.customer as Customer;
 const user=res.locals.authUser as AuthUser;
 const [saved]=await db.update(bakeryCustomers).set(parsed.data).where(and(eq(bakeryCustomers.id,customer.id),eq(bakeryCustomers.userId,user.id))).returning();
 if(!saved){res.status(404).json({error:"Customer profile not found."});return}
 res.json(SaveBakeryProfileResponse.parse(profileResponse(saved,await isFirstOrder(user.id))));
});
router.get("/bakery/orders",async(_req,res):Promise<void>=>{
 const user=res.locals.authUser as AuthUser;
 const orders=await db.select().from(bakeryOrders).where(eq(bakeryOrders.userId,user.id)).orderBy(desc(bakeryOrders.createdAt));
 res.json(ListBakeryOrdersResponse.parse(orders.map(orderResponse)));
});
router.post("/bakery/orders",async(req,res):Promise<void>=>{
 const parsed=CreateBakeryOrderBody.safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:"Check your order details and try again."});return}
 const input=parsed.data;
 if(!validProfile(input.profile)){res.status(400).json({error:"Enter your name and a valid phone number."});return}
 if(input.fulfilment==="Delivery"&&(!input.profile.district.trim()||!input.profile.area.trim()||!input.profile.address.trim())){res.status(400).json({error:"Enter your delivery district, area and address."});return}
 const customer=res.locals.customer as Customer;
 const user=res.locals.authUser as AuthUser;
 try{
  const order=await db.transaction(async tx=>{
   // Serialise first-order eligibility and duplicate requests for this customer.
   await tx.select({id:bakeryCustomers.id}).from(bakeryCustomers).where(eq(bakeryCustomers.id,customer.id)).for("update");
   const [existing]=await tx.select().from(bakeryOrders).where(and(eq(bakeryOrders.customerId,customer.id),eq(bakeryOrders.requestId,input.requestId)));
   if(existing)return existing;
   const [previous]=await tx.select({value:count()}).from(bakeryOrders).where(eq(bakeryOrders.userId,user.id));
   const catalogRows=await tx.select({name:bakeryProducts.nameEn,priceFils:bakeryProducts.priceFils,image:bakeryProducts.imagePath}).from(bakeryProducts).where(eq(bakeryProducts.isActive,true));
   const catalog=Object.fromEntries(catalogRows.map(product=>[product.name,{priceFils:product.priceFils,image:product.image}]));
   const pricing=priceBakeryOrder(input,previous.value===0,catalog);
   await tx.update(bakeryCustomers).set(input.profile).where(and(eq(bakeryCustomers.id,customer.id),eq(bakeryCustomers.userId,user.id)));
   const [created]=await tx.insert(bakeryOrders).values({...pricing,userId:user.id,customerId:customer.id,requestId:input.requestId,fulfilment:input.fulfilment,paymentStatus:input.payment==="simulated_online"?"simulated_paid":input.fulfilment==="Delivery"?"pay_on_delivery":"pay_on_pickup",deliveryDetails:input.profile}).returning();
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
