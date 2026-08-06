import { commonFields, field } from './commonFields';

const now = '2026-08-05T00:00:00.000Z';
const baseTemplate = {
  from:'{{studentName}}\n{{registerNumber}}\n{{degree}}, {{year}} Year – {{department}}\n{{collegeName}}',
  to:'{{recipientDesignation}}\n{{recipientDepartment}}\n{{collegeName}}', date:'{{letterDate}}',
  salutation:'Respected Sir/Madam,', closing:'Kindly consider my request and do the needful.\n\nThank you.',
  signature:'Yours obediently,\n{{studentName}}\n{{registerNumber}}',
};
const make=(id,name,description,category,icon,displayOrder,fields,subject,body)=>({id,name,description,category,icon,displayOrder,fields:[...commonFields,...fields],isActive:true,isBuiltIn:true,createdAt:now,updatedAt:now,template:{...baseTemplate,subject,body}});

export const defaultLetterFormats=[
  make('leave-letter','Leave Letter','Request leave for a specific period','Academic','CalendarDays',1,[
    field('startDate','Leave start date','date'),field('endDate','Leave end date','date'),field('leaveDays','Number of leave days','number',{readOnly:true}),field('reason','Reason for leave','textarea',{minLength:5,maxLength:500})
  ],'Request for leave from {{startDate}} to {{endDate}}','I am {{studentName}}, bearing Register Number {{registerNumber}}, studying in {{year}} year {{department}}. I request permission to take leave from {{startDate}} to {{endDate}} ({{leaveDays}} day(s)) due to {{reason}}.'),
  make('bonafide-request','Bonafide Certificate Request','Request an official bonafide certificate','Certificates','BadgeCheck',2,[
    field('academicYear','Academic year','text',{placeholder:'2026–2027'}),field('purpose','Purpose of the certificate','textarea'),field('organizationName','Organization requiring the certificate','text',{required:false})
  ],'Request for Bonafide Certificate','I am {{studentName}}, bearing Register Number {{registerNumber}}, studying {{degree}} in the Department of {{department}} during the academic year {{academicYear}}. I request you to issue a bonafide certificate for {{purpose}}.\n\n{{#if organizationName}}The certificate is required by {{organizationName}}.{{/if}}'),
  make('on-duty-letter','On-Duty Letter','Request on-duty permission for an event','Events','Trophy',3,[
    field('eventName','Event name'),field('eventStartDate','Event start date','date'),field('eventEndDate','Event end date','date'),field('eventVenue','Event venue'),field('organizingInstitution','Organizing institution'),field('participationType','Participation type','select',{options:['Participant','Presenter','Volunteer','Team member']}),field('purpose','Purpose of participation','textarea')
  ],'Request for On-Duty permission – {{eventName}}','I request on-duty permission to attend {{eventName}} at {{eventVenue}}, organized by {{organizingInstitution}}, from {{eventStartDate}} to {{eventEndDate}}. I will participate as a {{participationType}} for {{purpose}}.'),
  make('permission-letter','Permission Letter','Request permission for an activity','General','ShieldCheck',4,[
    field('permissionFor','Permission requested for'),field('eventDate','Date','date'),field('eventTime','Time','time'),field('venue','Venue'),field('reason','Reason','textarea')
  ],'Permission request for {{permissionFor}}','I respectfully request permission for {{permissionFor}} on {{eventDate}} at {{eventTime}} in {{venue}}. The purpose of this request is {{reason}}.'),
  make('internship-request','Internship Request Letter','Request approval or recommendation for an internship','Career','BriefcaseBusiness',5,[
    field('companyName','Company name'),field('internshipRole','Internship role'),field('internshipStartDate','Internship start date','date'),field('internshipEndDate','Internship end date','date'),field('internshipDuration','Internship duration'),field('purpose','Purpose of internship','textarea')
  ],'Request for internship at {{companyName}}','I request permission to undertake an internship as {{internshipRole}} at {{companyName}} from {{internshipStartDate}} to {{internshipEndDate}} for {{internshipDuration}}. This internship will help me {{purpose}}.'),
  make('fee-request','Fee-Related Request Letter','Request an extension, installment, receipt, or concession','Finance','IndianRupee',6,[
    field('requestType','Request type','select',{options:['Fee extension','Installment request','Fee receipt request','Fee concession request']}),field('feeAmount','Fee amount','number',{min:1}),field('paymentDeadline','Payment deadline','date'),field('reason','Reason for the request','textarea')
  ],'{{requestType}} regarding college fees','I respectfully submit this {{requestType}} for the fee amount of ₹{{feeAmount}}, with a payment deadline of {{paymentDeadline}}. The reason for my request is {{reason}}.'),
  {...make('custom-letter','Custom Letter','Write a flexible formal letter in your own words','General','FilePenLine',7,[
    field('recipientDetails','Recipient details','textarea'),field('customSubject','Subject','text',{required:false,placeholder:'Optional — a subject will be suggested automatically'}),field('letterBody','Letter body','textarea',{minLength:10}),field('closingText','Closing text','textarea',{defaultValue:'Thank you.'})
  ],'{{customSubject}}','{{letterBody}}'),template:{...baseTemplate,to:'{{recipientDetails}}',subject:'{{customSubject}}',body:'{{letterBody}}',closing:'{{closingText}}'}},
];
