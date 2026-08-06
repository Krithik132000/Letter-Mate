import { Copy, Edit3, Eye, Plus, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLetterFormats } from '../../context/LetterFormatContext';

export default function InstitutionalFormatsPage() {
  const ctx = useLetterFormats(), location = useLocation();
  const [filter, setFilter] = useState('all');
  const institutions = useMemo(() => [...new Map(ctx.institutionalFormats.map(item => [item.institutionId, item.institutionName])).entries()].sort((a, b) => a[1].localeCompare(b[1])), [ctx.institutionalFormats]);
  const visible = filter === 'all' ? ctx.institutionalFormats : ctx.institutionalFormats.filter(item => item.institutionId === filter);
  const groups = useMemo(() => Object.entries(visible.reduce((result, format) => { (result[format.institutionName] ||= []).push(format); return result; }, {})).sort(([a], [b]) => a.localeCompare(b)), [visible]);
  const remove = format => {
    if (window.confirm(`Delete “${format.name}” from ${format.institutionName}?\n\nThis action cannot be undone.`)) ctx.removeInstitutionalFormat(format.id, format.institutionId);
  };
  return <div className="admin-page">
    <div className="admin-page-head"><div><span className="section-kicker">Institution library</span><h1>Institutional formats</h1><p>Create institution-specific versions while keeping Universal formats unchanged.</p></div><Link className="btn btn-primary" to="/admin/institutional-formats/new"><Plus size={17}/> Add institutional format</Link></div>
    {location.state?.notice && <div className="alert alert-success" role="status">{location.state.notice}</div>}
    {institutions.length > 0 && <div className="institution-filter"><label htmlFor="institution-filter">Filter by institution</label><select id="institution-filter" className="form-select" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All institutions</option>{institutions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></div>}
    {!groups.length ? <div className="empty-state"><h2>No institutional formats yet.</h2><p>Add your first one.</p><Link className="btn btn-primary" to="/admin/institutional-formats/new"><Plus size={17}/> Add institutional format</Link></div> : groups.map(([institutionName, formats]) => <section className="institution-format-group" key={institutionName}><div className="institution-group-head"><h2>{institutionName}</h2><span>{formats.length} {formats.length === 1 ? 'format' : 'formats'}</span></div><div className="format-admin-list">{formats.sort((a, b) => a.displayOrder - b.displayOrder).map(format => <article className="format-row institutional-row" key={`${format.institutionId}-${format.id}`}><div className="format-info"><div className="format-title"><h3>{format.name}</h3><span className={format.isActive ? 'status active' : 'status inactive'}>{format.isActive ? 'Active' : 'Inactive'}</span><span className="type-badge">{institutionName}</span></div><p>{format.description}</p><small>{format.category} · {format.fields.length} fields · Updated {new Date(format.updatedAt).toLocaleDateString('en-IN')}</small></div><div className="format-actions"><Link title="Edit" aria-label={`Edit ${format.name}`} to={`/admin/institutional-formats/${format.id}/edit`}><Edit3/></Link><Link title="Preview" aria-label={`Preview ${format.name}`} to={`/admin/institutional-formats/${format.id}/edit#preview`}><Eye/></Link><button title="Duplicate" aria-label={`Duplicate ${format.name}`} onClick={() => ctx.duplicateInstitutionalFormat(format.id, format.institutionId)}><Copy/></button><button title={format.isActive ? 'Disable' : 'Enable'} aria-label={`${format.isActive ? 'Disable' : 'Enable'} ${format.name}`} onClick={() => ctx.toggleInstitutionalFormat(format.id, format.institutionId)}>{format.isActive ? <ToggleRight/> : <ToggleLeft/>}</button><button className="danger" title="Delete" aria-label={`Delete ${format.name}`} onClick={() => remove(format)}><Trash2/></button></div></article>)}</div></section>)}
  </div>;
}
