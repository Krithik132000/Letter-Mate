import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LetterFormPage from './pages/LetterFormPage';
import PreviewPage from './pages/PreviewPage';
import HistoryPage from './pages/HistoryPage';
import NotFoundPage from './pages/NotFoundPage';
import AdminLayout from './admin/components/AdminLayout';
import AdminLoginPage from './admin/pages/AdminLoginPage';
import AdminDashboardPage from './admin/pages/AdminDashboardPage';
import ManageFormatsPage from './admin/pages/ManageFormatsPage';
import FormatEditorPage from './admin/pages/FormatEditorPage';
import AdminSettingsPage from './admin/pages/AdminSettingsPage';

export default function App() { const location = useLocation(), admin = location.pathname.startsWith('/admin'); return <>{!admin && <Header/>}<Routes><Route path="/" element={<HomePage/>}/><Route path="/letter/:formatId" element={<LetterFormPage/>}/><Route path="/preview" element={<PreviewPage/>}/><Route path="/history" element={<HistoryPage/>}/><Route path="/admin/login" element={<AdminLoginPage/>}/><Route element={<ProtectedRoute/>}><Route path="/admin" element={<AdminLayout/>}><Route index element={<AdminDashboardPage/>}/><Route path="formats" element={<ManageFormatsPage/>}/><Route path="formats/new" element={<FormatEditorPage/>}/><Route path="formats/:id/edit" element={<FormatEditorPage/>}/><Route path="settings" element={<AdminSettingsPage/>}/></Route></Route><Route path="*" element={<NotFoundPage/>}/></Routes></>; }
