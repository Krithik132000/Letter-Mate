const KEY='studentLetterGenerator.studentProfile';
const SIGNATURE_KEY='studentLetterGenerator.signature';
export const loadProfile=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch{return {};}};
export const saveProfile=(value)=>localStorage.setItem(KEY,JSON.stringify(value));
export const clearProfile=()=>localStorage.removeItem(KEY);
export const loadSignature=()=>localStorage.getItem(SIGNATURE_KEY)||'';
export const saveSignature=value=>{try{value?localStorage.setItem(SIGNATURE_KEY,value):localStorage.removeItem(SIGNATURE_KEY);return true;}catch{return false;}};
export const clearSignature=()=>localStorage.removeItem(SIGNATURE_KEY);
