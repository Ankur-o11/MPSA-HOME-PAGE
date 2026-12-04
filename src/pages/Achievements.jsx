import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  Award,
  Star,
  Trophy,
  Brain,
  Cpu,
  FlaskConical,
  Leaf,
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  Dumbbell,
  ArrowRight,
  FileText,
  Sparkles,
  Sun,
  Droplet
} from 'lucide-react';

import SEO from '../components/SEO';
import { achievementsData as defaultAchievements } from '../data/achievements';
import { SCHOOL_CONFIG } from '../data/config';
import { apiService } from '../services/api';
import { getUploadUrl } from '../config/api';
import { handleImageError, NEUTRAL_IMAGE_SVG } from '../utils/imageUtils';
import { selectWebsiteCards } from '../data/defaultWebsiteCards';
import { resolveCardIcon } from '../utils/cardIcons';

const CATEGORY_TABS = [
  { id: 'All', label: 'All Laurels' },
  { id: 'Academic', label: 'Academic Achievements' },
  { id: 'Sports', label: 'Sports Achievements' },
  { id: 'Competition', label: 'Competition Achievements' },
  { id: 'School Award', label: 'School Award Achievements' }
];

function getCategoryIcon(category = '', title = '') {
  const t = title.toLowerCase();
  if (t.includes('robotics')) return Cpu;
  if (t.includes('olympiad') || t.includes('nso')) return FlaskConical;
  if (category === 'Sports') return Trophy;
  if (category === 'Competition') return Cpu;
  if (category === 'School Award') return Leaf;
  return Award;
}

