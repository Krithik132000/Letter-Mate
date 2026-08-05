import { createContext, useContext, useEffect, useState } from 'react';
import { loadFormats, saveFormats, duplicateFormat, getDefault, uniqueId } from '../utils/formatStorage';

const Context=createContext(null);
export function LetterFormatProvider({children}){
  const [formats,setFormats]=useState(loadFormats);useEffect(()=>saveFormats(formats),[formats]);
  const addFormat=f=>setFormats(v=>[...v,f]);
  const updateFormat=f=>setFormats(v=>v.map(x=>x.id===f.id?{...f,updatedAt:new Date().toISOString()}:x));
  const removeFormat=id=>setFormats(v=>v.filter(x=>x.id!==id||x.isBuiltIn));
  const duplicate=id=>setFormats(v=>{const source=v.find(x=>x.id===id);return source?[...v,duplicateFormat(source,v)]:v;});
  const toggle=id=>setFormats(v=>v.map(x=>x.id===id?{...x,isActive:!x.isActive,updatedAt:new Date().toISOString()}:x));
  const restore=id=>setFormats(v=>v.map(x=>x.id===id&&x.isBuiltIn?getDefault(id):x));
  const move=(id,direction)=>setFormats(v=>{const sorted=[...v].sort((a,b)=>a.displayOrder-b.displayOrder);const i=sorted.findIndex(x=>x.id===id),j=i+direction;if(i<0||j<0||j>=sorted.length)return v;[sorted[i],sorted[j]]=[sorted[j],sorted[i]];return sorted.map((x,n)=>({...x,displayOrder:n+1,updatedAt:new Date().toISOString()}));});
  const importFormats=(incoming,strategy='rename')=>setFormats(current=>{let next=[...current];incoming.forEach(item=>{const i=next.findIndex(x=>x.id===item.id);if(i<0)next.push({...item,isBuiltIn:false,updatedAt:new Date().toISOString()});else if(strategy==='replace')next[i]={...item,isBuiltIn:next[i].isBuiltIn,updatedAt:new Date().toISOString()};else if(strategy==='rename')next.push({...item,id:uniqueId(`${item.id}-imported`,next),name:`${item.name} Imported`,isBuiltIn:false,updatedAt:new Date().toISOString()});});return next;});
  return <Context.Provider value={{formats,addFormat,updateFormat,removeFormat,duplicate,toggle,restore,move,importFormats}}>{children}</Context.Provider>;
}
export const useLetterFormats=()=>useContext(Context);
