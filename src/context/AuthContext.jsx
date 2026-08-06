import { createContext, useContext, useEffect, useState } from 'react';
import { ADMIN_ACCOUNTS, ADMIN_CONFIG } from '../config/adminConfig';

const AuthContext=createContext(null);const KEY='studentLetterGenerator.adminSession';
export function AuthProvider({children}){
  const [session,setSession]=useState(()=>{try{const s=JSON.parse(sessionStorage.getItem(KEY));return s&&s.expiresAt>Date.now()?s:null;}catch{return null;}});
  useEffect(()=>{if(!session)return;const timer=setTimeout(()=>{sessionStorage.removeItem(KEY);setSession(null);},Math.max(0,session.expiresAt-Date.now()));return()=>clearTimeout(timer);},[session]);
  const login=(username,password)=>{const account=ADMIN_ACCOUNTS.find(item=>item.username===username&&item.password===password);if(!account)return false;const next={username:account.username,isAdministrator:true,expiresAt:Date.now()+ADMIN_CONFIG.sessionDurationMs};sessionStorage.setItem(KEY,JSON.stringify(next));setSession(next);return true;};
  const logout=()=>{sessionStorage.removeItem(KEY);setSession(null);};
  return <AuthContext.Provider value={{isAuthenticated:!!session,login,logout,expiresAt:session?.expiresAt,isAdministrator:!!session?.isAdministrator}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
