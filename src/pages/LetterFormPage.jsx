import { ArrowLeft, ArrowRight, Building2, ImagePlus, Save, Sparkles, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DynamicForm from '../components/DynamicForm';
import { useLetterFormats } from '../context/LetterFormatContext';
import { useLetter } from '../context/LetterContext';
import { useInstitution } from '../context/InstitutionContext';
import { COMMON_PROFILE_KEYS } from '../config/commonFields';
import { DEFAULT_INSTITUTION } from '../config/institutionDefaults';
import { clearProfile, loadProfile, saveProfile } from '../utils/profileStorage';
import { inclusiveDays } from '../utils/dateFormatter';
import { renderLetter } from '../utils/templateRenderer';
import { validateForm } from '../utils/validation';
import { analyzeContentSafety } from '../utils/contentSafety';
import { applyInstitutionFields, hydrateInstitutionSelections, loadInstitutionConfig, resolveInstitutionSelections, SELECTED_INSTITUTION_KEY } from '../utils/institutionStorage';

const UNIVERSAL = 'universal';
export default function LetterFormPage() {
  const { formatId } = useParams(), navigate = useNavigate(), { formats, institutionalFormats } = useLetterFormats(), ctx = useLetter(), { institution: defaultInstitution } = useInstitution(), signatureInput = useRef(null);
  const universalFormat = formats.find(format => format.id === formatId && format.isActive);
  const matches = useMemo(() => institutionalFormats.filter(format => format.isActive && format.baseFormatId === formatId).sort((a, b) => a.institutionName.localeCompare(b.institutionName)), [institutionalFormats, formatId]);
  const availableInstitutions = useMemo(() => [...new Map(matches.map(format => [format.institutionId, format.institutionName])).entries()], [matches]);
  const [selectedInstitution, setSelectedInstitution] = useState(() => { const saved = localStorage.getItem(SELECTED_INSTITUTION_KEY); if (matches.some(item => item.institutionId === saved)) return saved; if (saved && saved !== UNIVERSAL) { console.warn(`Saved institution has no active format for ${formatId}; using Universal.`); localStorage.setItem(SELECTED_INSTITUTION_KEY, UNIVERSAL); } return UNIVERSAL; });
  const [fallbackNotice, setFallbackNotice] = useState(''), [dirty, setDirty] = useState(false);
  const institutionalFormat = matches.find(format => format.institutionId === selectedInstitution);
  const format = institutionalFormat || universalFormat;
  const institutionConfig = institutionalFormat ? loadInstitutionConfig(institutionalFormat.institutionId, { ...DEFAULT_INSTITUTION, id: institutionalFormat.institutionId, name: institutionalFormat.institutionName }) : defaultInstitution;
  const allFields = useMemo(() => applyInstitutionFields(format?.fields || [], institutionConfig || DEFAULT_INSTITUTION), [format, institutionConfig]);
  const [data, setData] = useState(() => { const values = { ...loadProfile(), letterDate: new Date().toISOString().slice(0, 10) }; universalFormat?.fields.forEach(field => { if (values[field.key] === undefined) values[field.key] = field.defaultValue ?? (field.key === 'letterDate' ? new Date().toISOString().slice(0, 10) : ''); }); return hydrateInstitutionSelections(values, applyInstitutionFields(universalFormat?.fields || [], defaultInstitution || DEFAULT_INSTITUTION)); });
  const [errors, setErrors] = useState({}), [warnings, setWarnings] = useState({}), [saved, setSaved] = useState(false), [generating, setGenerating] = useState(false), [signatureError, setSignatureError] = useState('');
  useEffect(() => {
    if (selectedInstitution !== UNIVERSAL && !matches.some(item => item.institutionId === selectedInstitution)) {
      console.warn(`Saved institutional format is unavailable for ${formatId}; using Universal.`);
      setSelectedInstitution(UNIVERSAL); localStorage.setItem(SELECTED_INSTITUTION_KEY, UNIVERSAL);
    }
  }, [matches, selectedInstitution, formatId]);
  if (!universalFormat) return <main className="container page-pad"><div className="empty-state"><h2>Format unavailable</h2><p>This format may have been disabled or removed.</p><Link to="/" className="btn btn-primary">Return home</Link></div></main>;
  const change = (key, value) => { setDirty(true); setData(current => { const next = { ...current, [key]: value }; if (['startDate', 'endDate'].includes(key)) next.leaveDays = inclusiveDays(next.startDate, next.endDate); setWarnings(analyzeContentSafety(allFields, next).warnings); return next; }); setErrors(current => ({ ...current, [key]: '', [`${key}Other`]: '' })); setSaved(false); };
  const switchInstitution = nextId => {
    if (nextId === selectedInstitution) return;
    if (dirty && !window.confirm('Switching institution will reload the form fields. Your common details will be kept. Continue?')) return;
    const nextFormat = nextId === UNIVERSAL ? universalFormat : matches.find(item => item.institutionId === nextId);
    if (!nextFormat) { console.warn(`No active institutional format found for ${formatId}; using Universal.`); setFallbackNotice('No institution-specific format available for this letter type. Using the standard format.'); nextId = UNIVERSAL; }
    else setFallbackNotice('');
    const target = nextFormat || universalFormat;
    setData(current => { const common = Object.fromEntries(COMMON_PROFILE_KEYS.filter(key => current[key] !== undefined).map(key => [key, current[key]])); const next = { ...common, letterDate: current.letterDate || new Date().toISOString().slice(0, 10) }; target.fields.forEach(field => { if (next[field.key] === undefined) next[field.key] = field.defaultValue ?? ''; }); return next; });
    setSelectedInstitution(nextId); localStorage.setItem(SELECTED_INSTITUTION_KEY, nextId); setErrors({}); setWarnings({}); setDirty(false);
  };
  const submit = async event => { event.preventDefault(); const submittedData = { ...data, letterDate: data.letterDate || new Date().toISOString().slice(0, 10) }, safety = analyzeContentSafety(allFields, submittedData), nextErrors = { ...validateForm(allFields, submittedData), ...safety.errors }; setErrors(nextErrors); setWarnings(safety.warnings); if (Object.keys(nextErrors).length) { requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus()); return; } const finalData = resolveInstitutionSelections(submittedData, allFields), fallback = renderLetter(format, finalData); setGenerating(true); ctx.setGenerationNotice(''); let letter = fallback; try { const response = await fetch('/api/generate-letter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ letterType: format.baseFormatId || format.id, formData: finalData }) }); const result = await response.json().catch(() => ({})); if (!response.ok || !result.body) throw new Error(result.error || 'AI writing is unavailable.'); letter = { ...fallback, subject: result.subject || fallback.subject, body: result.body }; } catch { ctx.setGenerationNotice('AI writing is unavailable, so the approved template was used. You can still edit the letter.'); } finally { setGenerating(false); } ctx.setSelectedFormat({ ...format, universalFormatId: universalFormat.id }); ctx.setFormData(finalData); ctx.setGeneratedLetter(letter); ctx.setEditedLetter(letter); ctx.recordGeneration(format, finalData, letter); navigate('/preview'); };
  const saveCommon = () => { const finalData = resolveInstitutionSelections(data, allFields), profile = Object.fromEntries(COMMON_PROFILE_KEYS.filter(key => finalData[key]).map(key => [key, finalData[key]])); saveProfile(profile); setSaved(true); };
  const uploadSignature = event => { const file = event.target.files?.[0]; setSignatureError(''); if (!file) return; if (!['image/png', 'image/jpeg'].includes(file.type)) { setSignatureError('Choose a PNG or JPG signature image.'); return; } if (file.size > 1_500_000) { setSignatureError('Signature image must be smaller than 1.5 MB.'); return; } const reader = new FileReader(); reader.onload = () => { if (!ctx.setSignature(String(reader.result))) setSignatureError('There is not enough browser storage for this signature.'); }; reader.onerror = () => setSignatureError('The signature image could not be read.'); reader.readAsDataURL(file); };
  return <main className="container page-pad"><Link to="/" className="back-link"><ArrowLeft size={17}/> All formats</Link><div className="form-heading"><div><span className="section-kicker">{format.category}</span><h1>{format.name}</h1><p>{format.description}</p></div><span className="step-pill">Step 1 of 2</span></div><form onSubmit={submit} noValidate>
    <section className="institution-form-selector" aria-label="Institution format choice"><div><Building2/><span><b id="institution-selector-title">Select Institution (optional)</b><small>Choose a specific version, or keep the standard Universal format.</small></span></div><label htmlFor="letter-institution" className="visually-hidden">Select Institution (optional)</label><select id="letter-institution" className="form-select" value={selectedInstitution} onChange={event => switchInstitution(event.target.value)}><option value={UNIVERSAL}>Universal — Standard Format</option>{availableInstitutions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>{fallbackNotice && <p className="field-warning" role="status">{fallbackNotice}</p>}</section>
    <section className="form-panel"><div className="panel-title"><div><h2>Your letter details</h2><p>Fields marked * are required. Yellow messages are advisory checks; red messages must be fixed.</p></div></div><DynamicForm fields={allFields} data={data} onChange={change} errors={errors} warnings={warnings}/><div className="profile-actions"><button type="button" className="btn btn-soft" onClick={saveCommon}><Save size={17}/> {saved ? 'Details saved' : 'Save common details'}</button><button type="button" className="btn btn-link-danger" onClick={() => { clearProfile(); setSaved(false); }}><Trash2 size={16}/> Clear saved details</button></div></section>
    <section className="form-panel signature-panel"><div><h2>Saved signature <span className="optional-label">Optional</span></h2><p>Upload a transparent PNG or JPG. It stays on this device and appears in preview, PDF, and print.</p></div>{ctx.signature ? <div className="signature-manager"><img src={ctx.signature} alt="Saved student signature"/><button type="button" className="btn btn-soft" onClick={() => signatureInput.current?.click()}><ImagePlus size={17}/> Replace</button><button type="button" className="btn btn-link-danger" onClick={() => ctx.setSignature('')}><Trash2 size={16}/> Remove</button></div> : <button type="button" className="btn btn-soft" onClick={() => signatureInput.current?.click()}><ImagePlus size={17}/> Upload signature</button>}<input ref={signatureInput} className="visually-hidden" type="file" accept="image/png,image/jpeg" onChange={uploadSignature}/>{signatureError && <div className="invalid-feedback d-block" role="alert">{signatureError}</div>}</section>
    <div className="sticky-action"><span>A template-based letter remains available if AI writing is busy.</span><button className="btn btn-primary btn-lg" type="submit" disabled={generating}>{generating ? <><span className="spinner-border spinner-border-sm" aria-hidden="true"/> Writing letter…</> : <><Sparkles size={18}/> Generate letter <ArrowRight size={18}/></>}</button></div>
  </form></main>;
}
