import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  ChevronRight,
  Landmark,
  Award,
  BookOpen,
  FlaskConical,
  Eye,
  Sparkles,
  Compass,
  Rocket,
  ShieldCheck,
  Timer,
  Scale,
  Lightbulb,
  HeartHandshake,
  Building2,
  Monitor,
  Video,
  ArrowRight,
  GraduationCap,
  Phone,
  Mail
} from 'lucide-react';

import SEO from '../components/SEO';
import { SCHOOL_CONFIG } from '../data/config';
import { apiService } from '../services/api';
import { getUploadUrl } from '../config/api';
import { handleImageError } from '../utils/imageUtils';
import { selectWebsiteCards } from '../data/defaultWebsiteCards';
import { resolveCardIcon } from '../utils/cardIcons';

export default function About() {
  const [contactSettings, setContactSettings] = useState(SCHOOL_CONFIG);
  const [aboutSettings, setAboutSettings] = useState(null);
  const [websiteCards, setWebsiteCards] = useState(null);
  const [crestFailed, setCrestFailed] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadAboutData() {
      const [cData, aData, cardsData] = await Promise.all([
        apiService.getContactSettings(),
        apiService.getAboutSettings(),
        apiService.getWebsiteCards('about')
      ]);
      if (!active) return;
      if (cData) setContactSettings(cData);
      if (aData) setAboutSettings(aData);
      if (Array.isArray(cardsData)) setWebsiteCards(cardsData);
    }
    loadAboutData();
    return () => {
      active = false;
    };
  }, []);

  const aboutImageUrl = aboutSettings?.aboutImage
    ? getUploadUrl(aboutSettings.aboutImage)
    : contactSettings?.aboutSectionImage
      ? getUploadUrl(contactSettings.aboutSectionImage)
      : contactSettings?.campusImage
        ? getUploadUrl(contactSettings.campusImage)
        : '/images/about-campus-preview.webp';

  const logoUrl = contactSettings?.logoUrl ? getUploadUrl(contactSettings.logoUrl) : null;
  const heroBadge = aboutSettings?.heroBadge || 'About MPSA';
  const heroTitle = aboutSettings?.heroTitle;
  const heroSubtitle = aboutSettings?.heroSubtitle;
  const statsCards = selectWebsiteCards(websiteCards, 'about', 'stats');
  const mosaicCards = selectWebsiteCards(websiteCards, 'about', 'mosaic');
  const valuesCards = selectWebsiteCards(websiteCards, 'about', 'values');
  const infraCards = selectWebsiteCards(websiteCards, 'about', 'infrastructure');
  const schoolName =
    contactSettings?.schoolFullName || 'Maharana Pratap Science Academy Inter College';
  const schoolAddress = contactSettings?.address || SCHOOL_CONFIG.address;
  const schoolPhone = contactSettings?.phonePrimary || SCHOOL_CONFIG.phonePrimary;
  const schoolEmail = contactSettings?.emailGeneral || SCHOOL_CONFIG.emailGeneral;

  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Maharana Pratap Science Academy',
    description:
      'Learn about Maharana Pratap Science Academy (MPSA School / MPSA Inter College) in Jalaun, Uttar Pradesh. Discover our educational ethos, vision, mission, and campus infrastructure.',
    url: 'https://mpsa-home-page.vercel.app/about'
  };

  return (
    <div className="about-page about-spatial">
      <SEO
        title="About Maharana Pratap Science Academy | MPSA School, Jalaun"
        description="Learn about Maharana Pratap Science Academy (MPSA School / MPSA Inter College) in Jalaun, Uttar Pradesh. Discover our educational ethos, vision, mission, and campus infrastructure."
        keywords="About Maharana Pratap Science Academy, MPSA, MPSA School, MPSA Inter College, MPSA Jalaun, Maharana Pratap Science Academy Jalaun, Educational Vision Jalaun"
        canonicalUrl="/about"
        schema={aboutSchema}
      />

      {/* Ambient Celestial Glow Orbs */}
      <div className="about-spatial-bg-orbs" aria-hidden="true">
        <div className="about-spatial-orb about-spatial-orb--gold" />
        <div className="about-spatial-orb about-spatial-orb--blue" />
        <div className="about-spatial-orb about-spatial-orb--warm" />
      </div>

      {/* 1. Breadcrumb & Spatial Hero Section */}
      <section className="about-spatial-hero">
        <div className="about-spatial-container">
          <nav className="about-spatial-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">
              <Home size={13} />
              <span>Home</span>
            </Link>
            <ChevronRight size={13} className="about-spatial-breadcrumb-sep" />
            <span className="about-spatial-breadcrumb-current">About Us</span>
          </nav>

          <div className="about-spatial-hero-grid">
            <div>
              <div className="about-spatial-badge">
                <span className="about-spatial-pulse-dot" aria-hidden="true" />
                <span>{heroBadge}</span>
              </div>

              <h1 className="about-spatial-hero-title">
                {heroTitle || (
                  <>
                    Shaping Minds. <br />
                    <span className="about-spatial-gold-gradient">Strengthening Character.</span>
                  </>
                )}
              </h1>

              <p className="about-spatial-hero-lead">
                {heroSubtitle || (
                  <>
                    Empowering students at{' '}
                    <strong>Maharana Pratap Science Academy Inter College, Jalaun</strong> with
                    scientific temper, ethical integrity, and academic mastery.
                  </>
                )}
              </p>

              <div className="about-spatial-stats-grid">
                {statsCards.map((stat, idx) => (
                  <div className="about-spatial-stat-pill" key={stat._id || stat.cardKey || idx}>
                    <div
                      className={`about-spatial-stat-value ${
                        stat.meta?.accent === 'blue' ? 'about-spatial-stat-value--blue' : ''
                      }`}
                    >
                      {stat.title}
                    </div>
                    <div className="about-spatial-stat-label">{stat.subtitle || stat.description}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="about-spatial-panorama-wrap">
              <div className="about-spatial-panorama-glow" aria-hidden="true" />
              <div className="about-spatial-panorama-card">
                <div className="about-spatial-panorama-media">
                  <img
                    src={aboutImageUrl}
                    alt="Maharana Pratap Science Academy Inter College Campus Jalaun"
                    onError={handleImageError}
                  />
                  <div className="about-spatial-panorama-scrim" aria-hidden="true" />
                </div>
                <div className="about-spatial-panorama-overlay">
                  <div className="about-spatial-panorama-glass">
                    <div className="about-spatial-panorama-loc">
                      <div className="about-spatial-panorama-icon">
                        <Landmark size={18} />
                      </div>
                      <div>
                        <p className="about-spatial-panorama-loc-title">Jalaun Academic Campus</p>
                        <p className="about-spatial-panorama-loc-sub">Uttar Pradesh, India</p>
                      </div>
                    </div>
                    <div className="about-spatial-panorama-est">
                      <span className="about-spatial-panorama-est-val">Est. 1995</span>
                      <span className="about-spatial-panorama-est-sub">Academic Hub</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. School Introduction & Educational Ethos */}
      <section className="about-spatial-section about-spatial-section--low">
        <div className="about-spatial-container">
          <div style={{ marginBottom: '2.5rem' }}>
            <span className="about-spatial-eyebrow">Educational Ethos</span>
            <h2 className="about-spatial-section-title" style={{ maxWidth: '820px' }}>
              {aboutSettings?.mainHeading ||
                'Welcome to Maharana Pratap Science Academy Inter College, Jalaun'}
            </h2>
          </div>

          <div className="about-spatial-intro-grid">
            <div className="about-spatial-statement-card">
              <div className="about-spatial-statement-head">
                <div className="about-spatial-statement-icon">
                  <Landmark size={22} />
                </div>
                <div>
                  <h3 className="about-spatial-statement-title">Foundational Statement</h3>
                  <p className="about-spatial-statement-meta">Scientific Inquiry &amp; Ethical Values</p>
                </div>
              </div>

              <div className="about-spatial-prose">
                {aboutSettings?.mainDescription ? (
                  aboutSettings.mainDescription
                    .split('\n\n')
                    .map((para, idx) => <p key={idx}>{para}</p>)
                ) : (
                  <>
                    <p>
                      <strong>MAHARANA PRATAP SCIENCE ACADEMY INTER COLLEGE (MPSA School)</strong>,
                      located in Jalaun, Uttar Pradesh, is an educational institution built on the
                      twin pillars of scientific inquiry and strong ethical values.
                    </p>
                    <p>
                      Named in honor of the legendary warrior leader Maharana Pratap, our academy
                      instils courage, discipline, self-reliance, and unwavering dedication in every
                      learner.
                    </p>
                    <p>
                      We foster a student-centered atmosphere where young minds are encouraged to
                      ask questions, explore physical and digital sciences, engage in creative arts,
                      and excel in competitive pursuits.
                    </p>
                  </>
                )}
              </div>

              <div className="about-spatial-heritage-pill">
                <div className="about-spatial-heritage-icon">
                  <BookOpen size={18} />
                </div>
                <div>
                  <h4 className="about-spatial-heritage-title">Pedagogical Heritage</h4>
                  <p className="about-spatial-heritage-quote">
                    &ldquo;Character without knowledge is weak, and knowledge without character is
                    dangerous. At MPSA, both grow in unison.&rdquo;
                  </p>
                </div>
              </div>
            </div>

            <div className="about-spatial-mosaic">
              {mosaicCards.map((card, idx) => {
                const IconComp = resolveCardIcon(card.icon, idx === 0 ? FlaskConical : BookOpen);
                const tone = card.meta?.tone || (idx === 0 ? 'gold' : 'blue');
                const imgSrc = card.image
                  ? getUploadUrl(card.image)
                  : card.meta?.useAboutImage
                    ? aboutImageUrl
                    : '/images/about-campus-preview.webp';
                return (
                  <div className="about-spatial-mosaic-card" key={card._id || card.cardKey || idx}>
                    <img
                      src={imgSrc}
                      alt={card.description || card.title}
                      className="about-spatial-mosaic-img"
                      onError={handleImageError}
                    />
                    <div className="about-spatial-mosaic-scrim" aria-hidden="true" />
                    <div className={`about-spatial-mosaic-caption about-spatial-mosaic-caption--${tone}`}>
                      <IconComp size={15} />
                      <span>{card.title}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Vision & Mission Asymmetric Cards */}
      <section className="about-spatial-section">
        <div className="about-spatial-container">
          <div className="about-spatial-center-head">
            <span className="about-spatial-eyebrow">Our Guiding Star</span>
            <h2 className="about-spatial-section-title">Vision &amp; Mission Statements</h2>
            <p className="about-spatial-section-sub">
              The core purpose driving our educational initiatives every single day.
            </p>
          </div>

          <div className="about-spatial-vm-grid">
            {/* Vision Card */}
            <div className="about-spatial-vm-card about-spatial-vm-card--vision">
              <div className="about-spatial-vm-motif about-spatial-vm-motif--vision" aria-hidden="true">
                <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
                  <circle cx="50" cy="50" r="40" strokeDasharray="4 4" />
                  <circle cx="50" cy="50" r="24" />
                  <path d="M50 5 L50 95 M5 50 L95 50" />
                </svg>
              </div>
              <div className="about-spatial-vm-content">
                <div className="about-spatial-vm-icon about-spatial-vm-icon--vision">
                  <Eye size={26} />
                </div>
                <h3 className="about-spatial-vm-title">
                  {aboutSettings?.visionHeading || 'Our Vision'}
                </h3>
                <p className="about-spatial-vm-text">
                  {aboutSettings?.visionText ||
                    'To be a center of educational excellence that nurtures scientifically temperament, ethically grounded, innovative, and compassionate global leaders capable of contributing positively to society and scientific advancement.'}
                </p>
                <div className="about-spatial-vm-pill about-spatial-vm-pill--vision">
                  <Sparkles size={14} />
                  <span>Holistic Global Leadership</span>
                </div>
              </div>
            </div>

            {/* Mission Card */}
            <div className="about-spatial-vm-card about-spatial-vm-card--mission">
              <div className="about-spatial-vm-motif about-spatial-vm-motif--mission" aria-hidden="true">
                <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
                  <polygon points="50,10 90,85 10,85" />
                  <circle cx="50" cy="55" r="20" strokeDasharray="3 3" />
                </svg>
              </div>
              <div className="about-spatial-vm-content">
                <div className="about-spatial-vm-icon about-spatial-vm-icon--mission">
                  <Compass size={26} />
                </div>
                <h3 className="about-spatial-vm-title">
                  {aboutSettings?.missionHeading || 'Our Mission'}
                </h3>
                <p className="about-spatial-vm-text">
                  {aboutSettings?.missionText ||
                    'To provide high-caliber science education, modern computer training, state-of-the-art laboratory research, and comprehensive character building.'}
                </p>
                <div className="about-spatial-vm-pill about-spatial-vm-pill--mission">
                  <Rocket size={14} />
                  <span>Scientific Rigor &amp; Integrity</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Core Moral & Educational Values */}
      <section className="about-spatial-section about-spatial-section--low">
        <div className="about-spatial-container">
          <div className="about-spatial-center-head">
            <span className="about-spatial-eyebrow about-spatial-eyebrow--blue">
              Our Pillar Principles
            </span>
            <h2 className="about-spatial-section-title">Core Moral &amp; Educational Values</h2>
            <p className="about-spatial-section-sub">
              The fundamental principles guiding student behavior, faculty mentorship, and campus
              life.
            </p>
          </div>

          <div className="about-spatial-values-grid">
            {valuesCards.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, Award);
              const roman = card.meta?.roman || card.badge || String(idx + 1);
              const tone = card.meta?.tone || (idx % 2 === 1 ? 'blue' : 'gold');
              const stagger = card.meta?.stagger ?? idx % 2 === 1;
              return (
                <div
                  key={card._id || card.cardKey || idx}
                  className={`about-spatial-value-card ${
                    tone === 'blue' ? 'about-spatial-value-card--blue' : ''
                  } ${stagger ? 'about-spatial-value-card--stagger' : ''}`}
                >
                  <span className="about-spatial-value-roman" aria-hidden="true">
                    {roman}
                  </span>
                  <div
                    className={`about-spatial-value-icon ${
                      tone === 'blue'
                        ? 'about-spatial-value-icon--blue'
                        : 'about-spatial-value-icon--gold'
                    }`}
                  >
                    <IconComp size={22} />
                  </div>
                  <h3 className="about-spatial-value-title">{card.title}</h3>
                  <p className="about-spatial-value-desc">{card.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Campus Infrastructure & Environment */}
      <section className="about-spatial-section">
        <div className="about-spatial-container">
          <div className="about-spatial-infra-header">
            <div>
              <span className="about-spatial-eyebrow">Campus Excellence</span>
              <h2 className="about-spatial-section-title" style={{ marginBottom: 0 }}>
                School Infrastructure &amp; Environment
              </h2>
            </div>

            <Link to="/facilities" className="about-spatial-explore-btn">
              <span>Explore All Facilities</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="about-spatial-infra-grid">
            {infraCards.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, Building2);
              const BadgeIconComp = resolveCardIcon(card.meta?.badgeIcon, Monitor);
              const tone = card.meta?.tone || (idx % 2 === 1 ? 'blue' : 'gold');
              return (
                <div
                  key={card._id || card.cardKey || idx}
                  className={`about-spatial-infra-card ${
                    tone === 'blue' ? 'about-spatial-infra-card--blue' : ''
                  }`}
                >
                  <div
                    className={`about-spatial-infra-icon ${
                      tone === 'blue'
                        ? 'about-spatial-infra-icon--blue'
                        : 'about-spatial-infra-icon--gold'
                    }`}
                  >
                    <IconComp size={26} />
                  </div>
                  <h3 className="about-spatial-infra-title">{card.title}</h3>
                  <p className="about-spatial-infra-desc">{card.description}</p>
                  <div
                    className={`about-spatial-infra-foot ${
                      tone === 'blue'
                        ? 'about-spatial-infra-foot--blue'
                        : 'about-spatial-infra-foot--gold'
                    }`}
                  >
                    <BadgeIconComp size={15} />
                    <span>{card.badge || card.subtitle}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Institutional Sign-Off & Contact Strip */}
      <section className="about-spatial-signoff" aria-label="Institutional Sign-Off">
        <div className="about-spatial-container">
          <div className="about-spatial-signoff-row">
            <div className="about-spatial-signoff-brand">
              <div className="about-spatial-signoff-crest">
                {logoUrl && !crestFailed ? (
                  <img
                    src={logoUrl}
                    alt={`${schoolName} Crest`}
                    onError={() => setCrestFailed(true)}
                  />
                ) : (
                  <GraduationCap size={24} />
                )}
              </div>
              <div>
                <h4 className="about-spatial-signoff-name">{schoolName}</h4>
                <p className="about-spatial-signoff-address">{schoolAddress}</p>
              </div>
            </div>

            <div className="about-spatial-signoff-actions">
              <a
                href={`tel:${schoolPhone.replace(/[^+\d]/g, '')}`}
                className="about-spatial-signoff-link"
              >
                <Phone size={15} color="#f2ca50" />
                <span>{schoolPhone}</span>
              </a>
              <a href={`mailto:${schoolEmail}`} className="about-spatial-signoff-link">
                <Mail size={15} color="#b4c8e5" />
                <span>{schoolEmail}</span>
              </a>
            </div>
          </div>

          <div className="about-spatial-signoff-legal">
            <p style={{ margin: 0 }}>
              &copy; {new Date().getFullYear()} Maharana Pratap Science Academy, Jalaun. All Rights
              Reserved.
            </p>
            <p style={{ margin: 0 }}>Institutional Ethos &amp; Vision Architecture</p>
          </div>
        </div>
      </section>
    </div>
  );
}
