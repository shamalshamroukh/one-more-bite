import {useMemo,useState} from "react";
import {Shell,PageHead,ProductGrid,products,categories} from "./_shared";

export function Shop(){
 const [category,setCategory]=useState(()=>{
  const requested=new URLSearchParams(window.location.search).get("category");
  return requested&&categories.includes(requested)?requested:"All";
 });
 const [query,setQuery]=useState("");
 const filtered=useMemo(()=>products.filter(p=>(category==="All"||p.category===category)&&p.name.toLowerCase().includes(query.toLowerCase())),[category,query]);
 return <Shell><main>
  <PageHead tag="The bakery counter" title="Good things, baked daily." copy="Find your new favourite—or bring home a box to share. Sample prices in KWD."/>
  <div className="omb-wrap" style={{paddingBottom:85}}>
   <div className="omb-shop-tools">
    <div className="omb-filters" aria-label="Product categories">
     {categories.map(c=><button className={`omb-chip ${category===c?"selected":""}`} key={c} onClick={()=>setCategory(c)}>{c}</button>)}
    </div>
    <input className="omb-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search the counter…" aria-label="Search products"/>
   </div>
   {filtered.length?<ProductGrid items={filtered}/>:<div className="omb-review"><strong>No bites found just yet.</strong><p>Try another name or category.</p><button className="omb-btn small" onClick={()=>{setCategory("All");setQuery("")}}>Reset filters</button></div>}
  </div>
 </main></Shell>
}
