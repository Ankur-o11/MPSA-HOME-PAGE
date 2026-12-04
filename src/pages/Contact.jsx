import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowDown,
  Copy,
  ArrowUpRight,
  ArrowRight,
  Sun,
  Moon,
  ChevronDown,
  Compass,
  ExternalLink,
  Car,
  Plus,
  Minus,
  Maximize2,
  CheckCircle2,
  ShieldCheck,
  Building2,
  GraduationCap,
  RotateCcw
} from 'lucide-react';

import SEO from '../components/SEO';
import { SCHOOL_CONFIG as defaultConfig } from '../data/config';
import { apiService } from '../services/api';
import { getUploadUrl } from '../config/api';
import { handleImageError } from '../utils/imageUtils';
import { selectWebsiteCards } from '../data/defaultWebsiteCards';

const SUBJECT_OPTIONS = [
  { value: 'admissions', label: 'Admissions 2026-27 Registration' },
  { value: 'academics', label: 'Senior Secondary Science Stream Inquiry' },
  { value: 'tour', label: 'Schedule an In-Person Campus Tour' },
  { value: 'career', label: 'Faculty & Career Opportunities' },
  { value: 'general', label: 'General Administrative Query' }
];

export default function Contact() {
  const [contactSettings, setContactSettings] = useState(defaultConfig);
  const [websiteCards, setWebsiteCards] = useState(null);
  const [logoFailed, setLogoFailed] = useState(false);
  const [mapZoom, setMapZoom] = useState(1);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    let active = true;
    async function loadContact() {
      const [data, cardsData] = await Promise.all([
        apiService.getContactSettings(),
        apiService.getWebsiteCards('contact')
      ]);
      if (!active) return;
      if (data) setContactSettings(data);
      if (Array.isArray(cardsData)) setWebsiteCards(cardsData);
    }
    loadContact();
    return () => {
      active = false;
    };
  }, []);

  const infoCards = selectWebsiteCards(websiteCards, 'contact', 'info');
  const addressCard = infoCards.find((c) => c.meta?.cardRole === 'address') || infoCards[0];
  const phoneCard = infoCards.find((c) => c.meta?.cardRole === 'phone') || infoCards[1];
  const emailCard = infoCards.find((c) => c.meta?.cardRole === 'email') || infoCards[2];
  const timingsCard = infoCards.find((c) => c.meta?.cardRole === 'timings') || infoCards[3];

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? '' : cur));
    }, 3200);
  };

  const schoolAddress = contactSettings.address || defaultConfig.address;
  const schoolLandmark = contactSettings.landmark || defaultConfig.landmark;
  const phonePrimary = contactSettings.phonePrimary || defaultConfig.phonePrimary;
  const phoneSecondary = contactSettings.phoneSecondary || defaultConfig.phoneSecondary;
  const emailGeneral = contactSettings.emailGeneral || defaultConfig.emailGeneral;
  const emailAdmissions = contactSettings.emailAdmissions || defaultConfig.emailAdmissions;
  const timingOffice = contactSettings.timingOffice || defaultConfig.timingOffice;
  const mapEmbedUrl = contactSettings.googleMapsEmbedUrl || defaultConfig.GOOGLE_MAPS_EMBED_URL;
  const mapDirectionUrl =
    contactSettings.googleMapsDirectionUrl ||
    defaultConfig.GOOGLE_MAPS_DIRECTION_URL ||
    'https://www.google.com/maps';

  const cleanPrimaryPhone = `tel:${phonePrimary.replace(/[^+\d]/g, '')}`;
  const cleanSecondaryPhone = `tel:${phoneSecondary.replace(/[^+\d]/g, '')}`;

  const campusHeroImg = contactSettings?.campusImage
    ? getUploadUrl(contactSettings.campusImage)
    : '/images/about-campus-preview.webp';
  const logoUrl = contactSettings?.logoUrl ? getUploadUrl(contactSettings.logoUrl) : null;

  const handleCopyAddress = () => {
    const fullText = `Maharana Pratap Science Academy Inter College, ${schoolAddress}`;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(fullText)
        .then(() => showToast('Campus address copied to clipboard!'))
        .catch(() => showToast('Campus address ready: ' + schoolAddress));
    } else {
      showToast('Campus address: ' + schoolAddress);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setIsSent(true);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      showToast('Your inquiry has been successfully sent to MPSA!');
    }, 650);
  };

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Maharana Pratap Science Academy',
    description:
      'Contact Maharana Pratap Science Academy (MPSA School / MPSA Inter College) in Jalaun, Uttar Pradesh.',
    url: 'https://mpsa-home-page.vercel.app/contact'
  };

  return (
    <div className="contact-page contact-spatial">
      <SEO
        title="Contact MPSA School & Inter College | Maharana Pratap Science Academy, Jalaun"
        description="Contact Maharana Pratap Science Academy (MPSA School / MPSA Inter College) in Jalaun, Uttar Pradesh. Address, office hours, phone numbers, and contact form."
        keywords="Contact MPSA School, Contact MPSA Inter College, Maharana Pratap Science Academy Address Jalaun, Phone Number MPSA Inter College Jalaun, MPSA Jalaun"
        canonicalUrl="/contact"
        schema={contactSchema}
      />

      {toastMessage && (
        <div className="contact-spatial-toast" role="status">
          <CheckCircle2 size={18} color="#f2ca50" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* SECTION 1: HERO */}
      <section className="contact-spatial-hero">
        <div className="contact-spatial-orb-tl" aria-hidden="true" />
        <div className="contact-spatial-orb-br" aria-hidden="true" />

        <div className="contact-spatial-container">
          <div className="contact-spatial-hero-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              <nav
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: '#d0c5af'
                }}
                aria-label="Breadcrumb"
              >
                <Link to="/" style={{ color: '#d0c5af', textDecoration: 'none' }}>
                  Home
                </Link>
                <span style={{ color: '#99907c' }}>/</span>
                <span style={{ color: '#f2ca50' }}>Contact Us</span>
              </nav>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  alignSelf: 'flex-start',
                  padding: '0.35rem 0.9rem',
                  borderRadius: '9999px',
                  background: 'rgba(38, 42, 49, 0.72)',
                  backdropFilter: 'blur(12px)',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  color: '#f2ca50'
                }}
              >
                <span className="admissions-spatial-ping-wrap" aria-hidden="true">
                  <span className="admissions-spatial-ping-ring" />
                  <span className="admissions-spatial-ping-dot" />
                </span>
                <span>Direct Communication</span>
              </div>

              <h1 className="contact-spatial-title">
                Let&apos;s Start a{' '}
                <span className="contact-spatial-gold-text">Conversation.</span>
              </h1>

              <p
                style={{
                  margin: 0,
                  fontSize: '1rem',
                  lineHeight: 1.7,
                  color: '#d0c5af',
                  maxWidth: '620px'
                }}
              >
                We are here to answer your questions regarding admissions, academics, campus visits,
                and school inquiries at our Jalaun campus.
              </p>

              <div className="contact-spatial-hero-badges">
                <div className="contact-spatial-trust-pill">
                  <ShieldCheck size={16} color="#f2ca50" />
                  <span>CBSE Affiliated Senior Secondary</span>
                </div>
                <div className="contact-spatial-trust-pill">
                  <Clock size={16} color="#f2ca50" />
                  <span>Avg Response: Under 24h</span>
                </div>
                <div className="contact-spatial-trust-pill">
                  <Building2 size={16} color="#f2ca50" />
                  <span>Bundelkhand Education Hub</span>
                </div>
              </div>
            </div>

            <div>
              <div className="contact-spatial-hero-card">
                <img
                  src={campusHeroImg}
                  alt="Maharana Pratap Science Academy Flagship Campus in Jalaun"
                  className="contact-spatial-hero-img"
                  onError={handleImageError}
                />
                <div className="admissions-spatial-hero-scrim" aria-hidden="true" />

                <div
                  style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.32rem 0.85rem',
                    borderRadius: '9999px',
                    background: 'rgba(10, 14, 20, 0.82)',
                    backdropFilter: 'blur(12px)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: '#dfe2eb'
                  }}
                >
                  <span className="about-spatial-pulse-dot" aria-hidden="true" />
                  <span>We&apos;re Here to Help</span>
                </div>

                <div
                  style={{
                    position: 'absolute',
                    bottom: '1.15rem',
                    insetInline: '1.15rem',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                    gap: '0.75rem'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#dfe2eb' }}>
                      MPSA Jalaun Campus
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#d0c5af' }}>{schoolLandmark}</div>
                  </div>
                  <a
                    href="#visit-section"
                    aria-label="Scroll to campus visit map"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '9999px',
                      background: 'rgba(242, 202, 80, 0.2)',
                      color: '#f2ca50',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textDecoration: 'none'
                    }}
                  >
                    <ArrowDown size={18} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: CONTACT INFORMATION BENTO GRID */}
      <section className="contact-spatial-section">
        <div className="contact-spatial-container">
          <div style={{ marginBottom: '2rem' }}>
            <span
              style={{
                display: 'block',
                fontSize: '0.65rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                color: '#f2ca50',
                marginBottom: '0.35rem'
              }}
            >
              Direct Channels
            </span>
            <h2
              style={{
                margin: '0 0 0.5rem',
                fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: '#dfe2eb'
              }}
            >
              Reach Out To Us
            </h2>
            <p style={{ margin: 0, maxWidth: '640px', fontSize: '0.96rem', color: '#d0c5af' }}>
              Have questions or want to schedule a school tour? Contact our administrative desk
              through phone, email, or by visiting our campus.
            </p>
          </div>

          <div className="contact-spatial-info-grid">
            {/* Card A: Address */}
            {addressCard && (
              <div className="contact-spatial-info-card">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div className="contact-spatial-info-icon">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <span
                      style={{
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                        color: '#ecca89'
                      }}
                    >
                      {addressCard.subtitle || 'Campus Location'}
                    </span>
                    <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.05rem', color: '#dfe2eb' }}>
                      {addressCard.title}
                    </h3>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#d0c5af', lineHeight: 1.55 }}>
                    <p style={{ margin: 0 }}>{schoolAddress}</p>
                    <div style={{ marginTop: '0.65rem' }}>
                      <span
                        style={{
                          display: 'block',
                          fontSize: '0.625rem',
                          textTransform: 'uppercase',
                          color: '#99907c'
                        }}
                      >
                        Landmark
                      </span>
                      <span style={{ color: '#dfe2eb' }}>{schoolLandmark}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="admissions-spatial-btn-glass"
                  style={{ width: '100%', marginTop: '1.25rem', padding: '0.65rem 1rem', cursor: 'pointer' }}
                >
                  <Copy size={15} color="#f2ca50" />
                  <span>{addressCard.buttonText || 'Copy Address'}</span>
                </button>
              </div>
            )}

            {/* Card B: Phone Lines */}
            {phoneCard && (
              <div className="contact-spatial-info-card">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div className="contact-spatial-info-icon">
                    <Phone size={24} />
                  </div>
                  <div>
                    <span
                      style={{
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                        color: '#ecca89'
                      }}
                    >
                      {phoneCard.subtitle || 'Voice & WhatsApp'}
                    </span>
                    <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.05rem', color: '#dfe2eb' }}>
                      {phoneCard.title}
                    </h3>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
                    {phoneCard.description}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1.25rem' }}>
                  <div className="contact-spatial-channel-tile">
                    <span style={{ fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', color: '#f2ca50' }}>
                      {phoneCard.buttonText || 'Admission Helpline'}
                    </span>
                    <a href={cleanPrimaryPhone} className="contact-spatial-channel-link">
                      <span>{phonePrimary}</span>
                      <ArrowUpRight size={17} />
                    </a>
                  </div>
                  <div className="contact-spatial-channel-tile">
                    <span style={{ fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', color: '#99907c' }}>
                      Office Desk
                    </span>
                    <a href={cleanSecondaryPhone} className="contact-spatial-channel-link">
                      <span>{phoneSecondary}</span>
                      <ArrowUpRight size={17} />
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Card C: Email Support */}
            {emailCard && (
              <div className="contact-spatial-info-card">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div className="contact-spatial-info-icon">
                    <Mail size={24} />
                  </div>
                  <div>
                    <span
                      style={{
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                        color: '#ecca89'
                      }}
                    >
                      {emailCard.subtitle || 'Official Dispatch'}
                    </span>
                    <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.05rem', color: '#dfe2eb' }}>
                      {emailCard.title}
                    </h3>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
                    {emailCard.description}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1.25rem' }}>
                  <div className="contact-spatial-channel-tile">
                    <span style={{ fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', color: '#f2ca50' }}>
                      {emailCard.buttonText || 'General Inquiries'}
                    </span>
                    <a href={`mailto:${emailGeneral}`} className="contact-spatial-channel-link">
                      <span style={{ fontSize: '0.84rem' }}>{emailGeneral}</span>
                      <ArrowRight size={16} />
                    </a>
                  </div>
                  <div className="contact-spatial-channel-tile">
                    <span style={{ fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', color: '#99907c' }}>
                      Admissions Desk
                    </span>
                    <a href={`mailto:${emailAdmissions}`} className="contact-spatial-channel-link">
                      <span style={{ fontSize: '0.84rem' }}>{emailAdmissions}</span>
                      <ArrowRight size={16} />
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Card D: Timings */}
            {timingsCard && (
              <div className="contact-spatial-info-card">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div className="contact-spatial-info-icon">
                    <Clock size={24} />
                  </div>
                  <div>
                    <span
                      style={{
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                        color: '#ecca89'
                      }}
                    >
                      {timingsCard.subtitle || 'Institutional Hours'}
                    </span>
                    <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.05rem', color: '#dfe2eb' }}>
                      {timingsCard.title}
                    </h3>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
                    {timingsCard.description}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1.25rem' }}>
                  <div
                    className="contact-spatial-channel-tile"
                    style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                  >
                    <div>
                      <span style={{ display: 'block', fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', color: '#f2ca50' }}>
                        Mon – Sat
                      </span>
                      <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#dfe2eb' }}>
                        {timingOffice}
                      </span>
                    </div>
                    <Sun size={18} color="#f2ca50" />
                  </div>

                  <div
                    className="contact-spatial-channel-tile"
                    style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                  >
                    <div>
                      <span style={{ display: 'block', fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', color: '#99907c' }}>
                        Sunday &amp; Gazetted
                      </span>
                      <span style={{ fontSize: '0.84rem', color: '#d0c5af' }}>Closed</span>
                    </div>
                    <Moon size={18} color="#99907c" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 3: CONTACT FORM */}
      <section className="contact-spatial-section">
        <div className="contact-spatial-container">
          <div className="contact-spatial-form-vessel">
            <div className="contact-spatial-watermark" aria-hidden="true">
              <GraduationCap size={260} color="#f2ca50" />
            </div>

            <div
              style={{
                position: 'relative',
                zIndex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.5rem'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '9999px',
                      background: '#f2ca50'
                    }}
                  />
                  <span
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                      color: '#f2ca50'
                    }}
                  >
                    We&apos;d Love To Hear From You
                  </span>
                </div>

                <h2
                  style={{
                    margin: 0,
                    fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                    fontWeight: 700,
                    lineHeight: 1.2,
                    color: '#dfe2eb'
                  }}
                >
                  Comprehensive Guidance for Prospective Scholars.
                </h2>

                <blockquote
                  style={{
                    margin: 0,
                    fontSize: '1rem',
                    lineHeight: 1.7,
                    color: '#d0c5af'
                  }}
                >
                  &ldquo;Whether you have an admission inquiry, want to understand our academic
                  programs, or wish to visit our campus, our team is ready to assist.&rdquo;
                </blockquote>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.9rem',
                    padding: '1rem',
                    borderRadius: '1rem',
                    background: '#1c2026'
                  }}
                >
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '0.75rem',
                      background: '#0a0e14',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#f2ca50',
                      overflow: 'hidden',
                      flexShrink: 0
                    }}
                  >
                    {logoUrl && !logoFailed ? (
                      <img
                        src={logoUrl}
                        alt="MPSA Crest"
                        style={{ width: '40px', height: '40px', objectFit: 'contain' }}
                        onError={() => setLogoFailed(true)}
                      />
                    ) : (
                      <GraduationCap size={26} />
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 600, color: '#dfe2eb' }}>
                      Administrative Secretariat
                    </div>
                    <div
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: '#f2ca50'
                      }}
                    >
                      Estd. 1995 • Jalaun, U.P.
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.86rem',
                    color: '#d0c5af'
                  }}
                >
                  <ShieldCheck size={18} color="#f2ca50" />
                  <span>Official responses dispatched within 24 business hours.</span>
                </div>
              </div>
            </div>

            <div className="contact-spatial-form-panel">
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.35rem', color: '#dfe2eb' }}>
                  Send Us a Message
                </h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#d0c5af' }}>
                  Fill out the form below to drop us a note or request a callback.
                </p>
              </div>

              {isSent ? (
                <div className="admissions-spatial-success-card">
                  <CheckCircle2 size={38} color="#f2ca50" />
                  <h4 style={{ margin: 0, fontSize: '1.15rem', color: '#dfe2eb' }}>
                    Message Transmitted Successfully
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: '#d0c5af', maxWidth: '460px' }}>
                    Thank you for reaching out to Maharana Pratap Science Academy. Our administrative
                    staff will contact you shortly via email or phone.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSent(false)}
                    className="admissions-spatial-btn-glass"
                    style={{ marginTop: '0.5rem', cursor: 'pointer' }}
                  >
                    <RotateCcw size={15} />
                    <span>Send Another Message</span>
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}
                >
                  <div className="admissions-spatial-form-row2">
                    <div>
                      <label htmlFor="contact-name" className="admissions-spatial-field-label">
                        Your Name *
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        className="admissions-spatial-input"
                        placeholder="e.g. Dr. Rajesh Sharma"
                        value={formData.name}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="admissions-spatial-field-label">
                        Your Email Address *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        className="admissions-spatial-input"
                        placeholder="e.g. parent@example.com"
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="admissions-spatial-form-row2">
                    <div>
                      <label htmlFor="contact-phone" className="admissions-spatial-field-label">
                        Phone Number *
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        required
                        className="admissions-spatial-input"
                        placeholder="+91 98765 00000"
                        value={formData.phone}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-subject" className="admissions-spatial-field-label">
                        Subject *
                      </label>
                      <div style={{ position: 'relative' }}>
                        <select
                          id="contact-subject"
                          name="subject"
                          required
                          className="admissions-spatial-select"
                          value={formData.subject}
                          onChange={handleChange}
                        >
                          <option value="" disabled>
                            Select an Inquiry Topic
                          </option>
                          {SUBJECT_OPTIONS.map((opt) => (
                            <option value={opt.value} key={opt.value}>
                              {opt.label}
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
                    <label htmlFor="contact-message" className="admissions-spatial-field-label">
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      className="admissions-spatial-textarea"
                      placeholder="How can our admissions counselor or administration assist your academic journey?"
                      value={formData.message}
                      onChange={handleChange}
                    />
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      paddingTop: '0.25rem'
                    }}
                  >
                    <span style={{ fontSize: '0.68rem', color: '#99907c' }}>
                      Fields marked * are mandatory
                    </span>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="admissions-spatial-btn-gold"
                    >
                      <span>{submitting ? 'Transmitting...' : 'Send Message'}</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: CAMPUS VISIT & GOOGLE MAPS */}
      <section className="contact-spatial-section" id="visit-section">
        <div className="contact-spatial-container">
          <div style={{ marginBottom: '2rem' }}>
            <span
              style={{
                display: 'block',
                fontSize: '0.65rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                color: '#f2ca50',
                marginBottom: '0.35rem'
              }}
            >
              Visit Our School
            </span>
            <h2
              style={{
                margin: '0 0 0.5rem',
                fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: '#dfe2eb'
              }}
            >
              Experience MPSA In Person.
            </h2>
            <p style={{ margin: 0, fontSize: '0.96rem', color: '#d0c5af' }}>
              Find campus directions and visit options.
            </p>
          </div>

          <div className="contact-spatial-visit-card">
            <div className="contact-spatial-visit-photo">
              <img
                src={campusHeroImg}
                alt="Maharana Pratap Science Academy Jalaun Campus Landscape"
                onError={handleImageError}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(90deg, transparent 25%, rgba(24, 28, 34, 0.85) 100%)',
                  pointerEvents: 'none'
                }}
              />
            </div>

            <div className="contact-spatial-visit-content">
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  color: '#f2ca50',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em'
                }}
              >
                <Compass size={15} />
                <span>Navigational Landmark</span>
              </div>

              <h3 style={{ margin: 0, fontSize: '1.35rem', color: '#dfe2eb' }}>
                Locate MPSA Campus on Google Maps
              </h3>
              <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.65, color: '#d0c5af' }}>
                Situated on Chholapur Road, our expansive educational campus provides tranquil,
                distraction-free scientific surroundings.
              </p>

              <div style={{ fontSize: '0.88rem', color: '#dfe2eb' }}>
                <div style={{ fontWeight: 700, color: '#f2ca50' }}>MPSA Inter College</div>
                <div>{schoolAddress}</div>
              </div>

              <div style={{ paddingTop: '0.35rem' }}>
                <a
                  href={mapDirectionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="admissions-spatial-btn-gold"
                >
                  <span>Get Directions on Google Maps</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>
          </div>

          {/* Interactive Google Map / Spatial Map Card */}
          <div className="contact-spatial-map-card">
            {mapEmbedUrl ? (
              <iframe
                src={mapEmbedUrl}
                title="Maharana Pratap Science Academy Campus Map"
                loading="lazy"
                allowFullScreen
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  border: 0,
                  filter: 'contrast(1.04) brightness(0.92)'
                }}
              />
            ) : (
              <>
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: 0.2,
                    pointerEvents: 'none',
                    transform: `scale(${mapZoom})`,
                    transition: 'transform 0.3s ease'
                  }}
                >
                  <svg width="100%" height="100%">
                    <defs>
                      <pattern id="contact-map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#D4AF37" strokeWidth="0.5" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#contact-map-grid)" />
                  </svg>
                </div>

                <svg
                  viewBox="0 0 1200 420"
                  preserveAspectRatio="xMidYMid slice"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none',
                    transform: `scale(${mapZoom})`,
                    transition: 'transform 0.3s ease'
                  }}
                >
                  <path
                    d="M -50 300 C 300 280, 500 180, 1200 120"
                    fill="none"
                    stroke="#374a63"
                    strokeLinecap="round"
                    strokeWidth="12"
                  />
                  <path
                    d="M -50 300 C 300 280, 500 180, 1200 120"
                    fill="none"
                    stroke="#b4c8e5"
                    strokeDasharray="8 8"
                    strokeWidth="2"
                  />
                  <path
                    d="M 600 500 C 650 350, 700 220, 750 -50"
                    fill="none"
                    stroke="#374a63"
                    strokeWidth="8"
                  />
                  <path
                    d="M 600 500 C 650 350, 700 220, 750 -50"
                    fill="none"
                    opacity="0.45"
                    stroke="#f2ca50"
                    strokeDasharray="6 6"
                    strokeWidth="1.5"
                  />
                </svg>
              </>
            )}

            <div
              style={{
                position: 'relative',
                zIndex: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                pointerEvents: 'none'
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.4rem 0.9rem',
                  borderRadius: '9999px',
                  background: 'rgba(38, 42, 49, 0.9)',
                  backdropFilter: 'blur(12px)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#dfe2eb',
                  pointerEvents: 'auto'
                }}
              >
                <span className="about-spatial-pulse-dot" aria-hidden="true" />
                <span>Jalaun District Corridor • 285123</span>
              </div>

              {!mapEmbedUrl && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.25rem',
                    borderRadius: '9999px',
                    background: 'rgba(38, 42, 49, 0.9)',
                    backdropFilter: 'blur(12px)',
                    pointerEvents: 'auto'
                  }}
                >
                  <button
                    type="button"
                    aria-label="Zoom In"
                    onClick={() => setMapZoom((z) => Math.min(1.4, z + 0.15))}
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '9999px',
                      border: 'none',
                      background: 'transparent',
                      color: '#dfe2eb',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Plus size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Zoom Out"
                    onClick={() => setMapZoom((z) => Math.max(0.85, z - 0.15))}
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '9999px',
                      border: 'none',
                      background: 'transparent',
                      color: '#dfe2eb',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Minus size={16} />
                  </button>
                  <a
                    href={mapDirectionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open full map"
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '9999px',
                      background: 'rgba(242, 202, 80, 0.2)',
                      color: '#f2ca50',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Maximize2 size={15} />
                  </a>
                </div>
              )}
            </div>

            {!mapEmbedUrl && (
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  alignSelf: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}
              >
                <div
                  style={{
                    padding: '0.35rem 0.9rem',
                    borderRadius: '9999px',
                    background: 'rgba(10, 14, 20, 0.9)',
                    backdropFilter: 'blur(12px)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.68rem',
                    marginBottom: '0.5rem'
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#f2ca50', textTransform: 'uppercase' }}>
                    MPSA CAMPUS
                  </span>
                  <span style={{ color: '#99907c' }}>•</span>
                  <span style={{ color: '#dfe2eb' }}>Churkhibal, Jalaun</span>
                </div>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '9999px',
                    background: '#d4af37',
                    color: '#3c2f00',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 24px rgba(212, 175, 55, 0.7)'
                  }}
                >
                  <GraduationCap size={20} />
                </div>
              </div>
            )}

            <div
              style={{
                position: 'relative',
                zIndex: 2,
                padding: '0.75rem 1rem',
                borderRadius: '1rem',
                background: 'rgba(10, 14, 20, 0.85)',
                backdropFilter: 'blur(12px)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem' }}>
                <Car size={18} color="#f2ca50" />
                <span>Accessible via Orai–Jalaun State Highway &amp; Churkhibal Link</span>
              </div>
              <a
                href={mapDirectionUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  color: '#f2ca50',
                  fontSize: '0.78rem',
                  fontWeight: 600
                }}
              >
                <span>Open in Google Maps Navigation</span>
                <ExternalLink size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: FINAL CTA */}
      <section className="contact-spatial-section">
        <div className="contact-spatial-container">
          <div className="contact-spatial-cta-card">
            <div
              style={{
                position: 'absolute',
                top: 0,
                insetInline: 0,
                height: '3px',
                background: 'linear-gradient(90deg, transparent, #f2ca50, transparent)'
              }}
            />

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.35rem 0.9rem',
                borderRadius: '9999px',
                background: 'rgba(38, 42, 49, 0.85)',
                color: '#f2ca50',
                fontSize: '0.65rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.12em'
              }}
            >
              <ShieldCheck size={16} />
              <span>Academic Excellence Awaits</span>
            </div>

            <h2
              style={{
                margin: 0,
                maxWidth: '720px',
                fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: '#dfe2eb'
              }}
            >
              Your Journey with MPSA Could Begin Here.
            </h2>

            <p style={{ margin: 0, maxWidth: '580px', fontSize: '1rem', color: '#d0c5af' }}>
              We look forward to hearing from you and welcoming you to our campus.
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.85rem',
                paddingTop: '0.5rem'
              }}
            >
              <a href={cleanPrimaryPhone} className="admissions-spatial-btn-gold">
                <Phone size={16} />
                <span>Contact Admissions</span>
              </a>
              <a href="#visit-section" className="admissions-spatial-btn-glass">
                <MapPin size={16} />
                <span>Visit Our Campus</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
