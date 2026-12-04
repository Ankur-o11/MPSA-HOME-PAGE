import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Award,
  Image as ImageIcon,
  Bell,
  Calendar,
  Trophy,
  Building,
  BookOpen,
  FileText,
  Phone,
  Settings,
  LogOut,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  LayoutGrid,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiService, subscribeContactSettings } from '../../services/api';
import SchoolLogo from '../../components/SchoolLogo';

export default function AdminSidebar({ mobileOpen, onCloseMobile }) {
  const { logout } = useAuth();
  const [logoUrl, setLogoUrl] = React.useState('');

  React.useEffect(() => {
    const unsub = subscribeContactSettings((data) => {
      if (data?.logoUrl !== undefined) setLogoUrl(data.logoUrl);
    });
    apiService.getContactSettings().then((data) => {
      if (data?.logoUrl) setLogoUrl(data.logoUrl);
    });
    return unsub;
  }, []);

  return (
    <aside className={`admin-sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="admin-sidebar-header">
        <div
          className="admin-brand-icon"
          style={{
            backgroundColor: '#0c1017',
            border: '1.5px solid #D4AF37',
            padding: '2px',
            overflow: 'hidden'
          }}
        >
          <SchoolLogo logoUrl={logoUrl} size={20} />
        </div>
        <div className="admin-brand-title">
          MPSA School
          <span>Website CMS</span>
        </div>
      </div>

      <ul className="admin-nav-list">
        <li>
          <NavLink to="/admin/dashboard" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/homepage" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <Sparkles size={18} /> Homepage Studio
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/cards" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <LayoutGrid size={18} /> Website Cards
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/student-cards" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <GraduationCap size={18} /> Student Cards Management
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/settings" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <Settings size={18} /> Brand, Logo &amp; Page SEO
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/contact" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <Phone size={18} /> Contact, Socials &amp; Maps
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/about" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <FileText size={18} /> About Page
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/academics" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <BookOpen size={18} /> Academics Page
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/admissions" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <FileText size={18} /> Admissions Page
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/facilities" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <Building size={18} /> Facilities / Campus
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/teachers" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <Users size={18} /> Faculty &amp; Teachers
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/principal" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <UserCheck size={18} /> Principal&apos;s Message
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/director" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <UserCheck size={18} /> Director / Manager
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/founder-profile" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <Award size={18} /> Founder Profile
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/achievements" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <Trophy size={18} /> Achievements
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/advantages" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <ShieldCheck size={18} /> Core Pillars
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/gallery" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <ImageIcon size={18} /> Photo Gallery
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/notices" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <Bell size={18} /> Notices &amp; Circulars
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/events" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={onCloseMobile}>
            <Calendar size={18} /> School Events
          </NavLink>
        </li>

        <li style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-nav-link"
            style={{ color: '#F2CA50' }}
          >
            <ExternalLink size={17} /> Preview Live Website
          </a>
          <button
            type="button"
            className="admin-nav-link"
            style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}
            onClick={logout}
          >
            <LogOut size={18} color="#F87171" /> Logout
          </button>
        </li>
      </ul>
    </aside>
  );
}
