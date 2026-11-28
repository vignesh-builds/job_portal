import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckSquare,
  FileText,
  FolderKanban,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';
import { formatEnumLabel } from '../utils/formatters';
import './DashboardLayout.css';

const NAV_CONFIG = {
  [ROLES.JOB_SEEKER]: [
    { to: '/job-seeker/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/jobs', label: 'Find Jobs', icon: Search },
    { to: '/job-seeker/profile', label: 'My Profile', icon: User },
    { to: '/job-seeker/resume', label: 'Resume Manager', icon: FileText },
    { to: '/job-seeker/applications', label: 'My Applications', icon: Briefcase },
    { to: '/job-seeker/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
    { to: '/job-seeker/notifications', label: 'Notifications', icon: Bell },
  ],
  [ROLES.RECRUITER]: [
    { to: '/recruiter/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/recruiter/profile', label: 'Company Profile', icon: Building2 },
    { to: '/recruiter/jobs/create', label: 'Post a Job', icon: PlusCircle },
    { to: '/recruiter/jobs', label: 'Manage Jobs', icon: FolderKanban },
    { to: '/recruiter/interviews', label: 'Interviews', icon: Calendar },
    { to: '/recruiter/notifications', label: 'Notifications', icon: Bell },
  ],
  [ROLES.ADMIN]: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/jobs', label: 'Jobs & Approvals', icon: CheckSquare },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = NAV_CONFIG[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-shell">
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="navbar-brand">
            <span className="brand-icon">
              <Briefcase size={18} />
            </span>
            <span>JobConnect</span>
          </Link>
          <button
            className="sidebar-toggle-btn"
            style={{ color: 'white', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to.endsWith('dashboard') || item.to === '/recruiter/jobs'}
                className="sidebar-link"
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="btn btn-outline" style={{ width: '100%' }} onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              className="sidebar-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <Link to="/" className="btn btn-outline btn-sm">
              <Globe size={15} /> Public Site
            </Link>
          </div>

          <div className="topbar-user">
            <div className="user-pill">
              <div className="user-pill-name">{user?.fullName}</div>
              <div className="user-pill-role">{formatEnumLabel(user?.role)}</div>
            </div>
          </div>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
