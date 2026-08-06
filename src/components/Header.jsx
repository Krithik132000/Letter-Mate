import { FileClock, FileText, Menu, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Header() { const [open, setOpen] = useState(false); return <header className="site-header no-print"><div className="container header-inner"><Link className="brand" to="/"><span className="brand-mark"><FileText size={21}/></span><span>Letter<b>Mate</b></span></Link><button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}>{open ? <X/> : <Menu/>}</button><nav className={open ? 'open' : ''} aria-label="Main navigation"><NavLink to="/" onClick={() => setOpen(false)}>Letter formats</NavLink><NavLink to="/history" onClick={() => setOpen(false)}><FileClock size={16}/> History</NavLink><NavLink to="/admin/login" onClick={() => setOpen(false)}><ShieldCheck size={16}/> Admin panel</NavLink></nav></div></header>; }
