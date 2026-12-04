import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Phone,
  Mail,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';
import { SCHOOL_CONFIG, formatInstagramUrl, sanitizeExternalUrl } from '../data/config';
import { apiService, subscribeContactSettings } from '../services/api';
import SchoolLogo from './SchoolLogo';

const NAV_LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'About', to: '/about' },
  { label: 'Academics', to: '/academics' },
  { label: 'Admissions', to: '/admissions' },
  { label: 'Campus Life', to: '/facilities', aliases: ['/campus-life'] },
  { label: 'Achievements', to: '/achievements', aliases: ['/results'] },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Notices', to: '/notices' },
  { label: 'Contact', to: '/contact' }
];

function splitBrandLines(rawFullName, rawShortName) {
  const full = String(rawFullName || SCHOOL_CONFIG.fullName).trim();
  const shortLabel = String(rawShortName || SCHOOL_CONFIG.shortName).trim().toUpperCase();

  let mainBody = full;
  let collegeType = '';

  const suffixMatch = full.match(/^(.*?)\s+(INTER COLLEGE)$/i);
  if (suffixMatch) {
    mainBody = suffixMatch[1].trim();
    collegeType = suffixMatch[2].trim().toUpperCase();
  }

  let line1 = mainBody.toUpperCase();
  let line2 = '';

  const academyMatch = mainBody.match(/^(.*?)\s+(SCIENCE ACADEMY)$/i);
  if (academyMatch) {
    line1 = academyMatch[1].trim().toUpperCase();
    line2 = academyMatch[2].trim().toUpperCase();
  }

  const line3Parts = [];
  if (collegeType) line3Parts.push(collegeType);
  if (shortLabel) line3Parts.push(shortLabel);

  return {
    line1,
    line2,
    line3: line3Parts.join(' · ')
  };
}

