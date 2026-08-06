import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loadFormats, saveFormats, duplicateFormat, getDefault, uniqueId } from '../utils/formatStorage';

const Context = createContext(null);
const clone = value => JSON.parse(JSON.stringify(value));
const universal = format => { const { institutionId, ...shared } = format; return shared; };
const loadUniversalFormats = () => {
  const merged = [...loadFormats()];
  try {
    Object.keys(localStorage).filter(key => key.startsWith('studentLetterGenerator.institutionFormats.')).forEach(key => {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved)) saved.forEach(format => { if (format && !merged.some(item => item.id === format.id)) merged.push(universal(format)); });
    });
  } catch { /* Corrupt institution data is ignored; global defaults remain available. */ }
  return merged.map(universal);
};

export function LetterFormatProvider({ children }) {
  const [formats, setFormats] = useState(loadUniversalFormats);
  useEffect(() => { saveFormats(formats.map(universal)); }, [formats]);
  const globalFormats = formats;
  const institutionalFormats = useMemo(() => formats.filter(format => format.isInstitutional), [formats]);
  const addFormat = (format, options = {}) => setFormats(items => [...items, universal({ ...clone(format), isBuiltIn: false, isInstitutional: Boolean(options.institutional || format.isInstitutional) })]);
  const updateFormat = format => setFormats(items => items.map(item => item.id === format.id ? { ...universal(format), updatedAt: new Date().toISOString() } : item));
  const removeFormat = id => setFormats(items => items.filter(item => item.id !== id || item.isBuiltIn));
  const duplicate = id => setFormats(items => { const source = items.find(item => item.id === id); return source ? [...items, universal(duplicateFormat(source, items))] : items; });
  const toggle = id => setFormats(items => items.map(item => item.id === id ? { ...item, isActive: !item.isActive, updatedAt: new Date().toISOString() } : item));
  const restore = id => setFormats(items => items.map(item => item.id === id && item.isBuiltIn ? getDefault(id) : item));
  const move = (id, direction) => setFormats(items => { const sorted = [...items].sort((a, b) => a.displayOrder - b.displayOrder); const index = sorted.findIndex(item => item.id === id), nextIndex = index + direction; if (index < 0 || nextIndex < 0 || nextIndex >= sorted.length) return items; [sorted[index], sorted[nextIndex]] = [sorted[nextIndex], sorted[index]]; return sorted.map((item, position) => ({ ...item, displayOrder: position + 1, updatedAt: new Date().toISOString() })); });
  const importFormats = (incoming, strategy = 'rename', options = {}) => setFormats(existing => { const next = [...existing]; incoming.forEach(item => { const clean = universal({ ...clone(item), isBuiltIn: false, isInstitutional: Boolean(options.institutional || item.isInstitutional) }); const index = next.findIndex(value => value.id === clean.id); if (index < 0) next.push(clean); else if (strategy === 'replace') next[index] = clean; else if (strategy === 'rename') next.push({ ...clean, id: uniqueId(`${clean.id}-imported`, next), name: `${clean.name} Imported` }); }); return next; });
  return <Context.Provider value={{ formats, globalFormats, institutionalFormats, addFormat, updateFormat, removeFormat, duplicate, toggle, restore, move, importFormats, getFormat: id => formats.find(item => item.id === id) }}>{children}</Context.Provider>;
}
export const useLetterFormats = () => useContext(Context);
