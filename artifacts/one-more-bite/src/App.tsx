import {type ReactNode,useEffect,useRef} from "react";
import {ClerkProvider,SignIn,SignUp,Show,useClerk} from "@clerk/react";
import {publishableKeyFromHost} from "@clerk/react/internal";
import {shadcn} from "@clerk/themes";
import {arSA} from "@clerk/localizations";
import {QueryClient,QueryClientProvider,useQueryClient} from "@tanstack/react-query";
import {Route,Switch,Redirect,useLocation,Router as WouterRouter} from "wouter";
import {ErrorBoundary} from "@/components/error-boundary";
import {Toaster} from "@/components/ui/toaster";
import {TooltipProvider} from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import {Home} from "@/components/bakery/Home";
import {Shop} from "@/components/bakery/Shop";
import {Product} from "@/components/bakery/Product";
import {About} from "@/components/bakery/About";
import {Contact} from "@/components/bakery/Contact";
import {Cart} from "@/components/bakery/Cart";
import {Checkout} from "@/components/bakery/Checkout";
import {Brand} from "@/components/bakery/Brand";
import {AccountPage,OrdersPage} from "@/components/bakery/CustomerPages";
import {useLanguage} from "@/components/bakery/_shared/language";

const queryClient=new QueryClient();
const clerkPubKey=publishableKeyFromHost(window.location.hostname,import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
const clerkProxyUrl=import.meta.env.VITE_CLERK_PROXY_URL;
const basePath=import.meta.env.BASE_URL.replace(/\/$/,"");

function stripBase(path:string){return basePath&&path.startsWith(basePath)?path.slice(basePath.length)||"/":path;}
if(!clerkPubKey)throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");

const clerkAppearance={
 theme:shadcn,
 cssLayerName:"clerk",
 options:{logoPlacement:"inside" as const,logoLinkUrl:basePath||"/",logoImageUrl:`${window.location.origin}${basePath}/logo.svg`},
 variables:{colorPrimary:"#b43831",colorForeground:"#553b2d",colorMutedForeground:"#806f62",colorDanger:"#b32f34",colorBackground:"#fbf7ef",colorInput:"#fffdf9",colorInputForeground:"#553b2d",colorNeutral:"#553b2d",fontFamily:"DM Sans, sans-serif",borderRadius:"1.1rem"},
 elements:{
  rootBox:"w-full flex justify-center",
  cardBox:"bg-[#fbf7ef] rounded-[24px] w-[440px] max-w-full overflow-hidden border border-[#e8d9c6]",
  card:"!shadow-none !border-0 !bg-transparent !rounded-none",
  footer:"!shadow-none !border-0 !bg-transparent !rounded-none",
  headerTitle:"text-[#553b2d] font-semibold",
  headerSubtitle:"text-[#806f62]",
  socialButtonsBlockButtonText:"text-[#553b2d]",
  formFieldLabel:"text-[#553b2d]",
  footerActionLink:"text-[#a7332c] font-semibold",
  footerActionText:"text-[#806f62]",
  dividerText:"text-[#806f62]",
  identityPreviewEditButton:"text-[#a7332c]",
  formFieldSuccessText:"text-[#426b4a]",
  alertText:"text-[#553b2d]",
  logoBox:"h-14",
  logoImage:"max-h-12",
  socialButtonsBlockButton:"border border-[#e1d1bd] bg-[#fffdf9] hover:bg-[#f2e9dc]",
  formButtonPrimary:"bg-[#b43831] hover:bg-[#962d28] text-[#fff9f0]",
  formFieldInput:"bg-[#fffdf9] text-[#553b2d] border-[#ddcdb8]",
  footerAction:"bg-transparent",
  dividerLine:"bg-[#e1d1bd]",
  alert:"bg-[#f8e8e4] border-[#e6b8ae]",
  otpCodeFieldInput:"bg-[#fffdf9] text-[#553b2d] border-[#ddcdb8]",
  formFieldRow:"mb-4",
  main:"bg-transparent",
 },
};

function HomeRedirect(){return <><Show when="signed-in"><Redirect to="/account"/></Show><Show when="signed-out"><Home/></Show></>;}
function ProtectedAccount(){return <><Show when="signed-in"><AccountPage/></Show><Show when="signed-out"><Redirect to="/sign-in"/></Show></>;}
function ProtectedOrders(){return <><Show when="signed-in"><OrdersPage/></Show><Show when="signed-out"><Redirect to="/sign-in"/></Show></>;}
function RouteErrorBoundary({children}:{children:ReactNode}){const [location]=useLocation();return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;}

function SignInPage(){
 const {language,t,setLanguage}=useLanguage();
 const checkoutFlow=new URLSearchParams(window.location.search).get("flow")==="checkout"||!!sessionStorage.getItem("omb-checkout-draft");
 return <div className="omb-auth-page" lang={language} dir={language==="ar"?"rtl":"ltr"}><button type="button" className="omb-auth-language" onClick={()=>setLanguage(language==="en"?"ar":"en")}>{language==="en"?"العربية":"English"}</button><div className="omb-auth-backdrop"><span>ONE MORE BITE</span><p>{t("Freshly baked for sharing.","مخبوزات طازجة للمشاركة.")}</p></div><SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up${checkoutFlow?"?flow=checkout":""}`} forceRedirectUrl={checkoutFlow?`${basePath}/Checkout?resume=1`:`${basePath}/account`}/></div>;
}
function SignUpPage(){
 const {language,t,setLanguage}=useLanguage();
 let draft:{profile?:{name?:string};email?:string}|undefined;
 try{draft=JSON.parse(sessionStorage.getItem("omb-checkout-draft")||"undefined") as typeof draft;}catch{draft=undefined;}
 const [firstName,...lastName]=String(draft?.profile?.name||"").trim().split(/\s+/);
 const initialValues=draft?{emailAddress:draft.email||"",firstName:firstName||"",lastName:lastName.join(" ")}:undefined;
 const checkoutFlow=new URLSearchParams(window.location.search).get("flow")==="checkout"||!!draft;
 return <div className="omb-auth-page" lang={language} dir={language==="ar"?"rtl":"ltr"}><button type="button" className="omb-auth-language" onClick={()=>setLanguage(language==="en"?"ar":"en")}>{language==="en"?"العربية":"English"}</button><div className="omb-auth-backdrop"><span>ONE MORE BITE</span><p>{t("Freshly baked for sharing.","مخبوزات طازجة للمشاركة.")}</p></div><div className="omb-auth-content">{new URLSearchParams(window.location.search).get("flow")==="checkout"&&<p className="omb-auth-note">{t("We create an account so your email can be verified and your order details and tracking can be saved. If this email already belongs to you, sign in instead; your existing account stays yours.","ننشئ حساباً للتحقق من بريدك وحفظ تفاصيل طلبك وتتبعها. إذا كان هذا البريد مسجلاً لديك، سجّل الدخول إلى حسابك الحالي.")}</p>}<SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in${checkoutFlow?"?flow=checkout":""}`} forceRedirectUrl={checkoutFlow?`${basePath}/Checkout?resume=1`:`${basePath}/account`} initialValues={initialValues}/></div></div>;
}