export default function Navbar() {
  const { pathname } = useLocation();
  const [drawerPath, setDrawerPath] = useState(null);
  const isMobileOpen = drawerPath === pathname;
  const [isScrolled, setIsScrolled] = useState(false);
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

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isMobileOpen) {
      document.body.style.overflow = '';
      return undefined;
    }

    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerPath(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileOpen]);

  const phonePrimary = contactSettings.phonePrimary || SCHOOL_CONFIG.phonePrimary;
  const phoneHref = `tel:${String(phonePrimary).replace(/[^\d+]/g, '')}`;
  const emailGeneral = contactSettings.emailGeneral || SCHOOL_CONFIG.emailGeneral;
  const socialLinks = contactSettings.socialLinks || SCHOOL_CONFIG.socialLinks;
  const facebookUrl =
    contactSettings.facebookEnabled !== false
      ? sanitizeExternalUrl(contactSettings.facebookUrl ?? socialLinks?.facebook ?? '')
      : '';
  const instagramUrl =
    contactSettings.instagramEnabled !== false
      ? formatInstagramUrl(contactSettings.instagramUrl ?? socialLinks?.instagram ?? '')
      : '';
  const youtubeUrl =
    contactSettings.youtubeEnabled !== false
      ? sanitizeExternalUrl(contactSettings.youtubeUrl ?? socialLinks?.youtube ?? '')
      : '';

  const { line1, line2, line3 } = splitBrandLines(
    contactSettings.schoolFullName || SCHOOL_CONFIG.fullName,
    contactSettings.schoolShortName || SCHOOL_CONFIG.shortName
  );

  const closeMobileMenu = () => setDrawerPath(null);
  const toggleMobileMenu = () =>
    setDrawerPath((prev) => (prev === pathname ? null : pathname));

  const renderBrandBlock = (onClickHandler) => (
    <Link to="/" className="mpsa-brand-link" onClick={onClickHandler}>
      <div className="mpsa-brand-emblem">
        <SchoolLogo logoUrl={contactSettings.logoUrl} size={23} />
      </div>
      <div className="mpsa-brand-text">
        <span className="mpsa-brand-line1">{line1}</span>
        {line2 && <span className="mpsa-brand-line2">{line2}</span>}
        {line3 && <span className="mpsa-brand-line3">{line3}</span>}
      </div>
    </Link>
  );

  const isRouteActive = (item, routerIsActive) => {
    if (routerIsActive) return true;
    if (Array.isArray(item.aliases)) {
      return item.aliases.some((alias) => pathname === alias);
    }
    return false;
  };

  const renderSocialIcons = () => (
    <div className="mpsa-top-socials">
      {facebookUrl && (
        <a
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mpsa-social-icon-link"
          aria-label="MPSA Facebook"
          title="Facebook"
        >
          <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
          </svg>
        </a>
      )}
      {instagramUrl && (
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mpsa-social-icon-link"
          aria-label="MPSA Instagram"
          title="Instagram"
        >
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
          </svg>
        </a>
      )}
      {youtubeUrl && (
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mpsa-social-icon-link"
          aria-label="MPSA YouTube"
          title="YouTube"
        >
          <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
        </a>
      )}
    </div>
  );

  return (
    <>
      <div className="mpsa-top-bar" role="region" aria-label="Contact information and social media">
        <div className="mpsa-header-container mpsa-top-bar-inner">
          <div className="mpsa-top-contact-list">
            <a href={phoneHref} className="mpsa-top-link">
              <Phone size={13} aria-hidden="true" />
              <span>{phonePrimary}</span>
            </a>
            <span className="mpsa-top-divider" aria-hidden="true" />
            <a href={`mailto:${emailGeneral}`} className="mpsa-top-link mpsa-top-link--email">
              <Mail size={13} aria-hidden="true" />
              <span>{emailGeneral}</span>
            </a>
          </div>
          {renderSocialIcons()}
        </div>
      </div>

      <header className={`mpsa-navbar ${isScrolled ? 'is-scrolled' : ''}`}>
        <div className="mpsa-header-container mpsa-navbar-inner">
          {renderBrandBlock(closeMobileMenu)}

          <nav className="mpsa-nav" aria-label="Main Navigation">
            <ul className="mpsa-nav-list">
              {NAV_LINKS.map((item) => (
                <li key={item.to} className="mpsa-nav-item">
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `mpsa-nav-link ${isRouteActive(item, isActive) ? 'is-active' : ''}`
                    }
                    onClick={closeMobileMenu}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mpsa-nav-actions">
            <Link to="/admissions" className="mpsa-apply-cta" onClick={closeMobileMenu}>
              Apply Now
            </Link>
            <button
              type="button"
              className="mpsa-hamburger-btn"
              onClick={toggleMobileMenu}
              aria-expanded={isMobileOpen}
              aria-controls="mpsa-mobile-drawer"
              aria-label="Toggle navigation menu"
            >
              {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="mpsa-mobile-drawer"
        className={`mpsa-drawer-backdrop ${isMobileOpen ? 'is-open' : ''}`}
        aria-hidden={!isMobileOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeMobileMenu();
        }}
      >
        <div className="mpsa-drawer-panel" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
          <div className="mpsa-drawer-head">
            {renderBrandBlock(closeMobileMenu)}
            <button
              type="button"
              className="mpsa-drawer-close"
              onClick={closeMobileMenu}
              aria-label="Close navigation menu"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mpsa-drawer-body">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `mpsa-drawer-link ${isRouteActive(item, isActive) ? 'is-active' : ''}`
                }
                onClick={closeMobileMenu}
              >
                <span>{item.label}</span>
                <ChevronRight size={16} aria-hidden="true" />
              </NavLink>
            ))}

            <div className="mpsa-drawer-cta-wrap">
              <Link to="/admissions" className="mpsa-apply-cta" onClick={closeMobileMenu}>
                <span>Apply Now</span>
                <ChevronRight size={16} style={{ marginLeft: '0.35rem' }} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mpsa-drawer-foot">
            <a href={phoneHref} className="mpsa-drawer-contact">
              <Phone size={15} aria-hidden="true" />
              <span>{phonePrimary}</span>
            </a>
            <a href={`mailto:${emailGeneral}`} className="mpsa-drawer-contact">
              <Mail size={15} aria-hidden="true" />
              <span>{emailGeneral}</span>
            </a>
            <div style={{ paddingTop: '0.25rem' }}>{renderSocialIcons()}</div>
          </div>
        </div>
      </div>
    </>
  );
}
