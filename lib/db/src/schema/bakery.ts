import {pgTable,text,timestamp,uuid,jsonb,integer,uniqueIndex,primaryKey} from "drizzle-orm/pg-core";
import {createInsertSchema} from "drizzle-zod";
import {bakeryProducts} from "./bakery-products.js";

export const bakeryCustomers=pgTable("bakery_customers",{
 id:text("id").primaryKey(),
 userId:uuid("user_id"),
 email:text("email").notNull(),
 name:text("name").notNull().default(""),
 phone:text("phone").notNull().default(""),
 district:text("district").notNull().default(""),
 area:text("area").notNull().default(""),
 address:text("address").notNull().default(""),
 notes:text("notes").notNull().default(""),
 createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),
});
export type BakeryItem={name:string;quantity:number;price:number;image:string};
export const bakeryOrders=pgTable("bakery_orders",{
 id:uuid("id").primaryKey().defaultRandom(),
 userId:uuid("user_id"),
 customerId:text("customer_id").notNull().references(()=>bakeryCustomers.id),
 requestId:uuid("request_id").notNull(),
 status:text("status").notNull().default("received"),
 fulfilment:text("fulfilment").notNull(),
 paymentStatus:text("payment_status").notNull(),
 items:jsonb("items").$type<BakeryItem[]>().notNull(),
 deliveryDetails:jsonb("delivery_details").$type<{name:string;phone:string;district:string;area:string;address:string;notes:string}>().notNull(),
 subtotalFils:integer("subtotal_fils").notNull(),
 discountFils:integer("discount_fils").notNull(),
 deliveryFils:integer("delivery_fils").notNull(),
 totalFils:integer("total_fils").notNull(),
 createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),
 updatedAt:timestamp("updated_at",{withTimezone:true}).notNull().defaultNow(),
},table=>[uniqueIndex("bakery_order_request_unique").on(table.customerId,table.requestId)]);
export const bakeryFavorites=pgTable("bakery_favorites",{
 userId:uuid("user_id").notNull(),
 productSlug:text("product_slug").notNull().references(()=>bakeryProducts.slug,{onDelete:"cascade"}),
 createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),
},table=>[primaryKey({columns:[table.userId,table.productSlug],name:"bakery_favorites_pkey"})]);
export const insertBakeryCustomerSchema=createInsertSchema(bakeryCustomers);
export const insertBakeryOrderSchema=createInsertSchema(bakeryOrders);
