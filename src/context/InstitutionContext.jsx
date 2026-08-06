import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loadInstitutionState, saveInstitutionState } from '../utils/institutionStorage';
const Context = createContext(null);
export function InstitutionProvider({ children }) {
  const [state, setState] = useState(loadInstitutionState);
  useEffect(() => { saveInstitutionState(state); }, [state]);
  const institution = useMemo(() => state.institutions[state.activeInstitutionId] || Object.values(state.institutions)[0], [state]);
  useEffect(() => { document.documentElement.style.setProperty('--institution-primary', institution.primaryColor || '#e6a441'); }, [institution.primaryColor]);
  const updateInstitution = patch => setState(current => ({ ...current, institutions: { ...current.institutions, [current.activeInstitutionId]: { ...current.institutions[current.activeInstitutionId], ...patch } } }));
  return <Context.Provider value={{ institution, updateInstitution }}>{children}</Context.Provider>;
}
export const useInstitution = () => useContext(Context);
