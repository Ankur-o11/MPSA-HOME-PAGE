import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowDown,
  BookOpen,
  Flame,
  ShieldCheck,
  GraduationCap,
  Brain,
  Award,
  PenTool,
  FlaskConical,
  Shield,
  Rocket,
  CheckCircle2,
  Users,
  Lightbulb,
  Landmark,
  TrendingUp,
  Quote,
  UserCircle,
  Heart
} from 'lucide-react';

import SEO from '../components/SEO';
import Lightbox from '../components/Lightbox';
import { apiService } from '../services/api';
import { getUploadUrl } from '../config/api';
import { NEUTRAL_AVATAR_SVG } from '../utils/imageUtils';
import { handleImageError } from '../utils/imageUtils';
import { selectWebsiteCards } from '../data/defaultWebsiteCards';
import { resolveCardIcon } from '../utils/cardIcons';

const DEFAULT_MOMENTS = [
  {
    id: 'm1',
    span: 7,
    tall: true,
    tag: 'Annual Convocation',
    place: 'Main Auditorium',
    title: 'Honoring Academic Toppers & Science Olympiad Scholars',
    caption: 'The Director presenting gold accolades to meritorious board examination achievers.',
    image: '/images/about-campus-preview.webp'
  },
  {
    id: 'm2',
    span: 5,
    tall: true,
    tag: 'Research Labs',
    place: 'Science Wing',
    title: 'Direct Mentorship & Hands-On Inquiry',
    caption: 'Fostering analytical curiosity through interactive lab demonstrations.',
    image: '/images/hero-student-scene.webp'
  },
  {
    id: 'm3',
    span: 4,
    tall: false,
    tag: 'Institutional Milestones',
    place: 'Campus Estate',
    title: 'Inauguration of New Physics Block',
    caption: 'Continuous campus expansion to accommodate specialized STEM facilities.',
    image: '/images/about-campus-preview.webp'
  },
  {
    id: 'm4',
    span: 4,
    tall: false,
    tag: 'National Celebrations',
    place: 'Parade Ground',
    title: 'Discipline, Service & NCC March',
    caption: 'Instilling patriotism, physical prowess, and civic responsibility.',
    image: '/images/about-campus-preview.webp'
  },
  {
    id: 'm5',
    span: 4,
    tall: false,
    tag: 'Academic Council',
    place: 'Directorate Chamber',
    title: 'Curriculum Development & Ethics',
    caption: 'Ensuring teaching methodologies remain ahead of national competitive benchmarks.',
    image: '/images/hero-student-scene.webp'
  }
];

const DEFAULT_TIMELINE = [
  {
    stage: 'Milestone 01',
    title: 'THE SCHOOL DREAM',
    year: 'Foundational Conception',
    description:
      'The conceptualization of Maharana Pratap Science Academy as a specialized science and value education institution designed to bring world-class learning to Bundelkhand.'
  },
  {
    stage: 'Milestone 02',
    title: 'FOUNDATION OF THE ACADEMY',
    year: '1995',
    description:
      'The establishment of the academy and the development of its foundational academic infrastructure, state-of-the-art physics demonstration theater, and faculty charter.'
  },
  {
    stage: 'Milestone 03',
    title: 'THE FIRST GENERATION',
    year: 'Pioneer Cohort',
    description:
      "Welcoming the pioneer batch of students and beginning the academy's educational journey, immediately demonstrating record results in regional science examinations."
  },
  {
    stage: 'Milestone 04',
    title: 'GROWTH & DEVELOPMENT',
    year: 'Senior Secondary Era',
    description:
      'The expansion of academic opportunities, senior secondary science education, learning facilities, and student activities to prepare scholars for national competitive excellence.'
  }
];

const TIMELINE_ICONS = [Lightbulb, Landmark, Users, TrendingUp];

