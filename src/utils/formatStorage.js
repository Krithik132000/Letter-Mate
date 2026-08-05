import { defaultLetterFormats } from '../config/defaultLetterFormats';

export const FORMAT_KEY='studentLetterGenerator.formats';
const clone=value=>JSON.parse(JSON.stringify(value));
export const loadFormats=()=>{try{const raw=localStorage.getItem(FORMAT_KEY);if(!raw)return clone(defaultLetterFormats);const parsed=JSON.parse(raw);return Array.isArray(parsed)&&parsed.length?parsed:clone(defaultLetterFormats);}catch{return clone(defaultLetterFormats);}};
export const saveFormats=formats=>localStorage.setItem(FORMAT_KEY,JSON.stringify(formats));
export const getDefault=id=>clone(defaultLetterFormats.find(f=>f.id===id));
export const uniqueId=(base,formats)=>{let id=base.replace(/[^a-z0-9_-]/g,'-').replace(/-+/g,'-');let n=2,tryId=id;while(formats.some(f=>f.id===tryId))tryId=`${id}-${n++}`;return tryId;};
export const duplicateFormat=(format,formats)=>({...clone(format),id:uniqueId(`${format.id}-copy`,formats),name:`${format.name} Copy`,isBuiltIn:false,isActive:false,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
