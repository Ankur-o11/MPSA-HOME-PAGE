import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, CheckCircle2, X, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, getUploadUrl } from '../../config/api';
import ImageInputSelector from '../components/ImageInputSelector';
import SpatialAchievementCard from '../../components/spatial/SpatialAchievementCard';
import { NEUTRAL_IMAGE_SVG, handleImageError } from '../../utils/imageUtils';
import { achievementsData as defaultAchievements } from '../../data/achievements';
import { clearApiCache } from '../../services/api';

const INITIAL_FORM = {
  title: '',
  year: '2026',
  category: 'Academic',
  image: '',
  description: '',
  isPublished: true,
  cardType: 'achievement',
  cardTitle: '',
  studentName: '',
  studentClass: '',
  rank: '',
  percentage: '',
  competitionOrExam: '',
  session: '2025–26',
  linkTo: '/achievements',
  positionSide: 'auto',
  showOnHome: false,
  displayOrder: 0
};

export default function ManageAchievements() {
  const { authFetch } = useAuth();
  const [achievements, setAchievements] = useState(defaultAchievements);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAchievements = useCallback(async () => {
    try {
      const res = await authFetch(`${API_BASE_URL}/admin/achievements`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) setAchievements(data);
      }
    } catch (err) {
      console.error('Failed to load achievements:', err);
    }
  }, [authFetch]);

  useEffect(() => {
    fetchAchievements();
  }, [fetchAchievements]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      ...INITIAL_FORM,
      displayOrder: achievements.length + 1
    });
    setShowModal(true);
  };

  const handleOpenEdit = (a) => {
    setEditingItem(a);
    setFormData({
      title: a.title || '',
      year: a.year || '2026',
      category: a.category || 'Academic',
      image: a.image || '',
      description: a.description || '',
      isPublished: a.isPublished !== false,
      cardType: a.cardType || 'achievement',
      cardTitle: a.cardTitle || '',
      studentName: a.studentName || '',
      studentClass: a.studentClass || '',
      rank: a.rank || '',
      percentage: a.percentage || '',
      competitionOrExam: a.competitionOrExam || '',
      session: a.session || '2025–26',
      linkTo: a.linkTo || '',
      positionSide: a.positionSide || 'auto',
      showOnHome: Boolean(a.showOnHome),
      displayOrder: Number(a.displayOrder) || 0
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const endpoint = editingItem && editingItem._id
        ? `${API_BASE_URL}/admin/achievements/${editingItem._id}`
        : `${API_BASE_URL}/admin/achievements`;
      const method = editingItem && editingItem._id ? 'PUT' : 'POST';

      const res = await authFetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to save achievement');
      }

      clearApiCache();
      await fetchAchievements();
      setShowModal(false);
      setMessage('Achievement saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Could not save achievement.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this achievement?')) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/admin/achievements/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      clearApiCache();
      setAchievements((prev) => prev.filter((a) => a.id !== id && a._id !== id));
      setMessage('Achievement deleted!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Could not delete achievement.');
    }
  };

  return (
    <div>
      <div className="admin-card-header">
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)' }}>Achievements &amp; Spatial Hero Cards</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Manage academic toppers, student achievements, and highlights displayed on the Achievements page and Homepage Spatial Cards.
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} /> Add New Achievement
        </button>
      </div>

      {message && (
        <div className="alert-success-custom" style={{ marginBottom: '1.5rem' }}>
          <CheckCircle2 size={20} /> {message}
        </div>
      )}

      {errorMsg && (
        <div className="placeholder-notice" style={{ borderLeftColor: '#DC2626', backgroundColor: '#FEF2F2', color: '#991B1B' }}>
          {errorMsg}
        </div>
      )}

      <div className="admin-card-box">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Photo</th>
                <th>Title / Student</th>
                <th>Card Type</th>
                <th>Year / Session</th>
                <th>Homepage</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {achievements.map((a) => (
                <tr key={a._id || a.id}>
                  <td style={{ fontWeight: '700' }}>#{a.displayOrder || 0}</td>
                  <td>
                    <img
                      src={a.image ? getUploadUrl(a.image) : NEUTRAL_IMAGE_SVG}
                      alt={a.title}
                      onError={handleImageError}
                      style={{ width: '56px', height: '40px', objectFit: 'cover', borderRadius: '6px' }}
                    />
                  </td>
                  <td>
                    <div style={{ fontWeight: '700', color: 'var(--primary-navy)' }}>{a.title}</div>
                    {a.studentName && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {a.studentName} {a.studentClass ? `• ${a.studentClass}` : ''} {a.percentage ? `• ${a.percentage}` : ''}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="degree-tag" style={{ textTransform: 'capitalize' }}>
                      {a.cardType || 'achievement'}
                    </span>
                  </td>
                  <td><span className="category-tag">{a.session || a.year}</span></td>
                  <td>
                    {a.showOnHome ? (
                      <span className="status-badge active" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Star size={11} /> Featured
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Off</span>
                    )}
                  </td>
                  <td>
                    <span className={`status-badge ${a.isPublished !== false ? 'published' : 'draft'}`}>
                      {a.isPublished !== false ? 'Published' : 'Hidden'}
                    </span>
                  </td>
                  <td>
                    <div className="action-btn-group">
                      <button className="btn-icon" onClick={() => handleOpenEdit(a)} title="Edit"><Edit2 size={16} /></button>
                      <button className="btn-icon danger" onClick={() => handleDelete(a._id || a.id)} title="Delete"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.35rem', color: 'var(--primary-navy)' }}>
                {editingItem ? 'Edit Achievement & Card' : 'Add New Achievement'}
              </h3>
              <button className="btn-icon" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>

            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Spatial Card Type</label>
                  <select
                    className="form-control"
                    value={formData.cardType}
                    onChange={(e) => setFormData({ ...formData, cardType: e.target.value })}
                  >
                    <option value="news">Latest News</option>
                    <option value="topper">Topper Card</option>
                    <option value="tour">Campus Tour</option>
                    <option value="achievement">Student Achievement</option>
                    <option value="highlight">School Highlight</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Card Header Label</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="LATEST NEWS / TOPPER / CAMPUS TOUR"
                    value={formData.cardTitle}
                    onChange={(e) => setFormData({ ...formData, cardTitle: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Side Position</label>
                  <select
                    className="form-control"
                    value={formData.positionSide || 'auto'}
                    onChange={(e) => setFormData({ ...formData, positionSide: e.target.value })}
                  >
                    <option value="auto">Auto (Balanced)</option>
                    <option value="left">Left of Glass Screen</option>
                    <option value="right">Right of Glass Screen</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Achievement / Highlight Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              {formData.cardType !== 'highlight' && (
                <div style={{ padding: '1rem', borderRadius: '8px', backgroundColor: 'var(--bg-soft)', border: '1px solid var(--border-color)', marginBottom: '1rem' }}>
                  <div style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--primary-navy)', marginBottom: '0.75rem' }}>
                    Student Details (Displayed on Floating Hero Cards)
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                    <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                      <label>Student Name</label>
                      <input type="text" className="form-control" value={formData.studentName} onChange={(e) => setFormData({ ...formData, studentName: e.target.value })} placeholder="e.g. Aarav Sharma" />
                    </div>
                    <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                      <label>Class</label>
                      <input type="text" className="form-control" value={formData.studentClass} onChange={(e) => setFormData({ ...formData, studentClass: e.target.value })} placeholder="e.g. Class XII" />
                    </div>
                    <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                      <label>Rank</label>
                      <input type="text" className="form-control" value={formData.rank} onChange={(e) => setFormData({ ...formData, rank: e.target.value })} placeholder="e.g. Rank 1" />
                    </div>
                    <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                      <label>Percentage / Score</label>
                      <input type="text" className="form-control" value={formData.percentage} onChange={(e) => setFormData({ ...formData, percentage: e.target.value })} placeholder="e.g. 96.8%" />
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Competition / Exam</label>
                    <input type="text" className="form-control" value={formData.competitionOrExam} onChange={(e) => setFormData({ ...formData, competitionOrExam: e.target.value })} placeholder="e.g. National Science Olympiad / CBSE Board" />
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label>Year *</label>
                  <input type="text" className="form-control" value={formData.year} onChange={(e) => setFormData({ ...formData, year: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Academic Session</label>
                  <input type="text" className="form-control" value={formData.session} onChange={(e) => setFormData({ ...formData, session: e.target.value })} placeholder="2025–26" />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <select className="form-control" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                    <option value="Academic">Academic</option>
                    <option value="Sports">Sports</option>
                    <option value="Competition">Competition</option>
                    <option value="School Award">School Award</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Display Order</label>
                  <input type="number" className="form-control" value={formData.displayOrder} onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value, 10) || 0 })} />
                </div>
              </div>

              <ImageInputSelector
                label="Student / Achievement Photo (Optional for School Highlight)"
                value={formData.image}
                onChange={(newUrl) => setFormData((prev) => ({ ...prev, image: newUrl }))}
                placeholder="Paste photo URL (or upload from computer below)"
                isAvatar={formData.cardType !== 'highlight'}
              />

              <div className="form-group">
                <label>Description *</label>
                <textarea rows="3" className="form-control" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required />
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: '600' }}>
                  <input type="checkbox" checked={formData.isPublished !== false} onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })} />
                  Published on Website
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: '600', color: 'var(--primary-navy)' }}>
                  <input type="checkbox" checked={Boolean(formData.showOnHome)} onChange={(e) => setFormData({ ...formData, showOnHome: e.target.checked })} />
                  Feature as Floating Card on Homepage
                </label>
              </div>

              <div style={{ marginBottom: '1.25rem', padding: '1rem', borderRadius: '12px', background: '#10141a' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: '700', marginBottom: '0.5rem', color: '#E2E8F0', textTransform: 'uppercase' }}>
                  Floating Satellite Preview
                </div>
                <div style={{ position: 'relative', minHeight: '130px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <SpatialAchievementCard
                    card={formData}
                    slot={formData.cardType === 'topper' ? 'bottom-left' : formData.cardType === 'tour' ? 'right' : 'top-left'}
                    previewMode={true}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Achievement</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
