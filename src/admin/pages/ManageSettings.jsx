import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Save,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Image as ImageIcon,
  Globe,
  Layers,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, getUploadUrl } from '../../config/api';
import ImageInputSelector from '../components/ImageInputSelector';
import SchoolLogo from '../../components/SchoolLogo';
import { SCHOOL_CONFIG } from '../../data/config';
import { saveCmsJson, isValidUrlOrEmpty, useUnsavedChangesWarning } from '../utils/cmsHelpers';

const SEO_PAGES = [
  { key: 'home', label: 'Home (/)' },
  { key: 'about', label: 'About Us (/about)' },
  { key: 'academics', label: 'Academics (/academics)' },
  { key: 'admissions', label: 'Admissions (/admissions)' },
  { key: 'facilities', label: 'Facilities & Campus Life (/facilities)' },
  { key: 'achievements', label: 'Achievements (/achievements)' },
  { key: 'gallery', label: 'Gallery (/gallery)' },
  { key: 'notices', label: 'Notices (/notices)' },
  { key: 'events', label: 'Events (/events)' },
  { key: 'contact', label: 'Contact Us (/contact)' },
  { key: 'founder', label: 'Founder Profile (/founder)' },
  { key: 'director', label: 'Director / Manager (/director)' },
  { key: 'principal', label: "Principal's Message (/principal-message)" },
  { key: 'faculty', label: 'Faculty & Teachers (/faculty)' }
];

