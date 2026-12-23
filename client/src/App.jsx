import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import CategoryManagement from './pages/CategoryManagement';
import Dashboard from './pages/Dashboard';
import NewTicket from './pages/NewTicket';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import TicketDetails from './pages/TicketDetails';
import TicketList from './pages/TicketList';
import UserManagement from './pages/UserManagement';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="tickets" element={<TicketList />} />
          <Route element={<ProtectedRoute roles={['customer']} />}>
            <Route path="tickets/new" element={<NewTicket />} />
          </Route>
          <Route element={<ProtectedRoute roles={['customer', 'employee', 'admin']} />}>
            <Route path="tickets/:id" element={<TicketDetails />} />
          </Route>
          <Route element={<ProtectedRoute roles={['employee']} />}>
            <Route path="assigned" element={<TicketList />} />
          </Route>
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="users" element={<UserManagement />} />
            <Route path="categories" element={<CategoryManagement />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}