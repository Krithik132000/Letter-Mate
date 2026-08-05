import { Navigate, Outlet, useLocation } from 'react-router-dom';import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute(){const{isAuthenticated}=useAuth(),location=useLocation();return isAuthenticated?<Outlet/>:<Navigate to="/admin/login" replace state={{from:location}}/>;}
