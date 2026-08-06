import { FileClock, FileText, Menu, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useInstitution } from '../context/InstitutionContext';

export default function Header() {
  const [open, setOpen] = useState(false), { institution, institutions, selectedInstitutionId, selectInstitution } = useInstitution();
  const name = institution?.name || 'Student Letter';
  return <header className="site-header no-print"><div className="container header-inner"><Link className="brand" to="/">{institution?.logo ? <img className="brand-logo" src={institution.logo} alt={`${name} logo`}/> : <span className="brand-mark"><FileText size={21}/></span>}<span>{name === 'Your College' ? 'Student Letter' : name} <b>Generator</b></span></Link><div className="institution-switcher"><label htmlFor="header-institution">College</label><select id="header-institution" value={selectedInstitutionId} onChange={event => selectInstitution(event.target.value)} aria-label="Select college"><option value="">Select college</option>{institutions.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div><button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}>{open ? <X/> : <Menu/>}</button><nav className={open ? 'open' : ''} aria-label="Main navigation"><NavLink to="/" onClick={() => setOpen(false)}>Letter formats</NavLink><NavLink to="/history" onClick={() => setOpen(false)}><FileClock size={16}/> History</NavLink><NavLink to="/admin/login" onClick={() => setOpen(false)}><ShieldCheck size={16}/> Admin panel</NavLink></nav></div></header>;
}
