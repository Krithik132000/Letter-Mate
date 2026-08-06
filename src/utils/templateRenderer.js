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

export const buildAutomaticSubject=(format,data)=>{const id=String(format?.id||'').toLowerCase();const value=key=>renderTemplate(`{{${key}}}`,data);if(id==='leave-letter')return `Request for leave from ${value('startDate')} to ${value('endDate')}`;if(id==='bonafide-request')return 'Request for Bonafide Certificate';if(id==='on-duty-letter')return `Request for On-Duty permission${data.eventName?` – ${value('eventName')}`:''}`;if(id==='permission-letter')return `Permission request for ${value('permissionFor')}`;if(id==='internship-request')return `Request for internship${data.companyName?` at ${value('companyName')}`:''}`;if(id==='fee-request')return `${value('requestType')||'Fee-related request'} regarding college fees`;if(id==='custom-letter')return value('customSubject')||'Formal request';return `${format?.name||'Formal'}${data.studentName?` – ${data.studentName}`:''}`;};
export const renderLetter=(format,data)=>{const rendered=Object.fromEntries(Object.entries(format.template).map(([key,value])=>[key,renderTemplate(value,data)]));if(!rendered.subject||/^(request regarding|subject)$/i.test(rendered.subject.trim()))rendered.subject=buildAutomaticSubject(format,data);return rendered;};
