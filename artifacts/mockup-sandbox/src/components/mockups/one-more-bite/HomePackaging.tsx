import { ArrowDown, ArrowRight, ArrowUpRight, PackageOpen } from "lucide-react";
import { Shell, img } from "./_shared";
import { InlineBrand } from "./_shared/InlineBrand";
import "./home-packaging.css";

const shop = "/__mockup/preview/one-more-bite/Shop";

export function HomePackaging() {
  return (
    <Shell className="omb-home-packing" tagline="A little joy, packed fresh in Kuwait." homeBrand={<InlineBrand />}>
      <main>
        <section className="pack-hero">
          <div className="pack-hero-top">
            <span className="pack-kicker">A bakery, by the box</span>
            <span className="pack-edition">Kuwait · baked daily</span>
          </div>
          <div className="pack-hero-grid">
            <div className="pack-hero-copy">
              <p className="pack-overline">Unwrap something lovely</p>
              <h1>Good things<br />come <em>folded.</em></h1>
              <p className="pack-deck">From the first warm fold to the last crumb in the box, every detail is made to make an ordinary day feel like a small occasion.</p>
              <a className="pack-link" href={shop}>Choose your box <ArrowRight size={17} /></a>
              <div className="pack-hero-index"><span>01</span><i /> THE FIRST LOOK</div>
            </div>
            <div className="pack-hero-art">
              <div className="pack-image-frame">
                <img src={img("packaging-bag.webp")} alt="One More Bite bakery packaging, ready to be opened" />
                <span className="pack-stamp">Baked<br />with love</span>
              </div>
              <div className="pack-side-note">A GOOD THING<br />IS ON ITS WAY <ArrowDown size={13} /></div>
              <div className="pack-vertical-label">ONE MORE BITE · EST. FOR THE JOY OF IT</div>
            </div>
          </div>
          <div className="pack-hero-bottom"><span>Scroll to open</span><span className="pack-down"><ArrowDown size={15} /></span><span>01 / 04</span></div>
        </section>

        <section className="pack-note-section">
          <div className="pack-note-mark">A note<br />from us</div>
          <div className="pack-note-copy">
            <span className="pack-overline">Before the first bite</span>
            <h2>It starts with<br />a little <em>care.</em></h2>
          </div>
          <p className="pack-note-body">The paper, the fold, the way everything settles in just right. We think the feeling begins before you even lift the lid. So we made the whole arrival part of the treat.</p>
          <span className="pack-note-sign">— Your friends at One More Bite</span>
        </section>

        <section className="pack-open-section">
          <div className="pack-open-photo">
            <img src={img("cookie-box.webp")} alt="A box of cookies tucked neatly into One More Bite packaging" />
            <span className="pack-photo-caption">THE BOX, JUST BEFORE THE LID LIFTS</span>
          </div>
          <div className="pack-open-copy">
            <span className="pack-number">02 — THE REVEAL</span>
            <PackageOpen size={26} strokeWidth={1.25} />
            <h2>Open slowly.<br /><em>Or don’t.</em></h2>
            <p>That first little rush of buttery, cinnamon-sweet air. A cookie at the top that’s absolutely asking to be tried. We won’t tell.</p>
            <a className="pack-text-link" href={shop}>Meet the fresh-from-the-oven favourites <ArrowUpRight size={15} /></a>
          </div>
        </section>

        <section className="pack-ribbon">
          <span>FRESH FROM OUR OVEN</span>
          <span className="pack-ribbon-flower">✳</span>
          <span>MADE FOR YOUR TABLE</span>
          <span className="pack-ribbon-flower">✳</span>
          <span>ONE MORE BITE</span>
        </section>

        <section className="pack-share-section">
          <div className="pack-share-copy">
            <span className="pack-number">03 — PASS IT AROUND</span>
            <h2>One for you.<br />One for <em>the table.</em></h2>
            <p>For the friend who dropped by, the long afternoon, the “I’ll just have half” that somehow became one more. Best served with company and absolutely no counting.</p>
            <a className="pack-link" href={shop}>Build a box to share <ArrowRight size={17} /></a>
            <span className="pack-share-aside">P.S. Keeping the last one is also okay.</span>
          </div>
          <div className="pack-share-art">
            <div className="pack-stack-img"><img src={img("cookie-stack.webp")} alt="A generous stack of freshly baked cookies" /></div>
            <div className="pack-cookie-ticket"><span>THE GOOD<br />STUFF</span><b>×</b><span>BAKED FRESH</span></div>
            <div className="pack-share-caption">A BOX IS BETTER<br />WHEN IT’S OPEN</div>
          </div>
        </section>

        <section className="pack-last">
          <div className="pack-last-image"><img src={img("croissant.webp")} alt="A fresh golden croissant, ready for its own little moment" /></div>
          <div className="pack-last-copy">
            <span className="pack-number">04 — THE LAST CRUMB</span>
            <h2>And then…<br /><em>one more.</em></h2>
            <p>Some stories end with an empty box. The good ones end with someone asking what’s inside the next one.</p>
            <a className="pack-last-button" href={shop}>Find your next favourite <ArrowRight size={17} /></a>
          </div>
          <span className="pack-last-asterisk">* no crumbs left behind</span>
        </section>
      </main>
    </Shell>
  );
}

export default HomePackaging;
