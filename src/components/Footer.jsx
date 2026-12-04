import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react';
import {
  SCHOOL_CONFIG,
  formatInstagramUrl,
  formatWhatsappUrl,
  sanitizeExternalUrl
} from '../data/config';
import { apiService, subscribeContactSettings } from '../services/api';
import SchoolLogo from './SchoolLogo';

export default function Footer() {
  const [contactSettings, setContactSettings] = useState(SCHOOL_CONFIG);

  useEffect(() => {
    const unsub = subscribeContactSettings((data) => {
      if (data) setContactSettings(data);
    });
    apiService.getContactSettings().then((data) => {
      if (data) setContactSettings(data);
    });
    return unsub;
  }, []);

  const address = contactSettings.address || SCHOOL_CONFIG.address;
  const phonePrimary = contactSettings.phonePrimary || SCHOOL_CONFIG.phonePrimary;
  const cleanPhoneHref = `tel:${String(phonePrimary).replace(/[^\d+]/g, '')}`;
  const emailGeneral = contactSettings.emailGeneral || SCHOOL_CONFIG.emailGeneral;
  const socialLinks = contactSettings.socialLinks || SCHOOL_CONFIG.socialLinks;

  const facebookHref =
    contactSettings.facebookEnabled !== false
      ? sanitizeExternalUrl(contactSettings.facebookUrl ?? socialLinks?.facebook ?? '')
      : '';
  const instagramHref =
    contactSettings.instagramEnabled !== false
      ? formatInstagramUrl(contactSettings.instagramUrl ?? socialLinks?.instagram ?? '')
      : '';
  const youtubeHref =
    contactSettings.youtubeEnabled !== false
      ? sanitizeExternalUrl(contactSettings.youtubeUrl ?? socialLinks?.youtube ?? '')
      : '';
  const whatsappHref =
    contactSettings.whatsappEnabled !== false
      ? formatWhatsappUrl(contactSettings.whatsappNumber || '')
      : '';

  const footerDescription =
    contactSettings.footerDescription ||
    SCHOOL_CONFIG.footerDescription ||
    'Excellence in science education, disciplined character, and calm mentorship in Jalaun, Uttar Pradesh.';
  const footerCopyright =
    contactSettings.footerCopyright || 'Maharana Pratap Science Academy. All Rights Reserved.';

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid footer-minimal-grid">
          {/* Column 1: School Identity */}
          <div className="footer-col">
            <div className="footer-brand-logo">
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: '1.5px solid rgba(212, 175, 55, 0.72)',
                  padding: '2px',
                  overflow: 'hidden',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#0b0f16'
                }}
              >
                <SchoolLogo logoUrl={contactSettings.logoUrl} size={28} />
              </div>
              <h3 className="footer-brand-title">
                {contactSettings.schoolFullName || (
                  <>
                    MAHARANA PRATAP
                    <br />
                    <span>SCIENCE ACADEMY</span>
                  </>
                )}
              </h3>
            </div>
            <p className="footer-desc">{footerDescription}</p>
            <div className="footer-social-links">
              {facebookHref && (
                <a
                  href={facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="Facebook"
                  title="Facebook"
                >
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
                  </svg>
                </a>
              )}
              {instagramHref && (
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="Instagram"
                  title="Instagram"
                >
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
              )}
              {youtubeHref && (
                <a
                  href={youtubeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="YouTube"
                  title="YouTube"
                >
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              )}
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="WhatsApp"
                  title="WhatsApp"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="footer-col">
            <h4 className="footer-column-title">Explore</h4>
            <ul className="footer-links-list">
              <li className="footer-link-item"><Link to="/">Home</Link></li>
              <li className="footer-link-item"><Link to="/about">About MPSA</Link></li>
              <li className="footer-link-item"><Link to="/academics">Academics</Link></li>
              <li className="footer-link-item"><Link to="/admissions">Admissions</Link></li>
              <li className="footer-link-item"><Link to="/facilities">Campus Life</Link></li>
              <li className="footer-link-item"><Link to="/achievements">Achievements</Link></li>
            </ul>
          </div>

          {/* Column 3: Community & Leadership */}
          <div className="footer-col">
            <h4 className="footer-column-title">Academy</h4>
            <ul className="footer-links-list">
              <li className="footer-link-item"><Link to="/founder">Founder</Link></li>
              <li className="footer-link-item"><Link to="/director">Director / Manager</Link></li>
              <li className="footer-link-item"><Link to="/principal-message">Principal&apos;s Message</Link></li>
              <li className="footer-link-item"><Link to="/faculty">Faculty</Link></li>
              <li className="footer-link-item"><Link to="/gallery">Gallery</Link></li>
              <li className="footer-link-item"><Link to="/photo-reveal">Photo Reveal</Link></li>
              <li className="footer-link-item"><Link to="/notices">Notices &amp; Events</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="footer-col">
            <h4 className="footer-column-title">Contact</h4>
            <div className="footer-contact-list">
              <div className="footer-contact-item">
                <MapPin size={17} aria-hidden="true" />
                <span>{address}</span>
              </div>
              <div className="footer-contact-item">
                <Phone size={17} aria-hidden="true" />
                <a href={cleanPhoneHref}>{phonePrimary}</a>
              </div>
              <div className="footer-contact-item">
                <Mail size={17} aria-hidden="true" />
                <a href={`mailto:${emailGeneral}`}>{emailGeneral}</a>
              </div>
              {whatsappHref && (
                <div className="footer-contact-item">
                  <MessageCircle size={17} aria-hidden="true" />
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                    WhatsApp Admissions
                  </a>
                </div>
              )}
              <div className="footer-link-item" style={{ marginTop: '0.25rem' }}>
                <Link to="/contact" style={{ color: '#E2E8F0', fontWeight: 600 }}>Contact Page →</Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom-bar">
        <div className="container footer-bottom-content">
          <p>© {new Date().getFullYear()} {footerCopyright}</p>
          <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '0.65rem' }}>
            <Link to="/privacy-policy" style={{ color: '#94A3B8', padding: '0.25rem 0' }}>Privacy Policy</Link>
            <span style={{ color: 'rgba(148, 163, 184, 0.45)' }} aria-hidden="true">|</span>
            <Link to="/admin/login" style={{ color: '#94A3B8', padding: '0.25rem 0' }}>Admin Login</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
