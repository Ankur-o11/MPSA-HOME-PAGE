import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  Award,
  Quote,
  Flame,
  Sparkles,
  Landmark,
  BookOpen,
  ShieldCheck,
  FlaskConical,
  Scale,
  Users,
  Compass,
  Brain,
  Shield,
  Flag,
  Globe,
  GraduationCap,
  MapPin,
  Briefcase,
  Trophy
} from 'lucide-react';

import SEO from '../components/SEO';
import Lightbox from '../components/Lightbox';
import { apiService } from '../services/api';
import { getUploadUrl } from '../config/api';
import { NEUTRAL_AVATAR_SVG, handleImageError } from '../utils/imageUtils';
import { selectWebsiteCards } from '../data/defaultWebsiteCards';
import { resolveCardIcon } from '../utils/cardIcons';

export default function Founder() {
  const [founderProfile, setFounderProfile] = useState(null);
  const [websiteCards, setWebsiteCards] = useState(null);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [selectedGalleryItem, setSelectedGalleryItem] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadData() {
      const [data, cardsData] = await Promise.all([
        apiService.getFounderProfile(),
        apiService.getWebsiteCards('founder')
      ]);
      if (!active) return;
      if (data) setFounderProfile(data);
      if (Array.isArray(cardsData)) setWebsiteCards(cardsData);
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const contributionCards = selectWebsiteCards(websiteCards, 'founder', 'focus');
  const monumentCards = selectWebsiteCards(websiteCards, 'founder', 'monuments');

  const fName = founderProfile?.name || 'LATE SHRI UJAGAR SINGH CHAUHAN';
  const fDesignation = founderProfile?.designation || 'Founder & Visionary Patron';
  const fProfession = founderProfile?.profession || 'Visionary Educator & Philanthropist';
  const fIntro =
    founderProfile?.intro ||
    'A visionary pioneer whose noble dream and dedication laid the groundwork for Maharana Pratap Science Academy.';
  const fBiography =
    founderProfile?.biography ||
    'Founder biography and inspiring educational journey details will appear here.';
  const fEducation = founderProfile?.education;
  const fExperience = founderProfile?.experience;
  const fContribution =
    founderProfile?.contribution ||
    'Established Maharana Pratap Science Academy with a mission to bring high-caliber scientific education and moral discipline to all students.';
  const fVision =
    founderProfile?.vision ||
    'Empowering young minds through scientific inquiry, moral fortitude, and nation-building values.';
  const fAchievements = founderProfile?.achievements;
  const fVisionQuote =
    founderProfile?.visionQuote ||
    'Education is the greatest light that can ignite a human mind. When we teach a child science with values, we build not just a professional, but a nation builder.';

  const hasUploadedPhoto =
    founderProfile?.photo &&
    founderProfile.photo !== NEUTRAL_AVATAR_SVG &&
    !founderProfile.photo.startsWith('data:image/svg+xml') &&
    !photoFailed;
  const fPhoto = hasUploadedPhoto ? getUploadUrl(founderProfile.photo) : null;

  const timelineData = Array.isArray(founderProfile?.timeline) ? founderProfile.timeline : [];
  const galleryDataList = Array.isArray(founderProfile?.gallery) ? founderProfile.gallery : [];

  const founderSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: `Founder Profile - ${fName}`,
    description:
      "Learn about the founder's vision and legacy behind Maharana Pratap Science Academy Inter College in Jalaun, Uttar Pradesh.",
    mainEntity: {
      '@type': 'Person',
      name: fName,
      jobTitle: founderProfile?.designation || 'Founder & Retired Subedar, Indian Army',
      description:
        founderProfile?.intro ||
        'Founder of Maharana Pratap Science Academy Inter College, Jalaun, Uttar Pradesh.'
    }
  };

  return (
    <div className="founder-page founder-spatial">
      <SEO
        title="Founder's Profile & Legacy | Maharana Pratap Science Academy (MPSA), Jalaun"
        description="Learn about the founder's vision and legacy behind Maharana Pratap Science Academy (MPSA School / MPSA Inter College) in Jalaun, Uttar Pradesh."
        keywords="Founder MPSA Inter College, Founder Maharana Pratap Science Academy Jalaun, MPSA School Founder, Legacy MPSA Jalaun"
        canonicalUrl="/founder"
        schema={founderSchema}
      />

      {/* Ambient Spatial Radiance */}
      <div className="founder-spatial-orb-top" aria-hidden="true" />
      <div className="founder-spatial-orb-side" aria-hidden="true" />

      {/* SECTION 1: BREADCRUMB & EYEBROW */}
      <div className="founder-spatial-topbar">
        <div className="founder-spatial-container">
          <div className="founder-spatial-topbar-inner">
            <nav aria-label="Breadcrumb" className="admissions-spatial-breadcrumb" style={{ marginBottom: 0 }}>
              <Link to="/">
                <Home size={15} />
                <span>Home</span>
              </Link>
              <span style={{ color: '#4d4635' }}>/</span>
              <span style={{ color: '#ffdea0', fontWeight: 600 }}>Founder</span>
            </nav>

            <div className="achievements-spatial-hall-pill">
              <span className="about-spatial-pulse-dot" aria-hidden="true" />
              <span>A Legacy of Education</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: FOUNDER HERO — A LEGACY THAT LIVES ON */}
      <section className="founder-spatial-hero">
        <div className="founder-spatial-container">
          <div className="founder-spatial-hero-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.45rem'
                  }}
                >
                  <span style={{ width: '32px', height: '1px', background: '#f2ca50' }} />
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.2em',
                      color: '#f2ca50'
                    }}
                  >
                    In Reverent Memory
                  </span>
                </div>

                <h1 className="founder-spatial-title">
                  {fName === 'LATE SHRI UJAGAR SINGH CHAUHAN' ? (
                    <>
                      LATE SHRI <span className="founder-spatial-gold-text">UJAGAR SINGH</span>{' '}
                      CHAUHAN
                    </>
                  ) : (
                    <span className="founder-spatial-gold-text">{fName}</span>
                  )}
                </h1>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '0.55rem 0.9rem',
                  fontSize: '1.05rem',
                  color: '#e3c281'
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    color: '#dfe2eb',
                    fontWeight: 600
                  }}
                >
                  <Award size={19} color="#f2ca50" />
                  <span>{fDesignation}</span>
                </span>
                <span style={{ color: '#4d4635' }}>•</span>
                <span style={{ color: '#f2ca50', fontWeight: 600 }}>MPSA School</span>
                {fProfession && (
                  <>
                    <span style={{ color: '#4d4635' }}>•</span>
                    <span style={{ color: '#d0c5af', fontSize: '0.92rem', fontStyle: 'italic' }}>
                      {fProfession}
                    </span>
                  </>
                )}
              </div>

              {(fEducation || fExperience) && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.84rem', color: '#d0c5af' }}>
                  {fEducation && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <GraduationCap size={16} color="#f2ca50" />
                      <span>{fEducation}</span>
                    </span>
                  )}
                  {fExperience && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Briefcase size={15} color="#f2ca50" />
                      <span>{fExperience}</span>
                    </span>
                  )}
                </div>
              )}

              <div
                style={{
                  width: '96px',
                  height: '2px',
                  borderRadius: '9999px',
                  background: 'linear-gradient(90deg, #d4af37, #ecca89, transparent)'
                }}
              />

              <p
                style={{
                  margin: 0,
                  maxWidth: '640px',
                  fontSize: '1rem',
                  lineHeight: 1.7,
                  color: '#d0c5af'
                }}
              >
                {fIntro}
              </p>

              <div className="founder-spatial-quote-preview">
                <div className="founder-spatial-quote-badge">
                  <Quote size={12} />
                  <span>Guiding Ethos</span>
                </div>
                <p
                  style={{
                    margin: 0,
                    paddingTop: '0.35rem',
                    fontSize: '0.94rem',
                    lineHeight: 1.65,
                    fontStyle: 'italic',
                    color: 'rgba(223, 226, 235, 0.92)'
                  }}
                >
                  &ldquo;{fVisionQuote}&rdquo;
                </p>
                <div
                  style={{
                    marginTop: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.68rem'
                  }}
                >
                  <span
                    style={{
                      color: '#f2ca50',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em'
                    }}
                  >
                    MPSA Philosophical Foundation
                  </span>
                  <span style={{ color: '#99907c' }}>Estd. 1995 • Jalaun</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '9999px',
                    background: '#262a31',
                    color: '#f2ca50',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 16px rgba(212, 175, 55, 0.25)',
                    flexShrink: 0
                  }}
                >
                  <Flame size={20} />
                </div>
                <div>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: '#dfe2eb'
                    }}
                  >
                    The Eternal Flame of Knowledge
                  </span>
                  <span style={{ fontSize: '0.84rem', color: '#d0c5af' }}>
                    Guiding every scholar who enters our gates
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="founder-spatial-monolith-wrap">
                <div className="founder-spatial-monolith-glow" aria-hidden="true" />
                <div className="founder-spatial-monolith">
                  <div className="founder-spatial-niche">
                    <div className="founder-spatial-niche-dots" aria-hidden="true" />

                    {fPhoto ? (
                      <img
                        src={fPhoto}
                        alt={fName}
                        className="founder-spatial-photo-portrait"
                        onError={() => setPhotoFailed(true)}
                      />
                    ) : (
                      <div className="founder-spatial-medallion">
                        <svg
                          width="76"
                          height="76"
                          viewBox="0 0 100 100"
                          fill="none"
                          stroke="#f2ca50"
                        >
                          <circle
                            cx="50"
                            cy="50"
                            r="44"
                            opacity="0.6"
                            strokeDasharray="3 3"
                            strokeWidth="1.5"
                          />
                          <circle cx="50" cy="50" r="38" opacity="0.8" strokeWidth="1" />
                          <circle cx="50" cy="50" r="28" strokeWidth="1.5" />
                          <path
                            d="M50 8 L50 16 M50 84 L50 92 M8 50 L16 50 M84 50 L92 50 M20 20 L26 26 M74 74 L80 80 M20 80 L26 74 M74 20 L80 26"
                            strokeLinecap="round"
                            strokeWidth="1.5"
                          />
                          <path
                            d="M50 34 C44 34 40 40 40 48 C40 54 45 58 47 62 L53 62 C55 58 60 54 60 48 C60 40 56 34 50 34 Z"
                            fill="#f2ca50"
                            opacity="0.3"
                            strokeWidth="1"
                          />
                          <path d="M50 30 C50 30 46 36 50 42 C54 36 50 30 50 30 Z" fill="#f2ca50" />
                          <path d="M43 65 L57 65 M45 68 L55 68" strokeLinecap="round" strokeWidth="2" />
                        </svg>
                      </div>
                    )}

                    <div style={{ position: 'relative', zIndex: 2 }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '9999px',
                          background: 'rgba(242, 202, 80, 0.12)',
                          color: '#f2ca50',
                          fontSize: '0.625rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.12em'
                        }}
                      >
                        Eternal Reverence
                      </span>
                      <h3 style={{ margin: '0.45rem 0 0.15rem', fontSize: '1.15rem', color: '#dfe2eb' }}>
                        {fName}
                      </h3>
                      <p style={{ margin: 0, fontSize: '0.78rem', fontWeight: 600, color: '#e3c281' }}>
                        Founder • MPSA Inter College
                      </p>
                    </div>
                  </div>

                  <div style={{ marginTop: '0.85rem', textAlign: 'center' }}>
                    <span
                      style={{
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                        color: '#d0c5af'
                      }}
                    >
                      Veneration in Every Thought &amp; Action
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: FOUNDER QUOTE IMMEDIATELY AFTER HERO */}
      <section className="founder-spatial-quote-band">
        <div className="founder-spatial-quote-band-glow" aria-hidden="true" />
        <div className="founder-spatial-container" style={{ textAlign: 'center' }}>
          <div style={{ color: '#f2ca50', opacity: 0.85, marginBottom: '0.5rem' }}>
            <Quote size={46} style={{ margin: '0 auto' }} />
          </div>

          <blockquote
            style={{
              margin: '0 auto 1.75rem',
              maxWidth: '896px',
              fontSize: 'clamp(1.65rem, 3.2vw, 2.5rem)',
              fontWeight: 600,
              lineHeight: 1.32,
              letterSpacing: '-0.015em',
              color: '#dfe2eb'
            }}
          >
            &ldquo;{fVisionQuote}&rdquo;
          </blockquote>

          <div
            style={{
              width: '160px',
              height: '2px',
              background: 'linear-gradient(90deg, transparent, #f2ca50, transparent)',
              margin: '0 auto 0.9rem'
            }}
          />

          <cite
            style={{
              display: 'block',
              fontStyle: 'normal',
              fontSize: '1.05rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: '#f2ca50'
            }}
          >
            — {fName}
          </cite>
          <span
            style={{
              display: 'block',
              marginTop: '0.2rem',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: '#d0c5af'
            }}
          >
            Founder, MPSA School
          </span>
        </div>
      </section>

      {/* SECTION 4: THE FOUNDING STORY */}
      <section className="founder-spatial-section">
        <div className="founder-spatial-container">
          <div style={{ maxWidth: '768px', marginBottom: '2.5rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.35rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '9999px', background: '#f2ca50' }} />
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.2em',
                  color: '#f2ca50'
                }}
              >
                The Founding Story
              </span>
            </div>
            <div
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: '#ffdea0',
                marginBottom: '0.25rem'
              }}
            >
              About Our Founder
            </div>
            <h2
              style={{
                margin: '0 0 0.45rem',
                fontSize: 'clamp(1.85rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: '#dfe2eb'
              }}
            >
              A Dream That Became an Institution
            </h2>
            <p style={{ margin: 0, fontSize: '1rem', color: '#d0c5af' }}>
              The life, vision, and dedication that built Maharana Pratap Science Academy.
            </p>
          </div>

          <div className="founder-spatial-story-grid">
            <div className="founder-spatial-span6">
              <div className="founder-spatial-story-photo">
                <img
                  src="/images/about-campus-preview.webp"
                  alt="Maharana Pratap Science Academy Institutional Campus"
                  onError={handleImageError}
                />
                <div className="admissions-spatial-hero-scrim" aria-hidden="true" />

                <div
                  style={{
                    position: 'absolute',
                    left: '1rem',
                    right: '1rem',
                    bottom: '1rem',
                    padding: '1rem',
                    borderRadius: '0.875rem',
                    background: 'rgba(10, 14, 20, 0.86)',
                    backdropFilter: 'blur(12px)'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem'
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: '#dfe2eb'
                      }}
                    >
                      <Landmark size={17} color="#f2ca50" />
                      <span>Maharana Pratap Science Academy</span>
                    </span>
                    <span
                      style={{
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: '#ffdea0'
                      }}
                    >
                      Campus Sanctum
                    </span>
                  </div>
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.82rem', color: '#d0c5af' }}>
                    The physical manifestation of {fName}&apos;s educational resolution in Jalaun.
                  </p>
                </div>
              </div>
            </div>

            <div className="founder-spatial-span6">
              <div className="founder-spatial-bio-card">
                <span className="founder-spatial-corner founder-spatial-corner--tl" aria-hidden="true" />
                <span className="founder-spatial-corner founder-spatial-corner--tr" aria-hidden="true" />
                <span className="founder-spatial-corner founder-spatial-corner--bl" aria-hidden="true" />
                <span className="founder-spatial-corner founder-spatial-corner--br" aria-hidden="true" />

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <BookOpen size={20} color="#f2ca50" />
                    <h3
                      style={{
                        margin: 0,
                        fontSize: '1.05rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        color: '#f2ca50'
                      }}
                    >
                      Founding Biography &amp; Journey
                    </h3>
                  </div>

                  <div style={{ width: '64px', height: '2px', background: '#d4af37' }} />

                  <div
                    style={{
                      padding: '1.25rem',
                      borderRadius: '0.875rem',
                      background: 'rgba(38, 42, 49, 0.45)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem'
                    }}
                  >
                    {fBiography.split('\n\n').map((para, idx) => (
                      <p
                        key={idx}
                        style={{
                          margin: 0,
                          fontSize: '0.98rem',
                          lineHeight: 1.7,
                          fontStyle: idx === 0 ? 'italic' : 'normal',
                          color: '#dfe2eb'
                        }}
                      >
                        {para}
                      </p>
                    ))}
                  </div>

                  <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.7, color: '#d0c5af' }}>
                    Conceived during an era when higher scientific education required youth from
                    Jalaun to migrate far from home, Late Shri Ujagar Singh Chauhan envisioned a
                    center of modern physics, chemistry, biology, and disciplined scholarship right in
                    the heart of Bundelkhand.
                  </p>
                </div>

                <div
                  style={{
                    marginTop: '1.5rem',
                    padding: '0.9rem 1rem',
                    borderRadius: '0.875rem',
                    background: 'rgba(28, 32, 38, 0.72)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.65rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ShieldCheck size={20} color="#f2ca50" />
                    <div>
                      <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: '#dfe2eb' }}>
                        Institutional Authenticity
                      </div>
                      <div style={{ fontSize: '0.65rem', color: '#d0c5af' }}>
                        Archived in MPSA Permanent Registry
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em',
                      color: '#f2ca50'
                    }}
                  >
                    Patron&apos;s Memorial
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: SCHOOL CONTRIBUTION */}
      <section
        className="founder-spatial-section"
        style={{ background: 'rgba(24, 28, 34, 0.55)' }}
      >
        <div className="founder-spatial-container">
          <div style={{ textAlign: 'center', maxWidth: '768px', margin: '0 auto 2.75rem' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.32rem 0.9rem',
                borderRadius: '9999px',
                background: '#31353c',
                color: '#f2ca50',
                fontSize: '0.65rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                marginBottom: '0.55rem'
              }}
            >
              <Landmark size={14} />
              <span>School Contribution</span>
            </div>

            <h2
              style={{
                margin: '0 0 0.65rem',
                fontSize: 'clamp(1.85rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: '#dfe2eb'
              }}
            >
              A Foundation Built on Purpose
            </h2>

            <p style={{ margin: '0 auto', maxWidth: '672px', fontSize: '1.02rem', color: '#dfe2eb' }}>
              &ldquo;{fContribution}&rdquo;
            </p>
          </div>

          <div className="founder-spatial-cols3">
            {contributionCards.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, FlaskConical);
              const focusLabel = card.subtitle || card.badge || `Focus ${idx + 1}`;
              return (
                <div className="founder-spatial-anchor-card" key={card._id || card.cardKey || idx}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '9999px',
                        background: 'rgba(242, 202, 80, 0.12)',
                        color: '#f2ca50',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <IconComp size={22} />
                    </div>
                    <span
                      style={{
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                        color: '#99907c'
                      }}
                    >
                      {focusLabel}
                    </span>
                  </div>

                  <h3 style={{ margin: 0, fontSize: '1.125rem', color: '#f2ca50' }}>{card.title}</h3>
                  <div style={{ width: '48px', height: '2px', background: '#d4af37' }} />
                  <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.65, color: '#d0c5af' }}>
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>

          {fAchievements && (
            <div
              style={{
                marginTop: '1.75rem',
                padding: '1.25rem 1.5rem',
                borderRadius: '1rem',
                background: 'rgba(28, 32, 38, 0.7)',
                border: '1px solid rgba(242, 202, 80, 0.25)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem'
              }}
            >
              <Trophy size={22} color="#f2ca50" style={{ flexShrink: 0 }} />
              <p style={{ margin: 0, fontSize: '0.92rem', color: '#d0c5af' }}>
                <strong style={{ color: '#f2ca50' }}>Highlights: </strong>
                {fAchievements}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 6: EDUCATIONAL VISION */}
      <section className="founder-spatial-section">
        <div className="founder-spatial-container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1rem',
              marginBottom: '2.5rem'
            }}
          >
            <div style={{ maxWidth: '672px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.35rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '9999px', background: '#f2ca50' }} />
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.2em',
                    color: '#f2ca50'
                  }}
                >
                  Educational Vision
                </span>
              </div>
              <h2
                style={{
                  margin: '0 0 0.45rem',
                  fontSize: 'clamp(1.85rem, 3vw, 2.5rem)',
                  fontWeight: 700,
                  color: '#dfe2eb'
                }}
              >
                Education Beyond the Classroom
              </h2>
              <p style={{ margin: 0, fontSize: '1rem', color: '#e3c281' }}>
                &ldquo;{fVision}&rdquo;
              </p>
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: '#d0c5af' }}>
              <Compass size={17} color="#f2ca50" />
              <span>Three Pillars of the Founder&apos;s Philosophy</span>
            </div>
          </div>

          <div className="founder-spatial-cols3">
            {monumentCards.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, Brain);
              const FootIconComp = resolveCardIcon(card.meta?.footIcon, FlaskConical);
              const num = card.meta?.num || String(idx + 1).padStart(2, '0');
              return (
                <div className="founder-spatial-monument-card" key={card._id || card.cardKey || idx}>
                  <span className="founder-spatial-monument-num" aria-hidden="true">
                    {num}
                  </span>

                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '1rem'
                      }}
                    >
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '9999px',
                          background: '#31353c',
                          color: '#f2ca50',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <IconComp size={22} />
                      </div>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          letterSpacing: '0.12em',
                          color: '#f2ca50'
                        }}
                      >
                        {card.subtitle || `PILLAR ${num}`}
                      </span>
                    </div>

                    <h3 style={{ margin: '0 0 0.55rem', fontSize: '1.35rem', color: '#dfe2eb' }}>
                      {card.title}
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.65, color: '#d0c5af' }}>
                      &ldquo;{card.description}&rdquo;
                    </p>
                  </div>

                  <div
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      marginTop: '1.5rem',
                      paddingTop: '0.85rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      color: '#f2ca50',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em'
                    }}
                  >
                    <FootIconComp size={15} />
                    <span>{card.badge}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DYNAMIC ADMIN ARCHIVE SECTIONS WHEN POPULATED */}
      {galleryDataList.length > 0 && (
        <section
          className="founder-spatial-section"
          style={{ background: 'rgba(24, 28, 34, 0.5)' }}
        >
          <div className="founder-spatial-container">
            <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.2em',
                  color: '#f2ca50'
                }}
              >
                Historical Archive
              </span>
              <h2 style={{ margin: '0.35rem 0 0', fontSize: 'clamp(1.75rem, 3vw, 2.25rem)', color: '#dfe2eb' }}>
                Founder Photo Gallery
              </h2>
            </div>

            <div className="founder-spatial-cols3">
              {galleryDataList.map((item, idx) => (
                <div
                  key={item.id || item._id || idx}
                  className="gallery-spatial-archive-card"
                  onClick={() => setSelectedGalleryItem(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedGalleryItem(item)}
                >
                  <div className="gallery-spatial-archive-media" style={{ height: '260px' }}>
                    <img
                      src={getUploadUrl(item.image)}
                      alt={item.title || 'Founder Photo'}
                      onError={handleImageError}
                    />
                    <div className="admissions-spatial-hero-scrim" aria-hidden="true" />
                    <div style={{ position: 'absolute', bottom: '1rem', insetInline: '1rem' }}>
                      <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#dfe2eb' }}>
                        {item.title}
                      </h4>
                      <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: '#ecca89' }}>
                        {item.caption || item.date}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {timelineData.length > 0 && (
        <section className="founder-spatial-section">
          <div className="founder-spatial-container">
            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.2em',
                  color: '#f2ca50'
                }}
              >
                Milestones
              </span>
              <h2 style={{ margin: '0.35rem 0 0', fontSize: 'clamp(1.75rem, 3vw, 2.25rem)', color: '#dfe2eb' }}>
                Founding Journey Timeline
              </h2>
            </div>

            <div className="founder-spatial-cols3">
              {timelineData.map((t, idx) => (
                <div className="founder-spatial-anchor-card" key={idx}>
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: '#f2ca50' }}>
                    {t.stage || `Milestone ${idx + 1}`} {t.year ? `• ${t.year}` : ''}
                  </span>
                  <h4 style={{ margin: 0, fontSize: '1.15rem', color: '#dfe2eb' }}>{t.title}</h4>
                  <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.6, color: '#d0c5af' }}>
                    {t.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 7: LEGACY FINALE QUOTE */}
      <section className="founder-spatial-quote-band">
        <div className="founder-spatial-quote-band-glow" aria-hidden="true" />
        <div className="founder-spatial-container" style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '9999px',
              background: '#262a31',
              color: '#f2ca50',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
              boxShadow: '0 0 20px rgba(212, 175, 55, 0.3)'
            }}
          >
            <Flame size={24} />
          </div>

          <blockquote
            style={{
              margin: '0 auto 1.25rem',
              maxWidth: '768px',
              fontSize: 'clamp(1.35rem, 2.6vw, 2.15rem)',
              fontWeight: 500,
              fontStyle: 'italic',
              lineHeight: 1.4,
              color: '#dfe2eb'
            }}
          >
            &ldquo;{fVisionQuote}&rdquo;
          </blockquote>

          <div
            style={{
              width: '96px',
              height: '2px',
              background: 'linear-gradient(90deg, transparent, #f2ca50, transparent)',
              margin: '0 auto 0.75rem'
            }}
          />

          <cite
            style={{
              display: 'block',
              fontStyle: 'normal',
              fontSize: '1.05rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: '#f2ca50'
            }}
          >
            — {fName}
          </cite>
          <span
            style={{
              display: 'block',
              marginTop: '0.2rem',
              fontSize: '0.68rem',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: '#d0c5af'
            }}
          >
            Founder, MPSA School
          </span>
        </div>
      </section>

      {/* SECTION 8: FINAL LEGACY SECTION */}
      <section className="founder-spatial-section">
        <div className="founder-spatial-container">
          <div className="founder-spatial-legacy-card">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.32rem 0.9rem',
                borderRadius: '9999px',
                background: '#262a31',
                color: '#f2ca50',
                fontSize: '0.65rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.12em'
              }}
            >
              <Sparkles size={15} />
              <span>Timeless Stewardship</span>
            </div>

            <h2
              style={{
                margin: 0,
                maxWidth: '768px',
                fontSize: 'clamp(1.75rem, 3vw, 2.35rem)',
                fontWeight: 700,
                color: '#dfe2eb'
              }}
            >
              A Vision That Continues. A Legacy That Lives On.
            </h2>

            <p style={{ margin: 0, maxWidth: '672px', fontSize: '1rem', lineHeight: 1.65, color: '#d0c5af' }}>
              The values, vision, and dedication that laid the foundation of MPSA continue to
              inspire generations of learners.
            </p>

            <div
              style={{
                paddingTop: '0.75rem',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.9rem',
                fontSize: '0.78rem',
                fontWeight: 600
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#ffdea0' }}>
                <ShieldCheck size={17} color="#f2ca50" />
                <span>Maharana Pratap Science Academy</span>
              </span>
              <span style={{ color: '#4d4635' }}>•</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#d0c5af' }}>
                <GraduationCap size={17} color="#f2ca50" />
                <span>Classes VI – XII • Science Stream</span>
              </span>
              <span style={{ color: '#4d4635' }}>•</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#d0c5af' }}>
                <MapPin size={16} color="#f2ca50" />
                <span>Jalaun, Uttar Pradesh</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {selectedGalleryItem && (
        <Lightbox item={selectedGalleryItem} onClose={() => setSelectedGalleryItem(null)} />
      )}
    </div>
  );
}
