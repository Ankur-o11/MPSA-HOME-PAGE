import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  Plus,
  RotateCcw,
  Save,
  Search,
  Send,
  Trash2,
  User,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, getUploadUrl } from '../../config/api';
import ImageInputSelector from '../components/ImageInputSelector';
import { isValidUrlOrEmpty, saveCmsJson } from '../utils/cmsHelpers';
import { handleAvatarError } from '../../utils/imageUtils';

const EMPTY_STUDENT_FORM = {
  _id: null,
  studentName: '',
  photo: '',
  studentClass: '',
  academicSession: '2025–26',
  achievementTitle: '',
  achievementDescription: '',
  rankOrAward: '',
  cardBadge: 'SCHOOL TOPPER',
  linkTo: '/achievements',
  displayOrder: 1,
  isActive: true,
  hasDraft: false
};

function getEffectiveStudentCard(card) {
  if (card?.hasDraft && card.draft) {
    return { ...card, ...card.draft, _showingDraft: true };
  }
  return { ...card, _showingDraft: false };
}

function StudentCardPreview({ card }) {
  const photoSrc = card.photo ? getUploadUrl(card.photo) : '';
  const statsSummary = [card.studentClass, card.rankOrAward].filter(Boolean).join(' • ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      {/* Homepage Bottom-Left Student Topper Ring Preview */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.9rem',
          padding: '1rem 1.2rem',
          borderRadius: '1rem',
          background: 'rgba(24, 28, 34, 0.92)',
          border: '1px solid rgba(242, 202, 80, 0.35)',
          boxShadow: '0 18px 40px rgba(0, 0, 0, 0.45)',
          color: '#ffffff'
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            padding: '2px',
            background: 'linear-gradient(45deg, #F2CA50, #7BA7E1)',
            flexShrink: 0
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              background: '#18202c',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#F2CA50'
            }}
          >
            {photoSrc && !photoSrc.startsWith('data:image/svg+xml') ? (
              <img
                src={photoSrc}
                alt={card.studentName || 'Student photo'}
                onError={handleAvatarError}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <User size={24} />
            )}
          </div>
          <span
            style={{
              position: 'absolute',
              bottom: '-2px',
              right: '-2px',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              background: '#F2CA50',
              color: '#1b2029',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Award size={11} />
          </span>
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#F2CA50',
              marginBottom: '2px'
            }}
          >
            {card.cardBadge || 'SCHOOL TOPPER'} {card.academicSession ? `• ${card.academicSession}` : ''}
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>
            {card.studentName || 'Student Name'}
          </div>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '2px' }}>
            {statsSummary || card.achievementTitle}
          </div>
          {(card.achievementTitle || card.achievementDescription) && (
            <div style={{ fontSize: '0.76rem', color: '#ecca89', marginTop: '4px' }}>
              {card.achievementTitle}
              {card.achievementDescription ? ` — ${card.achievementDescription}` : ''}
            </div>
          )}
        </div>
      </div>

      {/* Homepage Compact Achievement Preview */}
      <div
        style={{
          padding: '1rem 1.2rem',
          borderRadius: '1rem',
          background: 'rgba(20, 24, 30, 0.9)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          color: '#ffffff'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.45rem'
          }}
        >
          <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#94a3b8' }}>
            {card.academicSession ? `${card.academicSession} Session` : 'Student Highlight'} • {card.studentClass}
          </span>
          {card.rankOrAward && (
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#F2CA50' }}>
              {card.rankOrAward}
            </span>
          )}
        </div>
        <div style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff' }}>
          {card.achievementTitle || 'Achievement Title'}
        </div>
        {card.achievementDescription && (
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.5 }}>
            {card.achievementDescription}
          </p>
        )}
        <div
          style={{
            marginTop: '0.6rem',
            paddingTop: '0.5rem',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            fontSize: '0.75rem',
            color: '#7ba7e1',
            fontWeight: 600
          }}
        >
          <span>{card.studentName || 'Student'}</span>
          <ArrowRight size={13} />
        </div>
      </div>
    </div>
  );
}

