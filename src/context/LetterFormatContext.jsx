import { createContext, useContext, useEffect, useState } from 'react';
import { loadFormats, saveFormats, duplicateFormat, getDefault, uniqueId } from '../utils/formatStorage';
import { loadAllInstitutionalFormats, saveInstitutionalFormats } from '../utils/institutionStorage';

const Context = createContext(null);
const clone = value => JSON.parse(JSON.stringify(value));
const universal = format => { const { institutionId, institutionName, isInstitutional, baseFormatId, universalFormatId, ...shared } = format; return shared; };
const withEmailDefaults = format => ({ ...format, emailSettings: { enabled: true, defaultRecipient: '', defaultCc: '', ...(format.emailSettings || {}) } });
const loadUniversalFormats = () => loadFormats().map(item => withEmailDefaults(universal(item)));
const loadInstitutionFormats = () => {
  const saved = loadAllInstitutionalFormats(), valid = saved.filter(item => item && item.id && item.institutionId && item.institutionName && Array.isArray(item.fields) && item.template && typeof item.template === 'object');
  if (valid.length !== saved.length) console.warn('Some corrupted institutional formats were ignored; Universal formats remain available.');
  return valid.map(withEmailDefaults);
};

export function LetterFormatProvider({ children }) {
  const [formats, setFormats] = useState(loadUniversalFormats);
  const [institutionalFormats, setInstitutionalFormats] = useState(loadInstitutionFormats);
  useEffect(() => { saveFormats(formats.map(universal)); }, [formats]);
  useEffect(() => {
    const institutionIds = new Set(institutionalFormats.map(item => item.institutionId).filter(Boolean));
    institutionIds.forEach(institutionId => saveInstitutionalFormats(institutionId, institutionalFormats.filter(item => item.institutionId === institutionId)));
  }, [institutionalFormats]);
  const globalFormats = formats;
  const addFormat = (format, options = {}) => {
    const next = withEmailDefaults({ ...clone(format), isBuiltIn: false });
    if (options.institutional || next.isInstitutional) setInstitutionalFormats(items => [...items, { ...next, isInstitutional: true }]);
    else setFormats(items => [...items, universal(next)]);
  };
  const updateFormat = format => {
    if (format.isInstitutional) setInstitutionalFormats(items => items.map(item => item.id === format.id && item.institutionId === format.institutionId ? { ...withEmailDefaults(format), updatedAt: new Date().toISOString() } : item));
    else setFormats(items => items.map(item => item.id === format.id ? { ...universal(withEmailDefaults(format)), updatedAt: new Date().toISOString() } : item));
  };
  const removeFormat = id => setFormats(items => items.filter(item => item.id !== id || item.isBuiltIn));
  const duplicate = id => setFormats(items => { const source = items.find(item => item.id === id); return source ? [...items, universal(duplicateFormat(source, items))] : items; });
  const toggle = id => setFormats(items => items.map(item => item.id === id ? { ...item, isActive: !item.isActive, updatedAt: new Date().toISOString() } : item));
  const restore = id => setFormats(items => items.map(item => item.id === id && item.isBuiltIn ? getDefault(id) : item));
  const move = (id, direction) => setFormats(items => { const sorted = [...items].sort((a, b) => a.displayOrder - b.displayOrder); const index = sorted.findIndex(item => item.id === id), nextIndex = index + direction; if (index < 0 || nextIndex < 0 || nextIndex >= sorted.length) return items; [sorted[index], sorted[nextIndex]] = [sorted[nextIndex], sorted[index]]; return sorted.map((item, position) => ({ ...item, displayOrder: position + 1, updatedAt: new Date().toISOString() })); });
  const importFormats = (incoming, strategy = 'rename') => setFormats(existing => { const next = [...existing]; incoming.forEach(item => { const clean = universal({ ...clone(item), isBuiltIn: false }); const index = next.findIndex(value => value.id === clean.id); if (index < 0) next.push(clean); else if (strategy === 'replace') next[index] = clean; else if (strategy === 'rename') next.push({ ...clean, id: uniqueId(`${clean.id}-imported`, next), name: `${clean.name} Imported` }); }); return next; });
  const removeInstitutionalFormat = (id, institutionId) => setInstitutionalFormats(items => {
    const next = items.filter(item => !(item.id === id && item.institutionId === institutionId));
    saveInstitutionalFormats(institutionId, next.filter(item => item.institutionId === institutionId));
    return next;
  });
  const toggleInstitutionalFormat = (id, institutionId) => setInstitutionalFormats(items => items.map(item => item.id === id && item.institutionId === institutionId ? { ...item, isActive: !item.isActive, updatedAt: new Date().toISOString() } : item));
  const duplicateInstitutionalFormat = (id, institutionId) => setInstitutionalFormats(items => {
    const source = items.find(item => item.id === id && item.institutionId === institutionId);
    if (!source) return items;
    const now = new Date().toISOString();
    const copy = { ...clone(source), id: uniqueId(`${source.id}-copy`, [...formats, ...items]), name: `Copy ${source.name}`, isBuiltIn: false, isInstitutional: true, isActive: false, createdAt: now, updatedAt: now };
    return [...items, copy];
  });
  return <Context.Provider value={{ formats, globalFormats, institutionalFormats, addFormat, updateFormat, removeFormat, duplicate, toggle, restore, move, importFormats, removeInstitutionalFormat, toggleInstitutionalFormat, duplicateInstitutionalFormat, getFormat: id => formats.find(item => item.id === id), getInstitutionalFormat: (id, institutionId) => institutionalFormats.find(item => item.id === id && (!institutionId || item.institutionId === institutionId)) }}>{children}</Context.Provider>;
}
export const useLetterFormats = () => useContext(Context);