export default function Director() {
  const [director, setDirector] = useState(null);
  const [websiteCards, setWebsiteCards] = useState(null);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [selectedGalleryItem, setSelectedGalleryItem] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadData() {
      const [data, cardsData] = await Promise.all([
        apiService.getDirector(),
        apiService.getWebsiteCards('director')
      ]);
      if (!active) return;
      if (data) setDirector(data);
      if (Array.isArray(cardsData)) setWebsiteCards(cardsData);
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const directorMetricCards = selectWebsiteCards(websiteCards, 'director', 'metrics');
  const strategicPillars = selectWebsiteCards(websiteCards, 'director', 'pillars');

  const dName = director?.name || 'Shri [Director / Manager Name Placeholder]';
  const dDesignation = director?.designation || 'Director / Manager';
  const hasRealPhoto =
    director?.photo &&
    director.photo !== NEUTRAL_AVATAR_SVG &&
    !director.photo.startsWith('data:image/svg+xml') &&
    !photoFailed;
  const dPhoto = hasRealPhoto ? getUploadUrl(director.photo) : null;

  const dIntro =
    director?.intro ||
    'Leadership rooted in values, driven by vision, and dedicated to shaping generations through education. Fostering rational inquiry, ethical courage, and academic distinction in Jalaun.';
  const dVisionQuote =
    director?.visionQuote ||
    'Education is the greatest light that can ignite a human mind. When guided by science, honor, and selfless duty, that light becomes an inextinguishable beacon for society.';
  const dStoryText = director?.storyText;

  const timelineData =
    Array.isArray(director?.timeline) && director.timeline.length > 0
      ? director.timeline
      : DEFAULT_TIMELINE;

  const customGallery = Array.isArray(director?.gallery) ? director.gallery : [];
  const galleryMoments =
    customGallery.length > 0
      ? customGallery.map((g, idx) => ({
          id: g._id || g.id || `dir-gal-${idx}`,
          span: idx === 0 ? 7 : idx === 1 ? 5 : 4,
          tall: idx < 2,
          tag: g.date || 'Leadership Archive',
          place: 'MPSA Campus',
          title: g.title || 'Leadership Highlight',
          caption: g.caption || '',
          image: getUploadUrl(g.image)
        }))
      : DEFAULT_MOMENTS;

  const directorSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: `Director / Manager Profile - ${dName}`,
    description:
      'Read the message and vision from the Director / Manager of Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, Uttar Pradesh.'
  };

  return (
    <div className="director-page director-spatial">
      <SEO
        title="Director / Manager Profile | Maharana Pratap Science Academy (MPSA), Jalaun"
        description="Read the message and vision from the Director / Manager of Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, Uttar Pradesh."
        keywords="Director MPSA Inter College Jalaun, Manager Maharana Pratap Science Academy, MPSA School Director, Leadership MPSA Jalaun"
        canonicalUrl="/director"
        schema={directorSchema}
      />

      {/* 01. HERO — THE FACE OF LEADERSHIP */}
      <section className="director-spatial-hero">
        <div className="director-spatial-orb-tl" aria-hidden="true" />
        <div className="director-spatial-orb-br" aria-hidden="true" />

        <div className="director-spatial-container">
          <div className="director-spatial-hero-grid">
            <div className="director-spatial-hero-left">
              <div className="director-spatial-kicker-pill">
                <Sparkles size={14} color="#f2ca50" />
                <span>Leadership • Vision • Legacy</span>
              </div>

              <h1 className="director-spatial-hero-title">
                A VISION THAT <br />
                <span className="director-spatial-gold-text">SHAPES THE FUTURE.</span>
              </h1>

              <div className="director-spatial-identity-line">
                <span className="director-spatial-identity-rule" aria-hidden="true" />
                <span style={{ fontSize: '1.3rem', fontWeight: 600, color: '#dfe2eb' }}>
                  {dName}
                </span>
              </div>
              <p className="director-spatial-role-line">
                {dDesignation} • Maharana Pratap Science Academy
              </p>

              <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.7, color: '#d0c5af' }}>
                {dIntro}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', paddingTop: '0.25rem' }}>
                <a href="#message-spread" className="admissions-spatial-btn-gold">
                  <span>Read Leadership Message</span>
                  <ArrowDown size={16} />
                </a>
                <a href="#leadership-timeline" className="admissions-spatial-btn-glass">
                  <span>Explore Vision &amp; Timeline</span>
                  <BookOpen size={16} />
                </a>
              </div>

              <div className="director-spatial-hero-metrics">
                {directorMetricCards.map((card, idx) => (
                  <div key={card._id || card.cardKey || idx}>
                    <span style={{ display: 'block', fontSize: '1.5rem', fontWeight: 700, color: '#f2ca50' }}>
                      {card.title}
                    </span>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', color: '#d0c5af' }}>
                      {card.subtitle || card.description}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="director-spatial-hero-right">
              <div className="director-spatial-portrait-card">
                <div className="director-spatial-portrait-bar">
                  <div className="director-spatial-portrait-dots">
                    <span className="director-spatial-dot" />
                    <span className="director-spatial-dot" />
                    <span className="director-spatial-dot director-spatial-dot--gold" />
                  </div>
                  <span
                    style={{
                      fontSize: '0.625rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                      color: '#ecca89'
                    }}
                  >
                    Office of the Director
                  </span>
                </div>

                <div className="director-spatial-portrait-stage">
                  {/* Golden Constellation Vector Art */}
                  <svg
                    viewBox="0 0 400 600"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0.14,
                      pointerEvents: 'none',
                      color: '#f2ca50'
                    }}
                  >
                    <circle cx="200" cy="180" r="140" fill="none" stroke="currentColor" strokeDasharray="4 6" />
                    <ellipse cx="200" cy="180" rx="160" ry="60" fill="none" stroke="currentColor" strokeWidth="1.2" />
                    <ellipse
                      cx="200"
                      cy="180"
                      rx="60"
                      ry="160"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      transform="rotate(45 200 180)"
                    />
                    <line x1="200" y1="20" x2="200" y2="580" stroke="currentColor" strokeDasharray="2 4" strokeWidth="0.8" />
                  </svg>

                  <div style={{ position: 'relative', zIndex: 2, marginTop: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div className="director-spatial-halo-ring">
                      <div className="director-spatial-halo-inner">
                        {dPhoto ? (
                          <img src={dPhoto} alt={dName} onError={() => setPhotoFailed(true)} />
                        ) : (
                          <UserCircle size={86} />
                        )}
                      </div>
                      <div className="director-spatial-kalangi-orb">
                        <Flame size={16} />
                      </div>
                    </div>

                    <div style={{ marginTop: '1.15rem', maxWidth: '300px' }}>
                      <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#dfe2eb' }}>{dName}</h3>
                      <p style={{ margin: '0.25rem 0 0', fontSize: '0.78rem', fontWeight: 600, color: '#f2ca50' }}>
                        Custodian of Institutional Vision
                      </p>
                      <p style={{ margin: '0.45rem 0 0', fontSize: '0.84rem', lineHeight: 1.55, color: '#d0c5af' }}>
                        Presiding over the Academic Council &amp; Strategic Development Directorate at
                        MPSA Jalaun.
                      </p>
                    </div>
                  </div>

                  <div className="director-spatial-seal-plaque">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <span
                          style={{
                            display: 'block',
                            fontSize: '0.625rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            color: '#ecca89'
                          }}
                        >
                          Institutional Seal
                        </span>
                        <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#dfe2eb' }}>
                          MPSA Jalaun • Established 1995
                        </span>
                      </div>
                      <div
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '9999px',
                          background: 'rgba(212, 175, 55, 0.2)',
                          color: '#f2ca50',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <ShieldCheck size={22} />
                      </div>
                    </div>
                    <div
                      style={{
                        marginTop: '0.5rem',
                        paddingTop: '0.5rem',
                        borderTop: '1px solid rgba(77, 70, 53, 0.35)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.68rem',
                        color: '#d0c5af'
                      }}
                    >
                      <span>Affiliation: Science Directorate UP</span>
                      <span style={{ color: '#f2ca50', fontWeight: 700 }}>Govt. Recognised</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. LEADERSHIP INTRODUCTION */}
      <section className="director-spatial-section director-spatial-section--low">
        <div className="director-spatial-container">
          <div style={{ maxWidth: '672px', marginBottom: '2.5rem' }}>
            <span
              style={{
                display: 'block',
                fontSize: '0.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.2em',
                color: '#f2ca50',
                marginBottom: '0.35rem'
              }}
            >
              The Leader Behind The Vision
            </span>
            <h2
              style={{
                margin: 0,
                fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: '#dfe2eb'
              }}
            >
              A JOURNEY OF PURPOSE &amp; LEADERSHIP.
            </h2>
          </div>

          <div className="director-spatial-two-col">
            <div className="director-spatial-span6">
              <div className="director-spatial-campus-card">
                <img
                  src="/images/about-campus-preview.webp"
                  alt="Maharana Pratap Science Academy Jalaun Campus Quadrangle"
                  onError={handleImageError}
                />
                <div className="admissions-spatial-hero-scrim" aria-hidden="true" />
                <div className="director-spatial-creed-overlay">
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '9999px',
                      background: '#f2ca50',
                      color: '#3c2f00',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <GraduationCap size={20} />
                  </div>
                  <div>
                    <span
                      style={{
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        color: '#ecca89'
                      }}
                    >
                      Founding Creed
                    </span>
                    <p style={{ margin: '0.15rem 0', fontSize: '1.05rem', fontWeight: 600, color: '#dfe2eb' }}>
                      &ldquo;Dedication to the Youth of Bundelkhand.&rdquo;
                    </p>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
                      Transforming potential into scientific rigor and unyielding character.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="director-spatial-span6" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: '#f2ca50'
                  }}
                >
                  Administrative &amp; Moral Direction
                </span>
                <h3 style={{ margin: '0.25rem 0 0', fontSize: '1.75rem', color: '#dfe2eb' }}>
                  {dName}
                </h3>
              </div>

              <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.7, color: '#d0c5af' }}>
                A visionary leader dedicated to educational excellence, character development,
                scientific learning, discipline, and the holistic growth of students across the
                region.
              </p>

              <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.7, color: '#d0c5af' }}>
                The leadership of Maharana Pratap Science Academy reflects a commitment to building
                an educational environment where knowledge, values, confidence, and ambition grow
                together. Under this stewardship, the academy has evolved from an ambitious regional
                aspiration into an established beacon of secondary scientific excellence.
              </p>

              <div className="director-spatial-pillars2">
                <div className="director-spatial-mini-box">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#f2ca50', fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.3rem' }}>
                    <Brain size={18} />
                    <span>Pedagogy of Rigor</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#d0c5af' }}>
                    Integrating empirical science labs, digital research access, and disciplined
                    routine.
                  </p>
                </div>

                <div className="director-spatial-mini-box">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#f2ca50', fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.3rem' }}>
                    <Award size={18} />
                    <span>Moral Grounding</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#d0c5af' }}>
                    Instilling the courage, resilience, and civic devotion of Maharana Pratap.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#ecca89', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', paddingTop: '0.25rem' }}>
                <Award size={20} color="#f2ca50" />
                <span>Recognised for Regional Academic Development in Uttar Pradesh</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03. DIRECTOR / MANAGER'S MESSAGE — WARM IVORY SPREAD */}
      <section className="director-spatial-section director-spatial-section--ivory" id="message-spread">
        <div className="director-spatial-container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3rem' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.38rem 1rem',
                borderRadius: '9999px',
                background: '#efe9dc',
                color: '#7a5b15',
                fontSize: '0.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                marginBottom: '0.75rem'
              }}
            >
              <BookOpen size={15} />
              <span>Leadership Message</span>
            </div>

            <h2
              style={{
                margin: 0,
                fontSize: 'clamp(1.85rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: '#0f172a'
              }}
            >
              A MESSAGE FROM THE HEART.
            </h2>
            <div
              style={{
                width: '64px',
                height: '4px',
                borderRadius: '9999px',
                background: '#d4af37',
                margin: '0.85rem auto 0'
              }}
            />
          </div>

          <div className="director-spatial-ivory-quote-card">
            <div style={{ color: '#d4af37', flexShrink: 0 }}>
              <Quote size={52} />
            </div>
            <div>
              <p
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.25rem, 2.2vw, 1.7rem)',
                  fontWeight: 600,
                  lineHeight: 1.4,
                  color: '#1e293b'
                }}
              >
                &ldquo;{dVisionQuote}&rdquo;
              </p>
              <span
                style={{
                  display: 'block',
                  marginTop: '0.75rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: '#856404'
                }}
              >
                — {dName}
              </span>
            </div>
          </div>

          <div className="director-spatial-ivory-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', color: '#334155' }}>
              <h3 style={{ margin: 0, fontSize: '1.375rem', fontWeight: 700, color: '#0f172a' }}>
                A Vision for Every Student.
              </h3>
              <div style={{ width: '48px', height: '2px', background: 'rgba(212, 175, 55, 0.65)' }} />

              {dStoryText && dStoryText.trim().length > 20 ? (
                dStoryText.split('\n\n').map((para, idx) => (
                  <p key={idx} style={{ margin: 0, fontSize: '1rem', lineHeight: 1.75, color: '#334155' }}>
                    {para}
                  </p>
                ))
              ) : (
                <>
                  <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.75, color: '#334155' }}>
                    &ldquo;At <strong style={{ color: '#0f172a' }}>Maharana Pratap Science Academy</strong>,
                    education is more than the pursuit of academic success. It is the foundation for
                    building character, discovering potential, developing discipline, and preparing
                    students to face the future with confidence.&rdquo;
                  </p>
                  <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.75, color: '#334155' }}>
                    &ldquo;Our vision is to nurture curious minds, encourage scientific thinking,
                    strengthen moral values, and create opportunities for every student to grow into
                    a responsible and capable individual.&rdquo;
                  </p>
                  <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.75, color: '#334155' }}>
                    &ldquo;We believe every child carries the potential to achieve something
                    extraordinary. Through dedication, guidance, and a supportive learning
                    environment, we strive to help students turn that potential into reality.&rdquo;
                  </p>
                </>
              )}

              <div className="director-spatial-signature-box">
                <div>
                  <span
                    style={{
                      display: 'block',
                      fontFamily: 'Georgia, serif',
                      fontStyle: 'italic',
                      fontSize: '1.45rem',
                      fontWeight: 700,
                      color: '#0f172a'
                    }}
                  >
                    {dName}
                  </span>
                  <span
                    style={{
                      display: 'block',
                      marginTop: '0.2rem',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em',
                      color: '#7a5b15'
                    }}
                  >
                    Director &amp; General Manager • MPSA
                  </span>
                </div>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '9999px',
                    background: '#faf8f4',
                    color: '#d4af37',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <PenTool size={22} />
                </div>
              </div>
            </div>

            <div className="director-spatial-ivory-photo-card">
              <img
                src="/images/hero-student-scene.webp"
                alt="Ramanujan Study Hall at Maharana Pratap Science Academy"
                onError={handleImageError}
              />
              <div style={{ padding: '1.25rem', color: '#1e293b' }}>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    color: '#856404'
                  }}
                >
                  Ramanujan Study Hall
                </span>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem', color: '#475569' }}>
                  &ldquo;Nurturing autonomous inquiry and mathematical curiosity in a serene,
                  book-lined atmosphere.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04. STRATEGIC VISION — BUILDING TOMORROW'S MINDS */}
      <section className="director-spatial-section director-spatial-section--lowest">
        <div className="director-spatial-container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3rem' }}>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.2em',
                color: '#f2ca50'
              }}
            >
              Strategic Foundations
            </span>
            <h2
              style={{
                margin: '0.35rem 0 0.5rem',
                fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: '#dfe2eb'
              }}
            >
              BUILDING TOMORROW&apos;S <span style={{ color: '#f2ca50' }}>MINDS.</span>
            </h2>
            <p style={{ margin: 0, fontSize: '0.98rem', color: '#d0c5af' }}>
              Our commitment is to create an environment where education inspires curiosity,
              knowledge develops wisdom, and values shape character.
            </p>
          </div>

          <div className="director-spatial-vision-grid">
            {strategicPillars.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, BookOpen);
              const num = card.meta?.num || card.subtitle || String(idx + 1).padStart(2, '0');
              return (
                <div className="director-spatial-vision-card" key={card._id || card.cardKey || idx}>
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '1rem'
                      }}
                    >
                      <span
                        style={{
                          fontSize: '2.25rem',
                          fontWeight: 700,
                          color: 'rgba(242, 202, 80, 0.4)'
                        }}
                      >
                        {num}
                      </span>
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '9999px',
                          background: 'rgba(212, 175, 55, 0.2)',
                          color: '#f2ca50',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <IconComp size={22} />
                      </div>
                    </div>
                    <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.25rem', color: '#dfe2eb' }}>
                      {card.title}
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.65, color: '#d0c5af' }}>
                      {card.description}
                    </p>
                  </div>

                  <div
                    style={{
                      marginTop: '1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      color: '#ecca89',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em'
                    }}
                  >
                    <CheckCircle2 size={15} />
                    <span>{card.badge || card.buttonText}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="director-spatial-telemetry-strip">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '9999px',
                  background: 'rgba(242, 202, 80, 0.12)',
                  color: '#f2ca50',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Users size={24} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '1rem', color: '#dfe2eb' }}>
                  Faculty Mentorship
                </h4>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.84rem', color: '#d0c5af' }}>
                  1:15 Teacher-student mentor ratio
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '9999px',
                  background: 'rgba(242, 202, 80, 0.12)',
                  color: '#f2ca50',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <FlaskConical size={24} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '1rem', color: '#dfe2eb' }}>
                  Applied Laboratories
                </h4>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.84rem', color: '#d0c5af' }}>
                  Dedicated Physics, Chemistry &amp; Bio labs
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '9999px',
                  background: 'rgba(242, 202, 80, 0.12)',
                  color: '#f2ca50',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Award size={24} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '1rem', color: '#dfe2eb' }}>
                  Discipline &amp; NCC Wing
                </h4>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.84rem', color: '#d0c5af' }}>
                  Character building &amp; physical leadership
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 05. LEADERSHIP PHOTO GALLERY */}
      <section className="director-spatial-section director-spatial-section--low">
        <div className="director-spatial-container">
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
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.2em',
                  color: '#f2ca50'
                }}
              >
                Campus Life &amp; Stewardship
              </span>
              <h2
                style={{
                  margin: '0.35rem 0 0.35rem',
                  fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                  fontWeight: 700,
                  color: '#dfe2eb'
                }}
              >
                MOMENTS OF LEADERSHIP.
              </h2>
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#d0c5af' }}>
                Memorable moments, interactions, celebrations, and events reflecting the journey of
                school leadership at Maharana Pratap Science Academy.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#ecca89' }}>
                Archive: 1995 — 2026
              </span>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '9999px',
                  background: '#f2ca50'
                }}
              />
            </div>
          </div>

          <div className="director-spatial-gallery-grid">
            {galleryMoments.map((item) => (
              <div
                key={item.id}
                className={`director-spatial-gal-card director-spatial-gal-col${item.span}`}
                style={{ gridColumn: `span ${item.span}` }}
                onClick={() =>
                  setSelectedGalleryItem({
                    title: item.title,
                    image: item.image,
                    category: item.tag,
                    caption: item.caption
                  })
                }
                role="button"
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === 'Enter' &&
                  setSelectedGalleryItem({
                    title: item.title,
                    image: item.image,
                    category: item.tag,
                    caption: item.caption
                  })
                }
              >
                <div
                  className={`director-spatial-gal-media ${
                    item.tall ? 'director-spatial-gal-media--tall' : ''
                  }`}
                >
                  <img src={item.image} alt={item.title} onError={handleImageError} />
                  <div className="admissions-spatial-hero-scrim" aria-hidden="true" />
                </div>
                <div style={{ padding: '1.15rem 1.25rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.65rem',
                      marginBottom: '0.25rem'
                    }}
                  >
                    <span
                      style={{
                        color: '#f2ca50',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em'
                      }}
                    >
                      {item.tag}
                    </span>
                    <span style={{ color: '#d0c5af' }}>{item.place}</span>
                  </div>
                  <h4 style={{ margin: '0 0 0.25rem', fontSize: '1.05rem', color: '#dfe2eb' }}>
                    {item.title}
                  </h4>
                  {item.caption && (
                    <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
                      {item.caption}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06. SCHOOL JOURNEY — LEADERSHIP TIMELINE */}
      <section
        className="director-spatial-section director-spatial-section--lowest"
        id="leadership-timeline"
      >
        <div className="director-spatial-container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3.25rem' }}>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.2em',
                color: '#f2ca50'
              }}
            >
              Chronicles of Dedication
            </span>
            <h2
              style={{
                margin: '0.35rem 0 0.5rem',
                fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: '#dfe2eb'
              }}
            >
              EVERY GREAT LEGACY HAS A BEGINNING.
            </h2>
            <p style={{ margin: 0, fontSize: '0.98rem', color: '#d0c5af' }}>
              The enduring journey of visionary leadership and academic pioneering in Jalaun, Uttar
              Pradesh.
            </p>
          </div>

          <div className="director-spatial-timeline">
            <div className="director-spatial-timeline-spine" aria-hidden="true" />

            <div className="director-spatial-timeline-items">
              {timelineData.map((item, idx) => {
                const isLeft = idx % 2 === 0;
                const Icon = TIMELINE_ICONS[idx % TIMELINE_ICONS.length];
                return (
                  <div className="director-spatial-tl-row" key={item.title || idx}>
                    {isLeft ? (
                      <>
                        <div className="director-spatial-tl-side director-spatial-tl-side--left">
                          <div className="director-spatial-tl-card">
                            <div
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.35rem',
                                color: '#f2ca50',
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.08em',
                                marginBottom: '0.35rem'
                              }}
                            >
                              <Icon size={16} />
                              <span>{item.stage || `Milestone 0${idx + 1}`}</span>
                            </div>
                            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#dfe2eb' }}>
                              {item.title}
                            </h3>
                            <span
                              style={{
                                display: 'inline-block',
                                margin: '0.5rem 0',
                                padding: '0.25rem 0.78rem',
                                borderRadius: '9999px',
                                background: '#262a31',
                                color: '#f2ca50',
                                fontSize: '0.75rem',
                                fontWeight: 600
                              }}
                            >
                              {item.year || '1995'}
                            </span>
                            <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.65, color: '#d0c5af' }}>
                              {item.description}
                            </p>
                          </div>
                        </div>
                        <div className="director-spatial-tl-node" aria-hidden="true">
                          <span
                            style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '9999px',
                              background: '#f2ca50'
                            }}
                          />
                        </div>
                        <div className="director-spatial-tl-side director-spatial-tl-side--right" />
                      </>
                    ) : (
                      <>
                        <div className="director-spatial-tl-side director-spatial-tl-side--left" />
                        <div className="director-spatial-tl-node" aria-hidden="true">
                          <span
                            style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '9999px',
                              background: '#ecca89'
                            }}
                          />
                        </div>
                        <div className="director-spatial-tl-side director-spatial-tl-side--right">
                          <div className="director-spatial-tl-card">
                            <div
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.35rem',
                                color: '#f2ca50',
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.08em',
                                marginBottom: '0.35rem'
                              }}
                            >
                              <Icon size={16} />
                              <span>{item.stage || `Milestone 0${idx + 1}`}</span>
                            </div>
                            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#dfe2eb' }}>
                              {item.title}
                            </h3>
                            <span
                              style={{
                                display: 'inline-block',
                                margin: '0.5rem 0',
                                padding: '0.25rem 0.78rem',
                                borderRadius: '9999px',
                                background: '#262a31',
                                color: '#f2ca50',
                                fontSize: '0.75rem',
                                fontWeight: 600
                              }}
                            >
                              {item.year || '1995'}
                            </span>
                            <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.65, color: '#d0c5af' }}>
                              {item.description}
                            </p>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 07. LEADERSHIP LEGACY SECTION */}
      <section className="director-spatial-section director-spatial-section--low">
        <div className="director-spatial-container" style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '9999px',
              background: '#262a31',
              color: '#f2ca50',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem',
              boxShadow: '0 16px 36px rgba(0, 0, 0, 0.4)'
            }}
          >
            <Heart size={36} />
          </div>

          <span
            style={{
              display: 'block',
              fontSize: '0.68rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.2em',
              color: '#f2ca50',
              marginBottom: '0.35rem'
            }}
          >
            Enduring Impact
          </span>
          <h2
            style={{
              margin: '0 auto',
              maxWidth: '768px',
              fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)',
              fontWeight: 800,
              color: '#dfe2eb'
            }}
          >
            A LEGACY BEYOND{' '}
            <span className="director-spatial-gold-text">EDUCATION.</span>
          </h2>

          <p
            style={{
              margin: '1.25rem auto 0',
              maxWidth: '896px',
              fontSize: 'clamp(1.1rem, 2vw, 1.35rem)',
              lineHeight: 1.65,
              color: '#d0c5af'
            }}
          >
            &ldquo;The true legacy of an educational institution is measured not only in classrooms
            or achievements, but in the lives it shapes, values it instills, and futures it
            inspires.&rdquo;
          </p>

          <div className="director-spatial-legacy-pillars">
            <div className="director-spatial-tl-card">
              <span style={{ fontSize: '1.75rem', fontWeight: 700, color: '#f2ca50' }}>100%</span>
              <h4 style={{ margin: '0.25rem 0', fontSize: '1.05rem', color: '#dfe2eb' }}>
                Ethical Integrity
              </h4>
              <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
                Instilling moral fortitude that serves as an anchor throughout lifetime pursuits.
              </p>
            </div>

            <div className="director-spatial-tl-card">
              <span style={{ fontSize: '1.75rem', fontWeight: 700, color: '#f2ca50' }}>10,000+</span>
              <h4 style={{ margin: '0.25rem 0', fontSize: '1.05rem', color: '#dfe2eb' }}>
                Lives Touched
              </h4>
              <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
                Generations of students guided toward higher education and public contribution.
              </p>
            </div>

            <div className="director-spatial-tl-card">
              <span style={{ fontSize: '1.75rem', fontWeight: 700, color: '#f2ca50' }}>#1</span>
              <h4 style={{ margin: '0.25rem 0', fontSize: '1.05rem', color: '#dfe2eb' }}>
                Science Heritage
              </h4>
              <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
                Pioneering secondary science and analytical research mindset across Jalaun.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 08. SIGNATURE QUOTE & CLOSING TERMINAL */}
      <section className="director-spatial-section director-spatial-section--lowest">
        <div className="director-spatial-container">
          <div className="director-spatial-closing-card">
            <Quote size={42} color="#f2ca50" />
            <p
              style={{
                margin: 0,
                maxWidth: '768px',
                fontSize: 'clamp(1.35rem, 2.5vw, 2rem)',
                fontWeight: 700,
                lineHeight: 1.35,
                color: '#dfe2eb'
              }}
            >
              &ldquo;{dVisionQuote}&rdquo;
            </p>

            <div style={{ marginTop: '0.5rem' }}>
              <span
                style={{
                  display: 'block',
                  fontFamily: 'Georgia, serif',
                  fontStyle: 'italic',
                  fontSize: '1.75rem',
                  fontWeight: 700,
                  color: '#f2ca50'
                }}
              >
                {dName}
              </span>
              <span
                style={{
                  display: 'block',
                  marginTop: '0.25rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  color: '#d0c5af'
                }}
              >
                {dDesignation} • Maharana Pratap Science Academy
              </span>
              <span
                style={{
                  display: 'block',
                  marginTop: '0.2rem',
                  fontSize: '0.68rem',
                  color: '#ecca89'
                }}
              >
                Jalaun, Uttar Pradesh
              </span>
            </div>

            <div
              style={{
                width: '96px',
                height: '2px',
                background: 'rgba(242, 202, 80, 0.45)',
                margin: '0.35rem 0'
              }}
            />

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem' }}>
              <Link to="/about" className="admissions-spatial-btn-glass">
                About Academy
              </Link>
              <Link to="/academics" className="admissions-spatial-btn-glass">
                Academics &amp; Faculty
              </Link>
              <Link to="/admissions" className="admissions-spatial-btn-gold">
                Admissions 2026–27
              </Link>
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
