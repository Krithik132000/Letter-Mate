const KEY='studentLetterGenerator.studentProfile';
export const loadProfile=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch{return {};}};
export const saveProfile=(value)=>localStorage.setItem(KEY,JSON.stringify(value));
export const clearProfile=()=>localStorage.removeItem(KEY);
