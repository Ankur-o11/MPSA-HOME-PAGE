import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  Mail,
  FileText,
  Calendar,
  Eye,
  Search,
  X,
  ArrowDown,
  ArrowUp,
  RefreshCw,
  MapPin,
  Phone,
  Info,
  Printer,
  Download,
  GraduationCap,
  Inbox,
  Bookmark,
  CheckCircle2
} from 'lucide-react';

import SEO from '../components/SEO';
import { noticesData as defaultNotices } from '../data/notices';
import { SCHOOL_CONFIG } from '../data/config';
import { apiService } from '../services/api';
import { getUploadUrl } from '../config/api';

const CATEGORIES = ['All', 'Admissions', 'Examination', 'Academic', 'General', 'Event', 'Holiday'];

function getCategoryStyle(category = '') {
  switch (category) {
    case 'Admissions':
      return { bg: 'rgba(242, 202, 80, 0.14)', color: '#f2ca50' };
    case 'Examination':
      return { bg: 'rgba(55, 74, 99, 0.5)', color: '#d2e4ff' };
    case 'Academic':
      return { bg: 'rgba(206, 175, 112, 0.25)', color: '#ecca89' };
    case 'Event':
      return { bg: 'rgba(242, 202, 80, 0.2)', color: '#ffdea0' };
    case 'Holiday':
      return { bg: 'rgba(147, 0, 10, 0.45)', color: '#ffb4ab' };
    default:
      return { bg: '#31353c', color: '#d0c5af' };
  }
}

function getNoticeRefCode(notice, idx) {
  const shortCat = (notice.category || 'GEN').slice(0, 4).toUpperCase();
  return notice.refCode || `MPSA/${shortCat}/2026-0${idx + 1}`;
}

