import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Image as ImageIcon,
  Bell,
  Calendar,
  Trophy,
  UserCheck,
  Award,
  ChevronRight,
  ShieldCheck,
  Settings,
  Phone,
  BookOpen,
  Building,
  FileText,
  ExternalLink,
  LayoutGrid,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../../config/api';

const QUICK_MODULES = [
  {
    title: 'Homepage Studio',
    desc: 'Manage hero headlines, images, sections, visibility, ordering, and live device preview.',
    to: '/admin/homepage',
    cta: 'Open Homepage Studio',
    primary: true,
    Icon: Award
  },
  {
    title: 'Website Cards Management',
    desc: 'Edit text, images, button links, order & visibility across every card on all pages with preview.',
    to: '/admin/cards',
    cta: 'Manage All Website Cards',
    primary: true,
    Icon: LayoutGrid
  },
  {
    title: 'Student Cards Management',
    desc: 'Add, edit, upload student photos, rank & class achievements displayed on the Homepage.',
    to: '/admin/student-cards',
    cta: 'Manage Student Cards',
    primary: true,
    Icon: GraduationCap
  },
  {
    title: 'Logo, Media & Page SEO',
    desc: 'Upload school logo, manage site media assets, footer text, and per-page SEO metadata.',
    to: '/admin/settings',
    cta: 'Manage Brand & SEO',
    Icon: Settings
  },
  {
    title: 'Contact, Socials & Maps',
    desc: 'Update phone numbers, WhatsApp, emails, address, Google Maps embed, and social links.',
    to: '/admin/contact',
    cta: 'Manage Contact & Socials',
    Icon: Phone
  },
  {
    title: 'About & Pillars',
    desc: 'Edit About Us hero copy, history, educational vision, mission, and campus ethos.',
    to: '/admin/about',
    cta: 'Manage About Page',
    Icon: FileText
  },
  {
    title: 'Academics & Syllabi',
    desc: 'Manage curriculum overview, methodology, classes offered, exams, and dual-prep copy.',
    to: '/admin/academics',
    cta: 'Manage Academics',
    Icon: BookOpen
  },
  {
    title: 'Admissions & FAQs',
    desc: 'Toggle admission open status, session year, steps, documents, fee note, and FAQs.',
    to: '/admin/admissions',
    cta: 'Manage Admissions',
    Icon: FileText
  },
  {
    title: 'Faculty & Teachers',
    desc: 'Add, update, or remove faculty profiles, qualifications, subjects, and photographs.',
    to: '/admin/teachers',
    cta: 'Manage Faculty',
    Icon: Users
  },
  {
    title: 'Campus Facilities',
    desc: 'Manage labs, smart classrooms, sports grounds, transport, and facility imagery.',
    to: '/admin/facilities',
    cta: 'Manage Facilities',
    Icon: Building
  },
  {
    title: 'Notices & Events',
    desc: 'Publish official circulars, exam notices, and school events with event photo albums.',
    to: '/admin/notices',
    cta: 'Manage Notices',
    Icon: Bell
  },
  {
    title: 'Photo Gallery',
    desc: 'Upload campus photographs, assign categories, captions, and display ordering.',
    to: '/admin/gallery',
    cta: 'Manage Gallery',
    Icon: ImageIcon
  },
  {
    title: "Principal's Message",
    desc: 'Update principal credentials, welcome quote, address paragraphs, and portrait.',
    to: '/admin/principal',
    cta: 'Manage Principal',
    Icon: UserCheck
  },
  {
    title: 'Director & Founder',
    desc: 'Manage Director / Manager biography and Founder Patron profile, milestones, and legacy.',
    to: '/admin/director',
    cta: 'Manage Leadership',
    Icon: ShieldCheck
  }
];

export default function AdminDashboard() {
  const { authFetch, adminUser } = useAuth();
  const [stats, setStats] = useState({
    totalTeachers: 8,
    totalGallery: 12,
    publishedNotices: 6,
    upcomingEvents: 3,
    totalAchievements: 6
  });

  useEffect(() => {
    let active = true;
    async function loadStats() {
      try {
        const res = await authFetch(`${API_BASE_URL}/admin/stats`);
        if (res.ok) {
          const data = await res.json();
          if (active && data.stats) setStats(data.stats);
        }
      } catch {
        // Fallback stats shown cleanly
      }
    }
    loadStats();
    return () => {
      active = false;
    };
  }, [authFetch]);

  return (
    <div className="admin-dashboard">
      <div
        style={{
          background: 'linear-gradient(135deg, #101827, #123B63)',
          color: 'var(--bg-white)',
          padding: '2rem 2.5rem',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '2rem',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.25rem'
        }}
      >
        <div>
          <span className="section-badge" style={{ backgroundColor: 'rgba(212,167,44,0.2)', color: 'var(--accent-gold)' }}>
            <ShieldCheck size={14} style={{ display: 'inline', marginRight: '0.3rem' }} /> MPSA Website CMS
          </span>
          <h2 style={{ fontSize: '1.9rem', color: 'var(--bg-white)', margin: '0.5rem 0' }}>
            Welcome back, {adminUser?.name || 'Administrator'}
          </h2>
          <p style={{ color: '#E2E8F0', fontSize: '1rem', maxWidth: '640px', margin: 0 }}>
            Centrally manage all pages, text, logos, media assets, faculty, notices, SEO metadata, and contact details for Maharana Pratap Science Academy.
          </p>
        </div>

        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
          style={{ flexShrink: 0 }}
        >
          <span>View Live Website</span>
          <ExternalLink size={16} />
        </a>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon"><Users size={26} /></div>
          <div className="stat-info">
            <h4>Total Teachers</h4>
            <div className="stat-number">{stats.totalTeachers}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"><ImageIcon size={26} /></div>
          <div className="stat-info">
            <h4>Gallery Images</h4>
            <div className="stat-number">{stats.totalGallery}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"><Bell size={26} /></div>
          <div className="stat-info">
            <h4>Published Notices</h4>
            <div className="stat-number">{stats.publishedNotices}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"><Calendar size={26} /></div>
          <div className="stat-info">
            <h4>Upcoming Events</h4>
            <div className="stat-number">{stats.upcomingEvents}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"><Trophy size={26} /></div>
          <div className="stat-info">
            <h4>Achievements</h4>
            <div className="stat-number">{stats.totalAchievements}</div>
          </div>
        </div>
      </div>

      <div className="admin-card-box">
        <h3 style={{ fontSize: '1.3rem', color: 'var(--primary-navy)', marginBottom: '1.25rem' }}>
          Website Content Modules
        </h3>

        <div className="why-mpsa-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
          {QUICK_MODULES.map(({ title, desc, to, cta, primary, Icon }) => (
            <div key={to} className="why-card" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <Icon size={26} color="#123B63" style={{ marginBottom: '0.65rem' }} />
                <h4>{title}</h4>
                <p style={{ marginBottom: '1rem' }}>{desc}</p>
              </div>
              <Link to={to} className={`btn btn-sm ${primary ? 'btn-primary' : 'btn-outline'}`}>
                {cta} <ChevronRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
