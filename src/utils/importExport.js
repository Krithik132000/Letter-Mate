import { validateFormat } from './validation';

export const downloadJson=(data,name)=>{const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);};
export const parseImportedFormats=async file=>{let parsed;try{parsed=JSON.parse(await file.text());}catch{throw new Error('The selected file is not valid JSON.');}const formats=Array.isArray(parsed)?parsed:[parsed];if(!formats.length)throw new Error('The file does not contain any formats.');for(const f of formats){const errors=validateFormat(f,[]);if(errors.length)throw new Error(`${f.name||'Imported format'}: ${errors.join(' ')}`);}return formats;};
