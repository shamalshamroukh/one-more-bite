import {createInsertSchema} from "drizzle-zod";
import {boolean,integer,pgTable,text,timestamp,unique} from "drizzle-orm/pg-core";

export const bakeryProducts=pgTable("products",{
 slug:text("slug").primaryKey(),
 nameEn:text("name_en").notNull(),
 nameAr:text("name_ar").notNull(),
 descriptionEn:text("description_en").notNull(),
 descriptionAr:text("description_ar").notNull(),
 categoryEn:text("category_en").notNull(),
 categoryAr:text("category_ar").notNull(),
 imagePath:text("image_path").notNull(),
 priceFils:integer("price_fils").notNull(),
 quantityOptions:integer("quantity_options").array().notNull().default([1,6,12]),
 isActive:boolean("is_active").notNull().default(true),
 isFeatured:boolean("is_featured").notNull().default(false),
 featuredOrder:integer("featured_order"),
 sortOrder:integer("sort_order").notNull(),
 createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),
 updatedAt:timestamp("updated_at",{withTimezone:true}).notNull().defaultNow().$onUpdate(()=>new Date()),
},table=>[unique("products_name_en_key").on(table.nameEn)]);

export const insertBakeryProductSchema=createInsertSchema(bakeryProducts);
export type InsertBakeryProduct=typeof bakeryProducts.$inferInsert;
export type BakeryProduct=typeof bakeryProducts.$inferSelect;
