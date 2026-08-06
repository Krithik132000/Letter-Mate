import { DEFAULT_INSTITUTION } from '../config/institutionDefaults';

export const INSTITUTION_KEY = 'studentLetterGenerator.institutionConfig';
export const SELECTED_INSTITUTION_KEY = 'studentLetterGenerator.selectedInstitution';
export const INSTITUTIONS_KEY = 'studentLetterGenerator.institutions';
export const institutionFormatsKey = id => `studentLetterGenerator.institutionFormats.${id}`;
const clone = value => JSON.parse(JSON.stringify(value));
export const slugifyInstitution = name => String(name || '')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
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
export const loadInstitutionConfig = (id, fallback) => { try { const saved = JSON.parse(localStorage.getItem(`studentLetterGenerator.institutionConfig.${id}`)); if (saved) return normalize({ ...fallback, ...saved, id }); const legacy = JSON.parse(localStorage.getItem(INSTITUTION_KEY)); const legacyConfig = legacy?.institutions?.[id] || (legacy?.id === id ? legacy : null); return normalize({ ...fallback, ...(legacyConfig || {}), id }); } catch { return normalize({ ...fallback, id }); } };
export const saveInstitutionConfig = (id, config) => { try { localStorage.setItem(`studentLetterGenerator.institutionConfig.${id}`, JSON.stringify(config)); return true; } catch { return false; } };
export const loadInstitutionalFormats = id => { try { const parsed = JSON.parse(localStorage.getItem(institutionFormatsKey(id))); return Array.isArray(parsed) ? parsed.filter(item => item && item.institutionId === id) : []; } catch { return []; } };
export const saveInstitutionalFormats = (id, formats) => { try { localStorage.setItem(institutionFormatsKey(id), JSON.stringify(formats.filter(item => item.institutionId === id))); return true; } catch { return false; } };
export const loadAllInstitutionalFormats = () => {
  const formats = [];
  try {
    Object.keys(localStorage).filter(key => key.startsWith('studentLetterGenerator.institutionFormats.')).forEach(key => {
      const institutionId = key.slice('studentLetterGenerator.institutionFormats.'.length);
      loadInstitutionalFormats(institutionId).forEach(format => formats.push(format));
    });
  } catch { /* Corrupt or unavailable storage must never affect universal formats. */ }
  return formats;
};
export const getInstitutionNames = () => {
  const names = new Map();
  loadAllInstitutionalFormats().forEach(format => {
    if (format.institutionId && format.institutionName) names.set(format.institutionId, format.institutionName);
  });
  return [...names.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
};
export const findAvailableInstitutionId = name => {
  const base = slugifyInstitution(name) || 'institution';
  const institutions = getInstitutionNames();
  const sameName = institutions.find(item => item.name.toLowerCase() === String(name).trim().toLowerCase());
  if (sameName) return sameName.id;
  const used = new Set(institutions.map(item => item.id));
  let id = base, suffix = 2;
  while (used.has(id)) id = `${base}-${suffix++}`;
  return id;
};
export const removeInstitutionStorage = id => { try { localStorage.removeItem(`studentLetterGenerator.institutionConfig.${id}`); localStorage.removeItem(institutionFormatsKey(id)); return true; } catch { return false; } };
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
