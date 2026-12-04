import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Landmark,
  Monitor,
  FlaskConical,
  Terminal,
  BookOpen,
  Trophy,
  Bus,
  Sparkles,
  Sun,
  ShieldCheck,
  LayoutGrid,
  Lock,
  Dumbbell,
  Award,
  Target,
  Activity,
  Heart,
  Navigation,
  MapPin,
  Clock,
  PhoneCall,
  Compass,
  Calendar,
  FileText,
  Building2,
  CheckCircle2
} from 'lucide-react';

import SEO from '../components/SEO';
import { SCHOOL_CONFIG } from '../data/config';
import { apiService } from '../services/api';
import { getUploadUrl } from '../config/api';
import { handleImageError, NEUTRAL_IMAGE_SVG } from '../utils/imageUtils';
import { selectWebsiteCards } from '../data/defaultWebsiteCards';
import { resolveCardIcon } from '../utils/cardIcons';

function mapCategoryToFilter(category = '') {
  const c = category.toLowerCase();
  if (c.includes('safety') || c.includes('security') || c.includes('transport')) return 'safety';
  if (c.includes('sport') || c.includes('co-curricular') || c.includes('cultural') || c.includes('art')) {
    return 'co-curricular';
  }
  return 'academic';
}

function resolvePillarImage(rawImage, fallback) {
  if (!rawImage || rawImage === NEUTRAL_IMAGE_SVG || rawImage.startsWith('data:image/svg+xml')) {
    return fallback;
  }
  return getUploadUrl(rawImage);
}

