import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

// This only controls what is shown. The API enforces the real permissions.
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}