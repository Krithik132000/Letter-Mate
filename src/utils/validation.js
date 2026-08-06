import { extractPlaceholders, validateConditionalBlocks } from './templateRenderer';
import { COMMON_PROFILE_KEYS } from '../config/commonFields';

export const validateField=(field,value)=>{
  const text=Array.isArray(value)?value.join(','):String(value??'').trim();
  if(field.required&&!text)return field.validationMessage||`${field.label} is required.`;
  if(!text)return '';
  if(field.minLength&&text.length<field.minLength)return `${field.label} must be at least ${field.minLength} characters.`;
  if(field.maxLength&&text.length>field.maxLength)return `${field.label} must be at most ${field.maxLength} characters.`;
  if(field.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text))return field.validationMessage||'Enter a valid email address.';
  if(field.type==='phone'&&!/^[0-9+() -]{7,18}$/.test(text))return field.validationMessage||'Enter a valid phone number.';
  if(field.type==='number'&&Number.isNaN(Number(text)))return `${field.label} must be a number.`;
  if(field.min!==undefined&&Number(text)<Number(field.min))return `${field.label} must be at least ${field.min}.`;
  if(field.max!==undefined&&Number(text)>Number(field.max))return `${field.label} must be no more than ${field.max}.`;
  if(field.pattern){try{if(!new RegExp(field.pattern).test(text))return field.validationMessage||`${field.label} is invalid.`;}catch{return 'This field has an invalid validation pattern.';}}
  return '';
};

export const validateForm=(fields,data)=>{
  const errors={}; fields.forEach(f=>{const e=validateField(f,data[f.key]);if(e)errors[f.key]=e;});
  [['startDate','endDate'],['eventStartDate','eventEndDate'],['internshipStartDate','internshipEndDate']].forEach(([s,e])=>{if(data[s]&&data[e]&&new Date(data[s])>new Date(data[e]))errors[e]='End date cannot be earlier than start date.';});
  return errors;
};

export const validateFormat=(format,existing=[])=>{
  const errors=[];
  if(!format.name?.trim())errors.push('Format name is required.');
  if(!/^[a-z0-9_-]+$/.test(format.id||''))errors.push('Format ID may contain only lowercase letters, numbers, hyphens, and underscores.');
  if(existing.some(f=>f.id===format.id&&f!==format))errors.push('Format ID must be unique.');
  if(!format.fields?.length)errors.push('Add at least one form field.');
  const keys=format.fields?.map(f=>f.key)||[];
  if(new Set(keys).size!==keys.length)errors.push('Field keys must be unique.');
  format.fields?.forEach(f=>{if(!f.key||!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(f.key))errors.push(`${f.label||'A field'} needs a valid field key.`);if(f.required&&!f.validationMessage?.trim())errors.push(`${f.label||f.key} needs a validation message.`);if(['select','radio'].includes(f.type)&&!f.options?.filter(Boolean).length)errors.push(`${f.label||f.key} needs at least one option.`);});
  if(!format.template?.subject?.trim())errors.push('Subject template is required.');
  if(!format.template?.body?.trim())errors.push('Body template is required.');
  const all=Object.values(format.template||{}).join('\n');
  if(!validateConditionalBlocks(all))errors.push('Conditional blocks are not correctly opened and closed.');
  const allowed=new Set([...keys,...COMMON_PROFILE_KEYS,'letterDate']);
  extractPlaceholders(all).forEach(k=>{if(!allowed.has(k))errors.push(`Unknown placeholder: {{${k}}}.`);});
  [...all.matchAll(/{{#if\s+([a-zA-Z0-9_]+)}}/g)].forEach(([,k])=>{if(!allowed.has(k))errors.push(`Unknown conditional field: ${k}.`);});
  return [...new Set(errors)];
};