export default function Facilities() {
  const [contactSettings, setContactSettings] = useState(SCHOOL_CONFIG);
  const [dbFacilities, setDbFacilities] = useState([]);
  const [websiteCards, setWebsiteCards] = useState(null);
  const [activeQuarterKey, setActiveQuarterKey] = useState('facade');
  const [activeFilter, setActiveFilter] = useState('all');
  const [explorerNotice, setExplorerNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function loadFacilitiesData() {
      const [facList, cData, cardsData] = await Promise.all([
        apiService.getFacilities(),
        apiService.getContactSettings(),
        apiService.getWebsiteCards('facilities')
      ]);
      if (!active) return;
      if (Array.isArray(facList)) setDbFacilities(facList);
      if (cData) setContactSettings(cData);
      if (Array.isArray(cardsData)) setWebsiteCards(cardsData);
    }
    loadFacilitiesData();
    return () => {
      active = false;
    };
  }, []);

  const campusBannerUrl = contactSettings?.campusImage
    ? getUploadUrl(contactSettings.campusImage)
    : '/images/about-campus-preview.webp';

  const heroQuarters = selectWebsiteCards(websiteCards, 'facilities', 'quarters').map((card, idx) => ({
    key: card.meta?.key || card.cardKey || `q-${idx}`,
    side: card.meta?.side || (idx < 4 ? 'left' : 'right'),
    shortTitle: card.subtitle || card.title,
    catLabel: card.meta?.catLabel || card.badge || 'Campus',
    badge: card.badge || card.subtitle || 'Campus',
    title: card.title,
    desc: card.description,
    status: card.buttonText || 'Campus Active',
    image: card.image ? getUploadUrl(card.image) : '/images/about-campus-preview.webp',
    Icon: resolveCardIcon(card.icon, Landmark)
  }));

  const telemetryStats = selectWebsiteCards(websiteCards, 'facilities', 'telemetry').map((card) => ({
    value: card.title,
    label: card.subtitle || card.description,
    Icon: resolveCardIcon(card.icon, Building2)
  }));

  const bentoCards = selectWebsiteCards(websiteCards, 'facilities', 'bento');

  const activeQuarter =
    heroQuarters.find((q) => q.key === activeQuarterKey) || heroQuarters[0];
  const portalImage = activeQuarter
    ? (activeQuarter.key === 'facade' && !activeQuarter.image ? campusBannerUrl : activeQuarter.image)
    : campusBannerUrl;

  const fallbackAccentCycle = ['#f2ca50', '#b4c8e5', '#f2ca50', '#ecca89', '#e9c349', '#f2ca50', '#e3c281', '#f2ca50'];
  const pillarCards = dbFacilities.map((fac, idx) => ({
    id: fac._id || fac.id || `fac-${idx}`,
    num: String(idx + 1).padStart(2, '0'),
    tag: fac.category || fac.subtitle || 'Campus',
    title: fac.title || fac.name || 'Facility',
    description: fac.description || '',
    filterGroup: mapCategoryToFilter(fac.category || ''),
    specLeft: fac.specLeft || fac.subtitle || 'MPSA Standard Wing',
    specRight: fac.specRight || fac.buttonText || fac.category || 'Operational',
    buttonLink: fac.buttonLink || '',
    image: resolvePillarImage(fac.image, '/images/about-campus-preview.webp'),
    accent: fallbackAccentCycle[idx % fallbackAccentCycle.length],
    Icon: resolveCardIcon(fac.icon, Building2)
  }));

  const filteredCards =
    activeFilter === 'all'
      ? pillarCards
      : pillarCards.filter((item) => item.filterGroup === activeFilter);

  const leftQuarters = heroQuarters.filter((q) => q.side === 'left');
  const rightQuarters = heroQuarters.filter((q) => q.side === 'right');

  const schoolPhone = contactSettings?.phonePrimary || SCHOOL_CONFIG.phonePrimary;
  const cleanPhoneHref = `tel:${schoolPhone.replace(/[^+\d]/g, '')}`;
  const schoolAddress = contactSettings?.address || SCHOOL_CONFIG.address;

  const triggerNotice = (msg) => {
    setExplorerNotice(msg);
    setTimeout(() => {
      setExplorerNotice((cur) => (cur === msg ? '' : cur));
    }, 4500);
  };

  const facilitiesSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Campus Facilities & Infrastructure - Maharana Pratap Science Academy Inter College',
    description:
      'Explore science laboratories, computer lab, library, sports grounds, and campus infrastructure at Maharana Pratap Science Academy Inter College, Jalaun.'
  };

  return (
    <div className="facilities-page facilities-spatial">
      <SEO
        title="Campus Facilities & Infrastructure | Maharana Pratap Science Academy (MPSA), Jalaun"
        description="Explore science laboratories, computer lab, library, sports grounds, and campus infrastructure at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun."
        keywords="Facilities MPSA Inter College Jalaun, MPSA School Facilities, Science Labs Maharana Pratap Science Academy, Campus Infrastructure MPSA Jalaun"
        canonicalUrl="/facilities"
        schema={facilitiesSchema}
      />

      {/* Ambient Celestial Glows */}
      <div className="facilities-spatial-orb facilities-spatial-orb--top" aria-hidden="true" />
      <div className="facilities-spatial-orb facilities-spatial-orb--left" aria-hidden="true" />
      <div className="facilities-spatial-orb facilities-spatial-orb--right" aria-hidden="true" />

      {/* SECTION 1: CINEMATIC SPATIAL HERO & INTERACTIVE ORBIT DOCK */}
      <section className="facilities-spatial-hero">
        <div className="facilities-spatial-container">
          <div className="facilities-spatial-hero-head">
            <div className="facilities-spatial-overline-pill">
              <span
                className="about-spatial-pulse-dot"
                style={{ width: '8px', height: '8px' }}
                aria-hidden="true"
              />
              <span>Campus Architecture &amp; Environment • Jalaun, UP</span>
            </div>

            <h1 className="facilities-spatial-hero-title">
              Campus Facilities <br />
              <span className="facilities-spatial-gold-text">Designed for Excellence</span>
            </h1>

            <p className="facilities-spatial-hero-sub">
              Discover an environment designed to inspire curiosity, creativity, innovation,
              discipline, and scientific distinction across our 24-acre integrated academic estate.
            </p>
          </div>

          <div className="facilities-spatial-dock-layout">
            {/* Left Orbit Pill Dock */}
            <div className="facilities-spatial-dock-col">
              <div className="facilities-spatial-dock-label">
                <span>Spatial Quarters</span>
                <span style={{ color: '#f2ca50', fontFamily: 'monospace' }}>08 MODULES</span>
              </div>

              {leftQuarters.map(({ key, shortTitle, catLabel, Icon }) => {
                const isActive = activeQuarterKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveQuarterKey(key)}
                    className={`facilities-spatial-dock-btn ${
                      isActive ? 'facilities-spatial-dock-btn--active' : ''
                    }`}
                  >
                    <span className="facilities-spatial-dock-icon">
                      <Icon size={17} />
                    </span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="facilities-spatial-dock-name">{shortTitle}</div>
                      <div className="facilities-spatial-dock-cat">{catLabel}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Central Portal Showcase */}
            <div>
              {activeQuarter && (
                <div className="facilities-spatial-portal-frame">
                  <div className="facilities-spatial-portal-rim" aria-hidden="true" />
                  <img
                    key={activeQuarter.key}
                    src={portalImage}
                    alt={activeQuarter.title}
                    className="facilities-spatial-portal-img"
                    onError={handleImageError}
                  />

                  <div className="facilities-spatial-portal-status">
                    <span
                      className="about-spatial-pulse-dot"
                      style={{ width: '7px', height: '7px' }}
                      aria-hidden="true"
                    />
                    <span>{activeQuarter.status}</span>
                  </div>

                  <div className="facilities-spatial-portal-bar">
                    <div>
                      <span className="facilities-spatial-portal-badge">{activeQuarter.badge}</span>
                      <h3 className="facilities-spatial-portal-title">{activeQuarter.title}</h3>
                      <p className="facilities-spatial-portal-desc">{activeQuarter.desc}</p>
                    </div>
                    <div className="facilities-spatial-coords">
                      <div style={{ color: 'rgba(242, 202, 80, 0.85)' }}>LAT 26.1485° N</div>
                      <div style={{ color: '#d0c5af' }}>LONG 79.3512° E</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Orbit Pill Dock */}
            <div className="facilities-spatial-dock-col">
              <div className="facilities-spatial-dock-label">
                <span>Life &amp; Discovery</span>
                <span style={{ color: '#ecca89', fontFamily: 'monospace' }}>CAMPUS SPHERES</span>
              </div>

              {rightQuarters.map(({ key, shortTitle, catLabel, Icon }) => {
                const isActive = activeQuarterKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveQuarterKey(key)}
                    className={`facilities-spatial-dock-btn ${
                      isActive ? 'facilities-spatial-dock-btn--active' : ''
                    }`}
                  >
                    <span className="facilities-spatial-dock-icon">
                      <Icon size={17} />
                    </span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="facilities-spatial-dock-name">{shortTitle}</div>
                      <div className="facilities-spatial-dock-cat">{catLabel}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Telemetry Bar */}
          <div className="facilities-spatial-telemetry-bar">
            {telemetryStats.map(({ value, label, Icon }) => (
              <div className="facilities-spatial-telemetry-item" key={label}>
                <div className="facilities-spatial-telemetry-icon">
                  <Icon size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#dfe2eb' }}>
                    {value}
                  </div>
                  <div
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      color: '#d0c5af'
                    }}
                  >
                    {label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: THE 8 PILLARS OF CAMPUS LIFE WITH INTERACTIVE FILTERING */}
      <section className="facilities-spatial-section">
        <div className="facilities-spatial-container">
          <div className="facilities-spatial-filter-head">
            <div>
              <div className="facilities-spatial-kicker">
                <LayoutGrid size={15} />
                <span>Core Institutional Ecosystem</span>
              </div>
              <h2 className="facilities-spatial-heading">The 8 Pillars of Campus Life</h2>
              <p className="facilities-spatial-lead">
                Every building, laboratory, and recreational ground is calibrated to build
                world-class scientific character and unyielding intellectual curiosity.
              </p>
            </div>

            <div className="facilities-spatial-filter-group" role="tablist" aria-label="Filter Facilities">
              {[
                { id: 'all', label: 'All Pillars' },
                { id: 'academic', label: 'Academics & Tech' },
                { id: 'co-curricular', label: 'Sports & Arts' },
                { id: 'safety', label: 'Safety & Transit' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`facilities-spatial-flt-btn ${
                    activeFilter === tab.id ? 'facilities-spatial-flt-btn--active' : ''
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="facilities-spatial-cards-grid">
            {filteredCards.map(
              ({ id, num, tag, title, description, specLeft, specRight, image, accent, Icon }) => (
                <div className="facilities-spatial-card" key={id}>
                  <div className="facilities-spatial-card-media">
                    <img src={image} alt={title} onError={handleImageError} />
                    <div className="facilities-spatial-card-tag" style={{ color: accent }}>
                      {num} • {tag}
                    </div>
                    <div className="facilities-spatial-card-badge">
                      <Icon size={17} />
                    </div>
                  </div>

                  <div className="facilities-spatial-card-body">
                    <div>
                      <h3 className="facilities-spatial-card-title">{title}</h3>
                      <p className="facilities-spatial-card-desc">{description}</p>
                    </div>
                    <div className="facilities-spatial-card-foot">
                      <span>{specLeft}</span>
                      <span style={{ color: '#f2ca50', fontFamily: 'monospace', fontWeight: 700 }}>
                        {specRight}
                      </span>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* SECTION 3: ARCHITECTURAL DEEP DIVES (BENTO SPATIAL LAYOUT) */}
      <section className="facilities-spatial-section">
        <div className="facilities-spatial-container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 2.5rem' }}>
            <span
              style={{
                display: 'inline-block',
                padding: '0.32rem 0.9rem',
                borderRadius: '9999px',
                background: 'rgba(242, 202, 80, 0.12)',
                color: '#f2ca50',
                fontSize: '0.65rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                marginBottom: '0.65rem'
              }}
            >
              Bespoke Specifications
            </span>
            <h2 className="facilities-spatial-heading">
              The Anatomy of a Modern Science Institution
            </h2>
            <p className="facilities-spatial-lead" style={{ margin: '0 auto' }}>
              Every square meter is built to exceed national CBSE, IIT-JEE Foundation, and
              scientific testing protocols.
            </p>
          </div>

          <div className="facilities-spatial-bento-grid">
            {bentoCards.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, FlaskConical);
              const span = card.meta?.span || (idx === 0 || idx === 3 ? 8 : 4);
              const isBlue = card.meta?.tone === 'blue';
              const specs = Array.isArray(card.meta?.specs) ? card.meta.specs : null;
              const athletics = Array.isArray(card.meta?.athletics) ? card.meta.athletics : null;

              if (athletics) {
                return (
                  <div
                    key={card._id || card.cardKey || idx}
                    className={`facilities-spatial-bento-card facilities-spatial-bento-card--${span} facilities-spatial-athletics-split`}
                  >
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          color: '#ecca89',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.1em',
                          marginBottom: '0.4rem'
                        }}
                      >
                        <IconComp size={15} />
                        <span>{card.subtitle || card.badge}</span>
                      </div>
                      <h3 style={{ margin: '0 0 0.65rem', fontSize: '1.5rem', color: '#dfe2eb' }}>
                        {card.title}
                      </h3>
                      <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.65, color: '#d0c5af' }}>
                        {card.description}
                      </p>
                    </div>

                    <div style={{ flex: 1 }} className="facilities-spatial-athletics-mini-grid">
                      {athletics.map((tile) => {
                        const TileIcon = resolveCardIcon(tile.icon, Target);
                        return (
                          <div className="facilities-spatial-athletics-tile" key={tile.title}>
                            <TileIcon size={22} color="#f2ca50" style={{ margin: '0 auto' }} />
                            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#dfe2eb', marginTop: '0.3rem' }}>
                              {tile.title}
                            </div>
                            <div style={{ fontSize: '0.68rem', color: '#d0c5af' }}>{tile.sub}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={card._id || card.cardKey || idx}
                  className={`facilities-spatial-bento-card facilities-spatial-bento-card--${span}`}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        marginBottom: '1rem'
                      }}
                    >
                      {specs ? (
                        <>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.45rem',
                              color: '#f2ca50',
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              letterSpacing: '0.1em'
                            }}
                          >
                            <IconComp size={18} />
                            <span>{card.subtitle}</span>
                          </div>
                          {card.badge && (
                            <span
                              style={{
                                padding: '0.28rem 0.75rem',
                                borderRadius: '9999px',
                                background: 'rgba(242, 202, 80, 0.18)',
                                color: '#f2ca50',
                                fontSize: '0.72rem',
                                fontWeight: 700
                              }}
                            >
                              {card.badge}
                            </span>
                          )}
                        </>
                      ) : (
                        <div
                          style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '9999px',
                            background: isBlue ? '#374a63' : 'rgba(242, 202, 80, 0.12)',
                            color: isBlue ? '#b4c8e5' : '#f2ca50',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <IconComp size={23} />
                        </div>
                      )}
                    </div>

                    <h3 style={{ margin: '0 0 0.55rem', fontSize: specs ? '1.5rem' : '1.3rem', color: '#dfe2eb' }}>
                      {card.title}
                    </h3>
                    <p
                      style={{
                        margin: 0,
                        maxWidth: specs ? '640px' : undefined,
                        fontSize: specs ? '0.9rem' : '0.88rem',
                        lineHeight: 1.65,
                        color: '#d0c5af'
                      }}
                    >
                      {card.description}
                    </p>
                  </div>

                  {specs && (
                    <div className="facilities-spatial-bento-specs">
                      {specs.map((sp) => (
                        <div className="facilities-spatial-bento-spec" key={sp.label}>
                          <div style={{ fontSize: '1.3rem', fontWeight: 700, color: '#f2ca50' }}>
                            {sp.value}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#d0c5af' }}>{sp.label}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {card.meta?.footerValue && (
                    <div
                      style={{
                        marginTop: '1.25rem',
                        padding: '0.7rem 0.9rem',
                        borderRadius: '0.875rem',
                        background: 'rgba(38, 42, 49, 0.55)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: '#d0c5af' }}>
                        {card.meta.footerLabel || 'Carbon Offset'}
                      </span>
                      <span style={{ fontFamily: 'monospace', color: '#f2ca50', fontWeight: 700 }}>
                        {card.meta.footerValue}
                      </span>
                    </div>
                  )}

                  {isBlue && card.badge && (
                    <div
                      style={{
                        marginTop: '1.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        color: '#f2ca50',
                        fontSize: '0.72rem',
                        fontWeight: 700
                      }}
                    >
                      <ShieldCheck size={16} />
                      <span>{card.badge}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: CAMPUS MAP & SPATIAL DISCOVERY */}
      <section className="facilities-spatial-section">
        <div className="facilities-spatial-container">
          <div className="facilities-spatial-map-vessel">
            <div className="facilities-spatial-map-grid">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    alignSelf: 'flex-start',
                    padding: '0.32rem 0.78rem',
                    borderRadius: '9999px',
                    background: 'rgba(242, 202, 80, 0.12)',
                    color: '#f2ca50',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em'
                  }}
                >
                  <Navigation size={14} />
                  <span>Geographic Prime Location</span>
                </div>

                <h2 className="facilities-spatial-heading">Visit the MPSA Quadrangle in Jalaun</h2>
                <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.65, color: '#d0c5af' }}>
                  Conveniently situated along Chholapur Road, the academy provides seamless arterial
                  road access for transit routes spanning Orai, Konch, Kalpi, and Madhogarh
                  districts.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.65rem',
                      padding: '0.75rem',
                      borderRadius: '1rem',
                      background: 'rgba(24, 28, 34, 0.75)'
                    }}
                  >
                    <MapPin size={20} color="#f2ca50" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#dfe2eb' }}>
                        Campus Address
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#d0c5af' }}>{schoolAddress}</div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      padding: '0.75rem',
                      borderRadius: '1rem',
                      background: 'rgba(24, 28, 34, 0.75)'
                    }}
                  >
                    <Clock size={20} color="#f2ca50" style={{ flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#dfe2eb' }}>
                        Administrative Hours
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#d0c5af' }}>
                        Mon – Sat: 08:00 AM – 04:30 PM IST
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', paddingTop: '0.25rem' }}>
                  <a href={cleanPhoneHref} className="admissions-spatial-btn-gold">
                    <PhoneCall size={16} />
                    <span>Call Front Desk</span>
                  </a>
                  <Link to="/photo-reveal" className="admissions-spatial-btn-glass">
                    <Compass size={16} color="#f2ca50" />
                    <span>Open Campus Reveal</span>
                  </Link>
                </div>
              </div>

              <div>
                <div className="facilities-spatial-map-photo">
                  <img
                    src={campusBannerUrl}
                    alt="Chholapur Road, Jalaun Academic Enclave"
                    onError={handleImageError}
                  />
                  <div className="admissions-spatial-hero-scrim" aria-hidden="true" />
                  <div className="facilities-spatial-map-overlay">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        color: '#f2ca50',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        marginBottom: '0.25rem'
                      }}
                    >
                      <Navigation size={14} />
                      <span>Direct Highway Access</span>
                    </div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 600, color: '#dfe2eb' }}>
                      MPSA Sovereign Enclave
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#d0c5af', marginTop: '0.2rem' }}>
                      Dedicated private bus bays, secure parent pick-up lanes, and round-the-clock
                      patrol security.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: HIGH-FIDELITY CTA VESSEL */}
      <section className="facilities-spatial-section">
        <div className="facilities-spatial-container">
          <div className="facilities-spatial-cta-vessel">
            <div style={{ position: 'relative', zIndex: 1, maxWidth: '720px', margin: '0 auto' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '9999px',
                  background: 'rgba(242, 202, 80, 0.12)',
                  color: '#f2ca50',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem'
                }}
              >
                <Compass size={32} />
              </div>

              <h2 className="facilities-spatial-heading">Experience MPSA in High-Fidelity</h2>
              <p
                className="facilities-spatial-lead"
                style={{ margin: '0 auto 1.5rem', maxWidth: '640px' }}
              >
                Witness our state-of-the-art physics lasers, high-throughput technology suites, and
                lush sports grounds firsthand. Book a guided walkthrough with academic counselors.
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem'
                }}
              >
                <Link to="/admissions" className="admissions-spatial-btn-gold">
                  <Calendar size={16} />
                  <span>Schedule Campus Visit</span>
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    triggerNotice(
                      'MPSA 2026 Facilities Prospectus is available at the campus admissions desk.'
                    )
                  }
                  className="admissions-spatial-btn-glass"
                  style={{ cursor: 'pointer' }}
                >
                  <FileText size={16} color="#f2ca50" />
                  <span>Facilities Prospectus Info</span>
                </button>
                <Link to="/academics" className="admissions-spatial-btn-glass">
                  <span>Explore Academics</span>
                </Link>
              </div>

              {explorerNotice && (
                <div style={{ marginTop: '1rem' }}>
                  <span className="facilities-spatial-toast">
                    <CheckCircle2 size={15} />
                    <span>{explorerNotice}</span>
                  </span>
                </div>
              )}

              <div
                style={{
                  marginTop: '1.5rem',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  color: 'rgba(208, 197, 175, 0.72)'
                }}
              >
                Affiliated to Central Board of Secondary Education (CBSE) • Co-Educational English
                Medium
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
