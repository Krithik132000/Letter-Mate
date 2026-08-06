import { ArrowLeft, Eye, Mail, Monitor, Save, Smartphone } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import FieldBuilder from '../components/FieldBuilder';
import TemplateEditor from '../components/TemplateEditor';
import DynamicForm from '../../components/DynamicForm';
import LetterPreview from '../../components/LetterPreview';
import { useLetterFormats } from '../../context/LetterFormatContext';
import { findAvailableInstitutionId, getInstitutionNames } from '../../utils/institutionStorage';
import { renderLetter } from '../../utils/templateRenderer';
import { validateFormat } from '../../utils/validation';

const iso = () => new Date().toISOString();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const blank = active => ({ id: '', name: '', description: '', category: 'General', icon: 'FileText', displayOrder: 99, isActive: active, isBuiltIn: false, createdAt: iso(), updatedAt: iso(), fields: [{ key: 'studentName', label: 'Student name', type: 'text', placeholder: 'Your full name', required: true, displayOrder: 1, validationMessage: 'Student name is required.' }], template: { from: '{{studentName}}', to: 'The Head of the Department', date: '', subject: 'Formal request', salutation: 'Respected Sir/Madam,', body: 'I am {{studentName}}. I respectfully submit this request for your consideration.', closing: 'Kindly consider my request.\n\nThank you.', signature: 'Yours obediently,\n{{studentName}}' }, emailSettings: { enabled: true, defaultRecipient: '', defaultCc: '' } });
const sampleFor = field => { if (field.defaultValue) return field.defaultValue; const map = { studentName: '[Student Name]', registerNumber: '[Register Number]', department: '[Department]', degree: '[Degree]', year: '[Year]', section: '[Section]', collegeName: '[College Name]', recipientDesignation: '[Recipient Designation]', recipientDepartment: '[Recipient Department]', letterDate: '2026-08-05', email: 'student@example.com', phone: '9876543210', reason: '[Reason]', purpose: '[Purpose]' }; if (map[field.key]) return map[field.key]; if (field.type === 'date') return '2026-08-12'; if (field.type === 'time') return '10:30'; if (field.type === 'number') return '5'; if (['select', 'radio'].includes(field.type)) return field.options?.[0] || ''; if (field.type === 'checkbox') return true; return `[${field.label}]`; };

