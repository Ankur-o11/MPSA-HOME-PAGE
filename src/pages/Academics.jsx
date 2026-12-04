import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  GraduationCap,
  Award,
  FlaskConical,
  Users,
  ArrowDown,
  ArrowRight,
  Building2,
  Landmark,
  Sparkles,
  Brain,
  Terminal,
  Cpu,
  Stethoscope,
  ShieldCheck,
  CheckCircle2,
  Target,
  Monitor,
  Presentation,
  Calendar,
  ClipboardCheck,
  Timer,
  FileCheck2,
  Phone
} from 'lucide-react';

import SEO from '../components/SEO';
import { SCHOOL_CONFIG } from '../data/config';
import { apiService } from '../services/api';
import { getUploadUrl } from '../config/api';
import { handleImageError } from '../utils/imageUtils';
import { selectWebsiteCards } from '../data/defaultWebsiteCards';
import { resolveCardIcon } from '../utils/cardIcons';

const PRIMARY_SUBJECTS = [
  'English Literature',
  'Hindi Language',
  'Elementary Mathematics',
  'Environmental Studies (EVS)',
  'General Knowledge',
  'Computer Basics',
  'Art & Craft'
];

const MIDDLE_SUBJECTS = [
  { name: 'English Core' },
  { name: 'Hindi Grammar' },
  { name: 'Mathematics' },
  { name: 'Physics Intro' },
  { name: 'Chemistry Intro' },
  { name: 'Biology Intro' },
  { name: 'History & Civics' },
  { name: 'Geography' },
  { name: 'Computer Science & AI', highlight: true },
  { name: 'Sanskrit / Third Language' }
];

const SENIOR_ELECTIVES = [
  { name: 'Advanced Physics' },
  { name: 'Inorganic & Organic Chemistry' },
  { name: 'Calculus & Linear Algebra' },
  { name: 'Botany & Zoology' },
  { name: 'Computer Science (Python & C++)', highlight: true },
  { name: 'English Core' },
  { name: 'Physical & Health Education' }
];

const DUAL_PREP_POINTS = [
  'Daily Problem Practice (DPP)',
  'State & National Mock Ranks',
  'Individual Doubt-Clearance Cells',
  'Council for Higher Education Prep'
];

