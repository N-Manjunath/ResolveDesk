import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const link = ({ isActive }) => (isActive ? 'border-b-2 border-amber pb-1' : 'pb-1 opacity-80 hover:opacity-100');

export default function Layout() {
  const { user, logout } = useAuth();
  const links = {
    customer: [
      ['Dashboard', '/'],
      ['New complaint', '/tickets/new'],
      ['My complaints', '/tickets'],
      ['Notifications', '/notifications'],
    ],
    employee: [
      ['Dashboard', '/'],
      ['Assigned complaints', '/assigned'],
      ['Notifications', '/notifications'],
    ],
    admin: [
      ['Dashboard', '/'],
      ['All complaints', '/tickets'],
      ['Users', '/users'],
      ['Categories', '/categories'],
      ['Notifications', '/notifications'],
    ],
  }[user.role] || [];

  return (
    <>
      <header className="bg-ink text-white">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <span className="mr-auto font-display text-xl font-bold">ResolveDesk</span>
          {links.map(([label, to]) => (
            <NavLink key={to} to={to} end={to === '/'} className={link}>{label}</NavLink>
          ))}
          <NavLink to="/profile" className={link}>Profile</NavLink>
          <button onClick={() => logout().catch((e) => window.alert(e.message))} className="pb-1 opacity-80 hover:opacity-100">
            Log out ({user.role})
          </button>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8"><Outlet /></main>
    </>
  );
}