export default function ManageSettings() {
  const { authFetch, adminUser } = useAuth();
  const [activeTab, setActiveTab] = useState('brand');
  const [selectedSeoPage, setSelectedSeoPage] = useState('home');
  const [mediaInventory, setMediaInventory] = useState([]);

  const [formData, setFormData] = useState({
    schoolFullName: SCHOOL_CONFIG.fullName,
    schoolShortName: SCHOOL_CONFIG.shortName,
    tagline: SCHOOL_CONFIG.tagline,
    logoUrl: '',
    heroImage: '',
    aboutSectionImage: '',
    campusImage: '',
    ogImage: '',
    footerDescription: SCHOOL_CONFIG.footerDescription,
    footerCopyright: SCHOOL_CONFIG.footerCopyright,
    seoTitle: 'Maharana Pratap Science Academy Inter College | MPSA School, Jalaun',
    seoDescription:
      'Maharana Pratap Science Academy Inter College (MPSA School) in Jalaun, Uttar Pradesh. Explore academics, faculty, admissions, facilities, achievements, events and campus information.',
    seoKeywords: 'Maharana Pratap Science Academy, MPSA, MPSA School, MPSA Inter College, MPSA Jalaun',
    pageSeo: {}
  });

  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useUnsavedChangesWarning(dirty);

  useEffect(() => {
    let active = true;
    async function loadSettings() {
      try {
        const [settingsRes, mediaRes] = await Promise.all([
          authFetch(`${API_BASE_URL}/public/contact-settings`),
          authFetch(`${API_BASE_URL}/admin/media`)
        ]);
        if (!active) return;

        if (settingsRes.ok) {
          const data = await settingsRes.json();
          if (data) {
            setFormData((prev) => ({
              ...prev,
              schoolFullName: data.schoolFullName || prev.schoolFullName,
              schoolShortName: data.schoolShortName || prev.schoolShortName,
              tagline: data.tagline || prev.tagline,
              logoUrl: data.logoUrl || '',
              heroImage: data.heroImage || data.heroBannerImage || '',
              aboutSectionImage: data.aboutSectionImage || '',
              campusImage: data.campusImage || '',
              ogImage: data.ogImage || '',
              footerDescription: data.footerDescription || prev.footerDescription,
              footerCopyright: data.footerCopyright || prev.footerCopyright,
              seoTitle: data.seoTitle || prev.seoTitle,
              seoDescription: data.seoDescription || prev.seoDescription,
              seoKeywords: data.seoKeywords || prev.seoKeywords,
              pageSeo: data.pageSeo && typeof data.pageSeo === 'object' ? data.pageSeo : {}
            }));
          }
        }
        if (mediaRes.ok) {
          const mJson = await mediaRes.json();
          if (Array.isArray(mJson?.assets)) setMediaInventory(mJson.assets);
        }
      } catch (err) {
        if (active) setErrorMsg(err.message || 'Failed to load website settings.');
      }
    }
    loadSettings();
    return () => {
      active = false;
    };
  }, [authFetch]);

  const updateField = (patch) => {
    setDirty(true);
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const currentPageSeo = formData.pageSeo?.[selectedSeoPage] || {};

  const updatePageSeoField = (field, val) => {
    setDirty(true);
    setFormData((prev) => ({
      ...prev,
      pageSeo: {
        ...(prev.pageSeo || {}),
        [selectedSeoPage]: {
          ...(prev.pageSeo?.[selectedSeoPage] || {}),
          [field]: val
        }
      }
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setMessage('');

    const imageFields = [formData.logoUrl, formData.heroImage, formData.aboutSectionImage, formData.campusImage, formData.ogImage];
    if (imageFields.some((val) => !isValidUrlOrEmpty(val, true))) {
      setErrorMsg('Please enter valid image URLs (https://..., /images/..., or uploaded image).');
      return;
    }

    setSaving(true);
    try {
      await saveCmsJson(authFetch, `${API_BASE_URL}/admin/contact-settings`, 'PUT', {
        ...formData,
        heroBannerImage: formData.heroImage
      });
      setDirty(false);
      setMessage('Brand settings, logo, media & page SEO saved and published successfully!');
      setTimeout(() => setMessage(''), 4500);
    } catch (err) {
      setErrorMsg(err.message || 'Could not save settings. Your edits remain in the form.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-card-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)' }}>
            Brand, Logo, Media &amp; Page SEO Manager
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Centrally manage your official school logo, site-wide media assets, footer text, and SEO metadata for every page.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
            Preview Site <ExternalLink size={14} />
          </a>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={16} /> {saving ? 'Saving...' : dirty ? 'Save Changes *' : 'Save Settings'}
          </button>
        </div>
      </div>

      {message && (
        <div className="alert-success-custom" style={{ marginBottom: '1.25rem' }}>
          <CheckCircle2 size={20} /> {message}
        </div>
      )}

      {errorMsg && (
        <div
          className="alert-success-custom"
          style={{
            marginBottom: '1.25rem',
            backgroundColor: '#FEE2E2',
            borderColor: '#EF4444',
            color: '#991B1B'
          }}
        >
          <AlertCircle size={20} /> {errorMsg}
        </div>
      )}

      {/* Organized CMS Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {[
          { id: 'brand', label: 'Logo & Brand Identity', Icon: ImageIcon },
          { id: 'media', label: 'Site Images & Media Manager', Icon: Layers },
          { id: 'seo', label: 'Page-by-Page SEO Manager', Icon: Globe }
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`btn btn-sm ${activeTab === id ? 'btn-primary' : 'btn-outline'}`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      <div className="admin-card-box">
        <form onSubmit={handleSave}>
          {activeTab === 'brand' && (
            <>
              <div
                style={{
                  marginBottom: '1.75rem',
                  padding: '1.25rem',
                  borderRadius: '10px',
                  backgroundColor: '#0c1017',
                  border: '1px solid rgba(212, 175, 55, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div
                    style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '50%',
                      border: '1.5px solid #D4AF37',
                      padding: '2px',
                      background: '#090c11',
                      overflow: 'hidden',
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <SchoolLogo logoUrl={formData.logoUrl} size={26} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ color: '#D4AF37', fontWeight: 800, fontSize: '1rem', letterSpacing: '0.04em' }}>
                      MAHARANA PRATAP
                    </span>
                    <span style={{ color: '#F5F3ED', fontWeight: 700, fontSize: '0.74rem', letterSpacing: '0.14em' }}>
                      SCIENCE ACADEMY
                    </span>
                    <span style={{ color: '#BFA04C', fontWeight: 600, fontSize: '0.6rem', letterSpacing: '0.12em' }}>
                      INTER COLLEGE · {String(formData.schoolShortName || 'MPSA SCHOOL').toUpperCase()}
                    </span>
                  </div>
                </div>
                <span style={{ fontSize: '0.78rem', color: '#94A3B8' }}>Live Navbar &amp; Footer Logo Preview</span>
              </div>

              <ImageInputSelector
                label="Official School Logo (Synced Across Navbar, Footer, Mobile Drawer, Tab Icon & Admin)"
                value={formData.logoUrl}
                onChange={(newUrl) => updateField({ logoUrl: newUrl })}
                placeholder="Upload PNG/SVG/WebP logo or paste URL"
                isAvatar={true}
                uploadPreset="logo"
              />

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
                <div className="form-group">
                  <label>Official School Name (Full) *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.schoolFullName}
                    onChange={(e) => updateField({ schoolFullName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Short Brand Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.schoolShortName}
                    onChange={(e) => updateField({ schoolShortName: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>School Tagline *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.tagline}
                  onChange={(e) => updateField({ tagline: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Footer School Description *</label>
                <textarea
                  rows="2"
                  className="form-control"
                  value={formData.footerDescription}
                  onChange={(e) => updateField({ footerDescription: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Footer Copyright Notice *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.footerCopyright}
                  onChange={(e) => updateField({ footerCopyright: e.target.value })}
                  required
                />
              </div>
            </>
          )}

          {activeTab === 'media' && (
            <>
              <div
                style={{
                  marginBottom: '1.5rem',
                  padding: '1rem 1.25rem',
                  backgroundColor: '#FFF9E6',
                  borderRadius: '8px',
                  border: '1px solid rgba(212, 167, 44, 0.45)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}
              >
                <div>
                  <strong style={{ color: 'var(--primary-navy)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Sparkles size={16} color="#B8892B" /> Homepage Hero Framing &amp; Gallery Studio
                  </strong>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Edit Homepage Hero student image, background video/image, and floating cards in the Homepage Studio.
                  </span>
                </div>
                <Link to="/admin/homepage" className="btn btn-primary btn-sm">
                  Open Homepage Studio
                </Link>
              </div>

              <ImageInputSelector
                label="Campus Preview / Twilight Feature Image (Used across About, Academics, Admissions & Leadership pages)"
                value={formData.campusImage}
                onChange={(newUrl) => updateField({ campusImage: newUrl })}
                placeholder="Paste URL or upload campus photo (defaults to /images/about-campus-preview.webp)"
              />

              <ImageInputSelector
                label="Admissions / Hero Showcase Image"
                value={formData.heroImage}
                onChange={(newUrl) => updateField({ heroImage: newUrl })}
                placeholder="Paste URL or upload hero image (defaults to /images/hero-student-scene.webp)"
                uploadPreset="hero"
              />

              <ImageInputSelector
                label="About Section Shared Campus Image"
                value={formData.aboutSectionImage}
                onChange={(newUrl) => updateField({ aboutSectionImage: newUrl })}
                placeholder="Paste URL or upload about section campus photo"
              />

              {mediaInventory.length > 0 && (
                <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                  <h4 style={{ color: 'var(--primary-navy)', marginBottom: '0.75rem' }}>Active Website Media Overview</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                    {mediaInventory.map((asset) => (
                      <div
                        key={asset.key}
                        style={{
                          padding: '0.85rem',
                          borderRadius: '8px',
                          background: 'var(--bg-soft)',
                          border: '1px solid var(--border-color)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.45rem'
                        }}
                      >
                        <strong style={{ fontSize: '0.84rem', color: 'var(--primary-navy)' }}>{asset.label}</strong>
                        {asset.url ? (
                          <img
                            src={getUploadUrl(asset.url)}
                            alt={asset.label}
                            style={{ width: '100%', height: '84px', objectFit: 'cover', borderRadius: '6px' }}
                          />
                        ) : (
                          <div style={{ height: '84px', borderRadius: '6px', background: '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: '#64748B' }}>
                            Default Fallback Active
                          </div>
                        )}
                        <Link to={asset.managePath} style={{ fontSize: '0.78rem', color: 'var(--secondary-blue)', fontWeight: 600 }}>
                          Edit in {asset.managePath.replace('/admin/', '')} →
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'seo' && (
            <>
              <div style={{ marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-color)' }}>
                <h3 style={{ fontSize: '1.1rem', color: 'var(--primary-navy)', marginBottom: '0.75rem' }}>
                  Global Default SEO &amp; Open Graph
                </h3>
                <div className="form-group">
                  <label>Default Site Meta Title *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.seoTitle}
                    onChange={(e) => updateField({ seoTitle: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Default Meta Description *</label>
                  <textarea
                    rows="2"
                    className="form-control"
                    value={formData.seoDescription}
                    onChange={(e) => updateField({ seoDescription: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Default SEO Keywords</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.seoKeywords}
                    onChange={(e) => updateField({ seoKeywords: e.target.value })}
                  />
                </div>
                <ImageInputSelector
                  label="Global Default Open Graph Share Image"
                  value={formData.ogImage}
                  onChange={(newUrl) => updateField({ ogImage: newUrl })}
                  placeholder="Paste URL or upload social share image"
                />
              </div>

              <div>
                <h3 style={{ fontSize: '1.1rem', color: 'var(--primary-navy)', marginBottom: '0.75rem' }}>
                  Page-Specific SEO Overrides
                </h3>
                <div className="form-group">
                  <label>Select Page to Customize SEO</label>
                  <select
                    className="form-control"
                    value={selectedSeoPage}
                    onChange={(e) => setSelectedSeoPage(e.target.value)}
                  >
                    {SEO_PAGES.map((p) => (
                      <option key={p.key} value={p.key}>{p.label}</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Custom Page Title</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Leave empty to use default page title"
                      value={currentPageSeo.seoTitle || ''}
                      onChange={(e) => updatePageSeoField('seoTitle', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Custom Open Graph Title</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Leave empty to inherit Page Title"
                      value={currentPageSeo.ogTitle || ''}
                      onChange={(e) => updatePageSeoField('ogTitle', e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Custom Meta Description</label>
                  <textarea
                    rows="2"
                    className="form-control"
                    placeholder="Leave empty to use default page meta description"
                    value={currentPageSeo.seoDescription || ''}
                    onChange={(e) => updatePageSeoField('seoDescription', e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Custom Keywords</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Comma-separated SEO keywords"
                      value={currentPageSeo.keywords || ''}
                      onChange={(e) => updatePageSeoField('keywords', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Custom OG Description</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Leave empty to inherit Meta Description"
                      value={currentPageSeo.ogDescription || ''}
                      onChange={(e) => updatePageSeoField('ogDescription', e.target.value)}
                    />
                  </div>
                </div>

                <ImageInputSelector
                  label="Custom Page OG Share Image (Optional)"
                  value={currentPageSeo.ogImage || ''}
                  onChange={(url) => updatePageSeoField('ogImage', url)}
                  placeholder="Optional page-specific share image"
                />
              </div>
            </>
          )}

          <div style={{ marginTop: '2rem', backgroundColor: 'var(--bg-soft)', padding: '1.1rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h4 style={{ fontSize: '0.95rem', color: 'var(--primary-navy)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <ShieldCheck size={17} color="#D4A72C" /> Administrator Session
            </h4>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: 0 }}>
              <strong>{adminUser?.name || 'Administrator'}</strong> ({adminUser?.email}) · Role: {adminUser?.role || 'super_admin'}
            </p>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              <Save size={18} /> {saving ? 'Saving Settings...' : 'Save All Brand, Media & SEO Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