export default function FormatEditorPage({ institutionalMode = false }) {
  const { id } = useParams(), ctx = useLetterFormats(), navigate = useNavigate(), isEdit = Boolean(id);
  const basePath = institutionalMode ? '/admin/institutional-formats' : '/admin/formats';
  const collection = institutionalMode ? ctx.institutionalFormats : ctx.globalFormats;
  const source = collection.find(item => item.id === id);
  const startingFormat = source ? JSON.parse(JSON.stringify(source)) : blank(institutionalMode);
  const [format, setFormat] = useState(startingFormat);
  const [institutionName, setInstitutionName] = useState(source?.institutionName || '');
  const [errors, setErrors] = useState([]), [sample, setSample] = useState(() => Object.fromEntries(startingFormat.fields.map(field => [field.key, sampleFor(field)]))), [mode, setMode] = useState('desktop'), [saved, setSaved] = useState(false);
  const initial = useMemo(() => JSON.stringify({ format: startingFormat, institutionName: source?.institutionName || '' }), []);
  const rendered = useMemo(() => renderLetter(format, sample), [format, sample]);
  const institutionNames = getInstitutionNames();
  if (isEdit && !source) return <div className="admin-page"><div className="empty-state"><h2>Format not found or access denied</h2><p>The requested format is unavailable.</p><button className="btn btn-primary" onClick={() => navigate(basePath)}>Return to formats</button></div></div>;
  const setBasic = (key, value) => setFormat(current => ({ ...current, [key]: value }));
  const fieldsChange = fields => { setFormat(current => ({ ...current, fields })); setSample(current => { const next = { ...current }; fields.forEach(field => { if (next[field.key] === undefined) next[field.key] = sampleFor(field); }); return next; }); };
  const save = event => {
    event.preventDefault();
    const extraErrors = [];
    if (institutionalMode && !institutionName.trim()) extraErrors.push('Institution name is required.');
    if (institutionalMode && !format.baseFormatId) extraErrors.push('Choose the Universal letter type this format replaces.');
    if (format.emailSettings?.defaultRecipient && !emailPattern.test(format.emailSettings.defaultRecipient.trim())) extraErrors.push('Default recipient email must be valid.');
    if (format.emailSettings?.defaultCc && !format.emailSettings.defaultCc.split(',').every(value => emailPattern.test(value.trim()))) extraErrors.push('Default CC addresses must be valid and separated by commas.');
    const institutionId = institutionalMode ? (source?.institutionId || findAvailableInstitutionId(institutionName)) : undefined;
    const next = { ...format, ...(institutionalMode ? { institutionId, institutionName: institutionName.trim(), isInstitutional: true } : {}), displayOrder: Number(format.displayOrder) || collection.length + 1, updatedAt: iso(), emailSettings: { enabled: true, defaultRecipient: '', defaultCc: '', ...format.emailSettings } };
    const existing = [...ctx.globalFormats, ...ctx.institutionalFormats].filter(item => item.id !== source?.id);
    const found = [...extraErrors, ...validateFormat(next, existing)];
    setErrors(found);
    if (found.length) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (isEdit) ctx.updateFormat(next); else ctx.addFormat(next, { institutional: institutionalMode });
    setSaved(true);
    setTimeout(() => navigate(basePath, { state: { notice: `${next.name} saved successfully.` }, replace: true }), 350);
  };
  const cancel = () => { const dirty = JSON.stringify({ format, institutionName }) !== initial; if (dirty && !window.confirm('Discard unsaved changes?')) return; navigate(basePath); };
  return <form className="admin-page editor-page" onSubmit={save} noValidate>
    <div className="admin-page-head sticky-editor-head"><div><button type="button" className="back-link" onClick={cancel}><ArrowLeft/> Formats</button><h1>{isEdit ? 'Edit format' : institutionalMode ? 'Add institutional format' : 'Add new format'}</h1><p>{isEdit ? `Updating ${format.name}` : 'Build a reusable student form and letter template.'}</p></div><button className="btn btn-primary" type="submit"><Save size={17}/> {saved ? 'Saved' : 'Save format'}</button></div>
    {errors.length > 0 && <div className="alert alert-danger" role="alert"><b>Please fix the following:</b><ul>{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
    <div className="editor-split"><div className="editor-settings">
      {institutionalMode && <section className="builder-section institution-editor-section"><div className="builder-heading"><div><h2>Institution</h2><p>This format is stored and shown under this institution.</p></div></div><label>Institution name <span className="required">*</span>{isEdit ? <><input className="form-control" value={institutionName} readOnly aria-readonly="true"/><small>To move a format, duplicate it for the new institution and delete this one.</small></> : <><input className="form-control" list="institution-names" value={institutionName} onChange={event => setInstitutionName(event.target.value)} required/><datalist id="institution-names">{institutionNames.map(item => <option key={item.id} value={item.name}/>)}</datalist></>}</label><label>Universal letter type <span className="required">*</span><select className="form-select" value={format.baseFormatId || ''} onChange={event => setBasic('baseFormatId', event.target.value)}><option value="">Choose a letter type</option>{ctx.globalFormats.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select><small>Students see this institutional version when they open the matching Universal letter type.</small></label></section>}
      <section className="builder-section"><div className="builder-heading"><div><h2>Basic information</h2><p>Help students quickly understand when to use this format.</p></div></div><div className="basic-grid"><label>Format name<input className="form-control" value={format.name} onChange={event => setBasic('name', event.target.value)}/></label><label>Unique format ID{isEdit ? <><input className="form-control" value={format.id} disabled title="Format ID cannot be changed after creation"/><small>Format ID cannot be changed after creation.</small></> : <input className="form-control" value={format.id} onChange={event => setBasic('id', event.target.value.toLowerCase().replace(/\s+/g, '-'))}/>}</label><label className="span-2">Short description<textarea className="form-control" rows="2" value={format.description} onChange={event => setBasic('description', event.target.value)}/></label><label>Category<input className="form-control" value={format.category} onChange={event => setBasic('category', event.target.value)}/></label><label>Icon<select className="form-select" value={format.icon} onChange={event => setBasic('icon', event.target.value)}>{['FileText', 'CalendarDays', 'BadgeCheck', 'Trophy', 'ShieldCheck', 'BriefcaseBusiness', 'IndianRupee', 'FilePenLine'].map(icon => <option key={icon}>{icon}</option>)}</select></label><label>Display order<input className="form-control" type="number" min="1" value={format.displayOrder} onChange={event => setBasic('displayOrder', event.target.value)}/></label><label className="check-label"><input type="checkbox" checked={format.isActive} onChange={event => setBasic('isActive', event.target.checked)}/> Active and visible to students</label></div></section>
      <FieldBuilder fields={format.fields} onChange={fieldsChange}/><TemplateEditor template={format.template} fields={format.fields} onChange={template => setFormat(current => ({ ...current, template }))}/>
      <details className="builder-section email-settings"><summary><Mail size={18}/> Email settings <span>Optional</span></summary><div className="basic-grid"><label>Default recipient email<input className="form-control" type="email" value={format.emailSettings?.defaultRecipient || ''} onChange={event => setFormat(current => ({ ...current, emailSettings: { ...current.emailSettings, defaultRecipient: event.target.value } }))}/></label><label>Default CC addresses<input className="form-control" placeholder="one@example.com, two@example.com" value={format.emailSettings?.defaultCc || ''} onChange={event => setFormat(current => ({ ...current, emailSettings: { ...current.emailSettings, defaultCc: event.target.value } }))}/></label><label className="check-label span-2"><input type="checkbox" checked={format.emailSettings?.enabled !== false} onChange={event => setFormat(current => ({ ...current, emailSettings: { ...current.emailSettings, enabled: event.target.checked } }))}/> Support Email Format mode</label></div></details>
    </div><aside className={`live-preview ${mode}`} id="preview"><div className="live-preview-head"><div><Eye/><span><b>Live preview</b><small>Updates as you type</small></span></div><div className="preview-switch"><button type="button" className={mode === 'desktop' ? 'active' : ''} onClick={() => setMode('desktop')} aria-label="Desktop preview"><Monitor/></button><button type="button" className={mode === 'mobile' ? 'active' : ''} onClick={() => setMode('mobile')} aria-label="Mobile preview"><Smartphone/></button></div></div><div className="sample-form"><h3>Sample student data</h3>{format.fields.map(field => <DynamicForm key={field.key} fields={[field]} data={sample} errors={{}} onChange={(key, value) => setSample(current => ({ ...current, [key]: value }))}/>)}</div><div className="mini-preview"><LetterPreview letter={rendered}/></div></aside></div>
  </form>;
}
