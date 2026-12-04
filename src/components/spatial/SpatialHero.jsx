import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  Download,
  FlaskConical,
  GraduationCap,
  Menu,
  Search,
  TrendingUp,
  X
} from 'lucide-react';
import { getUploadUrl } from '../../config/api';
import { DEFAULT_HOME_CONFIG, DEFAULT_SPATIAL_CARDS } from '../../data/spatialHomeDefaults';
import { selectWebsiteCards } from '../../data/defaultWebsiteCards';
import { resolveCardIcon } from '../../utils/cardIcons';
import { SpatialSatelliteCard, SpatialMobileSatellite } from './SpatialAchievementCard';
import SchoolLogo from '../SchoolLogo';

const ASPECT_CLASS_MAP = {
  'free': '',
  '16:9': 'aspect-16-9',
  '4:3': 'aspect-4-3',
  '3:4': 'aspect-3-4',
  '1:1': 'aspect-1-1'
};

export default function SpatialHero({
  config = DEFAULT_HOME_CONFIG,
  contactSettings = {},
  achievements = [],
  websiteCards = null,
  studentCards = null,
  studentCardsLoading = false,
  previewMode = false
}) {
  const navigate = useNavigate();
  const hero = { ...DEFAULT_HOME_CONFIG.hero, ...(config?.hero || {}) };
  const navItems = (Array.isArray(config?.navigation) && config.navigation.length > 0
    ? config.navigation
    : DEFAULT_HOME_CONFIG.navigation
  ).filter((item) => item.enabled !== false);

  const regularLinks = navItems.filter((item) => !item.isCta);
  const ctaLink = navItems.find((item) => item.isCta);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Select dynamic Homepage student cards + Campus Tour card separately
  const { heroTopStudentCard, heroBottomStudentCard, extraStudentCards, tourCard, activeStudents } = useMemo(() => {
    const activeStudentList = Array.isArray(studentCards)
      ? studentCards.filter((s) => s && s.isActive !== false)
      : [];

    const fallbackTour =
      (achievements || []).find((a) => a && a.isPublished !== false && a.cardType === 'tour') ||
      DEFAULT_SPATIAL_CARDS.find((c) => c.cardType === 'tour');

    if (activeStudentList.length === 0) {
      // Offline / no-data fallback only when DB hasn't returned an array (null/offline)
      if (!Array.isArray(studentCards) && !studentCardsLoading) {
        const legacyStudents = (achievements || []).filter(
          (a) => a && a.isPublished !== false && a.showOnHome === true && a.cardType !== 'tour'
        );
        const pool =
          legacyStudents.length > 0
            ? legacyStudents
            : DEFAULT_SPATIAL_CARDS.filter((c) => c.cardType !== 'tour');
        return {
          heroTopStudentCard: pool[1] || null,
          heroBottomStudentCard: pool[0] || null,
          extraStudentCards: [],
          tourCard: fallbackTour,
          activeStudents: pool
        };
      }
      return {
        heroTopStudentCard: null,
        heroBottomStudentCard: null,
        extraStudentCards: [],
        tourCard: fallbackTour,
        activeStudents: []
      };
    }

    // Card 0 goes to featured bottom-left topper photo slot; Card 1 to top-left; rest below on desktop & mobile
    return {
      heroBottomStudentCard: activeStudentList[0] || null,
      heroTopStudentCard: activeStudentList[1] || null,
      extraStudentCards: activeStudentList.slice(2),
      tourCard: fallbackTour,
      activeStudents: activeStudentList
    };
  }, [studentCards, studentCardsLoading, achievements]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [previewMode]);

  const bgImageUrl = hero.backgroundImage
    ? (hero.backgroundImage.startsWith('/images/') ? hero.backgroundImage : getUploadUrl(hero.backgroundImage))
    : '';
  const studentImageUrl = hero.studentImage
    ? (hero.studentImage.startsWith('/images/') ? hero.studentImage : getUploadUrl(hero.studentImage))
    : '';
  const logoUrl = contactSettings?.logoUrl ? getUploadUrl(contactSettings.logoUrl) : '';

  const studentImgStyle = {
    objectFit: hero.studentImageFit || 'cover',
    objectPosition: `${hero.focalPointX ?? 74}% ${hero.focalPointY ?? 40}%`,
    transform: `translate(${hero.studentImagePosX ?? 0}%, ${hero.studentImagePosY ?? 0}%) scale(${hero.studentImageScale ?? 1.04})`
  };

  const bgImgStyle = {
    objectPosition: `${hero.backgroundPosX ?? 50}% ${hero.backgroundPosY ?? 50}%`,
    filter: hero.backgroundBlur ? `blur(${hero.backgroundBlur}px)` : undefined
  };

  const shapeClass = `shape-${hero.cropShape || 'full'}`;
  const aspectClass = ASPECT_CLASS_MAP[hero.cropAspect || 'free'] || '';

  const handleLinkClick = (e) => {
    if (previewMode) e.preventDefault();
    setMobileMenuOpen(false);
  };

  const handlePathSubmit = (e) => {
    e.preventDefault();
    if (previewMode) return;
    const q = searchTerm.trim().toLowerCase();
    if (q.includes('admis')) navigate('/admissions');
    else if (q.includes('facul') || q.includes('teach')) navigate('/faculty');
    else if (q.includes('gal')) navigate('/gallery');
    else if (q.includes('res') || q.includes('ach') || q.includes('jee') || q.includes('neet') || q.includes('olymp')) {
      navigate('/academics');
    } else if (q.includes('not')) navigate('/notices');
    else if (q.includes('cont')) navigate('/contact');
    else navigate(hero.searchDestination || '/academics');
  };

  const headingLines = (hero.heading || 'EMPOWERING MINDS.\nSHAPING FUTURE.').split('\n');
  const alignClass = hero.textAlignment === 'left'
    ? 'align-left'
    : hero.textAlignment === 'right'
    ? 'align-right'
    : '';

  return (
    <section className="spatial-hero-stage" id="home" aria-label="Maharana Pratap Science Academy Spatial Hero">
      {/* Living Atmospheric Background & Student Scene */}
      {(bgImageUrl || (hero.backgroundMediaType === 'video' && hero.backgroundVideoUrl)) && (
        <div className="spatial-hero-backdrop" aria-hidden="true">
          {hero.backgroundMediaType === 'video' && hero.backgroundVideoUrl ? (
            <video
              className="spatial-hero-backdrop-media"
              src={hero.backgroundVideoUrl}
              autoPlay
              muted
              loop
              playsInline
              style={{ filter: hero.backgroundBlur ? `blur(${hero.backgroundBlur}px)` : undefined }}
            />
          ) : (
            <img src={bgImageUrl} alt="" className="spatial-hero-backdrop-media" style={bgImgStyle} />
          )}
        </div>
      )}

      {hero.showStudentImage !== false && studentImageUrl && (
        <div className="spatial-hero-subject-layer">
          <div className={`spatial-hero-subject-frame ${shapeClass} ${aspectClass}`}>
            <img
              src={studentImageUrl}
              alt="Student studying in natural daylight at Maharana Pratap Science Academy"
              className="spatial-hero-subject-img"
              style={studentImgStyle}
              fetchPriority="high"
            />
          </div>
        </div>
      )}

      {/* Optical Scrim & Ambient Orbs */}
      <div className="spatial-hero-scrim" aria-hidden="true" />
      <div className="spatial-orb spatial-orb-gold" aria-hidden="true" />
      <div className="spatial-orb spatial-orb-blue" aria-hidden="true" />

      {/* Spatial Canvas Staging Box */}
      <div className="spatial-staging-box">
        {/* Desktop Floating Satellites */}
        {hero.showAchievementCards !== false && heroTopStudentCard && (
          <SpatialSatelliteCard card={heroTopStudentCard} slot="top-left" previewMode={previewMode} />
        )}
        {hero.showAchievementCards !== false && heroBottomStudentCard && (
          <SpatialSatelliteCard card={heroBottomStudentCard} slot="bottom-left" previewMode={previewMode} />
        )}
        {hero.showAchievementCards !== false && tourCard && (
          <SpatialSatelliteCard card={tourCard} slot="right" previewMode={previewMode} />
        )}

        {/* MAIN FLOATING VISION-OS GLASS CONTAINER */}
        <div className="spatial-vision-panel">
          <div className="spatial-bevel-line" aria-hidden="true" />

          {/* Preview-only embedded header (live site uses single global Navbar) */}
          {previewMode && (
            <>
              <header className="spatial-vision-header">
                <Link to="/" className="spatial-brand-link" onClick={handleLinkClick}>
                  <div className="spatial-brand-logo-wrap">
                    <SchoolLogo logoUrl={contactSettings?.logoUrl} size={21} />
                  </div>
                  <div className="spatial-brand-text-col">
                    <div className="spatial-brand-title-row">
                      <span className="spatial-brand-gradient">MAHARANA PRATAP</span>
                      <span className="spatial-brand-dot" aria-hidden="true" />
                    </div>
                    <span className="spatial-brand-subtext">SCIENCE ACADEMY • Jalaun, UP</span>
                  </div>
                </Link>

                <nav className="spatial-nav-capsule" aria-label="Primary Navigation">
                  {regularLinks.map((item) => (
                    <Link
                      key={item.id}
                      to={item.to}
                      className={`spatial-nav-pill ${item.to === '/' ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>

                <div className="spatial-header-actions">
                  {ctaLink && (
                    <Link to={ctaLink.to} className="spatial-apply-btn" onClick={handleLinkClick}>
                      <span>{ctaLink.label}</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  )}
                  <button
                    type="button"
                    className="spatial-mobile-toggle"
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                    aria-expanded={mobileMenuOpen}
                    aria-label="Toggle navigation menu"
                  >
                    {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                  </button>
                </div>
              </header>

              {mobileMenuOpen && (
                <div className="spatial-mobile-drawer" role="menu">
                  {regularLinks.map((item) => (
                    <Link key={item.id} to={item.to} className="spatial-mobile-link" onClick={handleLinkClick}>
                      {item.label}
                    </Link>
                  ))}
                  <Link to="/faculty" className="spatial-mobile-link" onClick={handleLinkClick}>Faculty</Link>
                  <Link to="/gallery" className="spatial-mobile-link" onClick={handleLinkClick}>Gallery</Link>
                  <Link to="/notices" className="spatial-mobile-link" onClick={handleLinkClick}>Notices</Link>
                  <Link to="/contact" className="spatial-mobile-link" onClick={handleLinkClick}>Contact</Link>
                </div>
              )}
            </>
          )}

          {/* Hero Center Display */}
          <div className={`spatial-hero-center ${alignClass}`}>
            <div className="spatial-center-badge">
              <GraduationCap size={15} aria-hidden="true" />
              <span>Center for Academic Brilliance</span>
            </div>

            {hero.showHeading !== false && hero.heading && (
              <h1 className={`spatial-display-heading size-${hero.headingSize || 'md'}`}>
                {headingLines.map((line, i) => (
                  <React.Fragment key={i}>
                    <span className={i > 0 ? 'spatial-heading-gold' : undefined}>{line}</span>
                    {i < headingLines.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </h1>
            )}

            {hero.showSchoolName !== false && (
              <div className="spatial-crest-block">
                <div className="spatial-crest-ring" style={{ padding: '4px' }}>
                  <SchoolLogo logoUrl={contactSettings?.logoUrl} size={28} />
                </div>
                <h2 className="spatial-academy-name">
                  {hero.schoolName || 'MAHARANA PRATAP SCIENCE ACADEMY'}
                </h2>
              </div>
            )}

            {hero.showSubtitle !== false && hero.subtitle && (
              <div className="spatial-subtitle-row">
                <span className="spatial-subtitle-line" aria-hidden="true" />
                <span>{hero.subtitle}</span>
                <span className="spatial-subtitle-line right" aria-hidden="true" />
              </div>
            )}

            {/* Search & Directory Interaction Capsule */}
            {(hero.showSearchInput !== false || hero.showButtons !== false) && (
              <div className="spatial-search-capsule-wrap">
                <form className="spatial-search-capsule" onSubmit={handlePathSubmit}>
                  {hero.showSearchInput !== false && (
                    <div className="spatial-search-input-group">
                      <Search size={19} style={{ color: 'var(--stitch-outline)', flexShrink: 0 }} aria-hidden="true" />
                      <input
                        type="text"
                        className="spatial-search-input"
                        placeholder={hero.searchPlaceholder || 'Find your path (e.g., JEE Advanced, NEET, Olympiad)...'}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        aria-label="Find your academic path"
                      />
                    </div>
                  )}

                  {hero.showButtons !== false && (
                    <button
                      type="submit"
                      className="spatial-explore-btn"
                    >
                      <span className="label-long">{hero.primaryCtaLabel || 'Explore Programs'}</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  )}
                </form>

                <div className="spatial-quick-tags">
                  <Link to="/academics" className="spatial-quick-tag" onClick={handleLinkClick}>
                    <span className="spatial-quick-dot" style={{ background: 'rgba(242, 202, 80, 0.75)' }} />
                    <span>Grade 11-12 Integrated</span>
                  </Link>
                  <Link to="/academics" className="spatial-quick-tag" onClick={handleLinkClick}>
                    <span className="spatial-quick-dot" style={{ background: 'rgba(180, 200, 229, 0.75)' }} />
                    <span>Foundation Batch (Grade 8-10)</span>
                  </Link>
                  <Link to="/achievements" className="spatial-quick-tag" onClick={handleLinkClick}>
                    <span className="spatial-quick-dot" style={{ background: 'rgba(236, 202, 137, 0.75)' }} />
                    <span>National Olympiad Wing</span>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Glass Footer Telemetry Dock */}
          <div className="spatial-telemetry-dock">
            {selectWebsiteCards(websiteCards, 'home', 'telemetry').map((card, idx) => {
              const isCta = Boolean(card.meta?.isStatusCta || (card.buttonText && idx === 3));
              if (isCta) {
                return (
                  <div key={card._id || card.cardKey || idx} className="telemetry-cell" style={{ justifyContent: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span className="sat-status-dot" aria-hidden="true" />
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#ffffff' }}>
                        {card.title}
                      </span>
                    </div>
                    {card.buttonText && (
                      <Link
                        to={card.buttonLink || '/admissions'}
                        className="telemetry-cta-link"
                        onClick={handleLinkClick}
                      >
                        <span>{card.buttonText}</span>
                        <Download size={12} aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                );
              }

              const IconComp = resolveCardIcon(card.icon, TrendingUp);
              const tone = card.meta?.tone || (idx === 1 ? 'secondary' : idx === 2 ? 'tertiary' : 'primary');
              const toneColor = `var(--stitch-${tone})`;
              return (
                <div key={card._id || card.cardKey || idx} className="telemetry-cell">
                  <span className="telemetry-label">{card.subtitle || card.badge || 'Highlight'}</span>
                  <span className="telemetry-value">
                    {card.title}
                    <IconComp size={17} style={{ color: toneColor }} aria-hidden="true" />
                  </span>
                  <span className="telemetry-sub">{card.description}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Additional Active Student Cards on Desktop (when Admin adds > 2) */}
        {hero.showAchievementCards !== false && extraStudentCards.length > 0 && (
          <div className="spatial-extra-students-row" aria-label="Additional Featured Students">
            {extraStudentCards.map((card, i) => (
              <SpatialMobileSatellite
                key={card._id || card.id || `extra-student-${i}`}
                card={card}
                previewMode={previewMode}
              />
            ))}
          </div>
        )}

        {/* Loading / Empty State Indicator for Student Cards */}
        {hero.showAchievementCards !== false && studentCardsLoading && activeStudents.length === 0 && (
          <div className="spatial-students-status-pill" role="status">
            Loading student honors...
          </div>
        )}
        {hero.showAchievementCards !== false &&
          !studentCardsLoading &&
          Array.isArray(studentCards) &&
          activeStudents.length === 0 && (
            <div className="spatial-students-status-pill" role="status">
              No active student cards published at this time.
            </div>
          )}

        {/* Mobile / Tablet Stacked Satellites */}
        {hero.showAchievementCards !== false && (activeStudents.length > 0 || tourCard) && (
          <div className="spatial-satellites-mobile">
            {activeStudents.map((card, i) => (
              <SpatialMobileSatellite
                key={card._id || card.id || `mob-student-${i}`}
                card={card}
                previewMode={previewMode}
              />
            ))}
            {tourCard && <SpatialMobileSatellite card={tourCard} previewMode={previewMode} />}
          </div>
        )}
      </div>
    </section>
  );
}
