import { DEFAULT_INSTITUTION } from '../config/institutionDefaults';

export const INSTITUTION_KEY = 'studentLetterGenerator.institutionConfig';
const clone = value => JSON.parse(JSON.stringify(value));
const normalize = value => ({
  ...clone(DEFAULT_INSTITUTION), ...(value || {}),
  departments: Array.isArray(value?.departments) && value.departments.length ? value.departments : clone(DEFAULT_INSTITUTION.departments),
  degrees: Array.isArray(value?.degrees) && value.degrees.length ? value.degrees : clone(DEFAULT_INSTITUTION.degrees),
  enabledFormatIds: Array.isArray(value?.enabledFormatIds) ? value.enabledFormatIds : null,
});
export const loadInstitutionState = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(INSTITUTION_KEY));
    if (!parsed || typeof parsed !== 'object') throw new Error('Invalid institution data');
    if (parsed.institutions && Object.keys(parsed.institutions).length) {
      const activeId = parsed.activeInstitutionId || Object.keys(parsed.institutions)[0];
      return { activeInstitutionId: activeId, institutions: Object.fromEntries(Object.entries(parsed.institutions).map(([id, config]) => [id, normalize({ ...config, id })])) };
    }
    const institution = normalize(parsed);
    return { activeInstitutionId: institution.id, institutions: { [institution.id]: institution } };
  } catch {
    const institution = clone(DEFAULT_INSTITUTION);
    return { activeInstitutionId: institution.id, institutions: { [institution.id]: institution } };
  }
};
export const saveInstitutionState = state => { try { localStorage.setItem(INSTITUTION_KEY, JSON.stringify(state)); return true; } catch { return false; } };
export const applyInstitutionFields = (fields, institution) => fields.map(field => {
  if (field.key === 'customSubject') return { ...field, required: false, placeholder: field.placeholder || 'Optional — a subject will be suggested automatically' };
  if (field.key === 'department' || field.key === 'recipientDepartment') return { ...field, type: 'select', options: institution.departments, allowOther: true };
  if (field.key === 'degree') return { ...field, type: 'select', options: institution.degrees, allowOther: true };
  return field;
});
export const hydrateInstitutionSelections = (data, fields) => {
  const next = { ...data };
  fields.filter(field => field.allowOther).forEach(field => {
    const value = next[field.key];
    if (value && value !== 'Other' && !field.options.includes(value)) { next[`${field.key}Other`] = value; next[field.key] = 'Other'; }
  });
  return next;
};
export const resolveInstitutionSelections = (data, fields) => {
  const next = { ...data };
  fields.filter(field => field.allowOther).forEach(field => { if (next[field.key] === 'Other') next[field.key] = String(next[`${field.key}Other`] || '').trim(); delete next[`${field.key}Other`]; });
  return next;
};
