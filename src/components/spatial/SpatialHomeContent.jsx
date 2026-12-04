import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FlaskConical,
  History,
  Image as ImageIcon,
  MapPin,
  Mic,
  Phone,
  PiggyBank,
  Shield,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserCheck,
  Users
} from 'lucide-react';
import { getUploadUrl } from '../../config/api';
import { DEFAULT_HOME_CONFIG } from '../../data/spatialHomeDefaults';
import { handleImageError } from '../../utils/imageUtils';

const HIGHLIGHT_ICONS = {
  FlaskConical,
  ShieldCheck,
  Trophy,
  BookOpen,
  Award,
  CheckCircle2
};

export default function SpatialHomeContent({
  config = DEFAULT_HOME_CONFIG,
  advantages = [],
  achievements = [],
  gallery = [],
  aboutSettings = null,
  contactSettings = null,
  onSelectGalleryItem = null,
  previewMode = false
}) {
  const sections = (Array.isArray(config?.sections) && config.sections.length > 0
    ? config.sections
    : DEFAULT_HOME_CONFIG.sections
  )
    .filter((s) => s.enabled !== false)
    .slice()
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

  const handleLinkClick = (e) => {
    if (previewMode) e.preventDefault();
  };

  const renderSection = (section) => {
    switch (section.key) {
      case 'about': {
        const rawImage =
          section.image ||
          aboutSettings?.aboutImage ||
          contactSettings?.aboutSectionImage ||
          '/images/about-campus-preview.webp';
        const imgUrl = rawImage.startsWith('/images/')
          ? rawImage
          : (getUploadUrl(rawImage) || '/images/about-campus-preview.webp');

        return (
          <section key="about" className="spatial-section" id="about" aria-labelledby="spatial-about-title">
            <div className="spatial-container">
              <div className="stitch-meta-bar">
                <div className="stitch-meta-chip">
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--stitch-primary)' }} />
                  <span>Est. {aboutSettings?.foundedYear || '1995'}</span>
                </div>
                <div className="stitch-meta-chip">
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--stitch-secondary)' }} />
                  <span>{aboutSettings?.boardAffiliation || 'CBSE'} Affiliated Senior Secondary</span>
                </div>
                <div className="stitch-meta-chip">
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--stitch-tertiary)' }} />
                  <span>Co-Educational Campus</span>
                </div>
              </div>

              <div className="stitch-about-grid">
                <div className="stitch-about-photo-card">
                  <img
                    src={imgUrl}
                    alt="Maharana Pratap Science Academy Campus"
                    loading="lazy"
                    decoding="async"
                    onError={handleImageError}
                  />
                  <div className="stitch-about-photo-overlay">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '12px', fontWeight: 600 }}>
                      <MapPin size={16} style={{ color: 'var(--stitch-primary)' }} aria-hidden="true" />
                      <span>Jalaun Main Campus • Uttar Pradesh</span>
                    </div>
                    <span className="stitch-meta-chip" style={{ fontSize: '11px', padding: '0.25rem 0.75rem' }}>
                      32 Acres Scientific Greens
                    </span>
                  </div>
                </div>

                <div className="stitch-about-panel">
                  <div className="stitch-pill-badge" style={{ marginBottom: 0, alignSelf: 'flex-start' }}>
                    <History size={13} aria-hidden="true" />
                    <span>{section.badge || 'ACADEMIC HERITAGE & DISCIPLINE'}</span>
                  </div>
                  <h2 id="spatial-about-title" style={{ color: '#ffffff', fontSize: '1.5rem', lineHeight: 1.25 }}>
                    {section.title}
                  </h2>
                  <p>{section.description}</p>
                  <Link to={section.ctaLink || '/about'} className="stitch-gold-btn" onClick={handleLinkClick}>
                    <span>{section.ctaLabel || 'Explore About MPSA'}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="stitch-leadership-bar-wrap">
                <div className="stitch-leadership-bar" aria-label="Academy Leadership Pages">
                  <Link to="/principal-message" className="stitch-leadership-pill" onClick={handleLinkClick}>
                    <Mic size={15} style={{ color: 'var(--stitch-primary)' }} aria-hidden="true" />
                    <span>Principal&apos;s Message</span>
                  </Link>
                  <Link to="/director" className="stitch-leadership-pill" onClick={handleLinkClick}>
                    <UserCheck size={15} style={{ color: 'var(--stitch-secondary)' }} aria-hidden="true" />
                    <span>Director / Manager</span>
                  </Link>
                  <Link to="/founder" className="stitch-leadership-pill" onClick={handleLinkClick}>
                    <Award size={15} style={{ color: 'var(--stitch-tertiary)' }} aria-hidden="true" />
                    <span>Founder&apos;s Legacy</span>
                  </Link>
                  <Link to="/faculty" className="stitch-leadership-pill" onClick={handleLinkClick}>
                    <Users size={15} style={{ color: 'var(--stitch-primary)' }} aria-hidden="true" />
                    <span>Faculty Directory</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
      }

      case 'highlights': {
        const items = advantages || [];
        const spans = ['span-7', 'span-5', 'span-5', 'span-7'];
        const tags = ['Advanced Facility', 'Holistic Culture', 'Scholars & Mentors', 'Physical Excellence'];
        const footers = [
          '14 Active Specialized Lab Units',
          'Disciplined Conduct Code',
          '1:12 Faculty-to-Student Ratio',
          'State Champions U-17'
        ];

        return (
          <section key="highlights" className="spatial-section" id="highlights" aria-labelledby="spatial-highlights-title">
            <div className="spatial-container">
              <div className="stitch-section-header">
                <div className="stitch-pill-badge">
                  <Sparkles size={13} aria-hidden="true" />
                  <span>{section.badge || 'CORE PILLARS'}</span>
                </div>
                <h2 id="spatial-highlights-title" className="stitch-section-title">
                  {section.title}
                </h2>
                {section.description && <p className="stitch-section-sub">{section.description}</p>}
              </div>

              <div className="stitch-highlights-grid">
                {items.length === 0 ? (
                  <p style={{ color: 'rgba(255,255,255,0.65)', textAlign: 'center', gridColumn: '1 / -1' }}>
                    Highlights will appear here once enabled from the Admin Panel.
                  </p>
                ) : (
                  items.map((item, idx) => {
                    const IconComp = HIGHLIGHT_ICONS[item.icon] || Award;
                    const isBlue = idx % 4 === 1;
                    const cardDest = item.buttonLink || section.ctaLink || '/academics';
                    const cardBtnLabel = item.buttonText || footers[idx % 4];
                    return (
                      <div key={item._id || item.id || idx} className={`stitch-highlight-card ${spans[idx % 4]}`}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div className={`stitch-icon-box ${isBlue ? 'tone-blue' : ''}`}>
                              <IconComp size={26} aria-hidden="true" />
                            </div>
                            <span style={{ padding: '0.25rem 0.7rem', borderRadius: '9999px', background: 'rgba(255,255,255,0.08)', color: '#ffffff', fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                              {item.subtitle || tags[idx % 4]}
                            </span>
                          </div>
                          <h3>{item.title}</h3>
                          <p>{item.description}</p>
                        </div>
                        <Link to={cardDest} className="stitch-card-footer" onClick={handleLinkClick}>
                          <span>{cardBtnLabel}</span>
                          {isBlue ? <Shield size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
                        </Link>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </section>
        );
      }

      case 'achievements': {
        const items = (achievements || []).filter((a) => a.isPublished !== false).slice(0, 3);
        const fallbackStats = ['100%', '1st', 'Gold'];
        return (
          <section key="achievements" className="spatial-section" id="achievements" aria-labelledby="spatial-achievements-title">
            <div className="spatial-container">
              <div className="stitch-section-header">
                <div className="stitch-pill-badge">
                  <Award size={13} aria-hidden="true" />
                  <span>{section.badge || 'TRACK RECORD'}</span>
                </div>
                <h2 id="spatial-achievements-title" className="stitch-section-title">
                  {section.title}
                </h2>
                {section.description && <p className="stitch-section-sub">{section.description}</p>}
              </div>

              <div className="stitch-achievements-grid">
                {items.map((item, idx) => {
                  const IconComp = idx === 1 ? Bot : idx === 2 ? Award : Trophy;
                  const statMatch = (item.percentage || item.title || '').match(/^(\d+%|\d+(?:st|nd|rd|th)|Gold)/i);
                  const bigStat = statMatch ? statMatch[0] : fallbackStats[idx % 3];

                  return (
                    <article key={item._id || item.id || idx} className="stitch-achievement-card">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span className="stitch-pill-badge" style={{ marginBottom: 0 }}>
                            {(item.category || 'Academic')} • {(item.session || item.year || '2026')}
                          </span>
                          <IconComp size={22} style={{ color: idx === 1 ? 'var(--stitch-secondary)' : 'var(--stitch-primary)' }} aria-hidden="true" />
                        </div>
                        <div className="stitch-achievement-stat">{bigStat}</div>
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                      </div>
                      <Link
                        to={item.buttonLink || '/achievements'}
                        onClick={handleLinkClick}
                        style={{ marginTop: '1.75rem', paddingTop: '0.9rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--stitch-primary)', fontSize: '12px', fontWeight: 600 }}
                      >
                        <BadgeCheck size={15} aria-hidden="true" />
                        <span>{item.buttonText || item.subtitle || item.competitionOrExam || 'MPSA Verified Recognition'}</span>
                      </Link>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );
      }

      case 'gallery': {
        const items = (gallery || []).slice(0, 4);
        const fallbackPhotos = [
          '/images/about-campus-preview.webp',
          '/images/hero-student-scene.webp',
          '/images/about-campus-preview.webp',
          '/images/hero-student-scene.webp'
        ];
        return (
          <section key="gallery" className="spatial-section" id="campus-glimpse" aria-labelledby="spatial-gallery-title">
            <div className="spatial-container">
              <div className="stitch-section-header">
                <div className="stitch-pill-badge">
                  <ImageIcon size={13} aria-hidden="true" />
                  <span>{section.badge || 'LIFE AT MPSA'}</span>
                </div>
                <h2 id="spatial-gallery-title" className="stitch-section-title">
                  {section.title}
                </h2>
                {section.description && <p className="stitch-section-sub">{section.description}</p>}
              </div>

              <div className="stitch-gallery-grid">
                {items.map((item, idx) => {
                  const rawImg = item.image ? getUploadUrl(item.image) : '';
                  const imgUrl = rawImg && !rawImg.startsWith('data:image/svg+xml')
                    ? rawImg
                    : fallbackPhotos[idx % fallbackPhotos.length];

                  return (
                    <button
                      key={item._id || item.id || idx}
                      type="button"
                      className={`stitch-gallery-card slot-${idx % 4}`}
                      onClick={() => onSelectGalleryItem && !previewMode && onSelectGalleryItem({ ...item, image: imgUrl })}
                      aria-label={item.title || 'Campus photograph'}
                    >
                      <img
                        src={imgUrl}
                        alt={item.title || 'MPSA Campus'}
                        loading="lazy"
                        decoding="async"
                        onError={handleImageError}
                      />
                      <div className="stitch-gallery-overlay">
                        <span className="stitch-gallery-kicker">{item.category || 'Campus Moment'}</span>
                        <span className="stitch-gallery-title">{item.title}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
                <Link to={section.ctaLink || '/gallery'} className="stitch-btn-glass-light" onClick={handleLinkClick}>
                  <span>{section.ctaLabel || 'Open Photo Gallery'}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        );
      }

      case 'admissions':
        return (
          <section key="admissions" className="spatial-section" id="admissions" aria-labelledby="spatial-admissions-title">
            <div className="spatial-container">
              <div className="stitch-admissions-vessel">
                <div className="stitch-pill-badge" style={{ marginBottom: '1.25rem' }}>
                  <span className="sat-status-dot" aria-hidden="true" />
                  <span>{section.badge || 'ADMISSIONS 2026–2027 NOW OPEN'}</span>
                </div>

                <h2 id="spatial-admissions-title">{section.title}</h2>
                <p>{section.description}</p>

                <div className="stitch-admissions-cta-row">
                  <Link to={section.ctaLink || '/admissions'} className="stitch-gold-btn" style={{ padding: '0.9rem 2rem', fontSize: '14px' }} onClick={handleLinkClick}>
                    <span>{section.ctaLabel || 'Apply for Admission'}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  {section.secondaryCtaLabel && (
                    <Link to={section.secondaryCtaLink || '/contact'} className="stitch-btn-glass-light" onClick={handleLinkClick}>
                      <Phone size={16} aria-hidden="true" />
                      <span>{section.secondaryCtaLabel}</span>
                    </Link>
                  )}
                </div>

                <div className="stitch-trust-strip">
                  <div className="stitch-trust-item">
                    <PiggyBank size={17} style={{ color: 'var(--stitch-primary)' }} aria-hidden="true" />
                    <span>Merit-Based Scholarships Available</span>
                  </div>
                  <div className="stitch-trust-item">
                    <Compass size={17} style={{ color: 'var(--stitch-secondary)' }} aria-hidden="true" />
                    <span>Limited Batch Size (35:1)</span>
                  </div>
                  <div className="stitch-trust-item">
                    <ClipboardCheck size={17} style={{ color: 'var(--stitch-tertiary)' }} aria-hidden="true" />
                    <span>Proctored Entrance Test</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return <div className="spatial-sections-flow">{sections.map(renderSection)}</div>;
}
