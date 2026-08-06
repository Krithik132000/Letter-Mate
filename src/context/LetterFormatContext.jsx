import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { useInstitution } from './InstitutionContext';
import { loadFormats, saveFormats, duplicateFormat, getDefault, uniqueId } from '../utils/formatStorage';
import { loadInstitutionalFormats, saveInstitutionalFormats } from '../utils/institutionStorage';

const Context = createContext(null);
const clone = value => JSON.parse(JSON.stringify(value));
const loadAllInstitutional = institutions => institutions.flatMap(institution => loadInstitutionalFormats(institution.id));

export function LetterFormatProvider({ children }) {
  const { institutionId, institutions } = useInstitution();
  const { isAdministrator } = useAuth();
  const [globalFormats, setGlobalFormats] = useState(loadFormats);
  const [institutionalFormats, setInstitutionalFormats] = useState(() => loadAllInstitutional(institutions));
  useEffect(() => { saveFormats(globalFormats); }, [globalFormats]);
  useEffect(() => { setInstitutionalFormats(loadAllInstitutional(institutions)); }, [institutions]);
  useEffect(() => { institutions.forEach(institution => saveInstitutionalFormats(institution.id, institutionalFormats.filter(format => format.institutionId === institution.id))); }, [institutions, institutionalFormats]);
  const visibleInstitutional = isAdministrator ? institutionalFormats : institutionalFormats.filter(format => format.institutionId === institutionId);
  const formats = useMemo(() => [...globalFormats, ...visibleInstitutional], [globalFormats, visibleInstitutional]);
  const addFormat = (format, options = {}) => { const targetId = options.institutionId || format.institutionId || institutionId; if (options.institutional || format.institutionId) { if (!targetId) return; setInstitutionalFormats(items => [...items, { ...clone(format), institutionId: targetId, isBuiltIn: false, isActive: options.active ?? format.isActive ?? true }]); } else setGlobalFormats(items => [...items, { ...format, isBuiltIn: false }]); };
  const updateFormat = format => { if (format.institutionId) setInstitutionalFormats(items => items.map(item => item.id === format.id && item.institutionId === format.institutionId ? { ...format, updatedAt: new Date().toISOString() } : item)); else setGlobalFormats(items => items.map(item => item.id === format.id ? { ...format, updatedAt: new Date().toISOString() } : item)); };
  const removeFormat = id => { if (institutionalFormats.some(item => item.id === id)) setInstitutionalFormats(items => items.filter(item => item.id !== id)); else setGlobalFormats(items => items.filter(item => item.id !== id || item.isBuiltIn)); };
  const duplicate = id => { const source = institutionalFormats.find(item => item.id === id) || globalFormats.find(item => item.id === id); if (!source) return; const target = duplicateFormat(source, [...globalFormats, ...institutionalFormats]); if (source.institutionId) setInstitutionalFormats(items => [...items, { ...target, institutionId: source.institutionId, isActive: false }]); else setGlobalFormats(items => [...items, target]); };
  const toggle = id => { const change = items => items.map(item => item.id === id ? { ...item, isActive: !item.isActive, updatedAt: new Date().toISOString() } : item); if (institutionalFormats.some(item => item.id === id)) setInstitutionalFormats(change); else setGlobalFormats(change); };
  const restore = id => setGlobalFormats(items => items.map(item => item.id === id && item.isBuiltIn ? getDefault(id) : item));
  const move = (id, direction) => { const reorder = items => { const sorted = [...items].sort((a, b) => a.displayOrder - b.displayOrder); const index = sorted.findIndex(item => item.id === id), nextIndex = index + direction; if (index < 0 || nextIndex < 0 || nextIndex >= sorted.length) return items; [sorted[index], sorted[nextIndex]] = [sorted[nextIndex], sorted[index]]; return sorted.map((item, position) => ({ ...item, displayOrder: position + 1, updatedAt: new Date().toISOString() })); }; if (institutionalFormats.some(item => item.id === id)) setInstitutionalFormats(reorder); else setGlobalFormats(reorder); };
  const importFormats = (incoming, strategy = 'rename', options = {}) => { if (options.institutional) { const targetId = options.institutionId || institutionId; if (!targetId) return; setInstitutionalFormats(existing => { const next = [...existing]; incoming.forEach(item => { const clean = { ...clone(item), institutionId: targetId, isBuiltIn: false }; const index = next.findIndex(value => value.id === clean.id && value.institutionId === targetId); if (index < 0) next.push(clean); else if (strategy === 'replace') next[index] = clean; else if (strategy === 'rename') next.push({ ...clean, id: uniqueId(`${clean.id}-imported`, next), name: `${clean.name} Imported` }); }); return next; }); } else setGlobalFormats(existing => { const next = [...existing]; incoming.forEach(item => { const clean = { ...clone(item), institutionId: undefined, isBuiltIn: false }; const index = next.findIndex(value => value.id === clean.id); if (index < 0) next.push(clean); else if (strategy === 'replace') next[index] = clean; else if (strategy === 'rename') next.push({ ...clean, id: uniqueId(`${clean.id}-imported`, next), name: `${clean.name} Imported` }); }); return next; }); };
  return <Context.Provider value={{ formats, globalFormats, institutionalFormats, addFormat, updateFormat, removeFormat, duplicate, toggle, restore, move, importFormats, getFormat: id => formats.find(item => item.id === id), institutionId, institutions }}>{children}</Context.Provider>;
}
export const useLetterFormats = () => useContext(Context);
