import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon } from './Icons';

export default function Sidebar() {
  const { user, logout, isAdmin, isReceptionist } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.name?.split(' ').map(n => n[0]).slice(0, 2).join('') || 'U';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-title">🏥 CareTrack</div>
        <div className="logo-sub">Medical Record System</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Main</div>
        <NavLink to="/dashboard" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <Icon name="dashboard" size={16} /> Dashboard
        </NavLink>

        <div className="nav-section-label">Records</div>

        {/* Doctors — admin manages, receptionist views (to assign), clinician hidden */}
        {(isAdmin || isReceptionist) && (
          <NavLink to="/doctors" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <Icon name="doctors" size={16} /> Doctors
          </NavLink>
        )}

        <NavLink to="/patients" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <Icon name="patients" size={16} /> Patients
        </NavLink>

        {/* Diagnoses — hidden from receptionist in nav but readable via patient profile */}
        {!isReceptionist && (
          <NavLink to="/diseases" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <Icon name="diseases" size={16} /> Diagnoses
          </NavLink>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
        <button className="btn-logout" onClick={handleLogout}>
          <Icon name="logout" size={14} /> Sign Out
        </button>
      </div>
    </aside>
  );
}