function renderCardTelemetry(achievement) {
  const title = (achievement.title || '').toLowerCase();

  if (title.includes('board examinations') || title.includes('100% pass')) {
    return (
      <div className="achievements-spatial-card-telemetry">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.75rem',
            marginBottom: '0.45rem'
          }}
        >
          <span style={{ color: '#d0c5af', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <GraduationCap size={14} color="#f2ca50" />
            <span>Exam Board Ratio</span>
          </span>
          <span style={{ color: '#f2ca50', fontWeight: 700 }}>100.0% Pass</span>
        </div>
        <div
          style={{
            width: '100%',
            height: '8px',
            borderRadius: '9999px',
            background: '#31353c',
            overflow: 'hidden',
            display: 'flex'
          }}
        >
          <div style={{ width: '45%', background: '#f2ca50' }} />
          <div style={{ width: '40%', background: '#ecca89' }} />
          <div style={{ width: '15%', background: '#374a63' }} />
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.65rem',
            color: '#d0c5af',
            marginTop: '0.45rem'
          }}
        >
          <span>45% Distinction</span>
          <span>40% 1st Div</span>
          <span>15% Pass</span>
        </div>
      </div>
    );
  }

  if (title.includes('robotics')) {
    return (
      <div className="achievements-spatial-card-telemetry">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.65rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            color: '#f2ca50',
            marginBottom: '0.5rem'
          }}
        >
          <span>Agri-Rover Autonomous Prototype</span>
          <span style={{ color: '#ecca89' }}>Gold Trophy</span>
        </div>
        <div className="achievements-spatial-mini-grid-3" style={{ fontSize: '0.65rem' }}>
          <div style={{ padding: '0.35rem', borderRadius: '0.5rem', background: 'rgba(49, 53, 60, 0.5)' }}>
            <div style={{ color: '#d0c5af' }}>Precision</div>
            <div style={{ color: '#f2ca50', fontWeight: 700 }}>99.4%</div>
          </div>
          <div style={{ padding: '0.35rem', borderRadius: '0.5rem', background: 'rgba(49, 53, 60, 0.5)' }}>
            <div style={{ color: '#d0c5af' }}>AI Vision</div>
            <div style={{ color: '#f2ca50', fontWeight: 700 }}>Realtime</div>
          </div>
          <div style={{ padding: '0.35rem', borderRadius: '0.5rem', background: 'rgba(49, 53, 60, 0.5)' }}>
            <div style={{ color: '#d0c5af' }}>Schools</div>
            <div style={{ color: '#f2ca50', fontWeight: 700 }}>48 Teams</div>
          </div>
        </div>
      </div>
    );
  }

  if (title.includes('cricket')) {
    return (
      <div
        className="achievements-spatial-card-telemetry"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <Trophy size={20} color="#f2ca50" />
          <div>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', color: '#f2ca50' }}>
              State Champions
            </div>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#dfe2eb' }}>
              Undefeated in 6 Matches
            </div>
          </div>
        </div>
        <span
          style={{
            padding: '0.25rem 0.6rem',
            borderRadius: '9999px',
            background: 'rgba(242, 202, 80, 0.18)',
            color: '#f2ca50',
            fontSize: '0.65rem',
            fontWeight: 700
          }}
        >
          U-17 Finals
        </span>
      </div>
    );
  }

  if (title.includes('olympiad') || title.includes('nso')) {
    return (
      <div className="achievements-spatial-card-telemetry">
        <div
          style={{
            fontSize: '0.65rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            color: '#f2ca50',
            marginBottom: '0.45rem'
          }}
        >
          All-India Rank (AIR) Laureates
        </div>
        <div className="achievements-spatial-mini-grid-3">
          <div style={{ padding: '0.4rem', borderRadius: '0.5rem', background: 'rgba(49, 53, 60, 0.5)' }}>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f2ca50' }}>AIR 34</div>
            <div style={{ fontSize: '0.65rem', color: '#d0c5af' }}>Physics</div>
          </div>
          <div style={{ padding: '0.4rem', borderRadius: '0.5rem', background: 'rgba(49, 53, 60, 0.5)' }}>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f2ca50' }}>AIR 67</div>
            <div style={{ fontSize: '0.65rem', color: '#d0c5af' }}>Chemistry</div>
          </div>
          <div style={{ padding: '0.4rem', borderRadius: '0.5rem', background: 'rgba(49, 53, 60, 0.5)' }}>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f2ca50' }}>AIR 92</div>
            <div style={{ fontSize: '0.65rem', color: '#d0c5af' }}>Mathematics</div>
          </div>
        </div>
      </div>
    );
  }

  if (title.includes('eco-friendly') || title.includes('green school')) {
    return (
      <div className="achievements-spatial-card-telemetry" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#d0c5af', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Sun size={14} color="#f2ca50" /> Clean Solar Microgrid
          </span>
          <span style={{ color: '#f2ca50', fontWeight: 700 }}>120 kWp Rooftop</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#d0c5af', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Droplet size={14} color="#f2ca50" /> Rainwater Harvesting
          </span>
          <span style={{ color: '#f2ca50', fontWeight: 700 }}>100% Recharge</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#d0c5af', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Leaf size={14} color="#f2ca50" /> Bio-Reserve Zone
          </span>
          <span style={{ color: '#f2ca50', fontWeight: 700 }}>32 Acres Lush</span>
        </div>
      </div>
    );
  }

  if (title.includes('badminton') || title.includes('table tennis')) {
    return (
      <div className="achievements-spatial-card-telemetry achievements-spatial-mini-grid-2">
        <div style={{ padding: '0.5rem', borderRadius: '0.65rem', background: 'rgba(49, 53, 60, 0.5)' }}>
          <div style={{ fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', color: '#ecca89' }}>
            Badminton
          </div>
          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#dfe2eb', marginTop: '0.15rem' }}>
            Singles &amp; Doubles
          </div>
        </div>
        <div style={{ padding: '0.5rem', borderRadius: '0.65rem', background: 'rgba(49, 53, 60, 0.5)' }}>
          <div style={{ fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', color: '#ecca89' }}>
            Table Tennis
          </div>
          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#dfe2eb', marginTop: '0.15rem' }}>
            Gold Sweep
          </div>
        </div>
      </div>
    );
  }

  return null;
}

function getCardFooterMeta(achievement) {
  const title = (achievement.title || '').toLowerCase();
  if (title.includes('board examinations')) return { left: 'Validated by Academic Dean', right: 'Senior Secondary' };
  if (title.includes('robotics')) return { left: 'Regional UP Conclave', right: 'Senior Wing' };
  if (title.includes('cricket')) return { left: 'UP State Sports Arena', right: 'MPSA Strikers' };
  if (title.includes('olympiad')) return { left: 'NSO National Medallion', right: 'All-India Council' };
  if (title.includes('eco-friendly')) return { left: 'State Env. Council Seal', right: 'Eco-Council UP' };
  if (title.includes('badminton')) return { left: 'District Olympic Wing', right: 'Jalaun Division' };
  return { left: 'Official Institutional Honor', right: achievement.category || 'MPSA' };
}

export default function Achievements() {
  const [achievements, setAchievements] = useState(defaultAchievements);
  const [contactSettings, setContactSettings] = useState(SCHOOL_CONFIG);
  const [websiteCards, setWebsiteCards] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [crestFailed, setCrestFailed] = useState(false);
  const [dossierNotice, setDossierNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function loadAchievementsPageData() {
      const [achData, cData, cardsData] = await Promise.all([
        apiService.getAchievements(),
        apiService.getContactSettings(),
        apiService.getWebsiteCards('achievements')
      ]);
      if (!active) return;
      if (Array.isArray(achData)) setAchievements(achData);
      if (cData) setContactSettings(cData);
      if (Array.isArray(cardsData)) setWebsiteCards(cardsData);
    }
    loadAchievementsPageData();
    return () => {
      active = false;
    };
  }, []);

  const heroMetrics = selectWebsiteCards(websiteCards, 'achievements', 'metrics');

  const filteredAchievements = useMemo(() => {
    if (activeCategory === 'All') return achievements;
    return achievements.filter((a) => a.category === activeCategory);
  }, [achievements, activeCategory]);

  const logoUrl = contactSettings?.logoUrl ? getUploadUrl(contactSettings.logoUrl) : null;

  const triggerDossierNotice = () => {
    const msg = 'MPSA 2026 Honors & Laureates Dossier is available at the campus Academic Secretariat.';
    setDossierNotice(msg);
    setTimeout(() => {
      setDossierNotice((cur) => (cur === msg ? '' : cur));
    }, 4500);
  };

  return (
    <div className="achievements-page achievements-spatial">
      <SEO
        title="Achievements & Excellence | Maharana Pratap Science Academy (MPSA), Jalaun"
        description="Explore academic milestones, student achievements, and awards at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, UP."
        keywords="Achievements MPSA Inter College, Maharana Pratap Science Academy Awards, MPSA School Achievements, Student Honors MPSA Jalaun"
        canonicalUrl="/achievements"
      />

      {/* Ambient Celestial Glows */}
      <div className="achievements-spatial-orb achievements-spatial-orb--top" aria-hidden="true" />
      <div className="achievements-spatial-orb achievements-spatial-orb--left" aria-hidden="true" />
      <div className="achievements-spatial-orb achievements-spatial-orb--right" aria-hidden="true" />

      {/* 1. HERO SECTION & METRICS */}
      <section className="achievements-spatial-hero">
        <div className="achievements-spatial-container">
          <div className="achievements-spatial-topbar">
            <nav className="achievements-spatial-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">
                <Home size={15} />
                <span>Home</span>
              </Link>
              <span>/</span>
              <span style={{ color: '#f2ca50' }}>Achievements</span>
            </nav>

            <div className="achievements-spatial-hall-pill">
              <span className="about-spatial-pulse-dot" aria-hidden="true" />
              <span>Hall of Fame • Estd 1995</span>
            </div>
          </div>

          <div className="achievements-spatial-hero-row">
            <div>
              <div className="achievements-spatial-kicker-pill">
                <Award size={14} />
                <span>Institutional Distinction</span>
              </div>

              <h1 className="achievements-spatial-title">
                Achievements &amp; <span className="achievements-spatial-gold-text">Excellence</span>
              </h1>

              <p className="achievements-spatial-subtitle">
                Celebrating academic milestones, sports championships, and institutional awards
                achieved by MPSA School &amp; Inter College, Jalaun.
              </p>

              <p className="achievements-spatial-honor-line">
                <Sparkles size={19} color="#f2ca50" />
                <span>Our Pride &amp; Honors — Honoring student brilliance and institutional recognition.</span>
              </p>
            </div>

            <div>
              <div className="achievements-spatial-charter-card">
                <div className="achievements-spatial-charter-shield">
                  {logoUrl && !crestFailed ? (
                    <img
                      src={logoUrl}
                      alt="MPSA Shield Emblem"
                      onError={() => setCrestFailed(true)}
                    />
                  ) : (
                    <GraduationCap size={32} />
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
                    Official Charter
                  </span>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '1.35rem',
                      fontWeight: 700,
                      color: '#dfe2eb'
                    }}
                  >
                    MPSA Jalaun
                  </span>
                  <span style={{ fontSize: '0.84rem', color: '#d0c5af' }}>
                    Science &amp; Sports Council
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="achievements-spatial-metrics-grid">
            {heroMetrics.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, Award);
              const progress = card.meta?.progress;
              const dots = Boolean(card.meta?.dots);
              const tags = Array.isArray(card.meta?.tags) ? card.meta.tags : null;
              return (
                <div className="achievements-spatial-metric-card" key={card._id || card.cardKey || idx}>
                  <div className="achievements-spatial-metric-top">
                    <div className="achievements-spatial-metric-icon">
                      <IconComp size={24} />
                    </div>
                    <span className="achievements-spatial-metric-tag">{card.badge}</span>
                  </div>

                  <div className="achievements-spatial-metric-val">{card.subtitle}</div>
                  <div className="achievements-spatial-metric-label">{card.title}</div>
                  <p className="achievements-spatial-metric-desc">{card.description}</p>

                  {progress && (
                    <div className="achievements-spatial-progress-track">
                      <div className="achievements-spatial-progress-fill" style={{ width: progress }} />
                    </div>
                  )}

                  {dots && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.85rem' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '9999px', background: '#f2ca50' }} />
                      <span style={{ width: '8px', height: '8px', borderRadius: '9999px', background: '#f2ca50' }} />
                      <span style={{ width: '8px', height: '8px', borderRadius: '9999px', background: '#f2ca50' }} />
                      <span style={{ fontSize: '0.68rem', color: '#d0c5af', marginLeft: '0.25rem' }}>
                        Gold Rank Roster
                      </span>
                    </div>
                  )}

                  {tags && tags.length > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        marginTop: '0.85rem',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: '#f2ca50'
                      }}
                    >
                      <span>{tags[0]}</span>
                      {tags[1] && (
                        <>
                          <span style={{ color: '#4d4635' }}>•</span>
                          <span>{tags[1]}</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE CATEGORY FILTER TABS */}
      <section className="achievements-spatial-filter-wrap">
        <div className="achievements-spatial-container">
          <div className="achievements-spatial-filter-bar" role="tablist" aria-label="Achievement Categories">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              const label =
                tab.id === 'All' ? `All Laurels (${achievements.length})` : tab.label;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`achievements-spatial-filter-btn ${
                    isActive ? 'achievements-spatial-filter-btn--active' : ''
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. HALL OF FAME HONORS GRID */}
      <section>
        <div className="achievements-spatial-container">
          <div className="achievements-spatial-grid">
            {filteredAchievements.map((achievement) => {
              const Icon = getCategoryIcon(achievement.category, achievement.title);
              const footerMeta = getCardFooterMeta(achievement);
              const telemetryBlock = renderCardTelemetry(achievement);
              const hasUploadedImage =
                achievement.image &&
                achievement.image !== NEUTRAL_IMAGE_SVG &&
                !achievement.image.startsWith('data:image/svg+xml');
              const isSportsCard = achievement.category === 'Sports' && (achievement.title || '').toLowerCase().includes('cricket');
              const isOlympiadCard = (achievement.title || '').toLowerCase().includes('olympiad');
              const bgImg = hasUploadedImage
                ? getUploadUrl(achievement.image)
                : isSportsCard
                  ? '/images/about-campus-preview.webp'
                  : isOlympiadCard
                    ? '/images/hero-student-scene.webp'
                    : null;

              return (
                <article
                  key={achievement._id || achievement.id || achievement.title}
                  className="achievements-spatial-card"
                >
                  {bgImg && (
                    <div className="achievements-spatial-card-bg" aria-hidden="true">
                      <img src={bgImg} alt="" onError={handleImageError} />
                      <div className="achievements-spatial-card-bg-scrim" />
                    </div>
                  )}

                  <div className="achievements-spatial-card-inner">
                    <div>
                      <div className="achievements-spatial-card-top">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span className="achievements-spatial-year-pill">
                            {achievement.year || '2026'}
                          </span>
                          <span className="achievements-spatial-cat-pill">
                            {achievement.category || 'Academic'}
                          </span>
                        </div>
                        <div className="achievements-spatial-card-icon">
                          <Icon size={20} />
                        </div>
                      </div>

                      <span className="achievements-spatial-card-eyebrow">
                        {achievement.subtitle || 'Honor & Excellence'}
                      </span>
                      <h2 className="achievements-spatial-card-title">{achievement.title}</h2>
                      <p className="achievements-spatial-card-desc">{achievement.description}</p>

                      {telemetryBlock}
                    </div>

                    <div className="achievements-spatial-card-foot">
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          color: '#f2ca50'
                        }}
                      >
                        <CheckCircle2 size={14} />
                        <span>{achievement.buttonText || footerMeta.left}</span>
                      </span>
                      <span style={{ color: '#ecca89' }}>{footerMeta.right}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. SPOTLIGHT SHOWCASE */}
      <section>
        <div className="achievements-spatial-container">
          <div className="achievements-spatial-spotlight">
            <div className="achievements-spatial-spotlight-grid">
              <div>
                <div className="achievements-spatial-kicker-pill">
                  <ShieldCheck size={15} />
                  <span>The MPSA Scholar-Athlete Tradition</span>
                </div>

                <h2
                  style={{
                    margin: '0.5rem 0 0',
                    fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                    fontWeight: 700,
                    color: '#dfe2eb'
                  }}
                >
                  Where Scientific Inquiry Meets{' '}
                  <span style={{ color: '#f2ca50' }}>Uncompromising Discipline</span>
                </h2>

                <blockquote className="achievements-spatial-quote">
                  &ldquo;Excellence is not an accident—it is systematically nurtured through
                  uncompromising discipline, state-of-the-art laboratory facilities, and relentless
                  faculty mentorship. Every medal won and every top percentile scored echoes the
                  sovereign spirit of Maharana Pratap Science Academy.&rdquo;
                </blockquote>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '9999px',
                      background: '#d4af37',
                      color: '#3c2f00',
                      fontWeight: 800,
                      fontSize: '1.1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    MP
                  </div>
                  <div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#dfe2eb' }}>
                      Board of Academic Trustees &amp; Directorate
                    </div>
                    <div
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        color: '#f2ca50'
                      }}
                    >
                      Maharana Pratap Science Academy • Jalaun
                    </div>
                  </div>
                </div>
              </div>

              <div className="achievements-spatial-spotlight-pillars">
                <div className="achievements-spatial-spotlight-item">
                  <FlaskConical size={24} color="#f2ca50" style={{ flexShrink: 0 }} />
                  <div>
                    <h3 style={{ margin: '0 0 0.25rem', fontSize: '1rem', color: '#dfe2eb' }}>
                      Advanced Discovery Labs
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
                      Optics, robotics, and computational labs built to national standards.
                    </p>
                  </div>
                </div>

                <div className="achievements-spatial-spotlight-item">
                  <Dumbbell size={24} color="#f2ca50" style={{ flexShrink: 0 }} />
                  <div>
                    <h3 style={{ margin: '0 0 0.25rem', fontSize: '1rem', color: '#dfe2eb' }}>
                      Olympic-Tier Physical Complex
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
                      Turf cricket ground, indoor arenas, and professional athletic coaching.
                    </p>
                  </div>
                </div>

                <div className="achievements-spatial-spotlight-item">
                  <Award size={24} color="#f2ca50" style={{ flexShrink: 0 }} />
                  <div>
                    <h3 style={{ margin: '0 0 0.25rem', fontSize: '1rem', color: '#dfe2eb' }}>
                      Scholarship Endowments
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
                      Merit waivers for state rankers and national olympiad finalists.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CONVERSION CTA SECTION */}
      <section>
        <div className="achievements-spatial-container">
          <div className="achievements-spatial-cta">
            <div style={{ position: 'relative', zIndex: 1, maxWidth: '760px', margin: '0 auto' }}>
              <div className="achievements-spatial-kicker-pill">
                <ShieldCheck size={15} />
                <span>Admissions Session 2026–27</span>
              </div>

              <h2
                style={{
                  margin: '0.5rem auto 0.75rem',
                  fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)',
                  fontWeight: 800,
                  color: '#dfe2eb'
                }}
              >
                Be Part of the Next{' '}
                <span className="achievements-spatial-gold-text">Legacy of Champions</span>
              </h2>

              <p
                style={{
                  margin: '0 auto 1.5rem',
                  maxWidth: '640px',
                  fontSize: '1rem',
                  lineHeight: 1.65,
                  color: '#d0c5af'
                }}
              >
                Admissions for Academic Session 2026–27 are now open. Nurture your child&apos;s
                scientific intellect and athletic potential at Jalaun&apos;s premier academy.
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.85rem'
                }}
              >
                <Link to="/admissions" className="admissions-spatial-btn-gold">
                  <span>Apply for Admission 2026</span>
                  <ArrowRight size={16} />
                </Link>
                <button
                  type="button"
                  onClick={triggerDossierNotice}
                  className="admissions-spatial-btn-glass"
                  style={{ cursor: 'pointer' }}
                >
                  <FileText size={16} color="#f2ca50" />
                  <span>Honors Dossier Info</span>
                </button>
              </div>

              {dossierNotice && (
                <div style={{ marginTop: '1rem' }}>
                  <span className="facilities-spatial-toast">
                    <CheckCircle2 size={15} />
                    <span>{dossierNotice}</span>
                  </span>
                </div>
              )}

              <div
                style={{
                  marginTop: '1.5rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1.25rem',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: '#d0c5af'
                }}
              >
                <span>• CBSE &amp; UP Board Curricula</span>
                <span>• Hostels &amp; Fleet Transport</span>
                <span>• IIT-JEE / NEET Integrated Coaching</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
