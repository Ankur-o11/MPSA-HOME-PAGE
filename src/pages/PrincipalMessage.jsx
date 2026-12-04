import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  FlaskConical,
  Trophy,
  Compass,
  Lightbulb,
  Users,
  ShieldCheck,
  Clock,
  ArrowRight,
  Sparkles,
  FileCheck2
} from 'lucide-react';
import SEO from '../components/SEO';
import { apiService } from '../services/api';
import { getUploadUrl } from '../config/api';
import { selectWebsiteCards } from '../data/defaultWebsiteCards';
import { resolveCardIcon } from '../utils/cardIcons';

function formatDefaultLetter(rawMessage) {
  const defaultBody =
    'Dear Parents, Guardians, and Dearest Students,\n\nIt is my privilege to welcome you to MAHARANA PRATAP SCIENCE ACADEMY (MPSA School). As an educational institution focused on scientific excellence, our fundamental purpose is to foster an environment where curiosity thrives and excellence becomes a habit.';

  if (rawMessage && rawMessage.trim() && rawMessage.trim() !== defaultBody.trim()) {
    const paragraphs = rawMessage
      .split('\n\n')
      .map((p) => p.trim())
      .filter(Boolean);
    const firstIsSalutation = paragraphs[0]?.toLowerCase().startsWith('dear ');
    return {
      salutation: firstIsSalutation ? paragraphs[0] : 'Dear Parents, Guardians, and Dearest Students,',
      paragraphs: firstIsSalutation ? paragraphs.slice(1) : paragraphs,
      isCustom: true
    };
  }

  return {
    salutation: 'Dear Parents, Guardians, and Dearest Students,',
    paragraphs: [
      <>
        It is my privilege to welcome you to <strong>MAHARANA PRATAP SCIENCE ACADEMY (MPSA School)</strong>, Jalaun. As an educational institution focused on <strong>Scientific Excellence</strong>, our fundamental purpose is to foster an environment where <strong>Curiosity Thrives</strong> and intellectual discipline turns potential into lifelong achievement.
      </>,
      <>
        In a rapidly changing world, genuine education extends far beyond textbooks and board examinations. Inside our laboratories, classrooms, and playgrounds, every child is mentored to observe closely, reason independently, and develop habits where <strong>Excellence Becomes a Habit</strong> rather than an occasional outcome.
      </>,
      <>
        Our faculty works closely with each learner—identifying individual strengths early, nurturing scientific inquiry across every stream, and building a calm, structured foundation for both higher academic pursuits and character growth.
      </>,
      <>
        Together with parents and guardians, we remain deeply committed to shaping confident young citizens grounded in humility, perseverance, and service to society. I warmly invite you to engage actively in your ward&apos;s journey with us at MPSA.
      </>
    ],
    isCustom: false
  };
}

