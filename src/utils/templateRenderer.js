import { formatDate } from './dateFormatter';

const dateKey=/date/i;
export const renderTemplate=(template='',data={})=>{
  let result=String(template).replace(/{{#if\s+([a-zA-Z0-9_]+)}}([\s\S]*?){{\/if}}/g,(_,key,body)=>data[key]?body:'');
  result=result.replace(/{{\s*([a-zA-Z0-9_]+)\s*}}/g,(_,key)=>{
    const value=data[key]??'';
    return dateKey.test(key)&&/^\d{4}-\d{2}-\d{2}$/.test(value)?formatDate(value):String(value);
  });
  return result.replace(/\n{3,}/g,'\n\n').trim();
};

export const extractPlaceholders=(template='')=>[...template.matchAll(/{{(?!#|\/)?\s*([a-zA-Z0-9_]+)\s*}}/g)].map(m=>m[1]);

export const validateConditionalBlocks=(template='')=>{
  const tokens=[...template.matchAll(/{{(#if\s+[a-zA-Z0-9_]+|\/if)}}/g)].map(m=>m[1]);
  let depth=0;
  for(const token of tokens){ if(token.startsWith('#if')) depth++; else if(--depth<0)return false; }
  return depth===0;
};

export const renderLetter=(format,data)=>Object.fromEntries(Object.entries(format.template).map(([key,value])=>[key,renderTemplate(value,data)]));
