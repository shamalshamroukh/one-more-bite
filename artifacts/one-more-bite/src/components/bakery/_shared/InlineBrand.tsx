import {appPath,img} from "./data";
export function InlineBrand(){
 return <a className="omb-inline-brand" href={appPath("/Home")} aria-label="ONE MORE BITE home">
  <img src={img("omb-inline-brand.png")} alt="One more bite" width="1297" height="201"/>
 </a>
}
