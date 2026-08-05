import { createContext, useContext, useState } from 'react';
const Context=createContext(null);
export function LetterProvider({children}){
  const [selectedFormat,setSelectedFormat]=useState(null);const [formData,setFormData]=useState({});const [generatedLetter,setGeneratedLetter]=useState(null);const [editedLetter,setEditedLetter]=useState(null);
  const reset=()=>{setSelectedFormat(null);setFormData({});setGeneratedLetter(null);setEditedLetter(null);};
  return <Context.Provider value={{selectedFormat,setSelectedFormat,formData,setFormData,generatedLetter,setGeneratedLetter,editedLetter,setEditedLetter,reset}}>{children}</Context.Provider>;
}
export const useLetter=()=>useContext(Context);