export default function Notices() {
  const [notices, setNotices] = useState(defaultNotices);
  const [contactSettings, setContactSettings] = useState(SCHOOL_CONFIG);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('desc');
  const [activeNotice, setActiveNotice] = useState(null);
  const [crestFailed, setCrestFailed] = useState(false);
  const [pdfNotice, setPdfNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function loadNoticesPageData() {
      const [noticeData, cData] = await Promise.all([
        apiService.getNotices(),
        apiService.getContactSettings()
      ]);
      if (!active) return;
      if (Array.isArray(noticeData) && noticeData.length > 0) setNotices(noticeData);
      if (cData) setContactSettings(cData);
    }
    loadNoticesPageData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeNotice) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveNotice(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeNotice]);

  const categoryCounts = useMemo(() => {
    const map = { All: notices.length };
    CATEGORIES.filter((c) => c !== 'All').forEach((cat) => {
      map[cat] = notices.filter((n) => n.category === cat).length;
    });
    return map;
  }, [notices]);

  const featuredNotice = useMemo(
    () => notices.find((n) => n.isImportant) || notices[0],
    [notices]
  );

  const filteredNotices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = notices.filter((notice) => {
      const matchesCat = selectedCategory === 'All' || notice.category === selectedCategory;
      const matchesSearch =
        !q ||
        (notice.title || '').toLowerCase().includes(q) ||
        (notice.description || '').toLowerCase().includes(q) ||
        (notice.category || '').toLowerCase().includes(q) ||
        (notice.date || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    return [...list].sort((a, b) => {
      const tA = Date.parse(a.date) || 0;
      const tB = Date.parse(b.date) || 0;
      return sortOrder === 'desc' ? tB - tA : tA - tB;
    });
  }, [notices, selectedCategory, searchTerm, sortOrder]);

  const logoUrl = contactSettings?.logoUrl ? getUploadUrl(contactSettings.logoUrl) : null;
  const schoolPhone = contactSettings?.phonePrimary || SCHOOL_CONFIG.phonePrimary;
  const cleanPhoneHref = `tel:${schoolPhone.replace(/[^+\d]/g, '')}`;
  const schoolEmail = contactSettings?.emailGeneral || SCHOOL_CONFIG.emailGeneral;
  const schoolAddress = contactSettings?.address || SCHOOL_CONFIG.address;

  const resetAllFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
  };

  const handleDownloadCircular = (notice) => {
    const hasFile =
      notice?.downloadUrl && notice.downloadUrl !== '#' && notice.downloadUrl.trim().length > 1;
    if (hasFile) {
      window.open(getUploadUrl(notice.downloadUrl), '_blank', 'noopener,noreferrer');
      return;
    }
    const msg = 'Official physical circular copy is available at the campus Directorate Dispatch Desk.';
    setPdfNotice(msg);
    setTimeout(() => {
      setPdfNotice((cur) => (cur === msg ? '' : cur));
    }, 4000);
  };

  return (
    <div className="notices-page notices-spatial">
      <SEO
        title="Latest Notices & Circulars | Maharana Pratap Science Academy (MPSA), Jalaun"
        description="Stay updated with official announcements, exam dates, circulars, and holiday notifications from Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun."
        keywords="Notices MPSA Inter College Jalaun, Circulars Maharana Pratap Science Academy, MPSA School Notices, Announcements MPSA Jalaun"
        canonicalUrl="/notices"
      />

      {/* Ambient Celestial Glows */}
      <div className="notices-spatial-orb notices-spatial-orb--top" aria-hidden="true" />
      <div className="notices-spatial-orb notices-spatial-orb--right" aria-hidden="true" />
      <div className="notices-spatial-orb notices-spatial-orb--left" aria-hidden="true" />

      {/* 01. HERO SECTION — OFFICIAL NOTICE BOARD */}
      <section className="notices-spatial-hero">
        <div className="notices-spatial-container">
          <div className="notices-spatial-hero-row">
            <div className="notices-spatial-hero-left">
              <div className="notices-spatial-overline-row">
                <span className="notices-spatial-pill">
                  <span
                    className="about-spatial-pulse-dot"
                    style={{ width: '6px', height: '6px' }}
                    aria-hidden="true"
                  />
                  <span>Official School Communications</span>
                </span>
                <span style={{ color: 'rgba(208, 197, 175, 0.45)' }}>•</span>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    color: 'rgba(208, 197, 175, 0.72)'
                  }}
                >
                  ESTD 1995 • JALAUN CAMPUS
                </span>
              </div>

              <h1 className="notices-spatial-hero-title">
                STAY <span className="notices-spatial-gold-text">INFORMED.</span>
              </h1>

              <p className="notices-spatial-hero-lead">
                Stay updated with official school announcements, examination schedules, admissions,
                circulars, events, and important notifications issued by the Directorate of Academic
                Affairs.
              </p>

              <div className="notices-spatial-status-ribbon">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <ShieldCheck size={18} color="#f2ca50" />
                  <span>CBSE Affiliation: 2132488</span>
                </div>
                <span style={{ color: 'rgba(208, 197, 175, 0.3)' }}>•</span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Mail size={18} color="#ecca89" />
                  <span>Daily Digital Gazette</span>
                </div>
                <span style={{ color: 'rgba(208, 197, 175, 0.3)' }}>•</span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#ecca89' }}>
                  <FileText size={18} color="#f2ca50" />
                  <span>Realtime Dispatch</span>
                </div>
              </div>
            </div>

            <div className="notices-spatial-deck-wrap">
              <div className="notices-spatial-deck-back1" aria-hidden="true" />
              <div className="notices-spatial-deck-back2" aria-hidden="true" />

              <div className="notices-spatial-deck-sheet">
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    insetInline: 0,
                    height: '3px',
                    background: 'linear-gradient(90deg, transparent, rgba(242, 202, 80, 0.55), transparent)'
                  }}
                />

                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '0.875rem',
                        background: '#0a0e14',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#f2ca50',
                        overflow: 'hidden',
                        flexShrink: 0
                      }}
                    >
                      {logoUrl && !crestFailed ? (
                        <img
                          src={logoUrl}
                          alt="MPSA Crest"
                          style={{ width: '28px', height: '28px', objectFit: 'contain' }}
                          onError={() => setCrestFailed(true)}
                        />
                      ) : (
                        <GraduationCap size={20} />
                      )}
                    </div>
                    <div>
                      <span
                        style={{
                          display: 'block',
                          fontSize: '0.625rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.1em',
                          color: '#f2ca50'
                        }}
                      >
                        Academic Dispatch Desk
                      </span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#dfe2eb' }}>
                        Direct Bulletin No. 2026/09
                      </span>
                    </div>
                  </div>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.2rem 0.65rem',
                      borderRadius: '9999px',
                      background: 'rgba(242, 202, 80, 0.12)',
                      color: '#f2ca50',
                      fontSize: '0.625rem',
                      fontWeight: 700
                    }}
                  >
                    <span
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '9999px',
                        background: '#f2ca50'
                      }}
                    />
                    <span>Live Sync</span>
                  </span>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.35rem' }}>
                    <Bookmark size={16} color="#f2ca50" />
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#dfe2eb' }}>
                      Archival &amp; Current Circulars
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.76rem', lineHeight: 1.55, color: '#d0c5af' }}>
                    All notifications ratified by the Principal &amp; Academic Senate are officially
                    digitized here. Digital prints carry institutional authenticity for admissions
                    and board documentation.
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0.85rem',
                    borderRadius: '0.75rem',
                    background: 'rgba(10, 14, 20, 0.6)',
                    fontSize: '0.68rem',
                    color: '#d0c5af'
                  }}
                >
                  <span>
                    Active Circulars:{' '}
                    <strong style={{ color: '#f2ca50' }}>
                      {String(notices.length).padStart(2, '0')}
                    </strong>
                  </span>
                  <span>
                    Term: <strong style={{ color: '#ecca89' }}>2026–2027</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. IMPORTANT / FEATURED NOTICE */}
      {featuredNotice && (
        <section className="notices-spatial-featured-wrap">
          <div className="notices-spatial-container">
            <div className="notices-spatial-featured-card">
              <div className="notices-spatial-featured-stripe" aria-hidden="true" />

              <div style={{ flex: 1 }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.5rem'
                  }}
                >
                  <span className="admissions-spatial-ping-wrap" aria-hidden="true">
                    <span className="admissions-spatial-ping-ring" />
                    <span className="admissions-spatial-ping-dot" />
                  </span>
                  <span
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                      color: '#f2ca50'
                    }}
                  >
                    Important Announcement
                  </span>
                  <span style={{ color: 'rgba(208, 197, 175, 0.35)' }}>•</span>
                  <span
                    style={{
                      padding: '0.2rem 0.65rem',
                      borderRadius: '9999px',
                      background: 'rgba(212, 175, 55, 0.2)',
                      color: '#ecca89',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textTransform: 'uppercase'
                    }}
                  >
                    {featuredNotice.category}
                  </span>
                  <span style={{ color: 'rgba(208, 197, 175, 0.35)' }}>•</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      fontSize: '0.68rem',
                      color: '#d0c5af'
                    }}
                  >
                    <Calendar size={13} />
                    <span>{featuredNotice.date}</span>
                  </span>
                </div>

                <h2
                  style={{
                    margin: 0,
                    fontSize: 'clamp(1.25rem, 2.2vw, 1.7rem)',
                    fontWeight: 700,
                    color: '#dfe2eb'
                  }}
                >
                  {featuredNotice.title}
                </h2>
                <p
                  style={{
                    margin: '0.45rem 0 0',
                    maxWidth: '820px',
                    fontSize: '0.9rem',
                    lineHeight: 1.6,
                    color: '#d0c5af'
                  }}
                >
                  {featuredNotice.description}
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => setActiveNotice(featuredNotice)}
                  className="admissions-spatial-btn-gold"
                >
                  <Eye size={16} />
                  <span>Read Full Notice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNotice(featuredNotice)}
                  className="admissions-spatial-btn-glass"
                  style={{ cursor: 'pointer' }}
                >
                  <FileText size={16} color="#f2ca50" />
                  <span>Official Circular</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 03. FILTERS, SEARCH & SORT CONTROLS */}
      <section>
        <div className="notices-spatial-container">
          <div className="notices-spatial-controls">
            <div
              className="notices-spatial-cat-strip"
              role="tablist"
              aria-label="Filter notices by category"
            >
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(cat)}
                    className={`notices-spatial-cat-pill ${
                      isActive ? 'notices-spatial-cat-pill--active' : ''
                    }`}
                  >
                    <span>{cat === 'All' ? 'All Categories' : cat}</span>
                    <span className="notices-spatial-cat-count">{categoryCounts[cat] || 0}</span>
                  </button>
                );
              })}
            </div>

            <div className="notices-spatial-search-bar">
              <div className="notices-spatial-search-input-wrap">
                <Search
                  size={18}
                  color="rgba(208, 197, 175, 0.72)"
                  style={{ position: 'absolute', left: '1rem', pointerEvents: 'none' }}
                />
                <input
                  type="text"
                  className="notices-spatial-search-input"
                  placeholder="Search notices, circulars, dates, or announcements..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear search"
                    style={{
                      position: 'absolute',
                      right: '0.75rem',
                      width: '24px',
                      height: '24px',
                      borderRadius: '9999px',
                      border: 'none',
                      background: '#262a31',
                      color: '#d0c5af',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  flexShrink: 0
                }}
              >
                <span style={{ fontSize: '0.72rem', color: '#d0c5af' }}>
                  Showing <strong style={{ color: '#f2ca50' }}>{filteredNotices.length}</strong>{' '}
                  Official Notices
                </span>

                <button
                  type="button"
                  className="notices-spatial-sort-btn"
                  onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.5rem 0.95rem',
                    borderRadius: '9999px',
                    border: 'none',
                    background: '#1c2026',
                    color: '#dfe2eb',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {sortOrder === 'desc' ? (
                    <ArrowDown size={15} color="#f2ca50" />
                  ) : (
                    <ArrowUp size={15} color="#f2ca50" />
                  )}
                  <span>{sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 04. NOTICE LIST / DIGITAL BULLETIN */}
          {filteredNotices.length > 0 ? (
            <div className="notices-spatial-list">
              {filteredNotices.map((notice, idx) => {
                const badgeStyle = getCategoryStyle(notice.category);
                const refCode = getNoticeRefCode(notice, idx);
                const hasPdf =
                  notice.downloadUrl &&
                  notice.downloadUrl !== '#' &&
                  notice.downloadUrl.trim().length > 1;
                return (
                  <div
                    key={notice._id || notice.id || notice.title}
                    className="notices-spatial-row"
                    onClick={() => setActiveNotice({ ...notice, refCode })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) =>
                      e.key === 'Enter' && setActiveNotice({ ...notice, refCode })
                    }
                  >
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          gap: '0.55rem',
                          marginBottom: '0.4rem',
                          fontSize: '0.72rem'
                        }}
                      >
                        <span
                          style={{
                            padding: '0.2rem 0.65rem',
                            borderRadius: '9999px',
                            background: badgeStyle.bg,
                            color: badgeStyle.color,
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            textTransform: 'uppercase'
                          }}
                        >
                          {notice.category}
                        </span>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            color: '#d0c5af'
                          }}
                        >
                          <Calendar size={13} />
                          <span>{notice.date}</span>
                        </span>
                        <span
                          style={{
                            padding: '0.15rem 0.5rem',
                            borderRadius: '0.35rem',
                            background: 'rgba(10, 14, 20, 0.72)',
                            fontFamily: 'monospace',
                            fontSize: '0.68rem',
                            color: '#ffdea0'
                          }}
                        >
                          Ref: {refCode}
                        </span>
                      </div>

                      <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.125rem', color: '#dfe2eb' }}>
                        {notice.title}
                      </h3>
                      <p
                        style={{
                          margin: 0,
                          fontSize: '0.86rem',
                          lineHeight: 1.6,
                          color: '#d0c5af'
                        }}
                      >
                        {notice.description}
                      </p>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        flexShrink: 0
                      }}
                    >
                      {hasPdf ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            padding: '0.35rem 0.75rem',
                            borderRadius: '9999px',
                            background: 'rgba(242, 202, 80, 0.12)',
                            color: '#f2ca50',
                            fontSize: '0.72rem',
                            fontWeight: 600
                          }}
                        >
                          <FileText size={14} />
                          <span>PDF Available</span>
                        </span>
                      ) : (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            padding: '0.35rem 0.75rem',
                            borderRadius: '9999px',
                            background: 'rgba(49, 53, 60, 0.45)',
                            color: 'rgba(208, 197, 175, 0.7)',
                            fontSize: '0.72rem',
                            fontWeight: 600
                          }}
                        >
                          <FileText size={14} />
                          <span>Circular</span>
                        </span>
                      )}

                      <button type="button" className="notices-spatial-read-btn">
                        Read Notice
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              style={{
                padding: '3.5rem 1.5rem',
                borderRadius: '2rem',
                background: 'rgba(28, 32, 38, 0.45)',
                textAlign: 'center',
                marginBottom: '3rem'
              }}
            >
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '9999px',
                  background: '#262a31',
                  color: '#f2ca50',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem'
                }}
              >
                <Inbox size={30} />
              </div>
              <h4 style={{ margin: '0 0 0.35rem', fontSize: '1.15rem', color: '#dfe2eb' }}>
                No notices match your search
              </h4>
              <p
                style={{
                  margin: '0 auto 1.25rem',
                  maxWidth: '460px',
                  fontSize: '0.88rem',
                  color: '#d0c5af'
                }}
              >
                We couldn&apos;t find any circulars matching your active filter keywords. Try
                searching for other terms or select All Categories.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="admissions-spatial-btn-gold"
                style={{ margin: '0 auto' }}
              >
                <RefreshCw size={16} />
                <span>Reset Search &amp; Filters</span>
              </button>
            </div>
          )}

          {/* 05. CLOSING INSTITUTIONAL DISPATCH CARD */}
          <div className="notices-spatial-closing-card">
            <div style={{ flex: 1, maxWidth: '640px' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  color: '#f2ca50',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  marginBottom: '0.45rem'
                }}
              >
                <ShieldCheck size={17} />
                <span>Official Institutional Channel</span>
              </div>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: 'clamp(1.35rem, 2.4vw, 1.75rem)', color: '#dfe2eb' }}>
                IMPORTANT INFORMATION, ALL IN ONE PLACE.
              </h3>
              <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.65, color: '#d0c5af' }}>
                Stay connected with official MPSA communications and check this page regularly for
                updates. For urgent queries or physical circular verifications, please reach out to
                the Administrative Office on campus.
              </p>
            </div>

            <div className="notices-spatial-quick-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div className="admissions-spatial-office-icon">
                  <MapPin size={16} />
                </div>
                <div style={{ fontSize: '0.75rem' }}>
                  <div style={{ fontWeight: 600, color: '#dfe2eb' }}>Official Dispatch Desk</div>
                  <div style={{ color: '#d0c5af' }}>{schoolAddress}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div className="admissions-spatial-office-icon">
                  <Phone size={16} />
                </div>
                <div style={{ fontSize: '0.75rem' }}>
                  <div style={{ fontWeight: 600, color: '#dfe2eb' }}>Helpline &amp; Registrar</div>
                  <a href={cleanPhoneHref} style={{ color: '#f2ca50', textDecoration: 'none' }}>
                    {schoolPhone}
                  </a>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div className="admissions-spatial-office-icon">
                  <Mail size={16} />
                </div>
                <div style={{ fontSize: '0.75rem' }}>
                  <div style={{ fontWeight: 600, color: '#dfe2eb' }}>Directorate Dispatch</div>
                  <a href={`mailto:${schoolEmail}`} style={{ color: '#f2ca50', textDecoration: 'none' }}>
                    {schoolEmail}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06. OFFICIAL CIRCULAR ARCHIVE MODAL */}
      {activeNotice && (
        <div
          className="notices-spatial-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeNotice.title}
          onClick={(e) => e.target === e.currentTarget && setActiveNotice(null)}
        >
          <div className="notices-spatial-modal-box">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '9999px',
                    background: '#f2ca50'
                  }}
                />
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                    color: '#f2ca50'
                  }}
                >
                  Official Circular Archive
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveNotice(null)}
                aria-label="Close modal"
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: '#262a31',
                  color: '#dfe2eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                padding: '1rem',
                borderRadius: '1rem',
                background: 'rgba(10, 14, 20, 0.84)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '0.75rem',
                    background: '#1c2026',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#f2ca50',
                    overflow: 'hidden',
                    flexShrink: 0
                  }}
                >
                  {logoUrl && !crestFailed ? (
                    <img
                      src={logoUrl}
                      alt="MPSA Crest"
                      style={{ width: '40px', height: '40px', objectFit: 'contain' }}
                      onError={() => setCrestFailed(true)}
                    />
                  ) : (
                    <GraduationCap size={24} />
                  )}
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#dfe2eb' }}>
                    Maharana Pratap Science Academy
                  </h4>
                  <p
                    style={{
                      margin: '0.15rem 0 0',
                      fontSize: '0.68rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      color: '#ecca89'
                    }}
                  >
                    Directorate of Academic Affairs • Jalaun (U.P.)
                  </p>
                  <p style={{ margin: '0.1rem 0 0', fontSize: '0.65rem', color: '#d0c5af' }}>
                    Affiliated to CBSE, New Delhi • Affiliation No: 2132488
                  </p>
                </div>
              </div>

              <div
                style={{
                  padding: '0.5rem 0.9rem',
                  borderRadius: '0.75rem',
                  background: 'rgba(242, 202, 80, 0.12)',
                  color: '#f2ca50',
                  textAlign: 'center'
                }}
              >
                <ShieldCheck size={20} style={{ margin: '0 auto 0.15rem' }} />
                <div style={{ fontSize: '0.58rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  Officially Ratified
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                padding: '0.55rem 0.85rem',
                borderRadius: '0.65rem',
                background: 'rgba(38, 42, 49, 0.45)',
                fontSize: '0.75rem'
              }}
            >
              <span style={{ fontFamily: 'monospace', color: '#ecca89' }}>
                REF:{' '}
                <strong style={{ color: '#dfe2eb' }}>
                  {activeNotice.refCode || 'MPSA/DISPATCH/2026'}
                </strong>
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span
                  style={{
                    padding: '0.2rem 0.65rem',
                    borderRadius: '9999px',
                    background: 'rgba(242, 202, 80, 0.2)',
                    color: '#f2ca50',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    textTransform: 'uppercase'
                  }}
                >
                  {activeNotice.category}
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    color: '#d0c5af',
                    fontSize: '0.72rem'
                  }}
                >
                  <Calendar size={13} />
                  <span>{activeNotice.date}</span>
                </span>
              </div>
            </div>

            <h2 style={{ margin: 0, fontSize: '1.35rem', lineHeight: 1.35, color: '#dfe2eb' }}>
              {activeNotice.title}
            </h2>

            <div
              style={{
                padding: '1.15rem',
                borderRadius: '1rem',
                background: 'rgba(28, 32, 38, 0.72)',
                fontSize: '0.96rem',
                lineHeight: 1.7,
                color: '#dfe2eb'
              }}
            >
              {activeNotice.description}
            </div>

            <div
              style={{
                padding: '0.95rem 1rem',
                borderRadius: '1rem',
                background: 'rgba(38, 42, 49, 0.45)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.65rem',
                fontSize: '0.78rem',
                color: '#d0c5af'
              }}
            >
              <Info size={18} color="#f2ca50" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <strong style={{ color: '#dfe2eb' }}>Directives for Parents &amp; Candidates:</strong>
                <span>
                  1. Please retain a printed copy or digital screenshot of this circular for
                  administrative verification at the Directorate counters.
                </span>
                <span>
                  2. Any revisions to this directive will supersede this circular under the same
                  reference dispatch code.
                </span>
              </div>
            </div>

            {pdfNotice && (
              <div>
                <span className="facilities-spatial-toast">
                  <CheckCircle2 size={15} />
                  <span>{pdfNotice}</span>
                </span>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                paddingTop: '0.35rem'
              }}
            >
              <button
                type="button"
                onClick={() => window.print()}
                className="admissions-spatial-btn-glass"
                style={{ cursor: 'pointer', padding: '0.55rem 1rem' }}
              >
                <Printer size={15} />
                <span>Print Circular</span>
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <button
                  type="button"
                  onClick={() => handleDownloadCircular(activeNotice)}
                  className="admissions-spatial-btn-gold"
                  style={{ padding: '0.55rem 1.15rem' }}
                >
                  <Download size={15} />
                  <span>Official Circular PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNotice(null)}
                  className="admissions-spatial-btn-glass"
                  style={{ cursor: 'pointer', padding: '0.55rem 1rem' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
