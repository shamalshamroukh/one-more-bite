import {sql} from "drizzle-orm";
import {bakeryProducts,db,pool} from "./index.js";

const quantityOptions=[1,6,12];
const featuredSlugs=["classic-cinnamon-roll","kinder-cookies","plain-croissant","cocoa-muffin"];
const seed=[
 {slug:"plain-croissant",nameEn:"Plain Croissant",nameAr:"كرواسون سادة",descriptionEn:"Golden croissant with crisp, buttery layers and a soft centre.",descriptionAr:"كرواسون ذهبي بطبقات زبدية هشة وقلب طري.",categoryEn:"Croissants",categoryAr:"الكرواسون",imagePath:"plain-croissant.webp",priceFils:1250,sortOrder:0},
 {slug:"zaatar-croissant",nameEn:"Zaatar Croissant",nameAr:"كرواسون زعتر",descriptionEn:"Flaky croissant pastry finished with fragrant zaatar.",descriptionAr:"طبقات هشة من الكرواسون مع نكهة الزعتر الغنية.",categoryEn:"Croissants",categoryAr:"الكرواسون",imagePath:"zaatar-croissant.webp",priceFils:1500,sortOrder:1},
 {slug:"cheese-croissant",nameEn:"Cheese Croissant",nameAr:"كرواسون جبن",descriptionEn:"Buttery croissant filled with savoury cheese.",descriptionAr:"كرواسون زبدي محشو بالجبن اللذيذ.",categoryEn:"Croissants",categoryAr:"الكرواسون",imagePath:"cheese-croissant.webp",priceFils:1650,sortOrder:2},
 {slug:"chocolate-croissant",nameEn:"Chocolate Croissant",nameAr:"كرواسون شوكولاتة",descriptionEn:"Crisp croissant pastry with a smooth chocolate filling.",descriptionAr:"كرواسون هش محشو بالشوكولاتة الناعمة.",categoryEn:"Croissants",categoryAr:"الكرواسون",imagePath:"chocolate-croissant.webp",priceFils:1750,sortOrder:3},
 {slug:"almond-croissant",nameEn:"Almond Croissant",nameAr:"كرواسون لوز",descriptionEn:"Golden pastry with toasted almonds and a soft almond centre.",descriptionAr:"كرواسون ذهبي مع اللوز المحمص وحشوة لوز طرية.",categoryEn:"Croissants",categoryAr:"الكرواسون",imagePath:"almond-croissant.webp",priceFils:1850,sortOrder:4},
 {slug:"cocoa-muffin",nameEn:"Cocoa Muffin",nameAr:"مافن الكاكاو",descriptionEn:"Soft cocoa muffin with generous chocolate pieces.",descriptionAr:"مافن كاكاو طري غني بقطع الشوكولاتة.",categoryEn:"Muffins",categoryAr:"المافن",imagePath:"cocoa-muffin.webp",priceFils:1250,sortOrder:5},
 {slug:"berry-muffin",nameEn:"Berry Muffin",nameAr:"مافن التوت",descriptionEn:"Tender muffin baked with bright, juicy berries.",descriptionAr:"مافن طري بحبات التوت ونكهة متوازنة.",categoryEn:"Muffins",categoryAr:"المافن",imagePath:"berry-muffin.webp",priceFils:1350,sortOrder:6},
 {slug:"kinder-cookies",nameEn:"Kinder Cookies",nameAr:"كوكيز كيندر",descriptionEn:"Soft-baked cookies with chocolate chunks and a creamy Kinder centre.",descriptionAr:"كوكيز طري غني بالشوكولاتة وحشوة كيندر الكريمية.",categoryEn:"Cookies",categoryAr:"الكوكيز",imagePath:"kinder-cookie.webp",priceFils:1500,sortOrder:7},
 {slug:"milk-chocolate-cookies",nameEn:"Milk Chocolate Cookies",nameAr:"كوكيز شوكولاتة الحليب",descriptionEn:"Chewy cookies filled with milk chocolate pieces.",descriptionAr:"كوكيز طري غني بقطع شوكولاتة الحليب.",categoryEn:"Cookies",categoryAr:"الكوكيز",imagePath:"milk-chocolate-cookie.webp",priceFils:1350,sortOrder:8},
 {slug:"white-chocolate-cookies",nameEn:"White Chocolate Cookies",nameAr:"كوكيز الشوكولاتة البيضاء",descriptionEn:"Soft-baked cookies with creamy white chocolate.",descriptionAr:"كوكيز طازج بقطع الشوكولاتة البيضاء الكريمية.",categoryEn:"Cookies",categoryAr:"الكوكيز",imagePath:"white-chocolate-cookie.webp",priceFils:1400,sortOrder:9},
 {slug:"dark-chocolate-cookies",nameEn:"Dark Chocolate Cookies",nameAr:"كوكيز الشوكولاتة الداكنة",descriptionEn:"Rich cocoa cookies with dark chocolate pieces.",descriptionAr:"كوكيز كاكاو غني بقطع الشوكولاتة الداكنة.",categoryEn:"Cookies",categoryAr:"الكوكيز",imagePath:"dark-chocolate-cookie.webp",priceFils:1450,sortOrder:10},
 {slug:"classic-cinnamon-roll",nameEn:"Classic Cinnamon Roll",nameAr:"رول القرفة الكلاسيكي",descriptionEn:"Soft cinnamon swirls finished with vanilla glaze.",descriptionAr:"رول طري بلفائف القرفة وصوص الفانيلا.",categoryEn:"Rolls",categoryAr:"الرولز",imagePath:"classic-cinnamon-roll.webp",priceFils:1750,sortOrder:11},
 {slug:"red-velvet-muffin",nameEn:"Red Velvet Muffin",nameAr:"مافن ريد فيلفيت",descriptionEn:"Soft red velvet muffin with a delicate cocoa flavour and a creamy drizzle.",descriptionAr:"مافن ريد فيلفيت طري بلمسة كاكاو وتزيين كريمي.",categoryEn:"Muffins",categoryAr:"المافن",imagePath:"red-velvet-muffin.webp",priceFils:1500,sortOrder:12},
 {slug:"vanilla-muffin",nameEn:"Vanilla Muffin",nameAr:"مافن الفانيلا",descriptionEn:"Golden vanilla muffin with a light, tender centre.",descriptionAr:"مافن فانيلا ذهبي بقلب خفيف وطري.",categoryEn:"Muffins",categoryAr:"المافن",imagePath:"vanilla-muffin.webp",priceFils:1250,sortOrder:13},
 {slug:"kinder-roll",nameEn:"Kinder Roll",nameAr:"رول كيندر",descriptionEn:"Soft pastry swirls topped with milk chocolate and creamy Kinder pieces.",descriptionAr:"رول طري مع شوكولاتة الحليب وقطع كيندر.",categoryEn:"Rolls",categoryAr:"الرولز",imagePath:"kinder-roll.webp",priceFils:2000,sortOrder:14},
 {slug:"caramel-roll",nameEn:"Caramel Roll",nameAr:"رول الكراميل",descriptionEn:"Buttery pastry roll coated in a rich caramel glaze.",descriptionAr:"رول زبدي طري مغطى بصوص الكراميل الغني.",categoryEn:"Rolls",categoryAr:"الرولز",imagePath:"caramel-roll.webp",priceFils:1950,sortOrder:15},
 {slug:"pecan-roll",nameEn:"Pecan Roll",nameAr:"رول البيكان",descriptionEn:"Soft pastry swirls with caramel and toasted pecans.",descriptionAr:"رول طري بالكراميل وكمية سخية من البيكان المحمص.",categoryEn:"Rolls",categoryAr:"الرولز",imagePath:"pecan-roll.webp",priceFils:2100,sortOrder:16},
 {slug:"pizza-croissant",nameEn:"Pizza Croissant",nameAr:"كرواسون بيتزا",descriptionEn:"Golden croissant with tomato, melted cheese and herbs.",descriptionAr:"كرواسون ذهبي مع الطماطم والجبن الذائب والأعشاب.",categoryEn:"Croissants",categoryAr:"الكرواسون",imagePath:"pizza-croissant.webp",priceFils:1850,sortOrder:17},
].map(product=>({...product,quantityOptions,isFeatured:featuredSlugs.includes(product.slug),featuredOrder:featuredSlugs.indexOf(product.slug)<0?null:featuredSlugs.indexOf(product.slug)}));

