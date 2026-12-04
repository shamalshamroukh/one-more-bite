import { Shell, img, products, ProductGrid } from "./_shared";
import { NewBiteLogo } from "./_shared/NewBiteLogo";

export function HomeNewLogo() {
  return <Shell className="omb-home omb-new-logo-home">
    <main>
      <section className="omb-hero omb-hero-logo-only">
        <div className="omb-hero-copy omb-hero-brand">
          <NewBiteLogo />
          <a className="omb-btn" href="/__mockup/preview/one-more-bite/Shop">Order Now <span aria-hidden="true">→</span></a>
        </div>
      </section>
      <section className="omb-section omb-wrap"><div className="omb-heading"><div><div className="omb-eyebrow">Something for every craving</div><h2>Pick your kind of joy.</h2></div><a className="omb-textlink" href="/__mockup/preview/one-more-bite/Shop">Browse everything ↗</a></div><div className="omb-cats">{[["Croissants","croissant.webp"],["Muffins","muffin.webp"],["Cookies","cookie-stack.webp"],["Cinnamon rolls","cinnamon-roll.webp"]].map(([n,i])=><a className="omb-cat" href="/__mockup/preview/one-more-bite/Shop" key={n}><img src={img(i)} alt={n}/><span>{n} ↗</span></a>)}</div></section>
      <section className="omb-section" style={{background:"#f1e7da"}}><div className="omb-wrap"><div className="omb-heading"><div><div className="omb-eyebrow">The ones you come back for</div><h2>Little favourites.</h2></div><a className="omb-textlink" href="/__mockup/preview/one-more-bite/Shop">See all treats ↗</a></div><ProductGrid items={[products[11],products[7],products[0],products[5]]}/></div></section>
      <section className="omb-story-band"><img src={img("cookie-box.webp")} alt="Cookies nestled in their One More Bite bakery box"/><div className="omb-story-copy"><div className="omb-eyebrow">A good day starts in the oven</div><h2>Made to be passed around.</h2><p>We believe the best moments come with crumbs on the table and somebody reaching for just one more. Every batch is made for sharing—and for keeping a little treat just for yourself.</p><a className="omb-btn outline" href="/__mockup/preview/one-more-bite/About">A little about us</a></div></section>
      <section className="omb-section omb-wrap"><div className="omb-promo"><div><div className="omb-eyebrow" style={{color:"#e9bd66"}}>Bring a little sweet along</div><h2>The perfect box for your next get-together.</h2></div><a className="omb-btn light" href="/__mockup/preview/one-more-bite/Shop">Find your box →</a></div></section>
      <section className="omb-section omb-wrap"><div className="omb-heading"><div><div className="omb-eyebrow">A few kind words</div><h2>Love at first bite.</h2></div><span className="omb-eyebrow">Sample reviews · concept</span></div><div className="omb-reviews"><div className="omb-review"><strong>“A box that disappears fast.”</strong><p>Soft, buttery, and the packaging made it feel like a little occasion. — Noor, sample review</p></div><div className="omb-review"><strong>“The cinnamon roll.”</strong><p>Warm, swirly, and exactly the afternoon pick-me-up. — Dana, sample review</p></div><div className="omb-review"><strong>“One more, always.”</strong><p>The cookies are generous in all the right ways. — Mariam, sample review</p></div></div></section>
    </main>
  </Shell>;
}
