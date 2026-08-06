const INAPPROPRIATE_TERMS = ['idiot','stupid','damn','bloody','shut up','fool','bastard','moron','hate you'];
const DATE_RANGES = [['startDate','endDate'],['eventStartDate','eventEndDate'],['internshipStartDate','internshipEndDate']];
const FUTURE_DATE_KEYS = new Set(['startDate','endDate','eventStartDate','eventEndDate','eventDate','internshipStartDate','internshipEndDate','paymentDeadline']);
const PRIVATE_TEXT_KEYS = /reason|purpose|body|subject|closing|permission|complaint|details|message|description/i;
const asDay = value => { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return null; const date = new Date(`${value}T00:00:00`); return Number.isNaN(date.valueOf()) ? null : date; };

export const findInappropriateLanguage = value => {
  const normalized = String(value || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  return INAPPROPRIATE_TERMS.find(term => new RegExp(`\\b${term.replace(/\s+/g, '\\s+')}\\b`, 'i').test(normalized)) || '';
};

export const analyzeContentSafety = (fields, data) => {
  const errors = {}, warnings = {};
  fields.forEach(field => {
    if (field.allowOther && data[field.key] === 'Other' && !String(data[`${field.key}Other`] || '').trim()) errors[`${field.key}Other`] = `Enter the other ${field.label.toLowerCase()}.`;
    if ((field.type === 'textarea' || PRIVATE_TEXT_KEYS.test(field.key)) && findInappropriateLanguage(data[field.key])) warnings[field.key] = 'Review this wording before generating. It may be inappropriate for a formal college letter.';
  });
  DATE_RANGES.forEach(([startKey, endKey]) => {
    const start = asDay(data[startKey]), end = asDay(data[endKey]);
    if (start && end && start > end) errors[endKey] = 'End date cannot be earlier than start date.';
  });
  const today = new Date(); today.setHours(0, 0, 0, 0);
  fields.forEach(field => { const date = asDay(data[field.key]); if (date && FUTURE_DATE_KEYS.has(field.key) && date < today) warnings[field.key] = 'This date is in the past. Confirm that it is correct for this request.'; });
  const ranges = DATE_RANGES.map(([startKey,endKey]) => ({startKey,endKey,start:asDay(data[startKey]),end:asDay(data[endKey])})).filter(range => range.start && range.end);
  for (let i=0;i<ranges.length;i+=1) for (let j=i+1;j<ranges.length;j+=1) if (ranges[i].start<=ranges[j].end&&ranges[j].start<=ranges[i].end) warnings[ranges[j].startKey]='This date range overlaps another period in the form. Confirm that both ranges are intended.';
  return { errors, warnings };
};
