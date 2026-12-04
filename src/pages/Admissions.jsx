import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  ChevronRight,
  BookOpen,
  ArrowRight,
  Phone,
  Calendar,
  FlaskConical,
  MapPin,
  ShieldCheck,
  PenLine,
  MessageSquare,
  ClipboardCheck,
  HelpCircle,
  Check,
  Info,
  ChevronDown,
  Lock,
  CheckCircle2,
  Clock,
  PhoneCall,
  Compass,
  RotateCcw
} from 'lucide-react';

import SEO from '../components/SEO';
import { SCHOOL_CONFIG } from '../data/config';
import { apiService } from '../services/api';
import { getUploadUrl } from '../config/api';
import { handleImageError } from '../utils/imageUtils';
import { selectWebsiteCards } from '../data/defaultWebsiteCards';
import { resolveCardIcon } from '../utils/cardIcons';

const CLASS_OPTIONS = [
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11 – Science (PCM)',
  'Class 11 – Science (PCB)',
  'Class 12 – Science'
];

export default function Admissions() {
  const [contactSettings, setContactSettings] = useState(SCHOOL_CONFIG);
  const [admissionsData, setAdmissionsData] = useState(null);
  const [websiteCards, setWebsiteCards] = useState(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const [formData, setFormData] = useState({
    studentName: '',
    parentName: '',
    phone: '',
    email: '',
    classApplying: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadAdmissionsPageData() {
      const [cData, adData, cardsData] = await Promise.all([
        apiService.getContactSettings(),
        apiService.getAdmissions(),
        apiService.getWebsiteCards('admissions')
      ]);
      if (!active) return;
      if (cData) setContactSettings(cData);
      if (adData) setAdmissionsData(adData);
      if (Array.isArray(cardsData)) setWebsiteCards(cardsData);
    }
    loadAdmissionsPageData();
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setIsSubmitted(true);
      setFormData({
        studentName: '',
        parentName: '',
        phone: '',
        email: '',
        classApplying: '',
        message: ''
      });
    }, 550);
  };

  const toggleFaq = (idx) => {
    setOpenFaqIndex((prev) => (prev === idx ? -1 : idx));
  };

  const sessionLabel = admissionsData?.sessionYear || SCHOOL_CONFIG.admissionSession || '2026–27';
  const admissionsOpen = admissionsData?.isOpen !== false;
  const stepCards = selectWebsiteCards(websiteCards, 'admissions', 'steps');
  const documentCards = selectWebsiteCards(websiteCards, 'admissions', 'documents');
  const faqCards = selectWebsiteCards(websiteCards, 'admissions', 'faqs');

  const faqsList = Array.isArray(websiteCards)
    ? faqCards.map((c) => ({ question: c.title, answer: c.description }))
    : (Array.isArray(admissionsData?.faqs) && admissionsData.faqs.length > 0
        ? admissionsData.faqs
        : faqCards.map((c) => ({ question: c.title, answer: c.description })));

  const schoolPhone = contactSettings?.phonePrimary || SCHOOL_CONFIG.phonePrimary;
  const cleanPhoneHref = `tel:${schoolPhone.replace(/[^+\d]/g, '')}`;
  const schoolEmail =
    contactSettings?.emailAdmissions || contactSettings?.emailGeneral || SCHOOL_CONFIG.emailAdmissions;
  const schoolAddress = contactSettings?.address || SCHOOL_CONFIG.address;
  const mapsHref =
    contactSettings?.googleMapsDirectionUrl ||
    contactSettings?.googleMapsUrl ||
    'https://www.google.com/maps';

  const heroImageUrl = contactSettings?.heroImage
    ? getUploadUrl(contactSettings.heroImage)
    : '/images/hero-student-scene.webp';
  const campusImageUrl = contactSettings?.campusImage
    ? getUploadUrl(contactSettings.campusImage)
    : contactSettings?.aboutSectionImage
      ? getUploadUrl(contactSettings.aboutSectionImage)
      : '/images/about-campus-preview.webp';

  const processStepsToShow = stepCards.map((c, idx) => ({
    num: c.meta?.num || String(idx + 1).padStart(2, '0'),
    title: c.title,
    description: c.description,
    footer: c.badge || c.subtitle || 'MPSA Registrar Office',
    Icon: resolveCardIcon(c.icon, PenLine)
  }));

  const documentsToShow = documentCards.map((c) => ({
    title: c.title,
    subtitle: c.subtitle || c.description
  }));

  const admissionsSchema = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOccupationalProgram',
    name: 'Admissions at Maharana Pratap Science Academy Inter College',
    description:
      'Apply for admission at Maharana Pratap Science Academy Inter College (MPSA School) in Jalaun, Uttar Pradesh.',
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
    <div className="admissions-page admissions-spatial">
      <SEO
        title="Admissions 2026–2027 | Maharana Pratap Science Academy (MPSA), Jalaun"
        description="Apply for admission at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, Uttar Pradesh. Admission process, eligibility, documents, and online registration."
        keywords="Admissions MPSA School, MPSA Inter College Admission Jalaun, Maharana Pratap Science Academy Admissions, MPSA Jalaun Admissions"
        canonicalUrl="/admissions"
        schema={admissionsSchema}
      />

      {/* TOP ATMOSPHERIC HALO + SECTION 1: BREADCRUMB & ADMISSION HERO */}
      <div className="admissions-spatial-halo-wrap">
        <div className="admissions-spatial-orb admissions-spatial-orb--top" aria-hidden="true" />
        <div className="admissions-spatial-orb admissions-spatial-orb--right" aria-hidden="true" />

        <section className="admissions-spatial-hero">
          <div className="admissions-spatial-container">
            <nav aria-label="Breadcrumb" className="admissions-spatial-breadcrumb">
              <Link to="/">
                <Home size={15} />
                <span>Home</span>
              </Link>
              <ChevronRight size={14} color="#99907c" />
              <span className="admissions-spatial-breadcrumb-current">
                Admissions &amp; Enrollments {sessionLabel}
              </span>
            </nav>

            <div className="admissions-spatial-hero-grid">
              <div className="admissions-spatial-hero-left">
                <div className="admissions-spatial-status-pill">
                  <span className="admissions-spatial-ping-wrap" aria-hidden="true">
                    <span className="admissions-spatial-ping-ring" />
                    <span className="admissions-spatial-ping-dot" />
                  </span>
                  <span>
                    {admissionsData?.heroBadge
                      ? `${admissionsData.heroBadge} • ${sessionLabel}`
                      : admissionsOpen
                        ? `Admissions Open • ${sessionLabel}`
                        : `Session ${sessionLabel} Inquiries`}
                  </span>
                </div>

                <h1 className="admissions-spatial-hero-title">
                  {admissionsData?.heroTitle || (
                    <>
                      A Bright Future <br />
                      <span className="admissions-spatial-gold-text">Begins Here.</span>
                    </>
                  )}
                </h1>

                <p className="admissions-spatial-hero-sub">
                  {admissionsData?.heroSubtitle ||
                    'Give your child the foundation to learn, grow, and achieve through science, knowledge, discipline, and strong values.'}
                </p>

                <div className="admissions-spatial-scope-ribbon">
                  <div className="admissions-spatial-scope-icon">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        color: '#ecca89'
                      }}
                    >
                      Enrollment Scope
                    </p>
                    <p
                      style={{
                        margin: '0.15rem 0 0',
                        fontSize: '1rem',
                        fontWeight: 600,
                        color: '#dfe2eb'
                      }}
                    >
                      Admissions Open for Classes 1–12{' '}
                      <span style={{ color: '#d0c5af', fontWeight: 400, fontSize: '0.875rem' }}>
                        (Science Stream for Classes 11–12)
                      </span>
                    </p>
                  </div>
                </div>

                <div className="admissions-spatial-cta-row">
                  <a href="#enquiry-form" className="admissions-spatial-btn-gold">
                    <span>Apply for Admission</span>
                    <ArrowRight size={16} />
                  </a>
                  <a href={cleanPhoneHref} className="admissions-spatial-btn-glass">
                    <Phone size={16} color="#ecca89" />
                    <span>Contact School</span>
                  </a>
                </div>

                <div className="admissions-spatial-meta-strip">
                  <div className="admissions-spatial-meta-pill">
                    <Calendar size={18} color="#f2ca50" style={{ flexShrink: 0 }} />
                    <div>
                      <span
                        style={{
                          display: 'block',
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: '#99907c'
                        }}
                      >
                        Session
                      </span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#dfe2eb' }}>
                        {sessionLabel}
                      </span>
                    </div>
                  </div>

                  <div className="admissions-spatial-meta-pill">
                    <FlaskConical size={18} color="#f2ca50" style={{ flexShrink: 0 }} />
                    <div>
                      <span
                        style={{
                          display: 'block',
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: '#99907c'
                        }}
                      >
                        Curriculum
                      </span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#dfe2eb' }}>
                        1st – 12th (PCM / PCB)
                      </span>
                    </div>
                  </div>

                  <div className="admissions-spatial-meta-pill">
                    <MapPin size={18} color="#f2ca50" style={{ flexShrink: 0 }} />
                    <div>
                      <span
                        style={{
                          display: 'block',
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: '#99907c'
                        }}
                      >
                        Campus
                      </span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#dfe2eb' }}>
                        Jalaun, Uttar Pradesh
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="admissions-spatial-hero-frame">
                  <img
                    src={heroImageUrl}
                    alt="Maharana Pratap Science Academy Interactive Classroom Learning Environment"
                    className="admissions-spatial-hero-img"
                    onError={handleImageError}
                  />
                  <div className="admissions-spatial-hero-scrim" aria-hidden="true" />
                  <div className="admissions-spatial-hero-overlay">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="admissions-spatial-overlay-icon">
                        <ShieldCheck size={20} />
                      </div>
                      <div>
                        <h2
                          style={{
                            margin: 0,
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            color: '#dfe2eb'
                          }}
                        >
                          CBSE Affiliated Standard
                        </h2>
                        <p style={{ margin: '0.1rem 0 0', fontSize: '0.75rem', color: '#ecca89' }}>
                          100% Academic Distinction Track
                        </p>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <span
                        style={{
                          display: 'block',
                          fontSize: '1.2rem',
                          fontWeight: 700,
                          color: '#f2ca50'
                        }}
                      >
                        Top 1%
                      </span>
                      <span
                        style={{
                          display: 'block',
                          fontSize: '0.625rem',
                          color: '#d0c5af'
                        }}
                      >
                        Jalaun District
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* SECTION 2: ADMISSION PROCESS (Admission Made Simple) */}
      <section className="admissions-spatial-section admissions-spatial-section--lowest">
        <div className="admissions-spatial-container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 2.75rem' }}>
            <span className="admissions-spatial-kicker">Workflow</span>
            <h2 className="admissions-spatial-heading">Admission Made Simple</h2>
            <p className="admissions-spatial-lead">
              Four simple steps to begin your child&apos;s journey at MPSA.
            </p>
          </div>

          <div className="admissions-spatial-steps-grid">
            {processStepsToShow.map(({ num, title, description, footer, Icon }) => (
              <div className="admissions-spatial-step-card" key={num}>
                <div>
                  <div className="admissions-spatial-step-top">
                    <span className="admissions-spatial-step-icon">
                      <Icon size={22} />
                    </span>
                    <span className="admissions-spatial-step-num">{num}</span>
                  </div>
                  <h3
                    style={{
                      margin: '0 0 0.5rem',
                      fontSize: '1.125rem',
                      fontWeight: 600,
                      color: '#dfe2eb'
                    }}
                  >
                    {title}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.6, color: '#d0c5af' }}>
                    {description}
                  </p>
                </div>

                <div className="admissions-spatial-step-foot">{footer}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: DOCUMENT CHECKLIST (Documents Required) */}
      <section className="admissions-spatial-section">
        <div className="admissions-spatial-container">
          <div className="admissions-spatial-docs-grid">
            <div className="admissions-spatial-docs-visual">
              <img
                src={campusImageUrl}
                alt="Maharana Pratap Science Academy Campus Library and Registrar Desk"
                className="admissions-spatial-docs-img"
                onError={handleImageError}
              />
              <div className="admissions-spatial-docs-scrim" aria-hidden="true" />
              <div className="admissions-spatial-docs-help">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#f2ca50',
                    marginBottom: '0.25rem'
                  }}
                >
                  <HelpCircle size={18} />
                  <span style={{ fontSize: '1rem', fontWeight: 600, color: '#dfe2eb' }}>
                    Need assistance?
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.5, color: '#d0c5af' }}>
                  Our registrar desk can photocopy and assist with attestation on campus during
                  morning hours.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <span className="admissions-spatial-kicker">Preparation</span>
                <h2 className="admissions-spatial-heading">Documents Required</h2>
                <p className="admissions-spatial-lead">
                  Keep these documents ready to make the admission process smoother.
                </p>
              </div>

              <div className="admissions-spatial-checklist-grid">
                {documentsToShow.map(({ title, subtitle }) => (
                  <div className="admissions-spatial-check-card" key={title}>
                    <div className="admissions-spatial-check-badge">
                      <Check size={15} />
                    </div>
                    <div>
                      <h4
                        style={{
                          margin: '0 0 0.15rem',
                          fontSize: '0.94rem',
                          fontWeight: 600,
                          color: '#dfe2eb'
                        }}
                      >
                        {title}
                      </h4>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: '#d0c5af' }}>{subtitle}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="admissions-spatial-note-box">
                <Info size={18} color="#ecca89" style={{ flexShrink: 0 }} />
                <p style={{ margin: 0 }}>
                  <strong style={{ color: '#dfe2eb', fontWeight: 600 }}>Note:</strong>{' '}
                  {admissionsData?.eligibilityNotes ||
                    'Original documents may be required for verification during in-person interaction.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: ADMISSION ENQUIRY FORM */}
      <section className="admissions-spatial-section admissions-spatial-section--lowest" id="enquiry-form">
        <div className="admissions-spatial-container">
          <div style={{ maxWidth: '720px', marginBottom: '2.5rem' }}>
            <span className="admissions-spatial-kicker">Direct Application</span>
            <h2 className="admissions-spatial-heading">Admission Enquiry</h2>
            <p className="admissions-spatial-lead">
              Share a few details and our school team will assist you with every step of the
              enrollment process.
            </p>
          </div>

          <div className="admissions-spatial-form-grid">
            <div className="admissions-spatial-form-card">
              {isSubmitted ? (
                <div className="admissions-spatial-success-card">
                  <CheckCircle2 size={40} color="#f2ca50" />
                  <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#dfe2eb' }}>
                    Enquiry Received Successfully!
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      maxWidth: '460px',
                      fontSize: '0.9rem',
                      lineHeight: 1.6,
                      color: '#d0c5af'
                    }}
                  >
                    Thank you for trusting MPSA. Our admissions team has registered your interest
                    and will reach out shortly.
                  </p>
                  <button
                    type="button"
                    className="admissions-spatial-btn-glass"
                    style={{ marginTop: '0.5rem', cursor: 'pointer' }}
                    onClick={() => setIsSubmitted(false)}
                  >
                    <RotateCcw size={15} />
                    <span>Submit Another Enquiry</span>
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
                >
                  <div className="admissions-spatial-form-row2">
                    <div>
                      <label htmlFor="studentName" className="admissions-spatial-field-label">
                        Student&apos;s Full Name <span style={{ color: '#f2ca50' }}>*</span>
                      </label>
                      <input
                        id="studentName"
                        name="studentName"
                        type="text"
                        required
                        className="admissions-spatial-input"
                        placeholder="e.g. Aryan Pratap Singh"
                        value={formData.studentName}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label htmlFor="parentName" className="admissions-spatial-field-label">
                        Parent / Guardian Name <span style={{ color: '#f2ca50' }}>*</span>
                      </label>
                      <input
                        id="parentName"
                        name="parentName"
                        type="text"
                        required
                        className="admissions-spatial-input"
                        placeholder="e.g. Dr. Rajesh Singh"
                        value={formData.parentName}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="admissions-spatial-form-row2">
                    <div>
                      <label htmlFor="phone" className="admissions-spatial-field-label">
                        Contact Number <span style={{ color: '#f2ca50' }}>*</span>
                      </label>
                      <div style={{ position: 'relative' }}>
                        <span
                          style={{
                            position: 'absolute',
                            left: '1rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            color: '#d0c5af',
                            pointerEvents: 'none'
                          }}
                        >
                          +91
                        </span>
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          required
                          maxLength={10}
                          pattern="[0-9]{10}"
                          className="admissions-spatial-input admissions-spatial-input--tel"
                          placeholder="9876543210"
                          value={formData.phone}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="classApplying" className="admissions-spatial-field-label">
                        Class Applying For <span style={{ color: '#f2ca50' }}>*</span>
                      </label>
                      <div style={{ position: 'relative' }}>
                        <select
                          id="classApplying"
                          name="classApplying"
                          required
                          className="admissions-spatial-select"
                          value={formData.classApplying}
                          onChange={handleChange}
                        >
                          <option value="" disabled>
                            Select class level...
                          </option>
                          {CLASS_OPTIONS.map((cls) => (
                            <option value={cls} key={cls}>
                              {cls}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={18}
                          color="#99907c"
                          style={{
                            position: 'absolute',
                            right: '1rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            pointerEvents: 'none'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="email" className="admissions-spatial-field-label">
                      Email Address{' '}
                      <span style={{ color: '#99907c', fontSize: '0.72rem', fontWeight: 400 }}>
                        (Optional)
                      </span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      className="admissions-spatial-input"
                      placeholder="parent@domain.com"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="admissions-spatial-field-label">
                      Message / Specific Questions{' '}
                      <span style={{ color: '#99907c', fontSize: '0.72rem', fontWeight: 400 }}>
                        (Optional)
                      </span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={3}
                      className="admissions-spatial-textarea"
                      placeholder="Mention any queries regarding curriculum, transport, boarding, or fee structure..."
                      value={formData.message}
                      onChange={handleChange}
                    />
                  </div>

                  <div style={{ paddingTop: '0.25rem' }}>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="admissions-spatial-submit-btn"
                    >
                      <span>{submitting ? 'Transmitting...' : 'Submit Enquiry'}</span>
                      <ArrowRight size={18} />
                    </button>
                    <p
                      style={{
                        margin: '0.75rem 0 0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        fontSize: '0.72rem',
                        color: '#d0c5af',
                        textAlign: 'center'
                      }}
                    >
                      <Lock size={14} color="#f2ca50" />
                      <span>No spam. Our admissions counselor will call you within 24 hours.</span>
                    </p>
                  </div>
                </form>
              )}
            </div>

            <div className="admissions-spatial-office-stack">
              <div className="admissions-spatial-campus-mini">
                <img
                  src={campusImageUrl}
                  alt="Maharana Pratap Science Academy Main Academic Campus Jalaun"
                  onError={handleImageError}
                />
                <div className="admissions-spatial-hero-scrim" aria-hidden="true" />
                <div
                  style={{
                    position: 'absolute',
                    left: '1rem',
                    right: '1rem',
                    bottom: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#dfe2eb' }}>
                    Main Academic Campus
                  </span>
                  <span
                    style={{
                      padding: '0.25rem 0.65rem',
                      borderRadius: '9999px',
                      background: 'rgba(242, 202, 80, 0.2)',
                      color: '#f2ca50',
                      fontSize: '0.6875rem',
                      fontWeight: 700
                    }}
                  >
                    Jalaun Core
                  </span>
                </div>
              </div>

              <div className="admissions-spatial-office-card">
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600, color: '#dfe2eb' }}>
                  Admissions Office Details
                </h3>

                <div className="admissions-spatial-office-item">
                  <div className="admissions-spatial-office-icon">
                    <Clock size={16} />
                  </div>
                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: '#99907c'
                      }}
                    >
                      Office Hours
                    </span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 500, color: '#dfe2eb' }}>
                      Monday – Saturday, 08:30 AM – 03:30 PM
                    </span>
                  </div>
                </div>

                <div className="admissions-spatial-office-item">
                  <div className="admissions-spatial-office-icon">
                    <PhoneCall size={16} />
                  </div>
                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: '#99907c'
                      }}
                    >
                      Help Desk Phone &amp; Email
                    </span>
                    <a
                      href={cleanPhoneHref}
                      style={{
                        display: 'block',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: '#dfe2eb',
                        textDecoration: 'none'
                      }}
                    >
                      {schoolPhone}
                    </a>
                    <a
                      href={`mailto:${schoolEmail}`}
                      style={{
                        display: 'block',
                        fontSize: '0.8125rem',
                        color: '#ecca89',
                        textDecoration: 'none'
                      }}
                    >
                      {schoolEmail}
                    </a>
                  </div>
                </div>

                <div className="admissions-spatial-office-item">
                  <div className="admissions-spatial-office-icon">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: '#99907c'
                      }}
                    >
                      Campus Location
                    </span>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: '#dfe2eb' }}>
                      {schoolAddress}
                    </p>
                  </div>
                </div>

                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="admissions-spatial-directions-btn"
                >
                  <Compass size={16} color="#ecca89" />
                  <span>Get Directions to Campus</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: FREQUENTLY ASKED QUESTIONS */}
      <section className="admissions-spatial-section">
        <div className="admissions-spatial-container">
          <div className="admissions-spatial-faq-wrap">
            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
              <span className="admissions-spatial-kicker">Inquiries &amp; Answers</span>
              <h2 className="admissions-spatial-heading">Parents&apos; Questions</h2>
              <p className="admissions-spatial-lead">
                Common questions about enrollment, eligibility, and facilities.
              </p>
            </div>

            <div className="admissions-spatial-faq-list">
              {faqsList.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={faq.question || idx}
                    className={`admissions-spatial-faq-item ${
                      isOpen ? 'admissions-spatial-faq-item--open' : ''
                    }`}
                  >
                    <button
                      type="button"
                      className="admissions-spatial-faq-btn"
                      aria-expanded={isOpen}
                      onClick={() => toggleFaq(idx)}
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        size={20}
                        color="#f2ca50"
                        style={{
                          flexShrink: 0,
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.25s ease'
                        }}
                      />
                    </button>
                    {isOpen && <div className="admissions-spatial-faq-answer">{faq.answer}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: FINAL CALL TO ACTION */}
      <section className="admissions-spatial-section" style={{ paddingTop: '1rem' }}>
        <div className="admissions-spatial-container">
          <div className="admissions-spatial-cta-card">
            <div className="admissions-spatial-cta-glow" aria-hidden="true" />
            <div style={{ position: 'relative', zIndex: 1, maxWidth: '680px' }}>
              <span className="admissions-spatial-kicker">Begin Today</span>
              <h2
                style={{
                  margin: '0 0 0.75rem',
                  fontSize: 'clamp(1.85rem, 4vw, 3rem)',
                  fontWeight: 700,
                  lineHeight: 1.15,
                  color: '#dfe2eb'
                }}
              >
                Let&apos;s Build Their Future Together.
              </h2>
              <p className="admissions-spatial-lead" style={{ marginBottom: '1.5rem' }}>
                Have questions about admission? Our team is here to help you navigate every academic
                opportunity with warmth and clarity.
              </p>
              <div className="admissions-spatial-cta-row">
                <a href="#enquiry-form" className="admissions-spatial-btn-gold">
                  <span>Apply for Admission</span>
                  <ArrowRight size={16} />
                </a>
                <a href={cleanPhoneHref} className="admissions-spatial-btn-glass">
                  <Phone size={16} color="#ecca89" />
                  <span>Contact Us</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