try{
 await db.insert(bakeryProducts).values(seed).onConflictDoUpdate({
  target:bakeryProducts.slug,
  set:{
   nameEn:sql`excluded.name_en`,
   nameAr:sql`excluded.name_ar`,
   descriptionEn:sql`excluded.description_en`,
   descriptionAr:sql`excluded.description_ar`,
   categoryEn:sql`excluded.category_en`,
   categoryAr:sql`excluded.category_ar`,
   imagePath:sql`excluded.image_path`,
   priceFils:sql`excluded.price_fils`,
   quantityOptions:sql`excluded.quantity_options`,
   isActive:sql`excluded.is_active`,
   isFeatured:sql`excluded.is_featured`,
   featuredOrder:sql`excluded.featured_order`,
   sortOrder:sql`excluded.sort_order`,
   updatedAt:sql`now()`,
  },
 });
 const rows=await db.select().from(bakeryProducts).orderBy(bakeryProducts.sortOrder);
 if(seed.some(expected=>!rows.some(row=>row.slug===expected.slug)))throw new Error("One or more seeded products are missing.");
 for(const expected of seed){
  const actual=rows.find(row=>row.slug===expected.slug);
  if(!actual||actual.nameEn!==expected.nameEn||actual.nameAr!==expected.nameAr||actual.descriptionEn!==expected.descriptionEn||actual.descriptionAr!==expected.descriptionAr||actual.categoryEn!==expected.categoryEn||actual.categoryAr!==expected.categoryAr||actual.imagePath!==expected.imagePath||actual.priceFils!==expected.priceFils||actual.sortOrder!==expected.sortOrder||actual.isFeatured!==expected.isFeatured||actual.featuredOrder!==expected.featuredOrder||JSON.stringify(actual.quantityOptions)!==JSON.stringify(quantityOptions)||!actual.isActive){
   throw new Error(`Product verification failed for ${expected.slug}.`);
  }
 }
 console.info(`Verified ${rows.length} bakery products in Supabase.`);
}finally{
 await pool.end();
}
