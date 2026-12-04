import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Save,
  Send,
  RotateCcw,
  Monitor,
  Tablet,
  Smartphone,
  Image as ImageIcon,
  Type,
  Award,
  Layers,
  Navigation as NavIcon,
  Palette,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Crosshair,
  Plus,
  Trash2,
  Edit2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, getUploadUrl } from '../../config/api';
import { clearApiCache } from '../../services/api';
import { DEFAULT_HOME_CONFIG, mergeHomeConfig, buildSpatialThemeVars } from '../../data/spatialHomeDefaults';
import { SCHOOL_CONFIG } from '../../data/config';
import SpatialHero from '../../components/spatial/SpatialHero';
import SpatialHomeContent from '../../components/spatial/SpatialHomeContent';
import ImageInputSelector from '../components/ImageInputSelector';
import '../../styles/home.css';

const TABS = [
  { id: 'hero', label: 'Hero & Image Framing', icon: ImageIcon },
  { id: 'text', label: 'Hero Text & CTAs', icon: Type },
  { id: 'cards', label: 'Achievement Cards', icon: Award },
  { id: 'sections', label: 'Sections', icon: Layers },
  { id: 'navigation', label: 'Navigation', icon: NavIcon },
  { id: 'theme', label: 'Glass & Theme', icon: Palette }
];

const EMPTY_CARD_FORM = {
  title: '',
  year: '2026',
  category: 'Academic',
  image: '',
  description: '',
  isPublished: true,
  cardType: 'topper',
  cardTitle: 'TOPPER',
  studentName: '',
  studentClass: '',
  rank: '',
  percentage: '',
  competitionOrExam: '',
  session: '2025–26',
  linkTo: '/achievements',
  positionSide: 'auto',
  showOnHome: true,
  displayOrder: 1
};