export default function ManageStudentCards() {
  const { authFetch } = useAuth();
  const [studentCards, setStudentCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [sessionFilter, setSessionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [showEditorModal, setShowEditorModal] = useState(false);
  const [previewCard, setPreviewCard] = useState(null);
  const [formData, setFormData] = useState(EMPTY_STUDENT_FORM);

  const loadStudentCards = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await authFetch(`${API_BASE_URL}/admin/student-cards`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Unable to load student cards.');
      }
      const data = await res.json();
      setStudentCards(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load student cards.');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadStudentCards();
  }, [loadStudentCards]);

  const classOptions = useMemo(() => {
    const set = new Set();
    studentCards.forEach((c) => {
      const eff = getEffectiveStudentCard(c);
      if (eff.studentClass) set.add(eff.studentClass);
    });
    return Array.from(set).sort();
  }, [studentCards]);

  const sessionOptions = useMemo(() => {
    const set = new Set();
    studentCards.forEach((c) => {
      const eff = getEffectiveStudentCard(c);
      if (eff.academicSession) set.add(eff.academicSession);
    });
    return Array.from(set).sort().reverse();
  }, [studentCards]);

  const filteredCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return studentCards.filter((card) => {
      const eff = getEffectiveStudentCard(card);
      if (classFilter !== 'all' && eff.studentClass !== classFilter) return false;
      if (sessionFilter !== 'all' && eff.academicSession !== sessionFilter) return false;
      if (statusFilter === 'active' && eff.isActive === false) return false;
      if (statusFilter === 'inactive' && eff.isActive !== false) return false;
      if (!q) return true;
      return [
        eff.studentName,
        eff.studentClass,
        eff.academicSession,
        eff.achievementTitle,
        eff.achievementDescription,
        eff.rankOrAward
      ]
        .filter(Boolean)
        .some((f) => String(f).toLowerCase().includes(q));
    });
  }, [studentCards, classFilter, sessionFilter, statusFilter, searchQuery]);

  const showToast = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => {
      setStatusMsg((cur) => (cur === msg ? '' : cur));
    }, 4500);
  };

  const openCreateModal = () => {
    setFormData({
      ...EMPTY_STUDENT_FORM,
      displayOrder: studentCards.length + 1
    });
    setShowEditorModal(true);
  };

  const openEditModal = (card) => {
    const eff = getEffectiveStudentCard(card);
    setFormData({
      _id: card._id,
      studentName: eff.studentName || '',
      photo: eff.photo || '',
      studentClass: eff.studentClass || '',
      academicSession: eff.academicSession || '',
      achievementTitle: eff.achievementTitle || '',
      achievementDescription: eff.achievementDescription || '',
      rankOrAward: eff.rankOrAward || '',
      cardBadge: eff.cardBadge || 'SCHOOL TOPPER',
      linkTo: eff.linkTo || '/achievements',
      displayOrder: eff.displayOrder ?? 1,
      isActive: eff.isActive !== false,
      hasDraft: Boolean(card.hasDraft)
    });
    setShowEditorModal(true);
  };

  const handleSaveStudentCard = async (saveMode = 'publish') => {
    setErrorMsg('');
    if (
      !formData.studentName.trim() ||
      !formData.studentClass.trim() ||
      !formData.academicSession.trim() ||
      !formData.achievementTitle.trim()
    ) {
      setErrorMsg('Student Name, Class, Academic Session, and Achievement Title are required.');
      return;
    }
    if (!isValidUrlOrEmpty(formData.linkTo, true)) {
      setErrorMsg('Destination link must be a valid route (/...) or URL (https://...).');
      return;
    }
    if (formData.photo && formData.photo.startsWith('data:') && formData.photo.length > 65000) {
      setErrorMsg('Please upload the photo using "Upload from Computer" so it saves as a lightweight file instead of a large Base64 string.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        studentName: formData.studentName.trim(),
        photo: formData.photo.trim(),
        studentClass: formData.studentClass.trim(),
        academicSession: formData.academicSession.trim(),
        achievementTitle: formData.achievementTitle.trim(),
        achievementDescription: formData.achievementDescription.trim(),
        rankOrAward: formData.rankOrAward.trim(),
        cardBadge: formData.cardBadge.trim() || 'SCHOOL TOPPER',
        linkTo: formData.linkTo.trim() || '/achievements',
        displayOrder: Number(formData.displayOrder) || 0,
        isActive: Boolean(formData.isActive),
        saveMode
      };

      if (formData._id) {
        await saveCmsJson(
          authFetch,
          `${API_BASE_URL}/admin/student-cards/${formData._id}`,
          'PUT',
          payload
        );
        showToast(
          saveMode === 'draft'
            ? 'Student card draft saved! Preview before publishing.'
            : 'Student card updated live on Homepage!'
        );
      } else {
        await saveCmsJson(authFetch, `${API_BASE_URL}/admin/student-cards`, 'POST', payload);
        showToast(
          saveMode === 'draft'
            ? 'New student card saved as draft!'
            : 'New student card added & published to Homepage!'
        );
      }

      setShowEditorModal(false);
      await loadStudentCards();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save student card.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (card) => {
    const eff = getEffectiveStudentCard(card);
    const nextActive = !eff.isActive;
    try {
      await saveCmsJson(
        authFetch,
        `${API_BASE_URL}/admin/student-cards/${card._id}`,
        'PUT',
        { isActive: nextActive, saveMode: 'publish' }
      );
      showToast(`${eff.studentName} card ${nextActive ? 'activated' : 'deactivated'}!`);
      await loadStudentCards();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update status.');
    }
  };

  const handlePublishDraft = async (card) => {
    try {
      await saveCmsJson(
        authFetch,
        `${API_BASE_URL}/admin/student-cards/${card._id}/publish`,
        'POST',
        {}
      );
      showToast(`Published changes for "${card.draft?.studentName || card.studentName}"!`);
      await loadStudentCards();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to publish draft.');
    }
  };

  const handleDiscardDraft = async (card) => {
    try {
      await saveCmsJson(
        authFetch,
        `${API_BASE_URL}/admin/student-cards/${card._id}/discard-draft`,
        'POST',
        {}
      );
      showToast('Draft discarded.');
      await loadStudentCards();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to discard draft.');
    }
  };

  const handleMoveOrder = async (card, direction) => {
    const sorted = [...studentCards].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    const idx = sorted.findIndex((c) => c._id === card._id);
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return;

    const items = sorted.map((c, i) => {
      if (i === idx) return { id: c._id, displayOrder: swapIdx + 1 };
      if (i === swapIdx) return { id: c._id, displayOrder: idx + 1 };
      return { id: c._id, displayOrder: i + 1 };
    });

    try {
      await saveCmsJson(authFetch, `${API_BASE_URL}/admin/student-cards/reorder`, 'PUT', {
        items
      });
      showToast('Student card display order updated.');
      await loadStudentCards();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to reorder student cards.');
    }
  };

  const handleDeleteCard = async (card) => {
    if (
      !window.confirm(
        `Delete student card for "${card.studentName}"? You can also Deactivate it instead to preserve records.`
      )
    ) {
      return;
    }
    try {
      await saveCmsJson(authFetch, `${API_BASE_URL}/admin/student-cards/${card._id}`, 'DELETE');
      showToast(`Student card for "${card.studentName}" deleted.`);
      await loadStudentCards();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete student card.');
    }
  };

  return (
    <div>
      {/* Top Banner */}
      <div
        className="admin-card-box"
        style={{
          background: 'linear-gradient(135deg, #0A223B 0%, #163E66 100%)',
          color: '#FFFFFF',
          border: 'none',
          marginBottom: '1.5rem'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap'
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.78rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#F2CA50',
                marginBottom: '0.35rem'
              }}
            >
              <GraduationCap size={16} />
              <span>Student Cards Management</span>
            </div>
            <h2 style={{ color: '#FFFFFF', fontSize: '1.65rem', margin: '0 0 0.35rem' }}>
              Homepage Student Cards ({studentCards.length})
            </h2>
            <p style={{ color: '#CBD5E1', margin: 0, maxWidth: '680px', fontSize: '0.92rem' }}>
              Add, edit, upload student photos, set academic classes &amp; sessions, arrange display order, preview, and publish student achievement cards displayed on the Homepage.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              style={{ backgroundColor: 'rgba(255,255,255,0.14)', color: '#fff' }}
            >
              <ExternalLink size={16} /> View Homepage
            </a>
            <button
              type="button"
              onClick={openCreateModal}
              className="btn"
              style={{ backgroundColor: '#F2CA50', color: '#1E293B', fontWeight: 700 }}
            >
              <Plus size={18} /> Add New Student
            </button>
          </div>
        </div>
      </div>

      {/* Banners */}
      {statusMsg && (
        <div
          style={{
            padding: '0.85rem 1.25rem',
            borderRadius: '8px',
            backgroundColor: '#ECFDF5',
            border: '1px solid #A7F3D0',
            color: '#065F46',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 600
          }}
        >
          <CheckCircle2 size={18} />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          style={{
            padding: '0.85rem 1.25rem',
            borderRadius: '8px',
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#991B1B',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            fontWeight: 600
          }}
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            style={{ background: 'none', border: 'none', color: '#991B1B', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="admin-card-box" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '0.85rem',
            alignItems: 'center'
          }}
        >
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#64748B'
              }}
            />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '2.25rem' }}
              placeholder="Search by student name, rank, achievement..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="form-control"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
          >
            <option value="all">All Classes</option>
            {classOptions.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            value={sessionFilter}
            onChange={(e) => setSessionFilter(e.target.value)}
          >
            <option value="all">All Academic Sessions</option>
            {sessionOptions.map((sess) => (
              <option key={sess} value={sess}>
                {sess}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive / Hidden Only</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="admin-card-box">
        <div className="admin-card-header">
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={20} color="#C49A21" />
            <span>Showing {filteredCards.length} Student Card(s)</span>
          </h3>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748B' }}>
            Loading student cards...
          </div>
        ) : filteredCards.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748B' }}>
            <p style={{ marginBottom: '1rem' }}>No student cards found matching your filters.</p>
            <button type="button" onClick={openCreateModal} className="btn btn-primary">
              <Plus size={16} /> Add New Student
            </button>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '75px' }}>Order</th>
                  <th>Student</th>
                  <th>Class &amp; Session</th>
                  <th>Achievement &amp; Rank</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCards.map((card) => {
                  const eff = getEffectiveStudentCard(card);
                  const thumb = eff.photo ? getUploadUrl(eff.photo) : '';

                  return (
                    <tr key={card._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <span style={{ fontWeight: 700, minWidth: '20px' }}>
                            {eff.displayOrder ?? '-'}
                          </span>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <button
                              type="button"
                              className="btn-icon"
                              style={{ padding: '2px 4px' }}
                              title="Move up"
                              onClick={() => handleMoveOrder(card, -1)}
                            >
                              <ArrowUp size={12} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon"
                              style={{ padding: '2px 4px' }}
                              title="Move down"
                              onClick={() => handleMoveOrder(card, 1)}
                            >
                              <ArrowDown size={12} />
                            </button>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                          <div
                            style={{
                              width: '48px',
                              height: '48px',
                              borderRadius: '50%',
                              overflow: 'hidden',
                              backgroundColor: '#E2E8F0',
                              border: '2px solid #F2CA50',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={eff.studentName}
                                onError={handleAvatarError}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            ) : (
                              <User size={22} color="#64748B" />
                            )}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: '#0F172A' }}>
                              {eff.studentName}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#8C6A12', fontWeight: 600 }}>
                              {eff.cardBadge || 'SCHOOL TOPPER'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>
                          {eff.studentClass}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                          Session {eff.academicSession}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#0D2E4E' }}>
                          {eff.achievementTitle}
                        </div>
                        {eff.rankOrAward && (
                          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#B45309' }}>
                            {eff.rankOrAward}
                          </div>
                        )}
                        {eff.achievementDescription && (
                          <div
                            style={{
                              fontSize: '0.78rem',
                              color: '#64748B',
                              maxWidth: '280px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {eff.achievementDescription}
                          </div>
                        )}
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                          <span className={`status-badge ${eff.isActive ? 'active' : 'inactive'}`}>
                            {eff.isActive ? 'Active' : 'Inactive'}
                          </span>
                          {card.hasDraft && (
                            <span
                              className="status-badge"
                              style={{ backgroundColor: '#FEF3C7', color: '#92400E' }}
                            >
                              Unpublished Draft
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        <div className="action-btn-group" style={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn-icon"
                            title="Preview Card"
                            onClick={() => setPreviewCard(eff)}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon"
                            title="Edit Student Card"
                            onClick={() => openEditModal(card)}
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon"
                            title={eff.isActive ? 'Deactivate' : 'Activate'}
                            onClick={() => handleToggleActive(card)}
                          >
                            {eff.isActive ? <EyeOff size={15} /> : <CheckCircle2 size={15} />}
                          </button>
                          {card.hasDraft && (
                            <>
                              <button
                                type="button"
                                className="btn-icon"
                                style={{ borderColor: '#16A34A', color: '#16A34A' }}
                                title="Publish Draft Live"
                                onClick={() => handlePublishDraft(card)}
                              >
                                <Send size={15} />
                              </button>
                              <button
                                type="button"
                                className="btn-icon"
                                title="Discard Draft"
                                onClick={() => handleDiscardDraft(card)}
                              >
                                <RotateCcw size={15} />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            className="btn-icon danger"
                            title="Delete Student Card"
                            onClick={() => handleDeleteCard(card)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showEditorModal && (
        <div className="admin-modal-backdrop" onClick={() => setShowEditorModal(false)}>
          <div
            className="admin-modal-content"
            style={{ maxWidth: '820px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.25rem',
                paddingBottom: '0.85rem',
                borderBottom: '1px solid var(--border-color)'
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: 'var(--primary-navy)' }}>
                  {formData._id ? 'Edit Student Card' : 'Add New Student Card'}
                </h3>
                <span style={{ fontSize: '0.82rem', color: '#64748B' }}>
                  Preview your changes before publishing live to the MPSA Homepage.
                </span>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setShowEditorModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <ImageInputSelector
              label="Student Photograph"
              value={formData.photo}
              onChange={(val) => setFormData((prev) => ({ ...prev, photo: val }))}
              placeholder="Upload student photo or paste image URL"
              isAvatar
              uploadPreset="student"
            />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1rem'
              }}
            >
              <div className="form-group">
                <label className="form-label">Student Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.studentName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, studentName: e.target.value }))}
                  placeholder="Full name of student"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Class *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.studentClass}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, studentClass: e.target.value }))
                  }
                  placeholder="e.g. Class XII Science"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Academic Session *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.academicSession}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, academicSession: e.target.value }))
                  }
                  placeholder="e.g. 2025–26"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Achievement Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.achievementTitle}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, achievementTitle: e.target.value }))
                  }
                  placeholder="e.g. Class XII Board Topper"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Rank / Award (Optional)</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.rankOrAward}
                  onChange={(e) => setFormData((prev) => ({ ...prev, rankOrAward: e.target.value }))}
                  placeholder="e.g. 96.8% • AIR 14"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Card Label / Badge</label>
                <select
                  className="form-control"
                  value={formData.cardBadge}
                  onChange={(e) => setFormData((prev) => ({ ...prev, cardBadge: e.target.value }))}
                >
                  <option value="SCHOOL TOPPER">SCHOOL TOPPER</option>
                  <option value="STUDENT ACHIEVEMENT">STUDENT ACHIEVEMENT</option>
                  <option value="OLYMPIAD LAUREATE">OLYMPIAD LAUREATE</option>
                  <option value="SPORTS CHAMPION">SPORTS CHAMPION</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Display Order</label>
                <input
                  type="number"
                  className="form-control"
                  value={formData.displayOrder}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, displayOrder: Number(e.target.value) || 0 }))
                  }
                />
              </div>

              <div
                className="form-group"
                style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', paddingTop: '1.5rem' }}
              >
                <input
                  id="studentCardActive"
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData((prev) => ({ ...prev, isActive: e.target.checked }))}
                />
                <label htmlFor="studentCardActive" style={{ fontWeight: 600, cursor: 'pointer' }}>
                  Active (Show on Public Homepage)
                </label>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '0.5rem' }}>
              <label className="form-label">Achievement Description</label>
              <textarea
                rows={3}
                className="form-control"
                value={formData.achievementDescription}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, achievementDescription: e.target.value }))
                }
                placeholder="Describe the student's accomplishment..."
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
                marginTop: '1.25rem',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-color)'
              }}
            >
              <button
                type="button"
                className="btn"
                style={{ backgroundColor: '#F1F5F9', color: '#0D2E4E' }}
                onClick={() => setPreviewCard(formData)}
              >
                <Eye size={16} /> Preview Card
              </button>

              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn"
                  style={{ backgroundColor: '#E2E8F0', color: '#334155' }}
                  onClick={() => setShowEditorModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveStudentCard('draft')}
                  className="btn"
                  style={{ backgroundColor: '#FEF3C7', color: '#92400E', fontWeight: 700 }}
                >
                  <Save size={16} /> Save Draft
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveStudentCard('publish')}
                  className="btn btn-primary"
                >
                  <Send size={16} /> {saving ? 'Saving...' : 'Publish Live'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewCard && (
        <div className="admin-modal-backdrop" onClick={() => setPreviewCard(null)}>
          <div
            className="admin-modal-content"
            style={{ maxWidth: '520px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.15rem'
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: 'var(--primary-navy)' }}>
                  Homepage Student Card Preview
                </h3>
                <span style={{ fontSize: '0.82rem', color: '#64748B' }}>
                  {previewCard._showingDraft ? 'Showing Unpublished Draft' : 'Rendered Preview'}
                </span>
              </div>
              <button type="button" className="btn-icon" onClick={() => setPreviewCard(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '1rem', borderRadius: '14px', background: '#0b1017' }}>
              <StudentCardPreview card={previewCard} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1.25rem' }}>
              {previewCard.hasDraft && previewCard._id && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={async () => {
                    await handlePublishDraft(previewCard);
                    setPreviewCard(null);
                  }}
                >
                  <Send size={15} /> Publish Live
                </button>
              )}
              <button
                type="button"
                className="btn"
                style={{ backgroundColor: '#E2E8F0', color: '#334155' }}
                onClick={() => setPreviewCard(null)}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