export default function Academics() {
  const [contactSettings, setContactSettings] = useState(SCHOOL_CONFIG);
  const [academicsData, setAcademicsData] = useState(null);
  const [websiteCards, setWebsiteCards] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadAcademicsData() {
      const [cData, acData, cardsData] = await Promise.all([
        apiService.getContactSettings(),
        apiService.getAcademics(),
        apiService.getWebsiteCards('academics')
      ]);
      if (!active) return;
      if (cData) setContactSettings(cData);
      if (acData) setAcademicsData(acData);
      if (Array.isArray(cardsData)) setWebsiteCards(cardsData);
    }
    loadAcademicsData();
    return () => {
      active = false;
    };
  }, []);

  const telemetryCards = selectWebsiteCards(websiteCards, 'academics', 'telemetry');
  const levelCards = selectWebsiteCards(websiteCards, 'academics', 'levels');
  const streamCards = selectWebsiteCards(websiteCards, 'academics', 'streams');
  const pedagogyCards = selectWebsiteCards(websiteCards, 'academics', 'pedagogy');
  const examCards = selectWebsiteCards(websiteCards, 'academics', 'exams');

  const primaryLevelCard = levelCards[0];
  const middleLevelCard = levelCards[1];
  const trackStreamCards = streamCards.filter((c) => !c.meta?.isAside);
  const asideStreamCard = streamCards.find((c) => c.meta?.isAside);

  const campusImageUrl = contactSettings?.campusImage
    ? getUploadUrl(contactSettings.campusImage)
    : contactSettings?.aboutSectionImage
      ? getUploadUrl(contactSettings.aboutSectionImage)
      : '/images/about-campus-preview.webp';

  const campusAddressShort = contactSettings?.address
    ? contactSettings.address.split(',').slice(0, 2).join(', ')
    : 'Chholapur Road, Jalaun (U.P.)';

  const academicsSchema = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOccupationalProgram',
    name: 'Academics & Curriculum at Maharana Pratap Science Academy Inter College',
    provider: {
      '@type': 'School',
      name: 'MAHARANA PRATAP SCIENCE ACADEMY INTER COLLEGE',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Chholapur Road, Churkhibal',
        addressLocality: 'Jalaun',
        addressRegion: 'Uttar Pradesh',
        postalCode: '285123',
        addressCountry: 'IN'
      }
    }
  };

  return (
    <div className="academics-page academics-spatial">
      <SEO
        title="Academics & Curriculum | Maharana Pratap Science Academy (MPSA), Jalaun"
        description="Explore academic curriculum, science labs, and learning programs at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, Uttar Pradesh."
        keywords="Academics MPSA Inter College, MPSA School Curriculum, Maharana Pratap Science Academy Academics, Science Stream Jalaun, MPSA Jalaun"
        canonicalUrl="/academics"
        schema={academicsSchema}
      />

      {/* SECTION 1: ACADEMICS HERO SECTION */}
      <section className="academics-spatial-hero" style={{ position: 'relative' }}>
        <div className="academics-spatial-orb academics-spatial-orb--gold" aria-hidden="true" />
        <div className="academics-spatial-orb academics-spatial-orb--blue" aria-hidden="true" />

        <div className="academics-spatial-container">
          <div className="academics-spatial-topbar">
            <nav className="academics-spatial-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">
                <Home size={16} />
                <span>Home</span>
              </Link>
              <span className="academics-spatial-breadcrumb-sep">/</span>
              <span className="academics-spatial-breadcrumb-current">
                Academics &amp; Curriculum
              </span>
            </nav>

            <div className="academics-spatial-session-pill">
              <span className="academics-spatial-pulse-dot" aria-hidden="true" />
              <span>{academicsData?.sessionBadge || 'Academic Excellence • Session 2025–26'}</span>
            </div>
          </div>

          <div className="academics-spatial-hero-grid">
            <div>
              <div className="academics-spatial-kicker">
                <GraduationCap size={16} />
                <span>{academicsData?.heroBadge || 'Academic Framework & Syllabi'}</span>
              </div>

              <h1 className="academics-spatial-hero-title">
                {academicsData?.heroTitle || (
                  <>
                    Building Knowledge. <br />
                    <span className="academics-spatial-gold-text">Shaping the Future.</span>
                  </>
                )}
              </h1>

              <p className="academics-spatial-hero-desc">
                {academicsData?.heroSubtitle ||
                  'Comprehensive academic programs structured for scientific excellence, conceptual clarity, and Board examination distinction in Jalaun, Uttar Pradesh. Nurturing inquiring minds through experiential laboratory rigor and ethical leadership.'}
              </p>

              <div className="academics-spatial-telemetry-grid">
                {telemetryCards.map((card, idx) => {
                  const IconComp = resolveCardIcon(card.icon, ShieldCheck);
                  const tone = card.meta?.tone || (idx === 2 ? 'blue' : 'gold');
                  const tagGold = Boolean(card.meta?.tagGold);
                  return (
                    <div className="academics-spatial-telemetry-card" key={card._id || card.cardKey || idx}>
                      <div
                        className={`academics-spatial-telemetry-top ${
                          tone === 'blue' ? 'academics-spatial-telemetry-top--blue' : ''
                        }`}
                      >
                        <IconComp size={18} />
                        <span
                          className={`academics-spatial-telemetry-tag ${
                            tagGold ? 'academics-spatial-telemetry-tag--gold' : ''
                          }`}
                        >
                          {card.subtitle || card.badge}
                        </span>
                      </div>
                      <span className="academics-spatial-telemetry-val">{card.title}</span>
                      <span className="academics-spatial-telemetry-sub">{card.description}</span>
                    </div>
                  );
                })}
              </div>

              <div className="academics-spatial-cta-row">
                <a href="#academic-levels" className="academics-spatial-btn-gold">
                  <span>Explore Curriculum Levels</span>
                  <ArrowDown size={16} />
                </a>
                <a href="#pedagogy-section" className="academics-spatial-btn-glass">
                  <FlaskConical size={16} color="#f2ca50" />
                  <span>Our Teaching Pedagogy</span>
                </a>
              </div>
            </div>

            <div>
              <div className="academics-spatial-chassis">
                <div className="academics-spatial-chassis-media">
                  <img
                    src={campusImageUrl}
                    alt="Maharana Pratap Science Academy Inter College Main Campus Jalaun"
                    onError={handleImageError}
                  />
                  <div className="academics-spatial-chassis-scrim" aria-hidden="true" />
                  <div className="academics-spatial-badge-tl">
                    <Building2 size={14} color="#f2ca50" />
                    <span>Jalaun Main Academic Campus</span>
                  </div>
                  <div className="academics-spatial-badge-br">
                    <GraduationCap size={14} />
                    <span>Pre-University &amp; High School Wing</span>
                  </div>
                </div>

                <div className="academics-spatial-chassis-subcard">
                  <div className="academics-spatial-chassis-subleft">
                    <div className="academics-spatial-circle-icon">
                      <Landmark size={18} />
                    </div>
                    <div>
                      <p className="academics-spatial-subcard-title">
                        Spacious 18-Acre Eco-Campus
                      </p>
                      <p className="academics-spatial-subcard-sub">{campusAddressShort}</p>
                    </div>
                  </div>
                  <span className="academics-spatial-estd-tag">Estd 1995</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ACADEMIC LEVELS */}
      <section
        className="academics-spatial-section academics-spatial-section--low"
        id="academic-levels"
      >
        <div className="academics-spatial-container">
          <div className="academics-spatial-head-row">
            <div>
              <div className="academics-spatial-eyebrow">
                <span className="academics-spatial-eyebrow-line" aria-hidden="true" />
                <span>Academic Levels</span>
              </div>
              <h2 className="academics-spatial-title">
                Classes Offered at MPSA School &amp; Inter College
              </h2>
              <p className="academics-spatial-subtitle">
                {academicsData?.curriculumText ||
                  'Providing a seamless educational continuum from primary foundations to senior secondary science streams, customized for critical intellect.'}
              </p>
            </div>

            <div className="academics-spatial-scope-pill">
              <span className="academics-spatial-scope-label">Continuum Scope:</span>
              <span className="academics-spatial-scope-badge">Grade 1 to Grade 12</span>
            </div>
          </div>

          <div className="academics-spatial-levels-grid">
            {/* Level 01: Primary */}
            {primaryLevelCard && (
              <div className="academics-spatial-level-card academics-spatial-level-card--primary">
                <div>
                  <div className="academics-spatial-level-top">
                    <span className="academics-spatial-level-pill">
                      {primaryLevelCard.badge || 'Level 01 • Foundational'}
                    </span>
                    <Sparkles size={20} color="#99907c" />
                  </div>

                  <h3 className="academics-spatial-level-heading">{primaryLevelCard.title}</h3>
                  <span className="academics-spatial-level-std">{primaryLevelCard.subtitle}</span>
                  <p className="academics-spatial-level-copy">{primaryLevelCard.description}</p>

                  <span className="academics-spatial-chips-label">
                    {primaryLevelCard.meta?.chipsLabel || 'Core Curriculum Blocks'}
                  </span>
                  <div className="academics-spatial-chips">
                    {(primaryLevelCard.meta?.chips || PRIMARY_SUBJECTS).map((sub) => (
                      <span className="academics-spatial-chip" key={sub}>
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="academics-spatial-level-foot">
                  <span style={{ color: '#d0c5af' }}>
                    {primaryLevelCard.meta?.footLeft || 'Activity-Driven Hours'}
                  </span>
                  <span style={{ color: '#f2ca50', fontWeight: 700 }}>
                    {primaryLevelCard.meta?.footRight || '40% Practical Inquiry'}
                  </span>
                </div>
              </div>
            )}

            {/* Level 02: Middle */}
            {middleLevelCard && (
              <div className="academics-spatial-level-card academics-spatial-level-card--middle">
                <div>
                  <div className="academics-spatial-level-top">
                    <span className="academics-spatial-level-pill academics-spatial-level-pill--prep">
                      {middleLevelCard.badge || 'Level 02 • Preparatory'}
                    </span>
                    <Brain size={20} color="#b4c8e5" />
                  </div>

                  <h3 className="academics-spatial-level-heading">{middleLevelCard.title}</h3>
                  <span className="academics-spatial-level-std academics-spatial-level-std--blue">
                    {middleLevelCard.subtitle}
                  </span>
                  <p className="academics-spatial-level-copy">{middleLevelCard.description}</p>

                  <span className="academics-spatial-chips-label">
                    {middleLevelCard.meta?.chipsLabel || 'Disciplinary Domains'}
                  </span>
                  <div className="academics-spatial-chips">
                    {(middleLevelCard.meta?.chips || MIDDLE_SUBJECTS).map((item) => {
                      const label = typeof item === 'string' ? item : item.name;
                      const highlight = typeof item === 'object' && item.highlight;
                      return (
                        <span
                          key={label}
                          className={`academics-spatial-chip ${
                            highlight ? 'academics-spatial-chip--gold' : ''
                          }`}
                        >
                          {label}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="academics-spatial-middle-metrics">
                  <div className="academics-spatial-metric-mini">
                    <FlaskConical size={18} color="#b4c8e5" />
                    <div>
                      <div style={{ fontSize: '0.6875rem', color: '#d0c5af' }}>Lab Cycles</div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#dfe2eb' }}>
                        Weekly Practical Modules
                      </div>
                    </div>
                  </div>
                  <div className="academics-spatial-metric-mini">
                    <Terminal size={18} color="#f2ca50" />
                    <div>
                      <div style={{ fontSize: '0.6875rem', color: '#d0c5af' }}>Digital Tech</div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#dfe2eb' }}>
                        Block Coding &amp; Robotics
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Flagship Senior Secondary */}
            <div className="academics-spatial-flagship">
              <div className="academics-spatial-flagship-glow" aria-hidden="true" />
              <div className="academics-spatial-flagship-inner">
                <div className="academics-spatial-flagship-main">
                  <div className="academics-spatial-flagship-badges">
                    <span className="academics-spatial-flagship-pill">
                      Flagship Program • Level 03
                    </span>
                    <span className="academics-spatial-wing-pill">
                      Inter College Senior Secondary Wing
                    </span>
                  </div>

                  <div>
                    <h3 className="academics-spatial-flagship-title">
                      Secondary &amp; Sr. Secondary Science Stream
                    </h3>
                    <p className="academics-spatial-flagship-sub">
                      Classes 9th, 10th (Secondary) &amp; 11th, 12th (Inter College PCM / PCB)
                    </p>
                  </div>

                  <p className="academics-spatial-level-copy" style={{ marginBottom: 0 }}>
                    Intensive preparation for Board Examinations and scientific competitive entrance
                    examinations at the Inter College level. Featuring distinct theoretical rigor,
                    extensive laboratory thesis projects, and concurrent coaching pipelines for
                    nationwide competitive milestones.
                  </p>

                  <div className="academics-spatial-tracks-grid">
                    {trackStreamCards.map((stream, idx) => {
                      const StreamIcon = resolveCardIcon(stream.icon, idx === 1 ? Stethoscope : Cpu);
                      const isBlue = stream.meta?.tone === 'blue' || idx === 1;
                      return (
                        <div className="academics-spatial-track-card" key={stream._id || stream.cardKey || idx}>
                          <div
                            className={`academics-spatial-track-head ${
                              isBlue ? 'academics-spatial-track-head--blue' : 'academics-spatial-track-head--gold'
                            }`}
                          >
                            <span>{stream.title}</span>
                            <StreamIcon size={18} />
                          </div>
                          <span style={{ fontSize: '0.7rem', color: '#d0c5af', fontWeight: 600 }}>
                            {stream.subtitle}
                          </span>
                          <p
                            style={{
                              fontSize: '0.84rem',
                              color: '#dfe2eb',
                              lineHeight: 1.55,
                              margin: '0.25rem 0 0'
                            }}
                          >
                            {stream.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div>
                    <span className="academics-spatial-chips-label">
                      Senior Elective Combinations
                    </span>
                    <div className="academics-spatial-chips">
                      {SENIOR_ELECTIVES.map(({ name, highlight }) => (
                        <span
                          key={name}
                          className={`academics-spatial-chip ${
                            highlight
                              ? 'academics-spatial-chip--gold'
                              : 'academics-spatial-chip--solid'
                          }`}
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="academics-spatial-flagship-aside">
                  {asideStreamCard && (
                    <div className="academics-spatial-dual-card">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="academics-spatial-circle-icon">
                          <Award size={20} />
                        </div>
                        <div>
                          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#dfe2eb' }}>
                            {asideStreamCard.title}
                          </div>
                          <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#f2ca50' }}>
                            {asideStreamCard.subtitle}
                          </div>
                        </div>
                      </div>

                      <div className="academics-spatial-dual-checklist">
                        {(asideStreamCard.meta?.checklist || DUAL_PREP_POINTS).map((point) => (
                          <div className="academics-spatial-dual-item" key={point}>
                            <CheckCircle2 size={16} color="#f2ca50" style={{ flexShrink: 0 }} />
                            <span>{point}</span>
                          </div>
                        ))}
                      </div>

                      <Link
                        to={asideStreamCard.buttonLink || '/admissions'}
                        className="academics-spatial-inquire-btn"
                      >
                        {asideStreamCard.buttonText || 'Inquire for Senior Admissions'}
                      </Link>
                    </div>
                  )}

                  <div className="academics-spatial-board-tag">
                    <ShieldCheck size={22} color="#b4c8e5" style={{ flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#dfe2eb' }}>
                        Recognized Examination Board
                      </div>
                      <div style={{ fontSize: '0.6875rem', color: '#d0c5af' }}>
                        Code JLN-0942 • Uttar Pradesh
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: PEDAGOGY / TEACHING METHODOLOGY */}
      <section className="academics-spatial-section" id="pedagogy-section">
        <div className="academics-spatial-container">
          <div style={{ maxWidth: '720px', marginBottom: '2.5rem' }}>
            <div className="academics-spatial-eyebrow">
              <span className="academics-spatial-eyebrow-line" aria-hidden="true" />
              <span>Pedagogy</span>
            </div>
            <h2 className="academics-spatial-title">Our Teaching Methodology</h2>
            <p className="academics-spatial-subtitle">
              {academicsData?.methodologyText ||
                'Combining traditional academic discipline with interactive modern educational tools for long-lasting conceptual mastery.'}
            </p>
          </div>

          <div className="academics-spatial-pedagogy-stack">
            {pedagogyCards.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, idx === 1 ? Monitor : FlaskConical);
              const isBlue = card.meta?.tone === 'blue' || idx % 2 === 1;
              const imgSrc = card.image
                ? getUploadUrl(card.image)
                : card.meta?.useCampusFallback
                  ? campusImageUrl
                  : '/images/hero-student-scene.webp';
              const swap = Boolean(card.meta?.swapMedia ?? idx % 2 === 1);
              const points = Array.isArray(card.meta?.points) ? card.meta.points : [];

              const mediaBlock = (
                <div className={`academics-spatial-pedagogy-media ${swap ? 'academics-spatial-pedagogy-media--swap' : ''}`}>
                  <div className="academics-spatial-pedagogy-frame">
                    <img src={imgSrc} alt={card.title} onError={handleImageError} />
                    <div className="academics-spatial-pedagogy-scrim" aria-hidden="true" />
                    <div className="academics-spatial-telemetry-bar">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                        {isBlue ? (
                          <Presentation size={16} color="#f2ca50" />
                        ) : (
                          <span className="academics-spatial-ping-dot" aria-hidden="true" />
                        )}
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#dfe2eb' }}>
                          {card.meta?.telemetryTitle || card.title}
                        </span>
                      </div>
                      {card.badge && (
                        <span
                          className={`academics-spatial-chip ${isBlue ? '' : 'academics-spatial-chip--gold'}`}
                          style={isBlue ? { background: '#374a63', color: '#d2e4ff' } : undefined}
                        >
                          {card.badge}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );

              const copyBlock = (
                <div className={`academics-spatial-pedagogy-copy ${swap ? 'academics-spatial-pedagogy-copy--swap' : ''}`}>
                  <div
                    className={`academics-spatial-pillar-icon ${
                      isBlue ? 'academics-spatial-pillar-icon--blue' : 'academics-spatial-pillar-icon--gold'
                    }`}
                  >
                    <IconComp size={24} />
                  </div>
                  <div>
                    {card.subtitle && (
                      <span
                        className="academics-spatial-pillar-label"
                        style={{ color: isBlue ? '#b4c8e5' : '#f2ca50' }}
                      >
                        {card.subtitle}
                      </span>
                    )}
                    <h3 className="academics-spatial-pillar-title">{card.title}</h3>
                  </div>
                  <p className="academics-spatial-level-copy" style={{ marginBottom: 0 }}>
                    {card.description}
                  </p>
                  {points.length > 0 && (
                    <div className="academics-spatial-pillar-list">
                      {points.map((pt) => (
                        <div className="academics-spatial-pillar-li" key={pt}>
                          {isBlue ? (
                            <CheckCircle2 size={16} color="#b4c8e5" style={{ flexShrink: 0, marginTop: '2px' }} />
                          ) : (
                            <Target size={16} color="#f2ca50" style={{ flexShrink: 0, marginTop: '2px' }} />
                          )}
                          <span>{pt}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );

              return (
                <div className="academics-spatial-pedagogy-card" key={card._id || card.cardKey || idx}>
                  {swap ? (
                    <>
                      {copyBlock}
                      {mediaBlock}
                    </>
                  ) : (
                    <>
                      {mediaBlock}
                      {copyBlock}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: ASSESSMENT & EXAMINATION SYSTEM */}
      <section className="academics-spatial-section academics-spatial-section--exam">
        <div className="academics-spatial-container">
          <div className="academics-spatial-center-head">
            <div className="academics-spatial-eyebrow" style={{ justifyContent: 'center' }}>
              <span className="academics-spatial-eyebrow-line" aria-hidden="true" />
              <span>Assessment</span>
              <span className="academics-spatial-eyebrow-line" aria-hidden="true" />
            </div>
            <h2 className="academics-spatial-title">Examination &amp; Evaluation System</h2>
            <p className="academics-spatial-subtitle" style={{ margin: '0 auto' }}>
              {academicsData?.examSystemText ||
                'Continuous assessment designed to build confidence, knowledge retention, and exam readiness through progressive evaluation stages.'}
            </p>
          </div>

          <div className="academics-spatial-exam-grid">
            {examCards.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, Calendar);
              const num = card.meta?.num || card.badge || String(idx + 1).padStart(2, '0');
              const variant = card.meta?.variant || 'gold';
              return (
                <div className="academics-spatial-exam-card" key={card._id || card.cardKey || idx}>
                  <div>
                    <div className="academics-spatial-exam-top">
                      <span
                        className={`academics-spatial-exam-num ${
                          variant === 'solid'
                            ? 'academics-spatial-exam-num--solid'
                            : variant === 'blue'
                              ? 'academics-spatial-exam-num--blue'
                              : ''
                        }`}
                      >
                        {num}
                      </span>
                      <IconComp
                        size={20}
                        color={
                          variant === 'solid'
                            ? '#f2ca50'
                            : variant === 'blue'
                              ? '#b4c8e5'
                              : '#99907c'
                        }
                      />
                    </div>
                    <span
                      className="academics-spatial-exam-tag"
                      style={{ color: variant === 'blue' ? '#b4c8e5' : '#f2ca50' }}
                    >
                      {card.subtitle}
                    </span>
                    <h4 className="academics-spatial-exam-title">{card.title}</h4>
                    <p className="academics-spatial-exam-desc">{card.description}</p>
                  </div>

                  <div
                    className="academics-spatial-exam-foot"
                    style={{
                      color:
                        variant === 'solid'
                          ? '#f2ca50'
                          : variant === 'blue'
                            ? '#b4c8e5'
                            : '#d0c5af'
                    }}
                  >
                    {card.meta?.focus || card.buttonText || 'Continuous Assessment'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: FINAL CTA SECTION */}
      <section className="academics-spatial-section">
        <div className="academics-spatial-container">
          <div className="academics-spatial-cta-banner">
            <div className="academics-spatial-cta-glow-bl" aria-hidden="true" />
            <div className="academics-spatial-cta-glow-tr" aria-hidden="true" />

            <div className="academics-spatial-cta-inner">
              <div className="academics-spatial-cta-pill">
                <ShieldCheck size={16} />
                <span>Empowering Jalaun Since 1995</span>
              </div>

              <h2 className="academics-spatial-title" style={{ marginBottom: 0 }}>
                Every Great Future Begins with Learning.
              </h2>

              <p className="academics-spatial-subtitle">
                Discover the academic journey at Maharana Pratap Science Academy and build the
                foundations for tomorrow&rsquo;s breakthroughs.
              </p>

              <div className="academics-spatial-cta-btns">
                <Link to="/admissions" className="academics-spatial-btn-gold">
                  <span>Explore Admissions</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to="/contact" className="academics-spatial-btn-glass">
                  <Phone size={16} color="#f2ca50" />
                  <span>Contact MPSA Secretariat</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