export default function ManageHomepage() {
  const { authFetch } = useAuth();

  const [activeTab, setActiveTab] = useState('hero');
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [showPreview, setShowPreview] = useState(true);

  const [draft, setDraft] = useState(DEFAULT_HOME_CONFIG);
  const [contactSettings, setContactSettings] = useState(SCHOOL_CONFIG);
  const [achievements, setAchievements] = useState([]);
  const [advantages, setAdvantages] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [aboutSettings, setAboutSettings] = useState(null);

  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [lastDraftAt, setLastDraftAt] = useState(null);
  const [lastPublishedAt, setLastPublishedAt] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Quick Achievement Card Modal inside Homepage Editor
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [cardForm, setCardForm] = useState(EMPTY_CARD_FORM);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cfgRes, contactRes, achRes, advRes, galRes, abtRes] = await Promise.all([
        authFetch(`${API_BASE_URL}/admin/home-config`),
        fetch(`${API_BASE_URL}/public/contact-settings`),
        authFetch(`${API_BASE_URL}/admin/achievements`),
        authFetch(`${API_BASE_URL}/admin/advantages`),
        fetch(`${API_BASE_URL}/public/gallery?limit=4`),
        fetch(`${API_BASE_URL}/public/about-settings`)
      ]);

      if (cfgRes.ok) {
        const cfgJson = await cfgRes.json();
        if (cfgJson?.draft) setDraft(mergeHomeConfig(cfgJson.draft));
        setLastDraftAt(cfgJson?.lastDraftSavedAt || null);
        setLastPublishedAt(cfgJson?.lastPublishedAt || null);
      }
      if (contactRes.ok) setContactSettings(await contactRes.json());
      if (achRes.ok) {
        const achData = await achRes.json();
        if (Array.isArray(achData)) setAchievements(achData);
      }
      if (advRes.ok) {
        const advData = await advRes.json();
        if (Array.isArray(advData)) setAdvantages(advData);
      }
      if (galRes.ok) {
        const galJson = await galRes.json();
        setGallery(Array.isArray(galJson) ? galJson : (galJson?.data || []));
      }
      if (abtRes.ok) setAboutSettings(await abtRes.json());
    } catch (err) {
      setErrorMessage(err.message || 'Could not load homepage configuration.');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const notify = (msg) => {
    setErrorMessage('');
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 4000);
  };

  const updateHero = (patch) => {
    setHasUnsaved(true);
    setDraft((prev) => ({
      ...prev,
      hero: { ...prev.hero, ...patch }
    }));
  };

  // Automatically reset framing defaults when a NEW student image is uploaded/selected
  const handleStudentImageChange = (newUrl) => {
    if (newUrl === draft.hero.studentImage) return;
    updateHero({
      studentImage: newUrl,
      studentImageScale: 1,
      studentImagePosX: 0,
      studentImagePosY: 0,
      focalPointX: 50,
      focalPointY: 32
    });
  };

  const handleFocalClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    updateHero({
      focalPointX: Math.min(100, Math.max(0, x)),
      focalPointY: Math.min(100, Math.max(0, y))
    });
  };

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    setErrorMessage('');
    try {
      const res = await authFetch(`${API_BASE_URL}/admin/home-config/draft`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to save draft');
      setHasUnsaved(false);
      setLastDraftAt(json.lastDraftSavedAt || new Date().toISOString());
      notify('Draft saved. Preview changes before publishing.');
    } catch (err) {
      setErrorMessage(err.message || 'Error saving draft.');
    } finally {
      setSavingDraft(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    setErrorMessage('');
    try {
      const res = await authFetch(`${API_BASE_URL}/admin/home-config/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to publish');
      clearApiCache();
      setHasUnsaved(false);
      setLastDraftAt(json.lastDraftSavedAt || new Date().toISOString());
      setLastPublishedAt(json.lastPublishedAt || new Date().toISOString());
      notify('Spatial UI Homepage published live!');
    } catch (err) {
      setErrorMessage(err.message || 'Error publishing homepage.');
    } finally {
      setPublishing(false);
    }
  };

  const handleResetDraft = async () => {
    if (!window.confirm('Discard unpublished draft changes and revert to the live published homepage?')) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/admin/home-config/reset-draft`, { method: 'POST' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Could not reset draft');
      setDraft(mergeHomeConfig(json.draft));
      setHasUnsaved(false);
      notify('Draft reverted to the live published configuration.');
    } catch (err) {
      setErrorMessage(err.message || 'Error resetting draft.');
    }
  };

  // Achievement card quick controls
  const toggleCardHome = async (ach) => {
    try {
      const res = await authFetch(`${API_BASE_URL}/admin/achievements/${ach._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ showOnHome: !ach.showOnHome })
      });
      if (!res.ok) throw new Error('Failed to update card visibility');
      const data = await res.json();
      setAchievements((prev) => prev.map((item) => (item._id === ach._id ? data.achievement : item)));
      clearApiCache();
      notify(`Card "${ach.studentName || ach.title}" ${!ach.showOnHome ? 'enabled' : 'hidden'} on homepage.`);
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const saveCardModal = async (e) => {
    e.preventDefault();
    try {
      const endpoint = editingCard?._id
        ? `${API_BASE_URL}/admin/achievements/${editingCard._id}`
        : `${API_BASE_URL}/admin/achievements`;
      const method = editingCard?._id ? 'PUT' : 'POST';

      const res = await authFetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cardForm)
      });
      if (!res.ok) throw new Error('Could not save achievement card');
      const achRes = await authFetch(`${API_BASE_URL}/admin/achievements`);
      if (achRes.ok) setAchievements(await achRes.json());
      clearApiCache();
      setCardModalOpen(false);
      notify('Achievement card saved!');
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const deleteCard = async (id) => {
    if (!window.confirm('Delete this achievement card?')) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/admin/achievements/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setAchievements((prev) => prev.filter((a) => a._id !== id));
      clearApiCache();
      notify('Achievement card deleted.');
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  // Section helpers
  const updateSection = (key, patch) => {
    setHasUnsaved(true);
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.key === key ? { ...s, ...patch } : s))
    }));
  };

  const moveSection = (index, direction) => {
    const sorted = draft.sections.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const temp = sorted[index];
    sorted[index] = sorted[targetIdx];
    sorted[targetIdx] = temp;
    const reindexed = sorted.map((s, idx) => ({ ...s, order: idx + 1 }));
    setHasUnsaved(true);
    setDraft((prev) => ({ ...prev, sections: reindexed }));
  };

  // Navigation helpers
  const updateNavItem = (id, patch) => {
    setHasUnsaved(true);
    setDraft((prev) => ({
      ...prev,
      navigation: prev.navigation.map((n) => (n.id === id ? { ...n, ...patch } : n))
    }));
  };

  // Theme helpers
  const updateTheme = (patch) => {
    setHasUnsaved(true);
    setDraft((prev) => ({
      ...prev,
      theme: { ...prev.theme, ...patch }
    }));
  };

  const themeVars = useMemo(() => buildSpatialThemeVars(draft.theme), [draft.theme]);
  const sortedSections = useMemo(
    () => draft.sections.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [draft.sections]
  );

  const previewImageUrl = draft.hero.studentImage
    ? (draft.hero.studentImage.startsWith('/images/') ? draft.hero.studentImage : getUploadUrl(draft.hero.studentImage))
    : '';

  if (loading) {
    return <div className="admin-card-box">Loading Spatial Homepage Editor...</div>;
  }

  return (
    <div>
      {/* Header & Draft / Publish Toolbar */}
      <div className="admin-card-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)' }}>
            Spatial UI Homepage Studio
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Customize the hero scene, student framing, floating achievement cards, navigation, sections, and glass theme. Preview across devices before publishing.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <span className={`status-badge ${hasUnsaved ? 'draft' : 'published'}`}>
              {hasUnsaved ? 'Unsaved Edits' : 'Draft Synced'}
            </span>
            {lastDraftAt && <span>Draft saved: {new Date(lastDraftAt).toLocaleString()}</span>}
            {lastPublishedAt && <span>Last published: {new Date(lastPublishedAt).toLocaleString()}</span>}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setShowPreview((p) => !p)}
          >
            {showPreview ? <EyeOff size={15} /> : <Eye size={15} />}
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleResetDraft}
          >
            <RotateCcw size={15} /> Revert Draft
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleSaveDraft}
            disabled={savingDraft}
          >
            <Save size={15} /> {savingDraft ? 'Saving...' : 'Save Draft'}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handlePublish}
            disabled={publishing}
          >
            <Send size={15} /> {publishing ? 'Publishing...' : 'Publish Live'}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="alert-success-custom" style={{ marginBottom: '1.25rem' }}>
          <CheckCircle2 size={20} /> {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="placeholder-notice" style={{ borderLeftColor: '#DC2626', backgroundColor: '#FEF2F2', color: '#991B1B', marginBottom: '1.25rem' }}>
          {errorMessage}
        </div>
      )}

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`btn btn-sm ${active ? 'btn-secondary' : 'btn-outline'}`}
            >
              <Icon size={15} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Editor Panels */}
      <div className="admin-card-box">
        {activeTab === 'hero' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '1.75rem' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '1rem' }}>
                Student Hero Image &amp; Backdrop
              </h3>

              <ImageInputSelector
                label="Student / Primary Hero Image"
                value={draft.hero.studentImage}
                onChange={handleStudentImageChange}
                placeholder="Paste image URL or upload student photo"
                uploadPreset="hero"
              />

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontWeight: 600, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={draft.hero.showStudentImage !== false}
                  onChange={(e) => updateHero({ showStudentImage: e.target.checked })}
                />
                Show Student / Hero Image
              </label>

              {/* Click-to-Set Focal Point */}
              {previewImageUrl && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <label style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--primary-navy)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Crosshair size={14} /> Click Image to Set Focal Point ({draft.hero.focalPointX}%, {draft.hero.focalPointY}%)
                    </label>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}
                      onClick={() => updateHero({ studentImageScale: 1, studentImagePosX: 0, studentImagePosY: 0, focalPointX: 50, focalPointY: 32 })}
                    >
                      Reset Framing
                    </button>
                  </div>
                  <div
                    onClick={handleFocalClick}
                    style={{
                      position: 'relative',
                      width: '100%',
                      height: '200px',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      cursor: 'crosshair',
                      border: '2px solid var(--border-color)'
                    }}
                  >
                    <img
                      src={previewImageUrl}
                      alt="Focal point selector"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        left: `${draft.hero.focalPointX}%`,
                        top: `${draft.hero.focalPointY}%`,
                        transform: 'translate(-50%, -50%)',
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        border: '2px solid #FFFFFF',
                        backgroundColor: 'rgba(212, 167, 44, 0.85)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                        pointerEvents: 'none'
                      }}
                    />
                  </div>
                </div>
              )}

              <div style={{ padding: '1rem', borderRadius: '10px', backgroundColor: 'var(--bg-soft)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--primary-navy)', marginBottom: '0.75rem' }}>
                  Optional Separate Environment Background
                </div>
                <div className="form-group">
                  <label>Background Media Type</label>
                  <select
                    className="form-control"
                    value={draft.hero.backgroundMediaType || 'image'}
                    onChange={(e) => updateHero({ backgroundMediaType: e.target.value })}
                  >
                    <option value="image">Image / Natural Gradient</option>
                    <option value="video">Background Video URL (MP4/WebM)</option>
                  </select>
                </div>

                {draft.hero.backgroundMediaType === 'video' ? (
                  <div className="form-group">
                    <label>Video URL</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="https://.../campus-loop.mp4"
                      value={draft.hero.backgroundVideoUrl || ''}
                      onChange={(e) => updateHero({ backgroundVideoUrl: e.target.value })}
                    />
                  </div>
                ) : (
                  <ImageInputSelector
                    label="Backdrop Image (Optional)"
                    value={draft.hero.backgroundImage || ''}
                    onChange={(url) => updateHero({ backgroundImage: url })}
                    placeholder="Optional backdrop image URL"
                    uploadPreset="hero"
                  />
                )}

                <div className="form-group">
                  <label>Background Blur: {draft.hero.backgroundBlur || 0}px</label>
                  <input
                    type="range"
                    min="0"
                    max="12"
                    step="1"
                    value={draft.hero.backgroundBlur || 0}
                    onChange={(e) => updateHero({ backgroundBlur: Number(e.target.value) })}
                    style={{ width: '100%' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.75rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Background X: {draft.hero.backgroundPosX ?? 50}%</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={draft.hero.backgroundPosX ?? 50}
                      onChange={(e) => updateHero({ backgroundPosX: Number(e.target.value) })}
                      style={{ width: '100%' }}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Background Y: {draft.hero.backgroundPosY ?? 50}%</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={draft.hero.backgroundPosY ?? 50}
                      onChange={(e) => updateHero({ backgroundPosY: Number(e.target.value) })}
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '1rem' }}>
                Scale, Position, Fit &amp; Crop Controls
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Image Fit</label>
                  <select
                    className="form-control"
                    value={draft.hero.studentImageFit || 'cover'}
                    onChange={(e) => updateHero({ studentImageFit: e.target.value })}
                  >
                    <option value="cover">Cover (Natural Full Scene)</option>
                    <option value="contain">Contain (Full Uncropped)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Crop / Frame Shape</label>
                  <select
                    className="form-control"
                    value={draft.hero.cropShape || 'full'}
                    onChange={(e) => updateHero({ cropShape: e.target.value })}
                  >
                    <option value="full">Full Environment Scene</option>
                    <option value="soft-edge">Soft Feathered Blend</option>
                    <option value="rounded">Floating Rounded Frame</option>
                    <option value="arch">Editorial Arch Frame</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Aspect Ratio Preset</label>
                <select
                  className="form-control"
                  value={draft.hero.cropAspect || 'free'}
                  onChange={(e) => updateHero({ cropAspect: e.target.value })}
                >
                  <option value="free">Adaptive Free Frame</option>
                  <option value="16:9">16:9 Widescreen</option>
                  <option value="4:3">4:3 Classic</option>
                  <option value="3:4">3:4 Portrait</option>
                  <option value="1:1">1:1 Square</option>
                </select>
              </div>

              <div className="form-group">
                <label>Zoom / Scale: {Number(draft.hero.studentImageScale || 1).toFixed(2)}x</label>
                <input
                  type="range"
                  min="0.7"
                  max="1.8"
                  step="0.02"
                  value={draft.hero.studentImageScale || 1}
                  onChange={(e) => updateHero({ studentImageScale: Number(e.target.value) })}
                  style={{ width: '100%' }}
                />
              </div>

              <div className="form-group">
                <label>Horizontal Offset: {draft.hero.studentImagePosX || 0}%</label>
                <input
                  type="range"
                  min="-40"
                  max="40"
                  step="1"
                  value={draft.hero.studentImagePosX || 0}
                  onChange={(e) => updateHero({ studentImagePosX: Number(e.target.value) })}
                  style={{ width: '100%' }}
                />
              </div>

              <div className="form-group">
                <label>Vertical Offset: {draft.hero.studentImagePosY || 0}%</label>
                <input
                  type="range"
                  min="-40"
                  max="40"
                  step="1"
                  value={draft.hero.studentImagePosY || 0}
                  onChange={(e) => updateHero({ studentImagePosY: Number(e.target.value) })}
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Focal Point X: {draft.hero.focalPointX ?? 66}%</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={draft.hero.focalPointX ?? 66}
                    onChange={(e) => updateHero({ focalPointX: Number(e.target.value) })}
                    style={{ width: '100%' }}
                  />
                </div>
                <div className="form-group">
                  <label>Focal Point Y: {draft.hero.focalPointY ?? 32}%</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={draft.hero.focalPointY ?? 32}
                    onChange={(e) => updateHero({ focalPointY: Number(e.target.value) })}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'text' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            <div>
              <div className="form-group">
                <label>School Name Eyebrow</label>
                <input
                  type="text"
                  className="form-control"
                  value={draft.hero.schoolName}
                  onChange={(e) => updateHero({ schoolName: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Main Heading (use Enter for line break)</label>
                <textarea
                  rows="3"
                  className="form-control"
                  value={draft.hero.heading}
                  onChange={(e) => updateHero({ heading: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Subtitle</label>
                <input
                  type="text"
                  className="form-control"
                  value={draft.hero.subtitle}
                  onChange={(e) => updateHero({ subtitle: e.target.value })}
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Search Pill Placeholder</label>
                  <input
                    type="text"
                    className="form-control"
                    value={draft.hero.searchPlaceholder || 'Find Your Path...'}
                    onChange={(e) => updateHero({ searchPlaceholder: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Search Submit Destination</label>
                  <input
                    type="text"
                    className="form-control"
                    value={draft.hero.searchDestination || '/academics'}
                    onChange={(e) => updateHero({ searchDestination: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Explore Button Label</label>
                  <input
                    type="text"
                    className="form-control"
                    value={draft.hero.primaryCtaLabel}
                    onChange={(e) => updateHero({ primaryCtaLabel: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Explore Button Destination</label>
                  <input
                    type="text"
                    className="form-control"
                    value={draft.hero.primaryCtaLink}
                    onChange={(e) => updateHero({ primaryCtaLink: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label>Text Position Inside Screen</label>
                  <select
                    className="form-control"
                    value={draft.hero.textPosition || 'left'}
                    onChange={(e) => updateHero({ textPosition: e.target.value })}
                  >
                    <option value="left">Left (Keeps Right Student Clear)</option>
                    <option value="center">Center</option>
                    <option value="right">Right (Keeps Left Clear)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Text Alignment</label>
                  <select
                    className="form-control"
                    value={draft.hero.textAlignment || 'left'}
                    onChange={(e) => updateHero({ textAlignment: e.target.value })}
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Heading Size</label>
                  <select
                    className="form-control"
                    value={draft.hero.headingSize || 'md'}
                    onChange={(e) => updateHero({ headingSize: e.target.value })}
                  >
                    <option value="sm">Compact</option>
                    <option value="md">Balanced</option>
                    <option value="lg">Editorial Large</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <input type="checkbox" checked={draft.hero.showSchoolName !== false} onChange={(e) => updateHero({ showSchoolName: e.target.checked })} />
                  School Name
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <input type="checkbox" checked={draft.hero.showHeading !== false} onChange={(e) => updateHero({ showHeading: e.target.checked })} />
                  Heading
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <input type="checkbox" checked={draft.hero.showSubtitle !== false} onChange={(e) => updateHero({ showSubtitle: e.target.checked })} />
                  Subtitle
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <input type="checkbox" checked={draft.hero.showSearchInput !== false} onChange={(e) => updateHero({ showSearchInput: e.target.checked })} />
                  Path Input
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <input type="checkbox" checked={draft.hero.showButtons !== false} onChange={(e) => updateHero({ showButtons: e.target.checked })} />
                  Explore Button
                </label>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'cards' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={draft.hero.showAchievementCards !== false}
                    onChange={(e) => updateHero({ showAchievementCards: e.target.checked })}
                  />
                  Display Floating Achievement Cards
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                  Max Cards:
                  <select
                    className="form-control"
                    style={{ width: '90px', padding: '0.35rem 0.5rem' }}
                    value={draft.hero.maxAchievementCards || 3}
                    onChange={(e) => updateHero({ maxAchievementCards: Number(e.target.value) })}
                  >
                    <option value={2}>2 Cards</option>
                    <option value={3}>3 Cards</option>
                  </select>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={draft.hero.rotateAchievementCards !== false}
                    onChange={(e) => updateHero({ rotateAchievementCards: e.target.checked })}
                  />
                  Gentle Auto-Rotation
                </label>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setEditingCard(null);
                  setCardForm({ ...EMPTY_CARD_FORM, displayOrder: achievements.length + 1 });
                  setCardModalOpen(true);
                }}
              >
                <Plus size={15} /> Add Achievement Card
              </button>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Type</th>
                    <th>Student / Card Title</th>
                    <th>Details</th>
                    <th>Homepage</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {achievements.map((ach) => (
                    <tr key={ach._id}>
                      <td>#{ach.displayOrder || 0}</td>
                      <td><span className="degree-tag" style={{ textTransform: 'capitalize' }}>{ach.cardType || 'achievement'}</span></td>
                      <td>
                        <strong>{ach.studentName || ach.title}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{ach.cardTitle || ach.category}</div>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {[ach.studentClass, ach.rank, ach.percentage, ach.competitionOrExam, ach.session || ach.year].filter(Boolean).join(' • ')}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => toggleCardHome(ach)}
                          className={`btn btn-sm ${ach.showOnHome ? 'btn-primary' : 'btn-outline'}`}
                          style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem' }}
                        >
                          {ach.showOnHome ? 'Visible on Home' : 'Hidden'}
                        </button>
                      </td>
                      <td>
                        <div className="action-btn-group">
                          <button
                            type="button"
                            className="btn-icon"
                            onClick={() => {
                              setEditingCard(ach);
                              setCardForm({ ...EMPTY_CARD_FORM, ...ach });
                              setCardModalOpen(true);
                            }}
                          >
                            <Edit2 size={15} />
                          </button>
                          <button type="button" className="btn-icon danger" onClick={() => deleteCard(ach._id)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'sections' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {sortedSections.map((sec, idx) => (
              <div
                key={sec.key}
                style={{
                  padding: '1.25rem',
                  borderRadius: '12px',
                  backgroundColor: 'var(--bg-soft)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <strong style={{ textTransform: 'capitalize', color: 'var(--primary-navy)' }}>
                      Section #{idx + 1}: {sec.key}
                    </strong>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.88rem', fontWeight: 600 }}>
                      <input
                        type="checkbox"
                        checked={sec.enabled !== false}
                        onChange={(e) => updateSection(sec.key, { enabled: e.target.checked })}
                      />
                      Enabled
                    </label>
                  </div>
                  <div className="action-btn-group">
                    <button type="button" className="btn-icon" onClick={() => moveSection(idx, -1)} disabled={idx === 0} title="Move Up">
                      <ArrowUp size={15} />
                    </button>
                    <button type="button" className="btn-icon" onClick={() => moveSection(idx, 1)} disabled={idx === sortedSections.length - 1} title="Move Down">
                      <ArrowDown size={15} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Badge</label>
                    <input type="text" className="form-control" value={sec.badge || ''} onChange={(e) => updateSection(sec.key, { badge: e.target.value })} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Section Title</label>
                    <input type="text" className="form-control" value={sec.title || ''} onChange={(e) => updateSection(sec.key, { title: e.target.value })} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Button Label</label>
                    <input type="text" className="form-control" value={sec.ctaLabel || ''} onChange={(e) => updateSection(sec.key, { ctaLabel: e.target.value })} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Button Destination</label>
                    <input type="text" className="form-control" value={sec.ctaLink || ''} onChange={(e) => updateSection(sec.key, { ctaLink: e.target.value })} />
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: '0.85rem', marginBottom: sec.key === 'about' ? '0.85rem' : 0 }}>
                  <label>Short Description</label>
                  <textarea rows="2" className="form-control" value={sec.description || ''} onChange={(e) => updateSection(sec.key, { description: e.target.value })} />
                </div>

                {sec.key === 'about' && (
                  <ImageInputSelector
                    label="About Section Preview Image"
                    value={sec.image || ''}
                    onChange={(url) => updateSection('about', { image: url })}
                    placeholder="Upload or paste campus preview image URL"
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'navigation' && (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Enabled</th>
                  <th>Label</th>
                  <th>Destination Path</th>
                  <th>Style</th>
                </tr>
              </thead>
              <tbody>
                {draft.navigation.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={item.enabled !== false}
                        onChange={(e) => updateNavItem(item.id, { enabled: e.target.checked })}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="form-control"
                        value={item.label}
                        onChange={(e) => updateNavItem(item.id, { label: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="form-control"
                        value={item.to}
                        onChange={(e) => updateNavItem(item.id, { to: e.target.value })}
                      />
                    </td>
                    <td>
                      <span className="degree-tag">{item.isCta ? 'Primary Pill CTA' : 'Glass Link'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'theme' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
            <div className="form-group">
              <label>Glass Surface Tone</label>
              <select
                className="form-control"
                value={draft.theme.glassTone || 'clear-glass'}
                onChange={(e) => updateTheme({ glassTone: e.target.value })}
              >
                <option value="clear-glass">Clear Spatial Glass (Recommended)</option>
                <option value="light-frost">Light Frost (Silver Glass)</option>
                <option value="warm-stone">Warm Stone Glass</option>
                <option value="deep-charcoal">Deep Charcoal Glass</option>
              </select>
            </div>

            <div className="form-group">
              <label>Environment Background Tone</label>
              <select
                className="form-control"
                value={draft.theme.backgroundStyle || 'warm-neutral'}
                onChange={(e) => updateTheme({ backgroundStyle: e.target.value })}
              >
                <option value="warm-neutral">Warm Neutral Daylight</option>
                <option value="soft-sand">Soft Sand Limestone</option>
                <option value="slate-daylight">Cool Slate Daylight</option>
              </select>
            </div>

            <div className="form-group">
              <label>Glass Border Appearance</label>
              <select
                className="form-control"
                value={draft.theme.borderStyle || 'subtle'}
                onChange={(e) => updateTheme({ borderStyle: e.target.value })}
              >
                <option value="subtle">Subtle Frosted Edge</option>
                <option value="crisp">Crisp Highlighted Edge</option>
                <option value="minimal">Ultra-Minimal Edge</option>
              </select>
            </div>

            <div className="form-group">
              <label>Glass Opacity: {Math.round((draft.theme.glassOpacity ?? 0.2) * 100)}%</label>
              <input
                type="range"
                min="0.08"
                max="0.75"
                step="0.02"
                value={draft.theme.glassOpacity ?? 0.2}
                onChange={(e) => updateTheme({ glassOpacity: Number(e.target.value) })}
                style={{ width: '100%' }}
              />
            </div>

            <div className="form-group">
              <label>Backdrop Blur: {draft.theme.glassBlur ?? 14}px</label>
              <input
                type="range"
                min="6"
                max="28"
                step="1"
                value={draft.theme.glassBlur ?? 14}
                onChange={(e) => updateTheme({ glassBlur: Number(e.target.value) })}
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label>Accent Gold</label>
                <input type="color" className="form-control" style={{ height: '42px', padding: '4px' }} value={draft.theme.accentColor || '#E4B853'} onChange={(e) => updateTheme({ accentColor: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Primary Navy</label>
                <input type="color" className="form-control" style={{ height: '42px', padding: '4px' }} value={draft.theme.secondaryColor || '#123B63'} onChange={(e) => updateTheme({ secondaryColor: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Text Color</label>
                <input type="color" className="form-control" style={{ height: '42px', padding: '4px' }} value={draft.theme.textColor || '#FFFFFF'} onChange={(e) => updateTheme({ textColor: e.target.value })} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live Preview Viewport (Desktop / Tablet / Mobile) */}
      {showPreview && (
        <div className="admin-card-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--primary-navy)' }}>
                Live Draft Preview
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Inspect desktop, tablet, and mobile layouts before clicking Publish Live.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${previewDevice === 'desktop' ? 'btn-secondary' : 'btn-outline'}`}
                onClick={() => setPreviewDevice('desktop')}
              >
                <Monitor size={15} /> Desktop
              </button>
              <button
                type="button"
                className={`btn btn-sm ${previewDevice === 'tablet' ? 'btn-secondary' : 'btn-outline'}`}
                onClick={() => setPreviewDevice('tablet')}
              >
                <Tablet size={15} /> Tablet
              </button>
              <button
                type="button"
                className={`btn btn-sm ${previewDevice === 'mobile' ? 'btn-secondary' : 'btn-outline'}`}
                onClick={() => setPreviewDevice('mobile')}
              >
                <Smartphone size={15} /> Mobile
              </button>
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#D6D1C7',
              padding: previewDevice === 'desktop' ? '0' : '1.25rem',
              borderRadius: '16px',
              overflowX: 'auto',
              border: '1px solid var(--border-color)'
            }}
          >
            <div
              className="spatial-preview-frame"
              data-preview-device={previewDevice}
              style={{
                width: previewDevice === 'mobile' ? '390px' : previewDevice === 'tablet' ? '820px' : '100%',
                margin: '0 auto',
                borderRadius: '14px',
                overflow: 'hidden',
                boxShadow: '0 20px 50px rgba(0,0,0,0.18)',
                background: '#fff'
              }}
            >
              <div
                className="spatial-home"
                style={themeVars}
                data-glass-tone={draft.theme?.glassTone || 'clear-glass'}
                data-border-style={draft.theme?.borderStyle || 'subtle'}
                data-bg-style={draft.theme?.backgroundStyle || 'warm-neutral'}
              >
                <SpatialHero
                  config={draft}
                  contactSettings={contactSettings}
                  achievements={achievements}
                  previewMode={true}
                  previewDevice={previewDevice}
                />
                <SpatialHomeContent
                  config={draft}
                  advantages={advantages}
                  achievements={achievements}
                  gallery={gallery}
                  aboutSettings={aboutSettings}
                  contactSettings={contactSettings}
                  previewMode={true}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Achievement Card Add/Edit Modal */}
      {cardModalOpen && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-content">
            <h3 style={{ fontSize: '1.3rem', color: 'var(--primary-navy)', marginBottom: '1rem' }}>
              {editingCard ? 'Edit Spatial Achievement Card' : 'Add Spatial Achievement Card'}
            </h3>
            <form onSubmit={saveCardModal}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label>Card Type</label>
                  <select className="form-control" value={cardForm.cardType} onChange={(e) => setCardForm({ ...cardForm, cardType: e.target.value })}>
                    <option value="news">Latest News</option>
                    <option value="topper">Topper Card</option>
                    <option value="tour">Campus Tour</option>
                    <option value="achievement">Student Achievement</option>
                    <option value="highlight">School Highlight</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Card Title Label</label>
                  <input type="text" className="form-control" value={cardForm.cardTitle} onChange={(e) => setCardForm({ ...cardForm, cardTitle: e.target.value })} placeholder="LATEST NEWS / TOPPER / CAMPUS TOUR" />
                </div>
                <div className="form-group">
                  <label>Side Position</label>
                  <select className="form-control" value={cardForm.positionSide || 'auto'} onChange={(e) => setCardForm({ ...cardForm, positionSide: e.target.value })}>
                    <option value="auto">Auto (Balanced)</option>
                    <option value="left">Left of Glass Screen</option>
                    <option value="right">Right of Glass Screen</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Headline / Title *</label>
                <input type="text" className="form-control" value={cardForm.title} onChange={(e) => setCardForm({ ...cardForm, title: e.target.value })} required />
              </div>

              {(cardForm.cardType === 'topper' || cardForm.cardType === 'achievement') && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                  <div className="form-group"><label>Student Name</label><input type="text" className="form-control" value={cardForm.studentName} onChange={(e) => setCardForm({ ...cardForm, studentName: e.target.value })} /></div>
                  <div className="form-group"><label>Class</label><input type="text" className="form-control" value={cardForm.studentClass} onChange={(e) => setCardForm({ ...cardForm, studentClass: e.target.value })} /></div>
                  <div className="form-group"><label>Rank</label><input type="text" className="form-control" value={cardForm.rank} onChange={(e) => setCardForm({ ...cardForm, rank: e.target.value })} /></div>
                  <div className="form-group"><label>Percentage</label><input type="text" className="form-control" value={cardForm.percentage} onChange={(e) => setCardForm({ ...cardForm, percentage: e.target.value })} /></div>
                  <div className="form-group"><label>Competition / Exam</label><input type="text" className="form-control" value={cardForm.competitionOrExam} onChange={(e) => setCardForm({ ...cardForm, competitionOrExam: e.target.value })} /></div>
                  <div className="form-group"><label>Session</label><input type="text" className="form-control" value={cardForm.session} onChange={(e) => setCardForm({ ...cardForm, session: e.target.value })} /></div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group"><label>Year / Session *</label><input type="text" className="form-control" value={cardForm.year} onChange={(e) => setCardForm({ ...cardForm, year: e.target.value })} required /></div>
                <div className="form-group"><label>Click Link</label><input type="text" className="form-control" value={cardForm.linkTo || ''} onChange={(e) => setCardForm({ ...cardForm, linkTo: e.target.value })} placeholder="/achievements" /></div>
                <div className="form-group"><label>Order</label><input type="number" className="form-control" value={cardForm.displayOrder} onChange={(e) => setCardForm({ ...cardForm, displayOrder: parseInt(e.target.value, 10) || 0 })} /></div>
              </div>

              <ImageInputSelector
                label="Student / Highlight Image"
                value={cardForm.image}
                onChange={(url) => setCardForm({ ...cardForm, image: url })}
                isAvatar={cardForm.cardType !== 'highlight'}
              />

              <div className="form-group">
                <label>Description *</label>
                <textarea rows="2" className="form-control" value={cardForm.description} onChange={(e) => setCardForm({ ...cardForm, description: e.target.value })} required />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontWeight: 600 }}>
                <input type="checkbox" checked={Boolean(cardForm.showOnHome)} onChange={(e) => setCardForm({ ...cardForm, showOnHome: e.target.checked })} />
                Feature on Homepage Hero
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setCardModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Card</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
