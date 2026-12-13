import {createContext,useCallback,useContext,useEffect,useMemo,useState,type ReactNode} from "react";
import {createClient,type Session,type User} from "@supabase/supabase-js";
import {setAuthTokenGetter,setBaseUrl} from "@workspace/api-client-react";

const supabaseUrl=import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if(!supabaseUrl||!supabasePublishableKey)throw new Error("Supabase Auth requires VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.");

export const supabase=createClient(supabaseUrl,supabasePublishableKey,{
 auth:{autoRefreshToken:true,detectSessionInUrl:false,flowType:"pkce",persistSession:true},
});

setBaseUrl(import.meta.env.VITE_API_BASE_URL||null);

setAuthTokenGetter(async()=>{
 const {data,error}=await supabase.auth.getSession();
 if(error)throw new Error("Your sign-in session could not be read. Please sign in again.");
 return data.session?.access_token??null;
});

type AuthState={user:User|null;session:Session|null;isLoading:boolean;isPasswordRecovery:boolean};
type AuthContextValue=AuthState&{clearPasswordRecovery:()=>void};
const AuthContext=createContext<AuthContextValue|undefined>(undefined);

export function AuthProvider({children}:{children:ReactNode}){
 const [state,setState]=useState<AuthState>({user:null,session:null,isLoading:true,isPasswordRecovery:false});
 useEffect(()=>{
  let active=true;
  let authEventSeen=false;
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
   if(active){
    authEventSeen=true;
    setState(current=>({
    user:session?.user??null,
    session,
    isLoading:false,
    isPasswordRecovery:event==="SIGNED_OUT"?false:current.isPasswordRecovery||event==="PASSWORD_RECOVERY",
    }));
   }
  });
  void supabase.auth.getSession().then(({data,error})=>{
   if(!active||authEventSeen)return;
   setState(current=>({
    user:error?null:data.session?.user??null,
    session:error?null:data.session,
    isLoading:false,
    isPasswordRecovery:current.isPasswordRecovery,
   }));
  });
  return()=>{active=false;subscription.unsubscribe()};
 },[]);
 const clearPasswordRecovery=useCallback(()=>setState(current=>({...current,isPasswordRecovery:false})),[]);
 const value=useMemo(()=>({...state,clearPasswordRecovery}),[state,clearPasswordRecovery]);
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

export type AuthCallbackFlow="signup"|"recovery";

export function getAuthCallbackUrl(nextPath:string,flow:AuthCallbackFlow="signup"){
 const safeNext=sanitizeAuthNext(nextPath,"/account");
 try{window.localStorage.setItem("omb-auth-next",safeNext)}catch{}
 return buildAuthCallbackUrl(window.location.origin,flow);
}

export function buildAuthCallbackUrl(origin:string,flow?:AuthCallbackFlow){
 const basePath=import.meta.env.BASE_URL.replace(/\/$/,"");
 const callback=new URL(`${basePath}/auth/callback`,origin);
 if(flow)callback.searchParams.set("flow",flow);
 return callback.toString();
}

function sanitizeAuthNext(path:string|null|undefined,fallback:string){
 return path&&path.startsWith("/")&&!path.startsWith("//")&&!path.includes("\\")?path:fallback;
}

export function getSafeAuthNext(defaultPath="/account"){
 const params=new URLSearchParams(window.location.search);
 let stored:string|null=null;
 try{stored=window.localStorage.getItem("omb-auth-next")}catch{}
 return sanitizeAuthNext(params.get("next")||params.get("redirect")||stored,defaultPath);
}

export function clearAuthNext(){try{window.localStorage.removeItem("omb-auth-next")}catch{}}
