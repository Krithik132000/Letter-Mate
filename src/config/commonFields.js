import { DEFAULT_DEPARTMENTS, DEFAULT_DEGREES } from './institutionDefaults';

export const COMMON_PROFILE_KEYS = ['studentName','registerNumber','department','degree','year','section','collegeName','email','phone'];

export const commonFields = [
  { key:'studentName', label:'Student name', type:'text', required:true, minLength:2, maxLength:100, placeholder:'Your full name', validationMessage:'Please enter your full name.' },
  { key:'registerNumber', label:'Register number', type:'text', required:true, placeholder:'e.g. 23CSE104', validationMessage:'Register number is required.' },
  { key:'department', label:'Department', type:'select', options:DEFAULT_DEPARTMENTS, allowOther:true, required:true, validationMessage:'Department is required.' },
  { key:'degree', label:'Degree / course', type:'select', options:DEFAULT_DEGREES, allowOther:true, required:true, validationMessage:'Degree or course is required.' },
  { key:'year', label:'Year', type:'select', required:true, options:['I','II','III','IV','V'], validationMessage:'Select your year.' },
  { key:'section', label:'Section', type:'text', placeholder:'e.g. A' },
  { key:'collegeName', label:'College name', type:'text', required:true, placeholder:'Your institution', validationMessage:'College name is required.' },
  { key:'recipientDesignation', label:'Recipient designation', type:'text', required:true, defaultValue:'The Head of the Department', validationMessage:'Recipient designation is required.' },
  { key:'recipientDepartment', label:'Recipient department', type:'select', options:DEFAULT_DEPARTMENTS, allowOther:true, required:false },
  { key:'letterDate', label:'Letter date', type:'date', required:true, validationMessage:'Choose a letter date.' },
  { key:'place', label:'Place', type:'text', placeholder:'City' },
  { key:'phone', label:'Phone number', type:'phone', pattern:'^[0-9+() -]{7,18}$', validationMessage:'Enter a valid phone number.' },
  { key:'email', label:'Email address', type:'email', validationMessage:'Enter a valid email address.' },
];

export const field = (key,label,type='text',extra={}) => ({ key,label,type,required:true,validationMessage:`${label} is required.`,...extra });
