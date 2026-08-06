import { ArrowRight, Boxes, Building2, CircleCheck, CircleOff, Clock3, FilePlus2, Library } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLetterFormats } from '../../context/LetterFormatContext';

export default function AdminDashboardPage() {
  const { formats, institutionalFormats } = useLetterFormats();
  const institutionCount = new Set(institutionalFormats.map(format => format.institutionId)).size;
  const stats = [['Total formats', formats.length, Boxes], ['Active', formats.filter(format => format.isActive).length, CircleCheck], ['Inactive', formats.filter(format => !format.isActive).length, CircleOff], ['Built-in', formats.filter(format => format.isBuiltIn).length, Library], ['Custom', formats.filter(format => !format.isBuiltIn).length, FilePlus2]];
  const recent = [...formats].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5);
  return <div className="admin-page">
    <div className="admin-page-head"><div><span className="section-kicker">Overview</span><h1>Good to see you.</h1><p>Universal formats and institution-specific versions in one admin panel.</p></div><Link className="btn btn-primary" to="/admin/formats/new"><FilePlus2 size={17}/> Add new format</Link></div>
    <div className="stats-grid">{stats.map(([label, value, Icon]) => <article className="stat-card" key={label}><span><Icon/></span><div><strong>{value}</strong><small>{label}</small></div></article>)}</div>
    <article className="admin-card institutional-stat"><span><Building2/></span><div><strong>{institutionalFormats.length}</strong><small>Institutional formats</small><p>{institutionalFormats.filter(format => format.isActive).length} active across {institutionCount} {institutionCount === 1 ? 'institution' : 'institutions'}</p></div><Link to="/admin/institutional-formats">Manage <ArrowRight size={16}/></Link></article>
    <section className="admin-card"><div className="card-heading"><div><h2>Recently modified</h2><p>Your five most recently updated Universal formats.</p></div><Link to="/admin/formats">View all <ArrowRight size={16}/></Link></div><div className="recent-list">{recent.map(format => <Link to={`/admin/formats/${format.id}/edit`} key={format.id}><span className="recent-icon"><Clock3/></span><span><b>{format.name}</b><small>{format.category} · {format.fields.length} fields</small></span><time>{new Date(format.updatedAt).toLocaleDateString('en-IN')}</time></Link>)}</div></section>
  </div>;
}
