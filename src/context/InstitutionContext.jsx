import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INSTITUTIONS } from '../config/adminConfig';
import { DEFAULT_INSTITUTION } from '../config/institutionDefaults';
import { loadInstitutionConfig, saveInstitutionConfig, removeInstitutionStorage, SELECTED_INSTITUTION_KEY, INSTITUTIONS_KEY } from '../utils/institutionStorage';
const Context = createContext(null);
export function InstitutionProvider({ children }) {
  const [selectedInstitutionId, setSelectedInstitutionId] = useState(() => localStorage.getItem(SELECTED_INSTITUTION_KEY) || ''), [version, setVersion] = useState(0), [registry, setRegistry] = useState(() => { try { const saved = JSON.parse(localStorage.getItem(INSTITUTIONS_KEY)); return Array.isArray(saved) && saved.length ? saved : INSTITUTIONS; } catch { return INSTITUTIONS; } });
  const institutionList = useMemo(() => registry.map(account => loadInstitutionConfig(account.institutionId, { ...DEFAULT_INSTITUTION, id: account.institutionId, name: account.institutionName })), [registry, version]);
  const currentId = selectedInstitutionId || institutionList[0]?.id || '';
  const institution = useMemo(() => institutionList.find(item => item.id === currentId) || (currentId ? institutionList[0] : null), [institutionList, currentId]);
  useEffect(() => { document.documentElement.style.setProperty('--institution-primary', institution?.primaryColor || '#e6a441'); }, [institution]);
  const updateInstitution = patch => { if (!institution) return; const next = { ...institution, ...patch, id: institution.id }; saveInstitutionConfig(institution.id, next); setRegistry(current => current.map(item => item.institutionId === institution.id ? { ...item, institutionName: next.name } : item)); setVersion(value => value + 1); };
  const selectInstitution = id => { if (!institutionList.some(item => item.id === id)) return; localStorage.setItem(SELECTED_INSTITUTION_KEY, id); setSelectedInstitutionId(id); };
  const addInstitution = ({ institutionId, institutionName }) => { const nextId = String(institutionId || '').trim().toLowerCase(); const nextName = String(institutionName || '').trim(); if (!/^[a-z0-9_-]+$/.test(nextId) || !nextName || registry.some(item => item.institutionId === nextId)) return { ok: false, error: 'Use a unique ID with lowercase letters, numbers, hyphens, or underscores.' }; const next = [...registry, { institutionId: nextId, institutionName: nextName }]; localStorage.setItem(INSTITUTIONS_KEY, JSON.stringify(next)); setRegistry(next); return { ok: true }; };
  const removeInstitution = id => { if (registry.length <= 1 || !registry.some(item => item.institutionId === id)) return false; const next = registry.filter(item => item.institutionId !== id); localStorage.setItem(INSTITUTIONS_KEY, JSON.stringify(next)); removeInstitutionStorage(id); setRegistry(next); if (selectedInstitutionId === id) { localStorage.setItem(SELECTED_INSTITUTION_KEY, next[0].institutionId); setSelectedInstitutionId(next[0].institutionId); } return true; };
  return <Context.Provider value={{ institution, institutions: institutionList, institutionId: institution?.id || '', selectedInstitutionId, selectInstitution, updateInstitution, addInstitution, removeInstitution }}>{children}</Context.Provider>;
}
export const useInstitution = () => useContext(Context);