export default function PrincipalMessage() {
  const [principal, setPrincipal] = useState(null);
  const [websiteCards, setWebsiteCards] = useState(null);
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadData() {
      const [data, cardsData] = await Promise.all([
        apiService.getPrincipal(),
        apiService.getWebsiteCards('principal')
      ]);
      if (!active) return;
      if (data) {
        setPrincipal(data);
        setPhotoFailed(false);
      }
      if (Array.isArray(cardsData)) setWebsiteCards(cardsData);
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const philosophyPillars = selectWebsiteCards(websiteCards, 'principal', 'pillars');
  const leadershipFacets = selectWebsiteCards(websiteCards, 'principal', 'facets');

  const pName = principal?.name || 'Dr. [Principal Name Placeholder]';
  const pDesignation = principal?.designation || 'Principal, MPSA School';
  const resolvedPhotoUrl = getUploadUrl(principal?.photo);
  const hasUploadedPhoto =
    Boolean(resolvedPhotoUrl) &&
    !resolvedPhotoUrl.startsWith('data:image/svg+xml') &&
    !photoFailed;

  const pQualifications = principal?.qualifications || 'Ph.D., M.Sc., B.Ed.';
  const pExperience = principal?.experience || '18+ Years of Academic Stewardship & Pedagogy';
  const pQuote =
    principal?.messageQuote ||
    'At Maharana Pratap Science Academy, we view education as a transformative journey. Our objective is not only to prepare students for examinations, but to equip them with wisdom, resilience, scientific curiosity, and moral courage.';
  const pVision =
    principal?.educationalVision ||
    'Fostering conceptual clarity, laboratory research, athletic endeavors, and moral discipline across all classes.';

  const letterContent = formatDefaultLetter(principal?.fullMessage);

  const principalSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: `Principal's Message - ${pName}`,
    description:
      "Read the Principal's message on educational commitment and student growth at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun."
  };

  return (
    <div className="principal-spatial">
      <SEO
        title="Principal's Message | Maharana Pratap Science Academy (MPSA), Jalaun"
        description="Read the Principal's message on educational commitment and student growth at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun."
        keywords="Principal Message MPSA Inter College, Principal Maharana Pratap Science Academy, MPSA School Principal, Leadership MPSA Jalaun"
        canonicalUrl="/principal-message"
        schema={principalSchema}
      />

      {/* 1. Hero Section */}
      <section className="principal-spatial-hero">
        <div className="principal-spatial-container">
          <nav className="principal-spatial-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">•</span>
            <span>Principal&apos;s Message</span>
          </nav>

          <div className="principal-spatial-hero-grid">
            <div>
              <div className="principal-spatial-eyebrow">
                <span className="principal-spatial-eyebrow-dot" />
                <span>Educational Leadership</span>
              </div>

              <h1 className="principal-spatial-h1">
                Guiding Minds.
                <br />
                <span className="principal-spatial-gold">Shaping Futures.</span>
              </h1>

              <p className="principal-spatial-hero-sub">
                A message of welcome, scientific stewardship, and unwavering commitment to student character from the Office of the Principal at Maharana Pratap Science Academy, Jalaun.
              </p>

              {/* Academic Credentials Panel */}
              <div className="principal-spatial-credentials">
                <div className="principal-spatial-cred-head">
                  <div>
                    <h2 className="principal-spatial-cred-name">{pName}</h2>
                    <p className="principal-spatial-cred-role">{pDesignation}</p>
                  </div>
                  <span className="principal-spatial-cred-degree">
                    <GraduationCap size={15} />
                    <span>{pQualifications}</span>
                  </span>
                </div>

                <div className="principal-spatial-cred-exp">
                  <Clock size={16} color="#f2ca50" />
                  <span>{pExperience}</span>
                </div>

                <div className="principal-spatial-cred-badges">
                  <span className="principal-spatial-cred-badge">
                    <Award size={14} color="#f2ca50" />
                    <span>Educational Leadership</span>
                  </span>
                  <span className="principal-spatial-cred-badge">
                    <BookOpen size={14} color="#b4c8e5" />
                    <span>Science Pedagogy Specialist</span>
                  </span>
                  <span className="principal-spatial-cred-badge">
                    <CheckCircle2 size={14} color="#f2ca50" />
                    <span>Holistic Curriculum Mentor</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right Academic Portrait Centerpiece */}
            <div className="principal-spatial-monolith">
              <span className="principal-spatial-bracket principal-spatial-bracket--tl" aria-hidden="true" />
              <span className="principal-spatial-bracket principal-spatial-bracket--tr" aria-hidden="true" />
              <span className="principal-spatial-bracket principal-spatial-bracket--bl" aria-hidden="true" />
              <span className="principal-spatial-bracket principal-spatial-bracket--br" aria-hidden="true" />

              <div className="principal-spatial-monolith-top">
                <span>Faculty Roll #001</span>
                <span>Estd 1995 • Jalaun</span>
              </div>

              <div className="principal-spatial-portrait-frame">
                {hasUploadedPhoto ? (
                  <img
                    src={resolvedPhotoUrl}
                    alt={pName}
                    className="principal-spatial-portrait-img"
                    onError={() => setPhotoFailed(true)}
                  />
                ) : (
                  <div className="principal-spatial-portrait-placeholder">
                    <div className="principal-spatial-crest-ring">
                      <GraduationCap size={42} />
                    </div>
                    <p className="principal-spatial-placeholder-title">{pName}</p>
                    <p className="principal-spatial-placeholder-meta">
                      {pDesignation} • {pQualifications}
                    </p>
                  </div>
                )}
              </div>

              <div className="principal-spatial-monolith-footer">
                <span>Directorate of Academic Excellence</span>
                <span>MPSA-DIR</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Welcome Address & Central Quote */}
      <section className="principal-spatial-quote-band">
        <div className="principal-spatial-container">
          <div className="principal-spatial-quote-wrap">
            <div className="principal-spatial-eyebrow">
              <span className="principal-spatial-eyebrow-dot" />
              <span>Welcome Address</span>
            </div>
            <h2 className="principal-spatial-h2">Principal&apos;s Message &amp; Vision</h2>
            <div className="principal-spatial-quote-glyph" aria-hidden="true">
              &ldquo;
            </div>
            <blockquote className="principal-spatial-quote-text">
              &ldquo;{pQuote}&rdquo;
            </blockquote>
          </div>
        </div>
      </section>

      {/* 3. Personal Signed Letter Section */}
      <section className="principal-spatial-section">
        <div className="principal-spatial-container">
          <article className="principal-spatial-letter-card">
            <div className="principal-spatial-letterhead">
              <span>Office of the Principal • Formal Academic Dispatch</span>
              <span>Jalaun Campus</span>
            </div>

            <h3 className="principal-spatial-salutation">{letterContent.salutation}</h3>

            <div className="principal-spatial-letter-body">
              {letterContent.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="principal-spatial-signature-row">
              <div>
                <p className="principal-spatial-sign-greeting">Warm regards &amp; best wishes,</p>
                <h4 className="principal-spatial-sign-name">{pName}</h4>
                <p className="principal-spatial-sign-role">
                  {pDesignation} • {pQualifications}
                </p>
              </div>

              <div className="principal-spatial-stamp">
                <FileCheck2 size={18} color="#f2ca50" />
                <span>Office of the Principal • CBSE AFFIL • 2132488</span>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 4. Educational Vision & Approach (4 Interconnected Pillars) */}
      <section className="principal-spatial-section principal-spatial-section--alt">
        <div className="principal-spatial-container">
          <div className="principal-spatial-center-head">
            <div className="principal-spatial-eyebrow">
              <span className="principal-spatial-eyebrow-dot" />
              <span>Our Educational Philosophy</span>
            </div>
            <h2 className="principal-spatial-h2">
              Learning with Purpose.{' '}
              <span className="principal-spatial-gold">Growing with Character.</span>
            </h2>
            <p className="principal-spatial-lead">{pVision}</p>
          </div>

          <div className="principal-spatial-pillars-grid">
            {philosophyPillars.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, Lightbulb);
              const num = card.meta?.num || card.badge || String(idx + 1).padStart(2, '0');
              return (
                <div key={card._id || card.cardKey || idx} className="principal-spatial-pillar-card">
                  <div className="principal-spatial-pillar-top">
                    <span className="principal-spatial-pillar-num">{num}</span>
                    <div className="principal-spatial-pillar-icon">
                      <IconComp size={19} />
                    </div>
                  </div>
                  <span className="principal-spatial-pillar-sub">{card.subtitle}</span>
                  <h3 className="principal-spatial-pillar-title">{card.title}</h3>
                  <p className="principal-spatial-pillar-desc">{card.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Principal's Leadership Section */}
      <section className="principal-spatial-section">
        <div className="principal-spatial-container">
          <div className="principal-spatial-leadership-grid">
            <div>
              <div className="principal-spatial-eyebrow">
                <span className="principal-spatial-eyebrow-dot" />
                <span>Guiding the Institution</span>
              </div>
              <h2 className="principal-spatial-h2">Leadership Through Learning</h2>
              <p className="principal-spatial-lead">
                True academic stewardship blends structured daily standards with approachable mentorship for students, teachers, and parents alike.
              </p>

              <div className="principal-spatial-facets-grid">
                {leadershipFacets.map((card, idx) => {
                  const IconComp = resolveCardIcon(card.icon, Sparkles);
                  return (
                    <div key={card._id || card.cardKey || idx} className="principal-spatial-facet-card">
                      <div className="principal-spatial-facet-icon">
                        <IconComp size={17} />
                      </div>
                      <div>
                        <h3 className="principal-spatial-facet-title">{card.title}</h3>
                        <p className="principal-spatial-facet-desc">{card.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="principal-spatial-campus-card">
              <img
                src="/images/about-campus-preview.webp"
                alt="MPSA Jalaun Campus"
                className="principal-spatial-campus-img"
              />
              <div className="principal-spatial-campus-overlay" aria-hidden="true" />
              <div className="principal-spatial-campus-content">
                <span className="principal-spatial-campus-badge">MPSA Jalaun Campus</span>
                <h3 className="principal-spatial-campus-title">An Open-Door Philosophy</h3>
                <p className="principal-spatial-campus-desc">
                  Every parent and student is encouraged to share ideas, academic goals, and questions directly with school leadership in an atmosphere of mutual trust.
                </p>
                <div className="principal-spatial-hours-pill">
                  <Clock size={16} color="#f2ca50" />
                  <span>Parent Interaction Hours: Sat • 10:00 AM – 1:00 PM</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Final Inspirational Section */}
      <section className="principal-spatial-cta-band">
        <div className="principal-spatial-container">
          <div className="principal-spatial-cta-box">
            <h2 className="principal-spatial-h2">
              Curiosity Today. Confidence Tomorrow.{' '}
              <span className="principal-spatial-gold">Excellence Always.</span>
            </h2>
            <p className="principal-spatial-lead">
              Discover our structured curriculum streams, scientific laboratories, and admission pathways for the upcoming academic session at MPSA, Jalaun.
            </p>

            <div className="principal-spatial-cta-actions">
              <Link to="/academics" className="admissions-spatial-btn-gold">
                <span>Explore Academics</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/admissions" className="admissions-spatial-btn-glass">
                <span>Admission Enquiries 2026–27</span>
              </Link>
            </div>

            <div className="principal-spatial-cta-footnote">
              <CheckCircle2 size={15} color="#f2ca50" />
              <span>Admissions Open VI to XI • Scholarship Eligibility Tests</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
