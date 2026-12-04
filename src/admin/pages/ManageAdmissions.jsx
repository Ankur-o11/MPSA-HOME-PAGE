import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../../config/api';
import { saveCmsJson, useUnsavedChangesWarning } from '../utils/cmsHelpers';

const DEFAULT_STEPS = [
  { stepNumber: 1, title: 'Enquiry', description: 'Submit the admission enquiry form online or visit the school campus in person.' },
  { stepNumber: 2, title: 'Interaction', description: 'Attend the interaction or assessment, if required for the specified class.' },
  { stepNumber: 3, title: 'Documents', description: 'Provide the required admission documents for rapid institutional verification.' },
  { stepNumber: 4, title: 'Confirmation', description: 'Complete the admission formalities and receive confirmation alongside session kits.' }
];

const DEFAULT_DOCS = [
  'Birth Certificate (Government-issued municipal or hospital copy)',
  'Transfer Certificate (TC) from previous school, where applicable',
  'Previous Report Card (Official mark sheet of last completed grade)',
  'Student Photographs (4 recent passport-size color photos)',
  'Parent ID Proof (Aadhaar Card / Government photo ID)',
  'Student Aadhaar Card (Mandatory for U-DISE & CBSE registration)'
];

export default function ManageAdmissions() {
  const { authFetch } = useAuth();
  const [formData, setFormData] = useState({
    sessionYear: '2026–2027',
    isOpen: true,
    heroBadge: 'Admissions Now Open',
    heroTitle: 'Begin Your Future at MPSA.',
    heroSubtitle:
      'Transparent, merit-oriented enrollment welcoming curious learners from Nursery to Class XII in Jalaun.',
    eligibilityNotes: 'Child should meet minimum age criteria by March 31st of the admission year.',
    feeNote:
      'Contact the school office directly or submit an enquiry for fee information tailored to your child grade level.',
    processSteps: DEFAULT_STEPS,
    requiredDocuments: DEFAULT_DOCS,
    faqs: [
      { question: 'What is the age criteria for Class 1st?', answer: 'Child should have completed 5+ years of age as on March 31st.' },
      { question: 'Is transport facility available?', answer: 'Yes, MPSA operates GPS-tracked school buses covering all major residential sectors.' }
    ]
  });

  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useUnsavedChangesWarning(dirty);

  useEffect(() => {
    let active = true;
    async function loadAdmissions() {
      try {
        const res = await authFetch(`${API_BASE_URL}/public/admissions`);
        if (res.ok && active) {
          const data = await res.json();
          if (data) {
            setFormData((prev) => ({
              ...prev,
              ...data,
              processSteps: Array.isArray(data.processSteps) && data.processSteps.length > 0 ? data.processSteps : prev.processSteps,
              requiredDocuments: Array.isArray(data.requiredDocuments) && data.requiredDocuments.length > 0 ? data.requiredDocuments : prev.requiredDocuments,
              faqs: Array.isArray(data.faqs) && data.faqs.length > 0 ? data.faqs : prev.faqs
            }));
          }
        }
      } catch (err) {
        if (active) setErrorMsg(err.message || 'Could not load Admissions settings.');
      }
    }
    loadAdmissions();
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
      await saveCmsJson(authFetch, `${API_BASE_URL}/admin/admissions`, 'PUT', formData);
      setDirty(false);
      setMessage('Admissions settings, steps, documents & FAQs saved!');
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save admissions settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-card-header">
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)' }}>Admissions Portal Management</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Toggle admission status, edit hero copy, session year, process steps, documents, fee note, and parent FAQs.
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.1rem', marginBottom: '1rem' }}>
            <div className="form-group">
              <label>Academic Session Year *</label>
              <input
                type="text"
                className="form-control"
                value={formData.sessionYear}
                onChange={(e) => updateField({ sessionYear: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Hero Eyebrow Badge</label>
              <input
                type="text"
                className="form-control"
                value={formData.heroBadge || ''}
                onChange={(e) => updateField({ heroBadge: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', paddingTop: '1.4rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: '700', color: 'var(--primary-navy)' }}>
                <input
                  type="checkbox"
                  checked={formData.isOpen}
                  onChange={(e) => updateField({ isOpen: e.target.checked })}
                  style={{ width: '20px', height: '20px' }}
                />
                Admissions: {formData.isOpen ? 'OPEN' : 'CLOSED'}
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>Admissions Hero Heading</label>
            <input
              type="text"
              className="form-control"
              value={formData.heroTitle || ''}
              onChange={(e) => updateField({ heroTitle: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Admissions Hero Subtitle</label>
            <textarea
              rows="2"
              className="form-control"
              value={formData.heroSubtitle || ''}
              onChange={(e) => updateField({ heroSubtitle: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label>Eligibility &amp; Age Notes *</label>
              <textarea
                rows="3"
                className="form-control"
                value={formData.eligibilityNotes}
                onChange={(e) => updateField({ eligibilityNotes: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Fee Inquiry Note</label>
              <textarea
                rows="3"
                className="form-control"
                value={formData.feeNote || ''}
                onChange={(e) => updateField({ feeNote: e.target.value })}
              />
            </div>
          </div>

          {/* Admission Process Steps */}
          <div style={{ marginTop: '1.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--primary-navy)' }}>Admission Process Steps</h3>
              <button
                type="button"
                className="btn btn-outline-gold btn-sm"
                onClick={() =>
                  updateField({
                    processSteps: [
                      ...(formData.processSteps || []),
                      { stepNumber: (formData.processSteps?.length || 0) + 1, title: '', description: '' }
                    ]
                  })
                }
              >
                <Plus size={15} /> Add Step
              </button>
            </div>
            {(formData.processSteps || []).map((st, idx) => (
              <div key={idx} style={{ background: 'var(--bg-soft)', padding: '0.85rem', borderRadius: '8px', marginBottom: '0.65rem', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                  <strong>Step {idx + 1}</strong>
                  <button
                    type="button"
                    className="btn-icon danger"
                    onClick={() => updateField({ processSteps: formData.processSteps.filter((_, i) => i !== idx) })}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Step title"
                  value={st.title || ''}
                  onChange={(e) => {
                    const next = [...formData.processSteps];
                    next[idx] = { ...next[idx], stepNumber: idx + 1, title: e.target.value };
                    updateField({ processSteps: next });
                  }}
                  style={{ marginBottom: '0.45rem' }}
                  required
                />
                <input
                  type="text"
                  className="form-control"
                  placeholder="Step description"
                  value={st.description || ''}
                  onChange={(e) => {
                    const next = [...formData.processSteps];
                    next[idx] = { ...next[idx], description: e.target.value };
                    updateField({ processSteps: next });
                  }}
                  required
                />
              </div>
            ))}
          </div>

          {/* Required Documents */}
          <div style={{ marginTop: '1.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--primary-navy)' }}>Required Documents Checklist</h3>
              <button
                type="button"
                className="btn btn-outline-gold btn-sm"
                onClick={() => updateField({ requiredDocuments: [...(formData.requiredDocuments || []), ''] })}
              >
                <Plus size={15} /> Add Document
              </button>
            </div>
            {(formData.requiredDocuments || []).map((docItem, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <input
                  type="text"
                  className="form-control"
                  value={docItem}
                  placeholder="Document requirement"
                  onChange={(e) => {
                    const next = [...formData.requiredDocuments];
                    next[idx] = e.target.value;
                    updateField({ requiredDocuments: next });
                  }}
                  required
                />
                <button
                  type="button"
                  className="btn-icon danger"
                  onClick={() => updateField({ requiredDocuments: formData.requiredDocuments.filter((_, i) => i !== idx) })}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          {/* Admission FAQs */}
          <div style={{ marginTop: '1.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--primary-navy)' }}>Frequently Asked Questions (FAQs)</h3>
              <button
                type="button"
                className="btn btn-outline-gold btn-sm"
                onClick={() => updateField({ faqs: [...formData.faqs, { question: '', answer: '' }] })}
              >
                <Plus size={16} /> Add FAQ
              </button>
            </div>

            {formData.faqs.map((faq, idx) => (
              <div key={idx} style={{ backgroundColor: 'var(--bg-soft)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '0.85rem', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <strong>FAQ #{idx + 1}</strong>
                  <button
                    type="button"
                    className="btn-icon danger"
                    onClick={() => updateField({ faqs: formData.faqs.filter((_, i) => i !== idx) })}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Question"
                  value={faq.question}
                  onChange={(e) => {
                    const updated = [...formData.faqs];
                    updated[idx] = { ...updated[idx], question: e.target.value };
                    updateField({ faqs: updated });
                  }}
                  required
                  style={{ marginBottom: '0.5rem' }}
                />
                <textarea
                  rows="2"
                  className="form-control"
                  placeholder="Answer"
                  value={faq.answer}
                  onChange={(e) => {
                    const updated = [...formData.faqs];
                    updated[idx] = { ...updated[idx], answer: e.target.value };
                    updateField({ faqs: updated });
                  }}
                  required
                />
              </div>
            ))}
          </div>

          <div style={{ marginTop: '2rem' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              <Save size={18} /> {saving ? 'Saving...' : dirty ? 'Save Admissions Settings *' : 'Save Admissions Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
