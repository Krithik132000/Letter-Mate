import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INSTITUTIONS } from '../config/adminConfig';
import { DEFAULT_INSTITUTION } from '../config/institutionDefaults';
import { loadInstitutionConfig, saveInstitutionConfig, SELECTED_INSTITUTION_KEY } from '../utils/institutionStorage';
const Context = createContext(null);
export function InstitutionProvider({ children }) {
  const [selectedInstitutionId, setSelectedInstitutionId] = useState(() => localStorage.getItem(SELECTED_INSTITUTION_KEY) || ''), [version, setVersion] = useState(0);
  const institutionList = useMemo(() => INSTITUTIONS.map(account => loadInstitutionConfig(account.institutionId, { ...DEFAULT_INSTITUTION, id: account.institutionId, name: account.institutionName })), [version]);
  const currentId = selectedInstitutionId || '';
  const institution = useMemo(() => institutionList.find(item => item.id === currentId) || (currentId ? institutionList[0] : null), [institutionList, currentId]);
  useEffect(() => { document.documentElement.style.setProperty('--institution-primary', institution?.primaryColor || '#e6a441'); }, [institution]);
  const updateInstitution = patch => { if (!institution) return; const next = { ...institution, ...patch, id: institution.id }; saveInstitutionConfig(institution.id, next); setVersion(value => value + 1); };
  const selectInstitution = id => { if (!institutionList.some(item => item.id === id)) return; localStorage.setItem(SELECTED_INSTITUTION_KEY, id); setSelectedInstitutionId(id); };
  return <Context.Provider value={{ institution, institutions: institutionList, institutionId: institution?.id || '', selectedInstitutionId, selectInstitution, updateInstitution }}>{children}</Context.Provider>;
}
export const useInstitution = () => useContext(Context);
