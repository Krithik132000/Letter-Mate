import { FilePlus2, Files, Gauge, LogOut, Menu, Settings, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const links = [['/admin', Gauge, 'Dashboard', true], ['/admin/formats', Files, 'Letter formats'], ['/admin/institutional-formats', Files, 'Institutional formats'], ['/admin/formats/new', FilePlus2, 'Add new format'], ['/admin/settings', Settings, 'Settings']];
export default function AdminLayout() { const [open, setOpen] = useState(false), { logout } = useAuth(), navigate = useNavigate(); return <div className="admin-shell"><aside className={open ? 'admin-sidebar open' : 'admin-sidebar'}><div className="admin-brand"><span>SL</span><div>Letter Generator<small>Administrator</small></div><button onClick={() => setOpen(false)} aria-label="Close menu"><X/></button></div><nav>{links.map(([to, Icon, label, end]) => <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}><Icon size={19}/>{label}</NavLink>)}</nav><button className="logout-button" onClick={() => { logout(); navigate('/admin/login'); }}><LogOut size={19}/> Log out</button></aside><div className="admin-main"><header className="admin-mobile-head"><button onClick={() => setOpen(true)} aria-label="Open admin menu"><Menu/></button><b>Admin panel</b></header><Outlet/></div></div>; }
