import {type ReactNode,useEffect,useRef} from "react";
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
import {FavoritesPage} from "@/components/bakery/FavoritesPage";
import {AuthCallbackPage,ForgotPasswordPage,ResetPasswordPage,SignInPage,SignUpPage} from "@/components/bakery/AuthPages";
import {AuthProvider,useAuth} from "@/components/bakery/_shared/auth";
import {useLanguage} from "@/components/bakery/_shared/language";

const queryClient=new QueryClient();
const basePath=import.meta.env.BASE_URL.replace(/\/$/,"");

function stripBase(path:string){return basePath&&path.startsWith(basePath)?path.slice(basePath.length)||"/":path;}

function HomeRedirect(){const {user,isLoading}=useAuth();if(isLoading)return null;return user?<Redirect to="/account"/>:<Home/>;}
function ProtectedAccount(){const {user,isLoading}=useAuth();if(isLoading)return <div className="omb-auth-loading"/>;return user?<AccountPage/>:<Redirect to={`/sign-in?next=${encodeURIComponent("/account")}`}/>;}
function ProtectedOrders(){const {user,isLoading}=useAuth();if(isLoading)return <div className="omb-auth-loading"/>;return user?<OrdersPage/>:<Redirect to={`/sign-in?next=${encodeURIComponent("/orders")}`}/>;}
function ProtectedFavorites(){const {user,isLoading}=useAuth();if(isLoading)return <div className="omb-auth-loading"/>;return user?<FavoritesPage/>:<Redirect to={`/sign-in?next=${encodeURIComponent("/favorites")}`}/>;}
function RouteErrorBoundary({children}:{children:ReactNode}){const [location]=useLocation();return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;}


function AuthSessionCacheInvalidator(){
 const {user,isLoading}=useAuth();const client=useQueryClient();const previousUserId=useRef<string|null|undefined>(undefined);
 useEffect(()=>{
  if(isLoading)return;
  const userId=user?.id??null;
  if(previousUserId.current!==undefined&&previousUserId.current!==userId){
   client.clear();
   if(previousUserId.current&&!userId){sessionStorage.removeItem("omb-checkout-draft");localStorage.removeItem("omb-cart");window.dispatchEvent(new Event("omb-cart"));}
  }
  if(user?.email){try{const draft=JSON.parse(sessionStorage.getItem("omb-checkout-draft")||"null") as {email?:string}|null;if(draft?.email&&draft.email.toLowerCase()!==user.email.toLowerCase())sessionStorage.removeItem("omb-checkout-draft");}catch{sessionStorage.removeItem("omb-checkout-draft");}}
  previousUserId.current=userId;
 },[user?.id,user?.email,isLoading,client]);
 return null;
}

function AppRoutes(){
 return <QueryClientProvider client={queryClient}><TooltipProvider><AuthSessionCacheInvalidator/><RouteErrorBoundary><Switch>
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
   <Route path="/favorites" component={ProtectedFavorites}/>
   <Route path="/sign-in/*?" component={SignInPage}/>
   <Route path="/sign-up/*?" component={SignUpPage}/>
   <Route path="/forgot-password" component={ForgotPasswordPage}/>
   <Route path="/reset-password" component={ResetPasswordPage}/>
   <Route path="/auth/callback" component={AuthCallbackPage}/>
   <Route component={NotFound}/>
  </Switch></RouteErrorBoundary><Toaster/></TooltipProvider></QueryClientProvider>
}
function App(){return <AuthProvider><WouterRouter base={basePath}><AppRoutes/></WouterRouter></AuthProvider>;}
export default App;
