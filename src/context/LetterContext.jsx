import { createContext, useContext, useEffect, useState } from 'react';
import { loadSignature, saveSignature } from '../utils/profileStorage';
import { loadHistory, loadUsage, makeHistoryEntry, saveHistory, saveUsage } from '../utils/studentActivityStorage';
const Context=createContext(null);
export function LetterProvider({children}){
  const [selectedFormat,setSelectedFormat]=useState(null);const [formData,setFormData]=useState({});const [generatedLetter,setGeneratedLetter]=useState(null);const [editedLetter,setEditedLetter]=useState(null);const [generationNotice,setGenerationNotice]=useState('');
  const [history,setHistory]=useState(loadHistory);const [usage,setUsage]=useState(loadUsage);const [currentHistoryId,setCurrentHistoryId]=useState(null);const [signature,setSignatureState]=useState(loadSignature);
  useEffect(()=>{saveHistory(history);},[history]);useEffect(()=>{saveUsage(usage);},[usage]);
  const setSignature=value=>{if(!saveSignature(value))return false;setSignatureState(value);return true;};
  const recordGeneration=(format,data,letter)=>{const entry=makeHistoryEntry({format,formData:data,letter});setHistory(v=>[entry,...v].slice(0,100));setCurrentHistoryId(entry.id);setUsage(v=>({...v,[format.id]:{count:(v[format.id]?.count||0)+1,lastUsedAt:new Date().toISOString()}}));return entry.id;};
  const updateCurrentHistory=letter=>{if(!currentHistoryId)return;setHistory(v=>v.map(entry=>entry.id===currentHistoryId?{...entry,letter,title:String(letter.subject||entry.formatName).slice(0,100),updatedAt:new Date().toISOString()}:entry));};
  const removeHistory=id=>{setHistory(v=>v.filter(entry=>entry.id!==id));if(currentHistoryId===id)setCurrentHistoryId(null);};
  const openHistory=(entry,format)=>{setSelectedFormat(format);setFormData(entry.formData||{});setGeneratedLetter(entry.letter);setEditedLetter(entry.letter);setCurrentHistoryId(entry.id);setGenerationNotice('Reopened from letter history.');};
  const reset=()=>{setSelectedFormat(null);setFormData({});setGeneratedLetter(null);setEditedLetter(null);setCurrentHistoryId(null);setGenerationNotice('');};
  return <Context.Provider value={{selectedFormat,setSelectedFormat,formData,setFormData,generatedLetter,setGeneratedLetter,editedLetter,setEditedLetter,generationNotice,setGenerationNotice,history,usage,currentHistoryId,recordGeneration,updateCurrentHistory,removeHistory,openHistory,signature,setSignature,reset}}>{children}</Context.Provider>;
}
export const useLetter=()=>useContext(Context);
