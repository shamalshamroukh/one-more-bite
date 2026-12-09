import {createContext,useContext,useEffect,useMemo,useState,type ReactNode} from "react";
import {createClient,type Session,type User} from "@supabase/supabase-js";
import {setAuthTokenGetter} from "@workspace/api-client-react";

const supabaseUrl=import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if(!supabaseUrl||!supabasePublishableKey)throw new Error("Supabase Auth requires VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.");

export const supabase=createClient(supabaseUrl,supabasePublishableKey,{
 auth:{autoRefreshToken:true,detectSessionInUrl:true,flowType:"pkce",persistSession:true},
});

setAuthTokenGetter(async()=>{
 const {data,error}=await supabase.auth.getSession();
 if(error)throw new Error("Your sign-in session could not be read. Please sign in again.");
 return data.session?.access_token??null;
});

type AuthState={user:User|null;session:Session|null;isLoading:boolean};
const AuthContext=createContext<AuthState|undefined>(undefined);

export function AuthProvider({children}:{children:ReactNode}){
 const [state,setState]=useState<AuthState>({user:null,session:null,isLoading:true});
 useEffect(()=>{
  let active=true;
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{
   if(active)setState({user:session?.user??null,session,isLoading:false});
  });
  void supabase.auth.getSession().then(({data,error})=>{
   if(!active)return;
   if(error){setState({user:null,session:null,isLoading:false});return}
   setState({user:data.session?.user??null,session:data.session,isLoading:false});
  });
  return()=>{active=false;subscription.unsubscribe()};
 },[]);
 const value=useMemo(()=>state,[state]);
 return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(){
 const value=useContext(AuthContext);
 if(!value)throw new Error("useAuth must be used inside AuthProvider.");
 return value;
}

export function isVerifiedEmail(user:User|null|undefined){
 return !!user?.email&&!!(user.email_confirmed_at||user.confirmed_at);
}

export function getAuthCallbackUrl(nextPath:string){
 const basePath=import.meta.env.BASE_URL.replace(/\/$/,"");
 const callback=new URL(`${basePath}/auth/callback`,window.location.origin);
 const safeNext=nextPath.startsWith("/")&&!nextPath.startsWith("//")?nextPath:"/account";
 callback.searchParams.set("next",safeNext);
 return callback.toString();
}

export function getSafeAuthNext(defaultPath="/account"){
 const params=new URLSearchParams(window.location.search);
 const next=params.get("next")||params.get("redirect");
 if(!next||!next.startsWith("/")||next.startsWith("//"))return defaultPath;
 return next;
}
