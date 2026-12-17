
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationCenter from './NotificationCenter';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const name = user?.name || 'Student';
  const email = user?.email || '';
  const photo = user?.profilePhoto;
  const initial = name.charAt(0).toUpperCase();

  return (
    <div className="shell">
      <aside className="sidebar">

        <div className="sidebar-brand">
          <div className="brand-icon">📚</div>
          <h2>Smart Study Planner</h2>
        </div>

        <p className="nav-heading">MAIN MENU</p>

        <nav className="sidebar-nav">
          <NavLink to="/" end>
            <span>🏠</span> Dashboard
          </NavLink>

          <NavLink to="/profile">
            <span>👤</span> Profile
          </NavLink>

          <NavLink to="/add">
            <span>➕</span> Add Session
          </NavLink>

          <NavLink to="/sessions">
            <span>📅</span> All Sessions
          </NavLink>
        </nav>

        <div className="sidebar-bottom">

          <button
            type="button"
            className="account-card"
            onClick={() => navigate('/profile')}
            title="View your profile"
          >
            <div className="profile-avatar">
              {photo ? (
                <img src={photo} alt="Profile" />
              ) : (
                initial
              )}
              <span className="online-dot"></span>
            </div>

            <div className="profile-info">
              <strong>{name}</strong>
              <small>{email}</small>
            </div>
          </button>

          <button
            className="logout-button"
            onClick={logout}
          >
            <span>↪</span> Log Out
          </button>

        </div>
      </aside>

      <main>
        <div className="notification-toolbar">
          <NotificationCenter />
        </div>

        <Outlet />
      </main>
    </div>
  );
}
