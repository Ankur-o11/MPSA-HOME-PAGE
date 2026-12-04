import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, AlertCircle, MapPin, Phone, Share2, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../../config/api';
import { SCHOOL_CONFIG } from '../../data/config';
import { saveCmsJson, isValidUrlOrEmpty, useUnsavedChangesWarning } from '../utils/cmsHelpers';

export default function ManageContact() {
  const { authFetch } = useAuth();
  const [formData, setFormData] = useState({
    address: SCHOOL_CONFIG.address,
    landmark: SCHOOL_CONFIG.landmark,
    city: SCHOOL_CONFIG.city,
    state: SCHOOL_CONFIG.state,
    postalCode: SCHOOL_CONFIG.postalCode,
    phonePrimary: SCHOOL_CONFIG.phonePrimary,
    phoneSecondary: SCHOOL_CONFIG.phoneSecondary,
    whatsappNumber: SCHOOL_CONFIG.whatsappNumber || '',
    whatsappEnabled: SCHOOL_CONFIG.whatsappEnabled !== false,
    emailGeneral: SCHOOL_CONFIG.emailGeneral,
    emailAdmissions: SCHOOL_CONFIG.emailAdmissions,
    timingStudents: SCHOOL_CONFIG.timingStudents,
    timingOffice: SCHOOL_CONFIG.timingOffice,
    googleMapsEmbedUrl: SCHOOL_CONFIG.GOOGLE_MAPS_EMBED_URL,
    googleMapsDirectionUrl: SCHOOL_CONFIG.GOOGLE_MAPS_DIRECTION_URL,
    facebookUrl: SCHOOL_CONFIG.socialLinks.facebook,
    facebookEnabled: true,
    instagramUrl: SCHOOL_CONFIG.socialLinks.instagram,
    instagramEnabled: true,
    youtubeUrl: SCHOOL_CONFIG.socialLinks.youtube,
    youtubeEnabled: true
  });

  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useUnsavedChangesWarning(dirty);

  useEffect(() => {
    let active = true;
    async function loadContact() {
      try {
        const res = await authFetch(`${API_BASE_URL}/public/contact-settings`);
        if (res.ok && active) {
          const data = await res.json();
          if (data) setFormData((prev) => ({ ...prev, ...data }));
        }
      } catch (err) {
        if (active) setErrorMsg(err.message || 'Could not load contact details.');
      }
    }
    loadContact();
    return () => {
      active = false;
    };
  }, [authFetch]);

  const updateField = (patch) => {
    setDirty(true);
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setMessage('');

    if (
      !isValidUrlOrEmpty(formData.googleMapsEmbedUrl) ||
      !isValidUrlOrEmpty(formData.googleMapsDirectionUrl) ||
      !isValidUrlOrEmpty(formData.facebookUrl) ||
      !isValidUrlOrEmpty(formData.youtubeUrl)
    ) {
      setErrorMsg('One or more URLs (Google Maps, Facebook, or YouTube) are invalid.');
      return;
    }

    setSaving(true);
    try {
      await saveCmsJson(authFetch, `${API_BASE_URL}/admin/contact-settings`, 'PUT', formData);
      setDirty(false);
      setMessage('Contact details, WhatsApp, Google Maps & social media links saved!');
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save contact settings. Your changes were preserved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-card-header">
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)' }}>
            Contact Information, Socials &amp; Google Maps
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Centralized contact details, WhatsApp, office timings, Google Maps location, and social media URLs synced across Header, Footer, Contact &amp; Admissions pages.
          </p>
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

      <div className="admin-card-box">
        <form onSubmit={handleSave}>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Phone size={18} color="#D4A72C" /> School Address &amp; Direct Contacts
          </h3>

          <div className="form-group">
            <label>Full Campus Address *</label>
            <textarea
              rows="2"
              className="form-control"
              value={formData.address}
              onChange={(e) => updateField({ address: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label>Landmark</label>
              <input
                type="text"
                className="form-control"
                value={formData.landmark || ''}
                onChange={(e) => updateField({ landmark: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>City</label>
              <input
                type="text"
                className="form-control"
                value={formData.city || ''}
                onChange={(e) => updateField({ city: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>State</label>
              <input
                type="text"
                className="form-control"
                value={formData.state || ''}
                onChange={(e) => updateField({ state: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Postal Code</label>
              <input
                type="text"
                className="form-control"
                value={formData.postalCode || ''}
                onChange={(e) => updateField({ postalCode: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.1rem' }}>
            <div className="form-group">
              <label>Primary Phone Number *</label>
              <input
                type="text"
                className="form-control"
                value={formData.phonePrimary}
                onChange={(e) => updateField({ phonePrimary: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Secondary Office Phone</label>
              <input
                type="text"
                className="form-control"
                value={formData.phoneSecondary || ''}
                onChange={(e) => updateField({ phoneSecondary: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <MessageCircle size={14} color="#16A34A" /> WhatsApp Number
                </span>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem', margin: 0 }}>
                  <input
                    type="checkbox"
                    checked={formData.whatsappEnabled !== false}
                    onChange={(e) => updateField({ whatsappEnabled: e.target.checked })}
                  />
                  Show
                </label>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="+91 98765 43210 (leave blank to hide)"
                value={formData.whatsappNumber || ''}
                onChange={(e) => updateField({ whatsappNumber: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.1rem' }}>
            <div className="form-group">
              <label>General Email Address *</label>
              <input
                type="email"
                className="form-control"
                value={formData.emailGeneral}
                onChange={(e) => updateField({ emailGeneral: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Admissions Email Address</label>
              <input
                type="email"
                className="form-control"
                value={formData.emailAdmissions || ''}
                onChange={(e) => updateField({ emailAdmissions: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.1rem' }}>
            <div className="form-group">
              <label>School Office Hours *</label>
              <input
                type="text"
                className="form-control"
                value={formData.timingOffice}
                onChange={(e) => updateField({ timingOffice: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Student Timings</label>
              <input
                type="text"
                className="form-control"
                value={formData.timingStudents || ''}
                onChange={(e) => updateField({ timingStudents: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginTop: '1.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={19} color="#D4A72C" /> Google Maps Location
            </h3>

            <div className="form-group">
              <label>Google Maps Embed Iframe URL (`src` value)</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://www.google.com/maps/embed?pb=..."
                value={formData.googleMapsEmbedUrl || ''}
                onChange={(e) => updateField({ googleMapsEmbedUrl: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Google Maps Directions URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://www.google.com/maps/..."
                value={formData.googleMapsDirectionUrl || ''}
                onChange={(e) => updateField({ googleMapsDirectionUrl: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginTop: '1.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Share2 size={18} color="#D4A72C" /> Social Media Links
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Unconfigured or disabled platforms are automatically hidden from the public navbar and footer (no fake `#` links).
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Facebook URL</span>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem', margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={formData.facebookEnabled !== false}
                      onChange={(e) => updateField({ facebookEnabled: e.target.checked })}
                    />
                    Enabled
                  </label>
                </label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://facebook.com/..."
                  value={formData.facebookUrl || ''}
                  onChange={(e) => updateField({ facebookUrl: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Instagram URL or @handle</span>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem', margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={formData.instagramEnabled !== false}
                      onChange={(e) => updateField({ instagramEnabled: e.target.checked })}
                    />
                    Enabled
                  </label>
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="https://www.instagram.com/..."
                  value={formData.instagramUrl || ''}
                  onChange={(e) => updateField({ instagramUrl: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>YouTube Channel URL</span>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem', margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={formData.youtubeEnabled !== false}
                      onChange={(e) => updateField({ youtubeEnabled: e.target.checked })}
                    />
                    Enabled
                  </label>
                </label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://youtube.com/..."
                  value={formData.youtubeUrl || ''}
                  onChange={(e) => updateField({ youtubeUrl: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              <Save size={18} /> {saving ? 'Saving...' : dirty ? 'Save Contact & Social Links *' : 'Save Contact Information'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
