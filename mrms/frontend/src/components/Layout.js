import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/doctors': 'Doctors',
  '/patients': 'Patients',
  '/diseases': 'Diagnoses',
};

export default function Layout({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  const title = Object.entries(pageTitles).find(([k]) => location.pathname.startsWith(k))?.[1] || 'CareTrack MRMS';

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-title">{title}</div>
          <span className="topbar-badge">{user?.role}</span>
        </header>
        <main className="page-body">{children}</main>
      </div>
    </div>
  );
}