function ClerkQueryClientCacheInvalidator(){
 const {addListener}=useClerk();const client=useQueryClient();const previousUserId=useRef<string|null|undefined>(undefined);
 useEffect(()=>{const unsubscribe=addListener(({user})=>{
  const userId=user?.id??null;
  if(previousUserId.current!==undefined&&previousUserId.current!==userId){
   client.clear();
   if(previousUserId.current){sessionStorage.removeItem("omb-checkout-draft");localStorage.removeItem("omb-cart");window.dispatchEvent(new Event("omb-cart"));}
  }
  if(user){try{const draft=JSON.parse(sessionStorage.getItem("omb-checkout-draft")||"null");if(draft?.email&&draft.email.toLowerCase()!==user.primaryEmailAddress?.emailAddress.toLowerCase())sessionStorage.removeItem("omb-checkout-draft");}catch{sessionStorage.removeItem("omb-checkout-draft");}}
  previousUserId.current=userId;
 });return unsubscribe;},[addListener,client]);
 return null;
}

function ClerkProviderWithRoutes(){
 const [,setLocation]=useLocation();const {language}=useLanguage();
 return <ClerkProvider publishableKey={clerkPubKey} proxyUrl={clerkProxyUrl} appearance={clerkAppearance} signInUrl={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} localization={language==="ar"?arSA:undefined} routerPush={to=>setLocation(stripBase(to))} routerReplace={to=>setLocation(stripBase(to),{replace:true})}>
  <QueryClientProvider client={queryClient}><TooltipProvider><ClerkQueryClientCacheInvalidator/><RouteErrorBoundary><Switch>
   <Route path="/" component={HomeRedirect}/>
   <Route path="/Home" component={Home}/>
   <Route path="/Shop" component={Shop}/>
   <Route path="/Product" component={Product}/>
   <Route path="/About" component={About}/>
   <Route path="/Contact" component={Contact}/>
   <Route path="/Cart" component={Cart}/>
   <Route path="/Checkout" component={Checkout}/>
   <Route path="/Brand" component={Brand}/>
   <Route path="/account" component={ProtectedAccount}/>
   <Route path="/orders" component={ProtectedOrders}/>
   <Route path="/sign-in/*?" component={SignInPage}/>
   <Route path="/sign-up/*?" component={SignUpPage}/>
   <Route component={NotFound}/>
  </Switch></RouteErrorBoundary><Toaster/></TooltipProvider></QueryClientProvider>
 </ClerkProvider>;
}
function App(){return <WouterRouter base={basePath}><ClerkProviderWithRoutes/></WouterRouter>;}
export default App;
