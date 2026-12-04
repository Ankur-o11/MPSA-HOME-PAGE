import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../../config/api';
import ImageInputSelector from '../components/ImageInputSelector';
import { saveCmsJson, useUnsavedChangesWarning } from '../utils/cmsHelpers';

export default function ManageAbout() {
  const { authFetch } = useAuth();

  const [formData, setFormData] = useState({
    heroBadge: 'About MPSA',
    heroTitle: 'Shaping Minds. Strengthening Character.',
    heroSubtitle:
      'An institution dedicated to scientific inquiry, disciplined habits, and foundational integrity in Jalaun, Uttar Pradesh.',
    foundedYear: '1995',
    boardAffiliation: 'CBSE',
    campusSize: '32 Acres',
    coedStatus: 'Nursery - XII',
    mainHeading: 'About Maharana Pratap Science Academy Inter College',
    mainDescription:
      'MAHARANA PRATAP SCIENCE ACADEMY INTER COLLEGE (MPSA School), located in Jalaun, Uttar Pradesh, is committed to nurturing academic rigor, scientific curiosity, and moral integrity in every student.',
    aboutImage: '',
    visionHeading: 'Educational Vision',
    visionText: 'Empowering young minds through scientific inquiry, moral fortitude, and nation-building values.',
    missionHeading: 'Our Mission',
    missionText:
      'To provide high-caliber science education, modern computer training, state-of-the-art laboratory research, and comprehensive character building.',
    ethosHeading: 'Academic Ethos & Discipline',
    ethosText:
      'Fostering conceptual clarity, athletic endeavor, and moral discipline across all classes from primary through senior secondary levels.',
    features: [
      { title: 'State-of-the-Art Science Labs', icon: 'CheckCircle2' },
      { title: 'Digital Smart Classrooms', icon: 'CheckCircle2' },
      { title: 'Interactive Pedagogy', icon: 'CheckCircle2' },
      { title: 'Disciplined & Value-Based Environment', icon: 'CheckCircle2' }
    ]
  });

  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useUnsavedChangesWarning(dirty);

  useEffect(() => {
    let active = true;
    async function loadAboutData() {
      try {
        const res = await authFetch(`${API_BASE_URL}/public/about-settings`);
        if (res.ok && active) {
          const data = await res.json();
          if (data) {
            setFormData((prev) => ({
              ...prev,
              ...data,
              features: Array.isArray(data.features) && data.features.length > 0 ? data.features : prev.features
            }));
          }
        }
      } catch (err) {
        if (active) setErrorMsg(err.message || 'Error loading About page settings.');
      }
    }
    loadAboutData();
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
    setSaving(true);

    try {
      await saveCmsJson(authFetch, `${API_BASE_URL}/admin/about-settings`, 'PUT', formData);
      setDirty(false);
      setMessage('About Page Content updated and published successfully!');
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save About page content.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-card-header">
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)' }}>About Page Content Management</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Manage hero text, key metrics, institutional overview, vision, mission, ethos, features, and shared campus photo.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
          <Save size={18} /> {saving ? 'Saving...' : dirty ? 'Save Changes *' : 'Save Changes'}
        </button>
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

      <form onSubmit={handleSave}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          <div className="admin-card-box" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '1.1rem' }}>
              Hero &amp; Institutional Overview
            </h3>

            <div className="form-group">
              <label>Hero Eyebrow Badge</label>
              <input
                type="text"
                className="form-control"
                value={formData.heroBadge || ''}
                onChange={(e) => updateField({ heroBadge: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Hero Heading</label>
              <input
                type="text"
                className="form-control"
                value={formData.heroTitle || ''}
                onChange={(e) => updateField({ heroTitle: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Hero Subtitle</label>
              <textarea
                rows="2"
                className="form-control"
                value={formData.heroSubtitle || ''}
                onChange={(e) => updateField({ heroSubtitle: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
              <div className="form-group">
                <label>Founded Year</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.foundedYear || ''}
                  onChange={(e) => updateField({ foundedYear: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Curriculum / Board</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.boardAffiliation || ''}
                  onChange={(e) => updateField({ boardAffiliation: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Campus Size</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.campusSize || ''}
                  onChange={(e) => updateField({ campusSize: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Grades / Co-Ed Status</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.coedStatus || ''}
                  onChange={(e) => updateField({ coedStatus: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Main About Heading *</label>
              <input
                type="text"
                className="form-control"
                value={formData.mainHeading}
                onChange={(e) => updateField({ mainHeading: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Main Description / Overview *</label>
              <textarea
                rows="4"
                className="form-control"
                value={formData.mainDescription}
                onChange={(e) => updateField({ mainDescription: e.target.value })}
                required
              />
            </div>

            <ImageInputSelector
              label="About Section Image"
              value={formData.aboutImage}
              onChange={(newUrl) => updateField({ aboutImage: newUrl })}
              placeholder="Paste about section image URL (or upload from computer below)"
            />
          </div>

          <div className="admin-card-box" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '1.1rem' }}>
              Vision, Mission, Ethos &amp; Highlights
            </h3>

            <div className="form-group">
              <label>Vision Heading</label>
              <input
                type="text"
                className="form-control"
                value={formData.visionHeading}
                onChange={(e) => updateField({ visionHeading: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Vision Statement *</label>
              <textarea
                rows="3"
                className="form-control"
                value={formData.visionText}
                onChange={(e) => updateField({ visionText: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Mission Heading</label>
              <input
                type="text"
                className="form-control"
                value={formData.missionHeading}
                onChange={(e) => updateField({ missionHeading: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Mission Statement *</label>
              <textarea
                rows="3"
                className="form-control"
                value={formData.missionText}
                onChange={(e) => updateField({ missionText: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Academic Ethos Heading</label>
              <input
                type="text"
                className="form-control"
                value={formData.ethosHeading}
                onChange={(e) => updateField({ ethosHeading: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Academic Ethos &amp; Discipline Text *</label>
              <textarea
                rows="3"
                className="form-control"
                value={formData.ethosText}
                onChange={(e) => updateField({ ethosText: e.target.value })}
                required
              />
            </div>

            <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                <label style={{ fontWeight: 700, color: 'var(--primary-navy)', margin: 0 }}>Key Campus Highlights</label>
                <button
                  type="button"
                  className="btn btn-outline-gold btn-sm"
                  onClick={() => updateField({ features: [...(formData.features || []), { title: '', icon: 'CheckCircle2' }] })}
                >
                  <Plus size={14} /> Add Feature
                </button>
              </div>

              {(formData.features || []).map((feat, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <input
                    type="text"
                    className="form-control"
                    value={feat.title || ''}
                    placeholder="Highlight title"
                    onChange={(e) => {
                      const next = [...formData.features];
                      next[idx] = { ...next[idx], title: e.target.value };
                      updateField({ features: next });
                    }}
                    required
                  />
                  <button
                    type="button"
                    className="btn-icon danger"
                    onClick={() => updateField({ features: formData.features.filter((_, i) => i !== idx) })}
                    aria-label="Remove feature"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
