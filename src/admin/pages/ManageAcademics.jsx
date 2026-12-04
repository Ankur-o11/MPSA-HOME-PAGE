import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../../config/api';
import { saveCmsJson, useUnsavedChangesWarning } from '../utils/cmsHelpers';

export default function ManageAcademics() {
  const { authFetch } = useAuth();
  const [formData, setFormData] = useState({
    heroBadge: 'Academic Framework & Syllabi',
    sessionBadge: 'Academic Excellence • Session 2026–27',
    heroTitle: 'Academic Rigor. Scientific Discovery.',
    heroSubtitle:
      'Structured learning pathways from foundational primary curiosity to specialized senior secondary scientific research and national competitive readiness.',
    classesOfferedText: 'Pre-Primary, Primary (1-5), Middle (6-8), Secondary (9-10), Sr. Secondary Science (11-12)',
    curriculumText: 'CBSE pattern science & holistic value curriculum',
    subjectsOverview: 'Physics, Chemistry, Mathematics, Biology, Computer Science, English, Hindi, Social Studies',
    methodologyText: 'Interactive digital smartboards, practical science labs, experiential project learning',
    examSystemText: 'Weekly periodic unit tests, term exams, practical viva, pre-board mock exams',
    dualPrepBadge: 'Competitive Foundation Integration',
    dualPrepTitle: 'Board Mastery + Competitive Readiness',
    dualPrepDescription:
      'Synchronized preparation aligning NCERT board fundamentals directly with JEE, NEET, and Olympiad problem-solving depth.'
  });

  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useUnsavedChangesWarning(dirty);

  useEffect(() => {
    let active = true;
    async function loadAcademics() {
      try {
        const res = await authFetch(`${API_BASE_URL}/public/academics`);
        if (res.ok && active) {
          const data = await res.json();
          if (data) setFormData((prev) => ({ ...prev, ...data }));
        }
      } catch (err) {
        if (active) setErrorMsg(err.message || 'Could not load Academics settings.');
      }
    }
    loadAcademics();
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
      await saveCmsJson(authFetch, `${API_BASE_URL}/admin/academics`, 'PUT', formData);
      setDirty(false);
      setMessage('Academic information updated and published successfully!');
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save Academics content.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-card-header">
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)' }}>Academics &amp; Syllabus Management</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Update hero headings, session badge, classes offered, curriculum overview, methodology, exam evaluation, and JEE/NEET foundation copy.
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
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
              <label>Session Badge</label>
              <input
                type="text"
                className="form-control"
                value={formData.sessionBadge || ''}
                onChange={(e) => updateField({ sessionBadge: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Academics Page Hero Heading</label>
            <input
              type="text"
              className="form-control"
              value={formData.heroTitle || ''}
              onChange={(e) => updateField({ heroTitle: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Academics Hero Subtitle</label>
            <textarea
              rows="2"
              className="form-control"
              value={formData.heroSubtitle || ''}
              onChange={(e) => updateField({ heroSubtitle: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Classes Offered Overview *</label>
            <textarea
              rows="2"
              className="form-control"
              value={formData.classesOfferedText}
              onChange={(e) => updateField({ classesOfferedText: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Curriculum &amp; Affiliation Text *</label>
            <textarea
              rows="2"
              className="form-control"
              value={formData.curriculumText}
              onChange={(e) => updateField({ curriculumText: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Key Subjects Overview *</label>
            <textarea
              rows="2"
              className="form-control"
              value={formData.subjectsOverview}
              onChange={(e) => updateField({ subjectsOverview: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Teaching Methodology Text *</label>
            <textarea
              rows="2"
              className="form-control"
              value={formData.methodologyText}
              onChange={(e) => updateField({ methodologyText: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Examination &amp; Evaluation System Text *</label>
            <textarea
              rows="2"
              className="form-control"
              value={formData.examSystemText}
              onChange={(e) => updateField({ examSystemText: e.target.value })}
              required
            />
          </div>

          <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--primary-navy)', marginBottom: '0.85rem' }}>
              Board + Competitive Integrated Track
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label>Section Badge</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.dualPrepBadge || ''}
                  onChange={(e) => updateField({ dualPrepBadge: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Section Heading</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.dualPrepTitle || ''}
                  onChange={(e) => updateField({ dualPrepTitle: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Integrated Track Description</label>
              <textarea
                rows="2"
                className="form-control"
                value={formData.dualPrepDescription || ''}
                onChange={(e) => updateField({ dualPrepDescription: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              <Save size={18} /> {saving ? 'Saving...' : dirty ? 'Save Academics Information *' : 'Save Academics Information'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
