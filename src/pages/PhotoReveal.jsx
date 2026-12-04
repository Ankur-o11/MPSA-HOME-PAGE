import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Sparkles,
  Upload
} from 'lucide-react';
import SEO from '../components/SEO';
import '../styles/photo-reveal.css';

const DEFAULT_PHOTO_URL = '/images/photo-reveal-default.webp';

const REVEAL_MODES = [
  { id: 'curtain', label: 'Curtain & Focus' },
  { id: 'iris', label: 'Iris Aperture' },
  { id: 'wipe', label: 'Luminous Wipe' }
];

export default function PhotoReveal() {
  const [photoSrc, setPhotoSrc] = useState(DEFAULT_PHOTO_URL);
  const [photoLabel, setPhotoLabel] = useState('MPSA Campus Original Photo');
  const [isCustomPhoto, setIsCustomPhoto] = useState(false);

  const [revealMode, setRevealMode] = useState('curtain');
  const [isRevealed, setIsRevealed] = useState(false);
  const [animKey, setAnimKey] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const fileInputRef = useRef(null);
  const objectUrlRef = useRef(null);

  // Play initial reveal smoothly after mount
  useEffect(() => {
    const timer = setTimeout(() => setIsRevealed(true), 120);
    return () => clearTimeout(timer);
  }, []);

  // Revoke blob URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const triggerReplay = (nextMode = revealMode) => {
    setRevealMode(nextMode);
    setIsRevealed(false);
    setAnimKey((k) => k + 1);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsRevealed(true);
      });
    });
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, WEBP, etc.).');
      e.target.value = '';
      return;
    }

    setUploadError('');
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);
    objectUrlRef.current = previewUrl;
    setPhotoSrc(previewUrl);
    setPhotoLabel(file.name);
    setIsCustomPhoto(true);
    e.target.value = '';
    triggerReplay();
  };

  const handleRestoreOriginal = () => {
    setUploadError('');
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setPhotoSrc(DEFAULT_PHOTO_URL);
    setPhotoLabel('MPSA Campus Original Photo');
    setIsCustomPhoto(false);
    triggerReplay();
  };

  const handleHoldCurtain = () => {
    setIsRevealed(false);
    setAnimKey((k) => k + 1);
  };

  return (
    <div className="photo-reveal-page">
      <SEO
        title="Photo Reveal Experience | Maharana Pratap Science Academy (MPSA), Jalaun"
        description="Interactive cinematic photo reveal showcase at Maharana Pratap Science Academy (MPSA School), Jalaun. Preview or upload any photograph with smooth curtain, iris, and light-sweep transitions."
        keywords="MPSA Photo Reveal, Maharana Pratap Science Academy Showcase, MPSA School Jalaun"
        canonicalUrl="/photo-reveal"
      />

      <div className="reveal-shell">
        {/* Top Header */}
        <div className="reveal-header-bar">
          <div>
            <div className="reveal-eyebrow">
              <Sparkles size={14} aria-hidden="true" />
              <span>Interactive Showcase</span>
            </div>
            <h1 className="reveal-title">Cinematic Photo Reveal</h1>
            <p className="reveal-subtitle">
              Unveil the featured MPSA photograph or upload your own image for an instant client-side reveal preview.
            </p>
          </div>

          <Link to="/gallery" className="reveal-back-link">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Gallery</span>
          </Link>
        </div>

        {/* Main Cinema Stage */}
        <div className="reveal-stage-card">
          <div className={`reveal-viewport ${isRevealed ? 'is-revealed' : ''} ${isFullscreen ? 'is-fullscreen' : ''}`}>
            {isFullscreen && (
              <button
                type="button"
                className="reveal-fullscreen-close"
                onClick={() => setIsFullscreen(false)}
                aria-label="Exit fullscreen preview"
              >
                <Minimize2 size={18} />
              </button>
            )}

            {/* Curtain & Light Sweep Layers */}
            {revealMode === 'curtain' && (
              <>
                <div className="reveal-curtain-left" aria-hidden="true" />
                <div className="reveal-curtain-right" aria-hidden="true" />
              </>
            )}
            <div key={`sweep-${animKey}`} className="reveal-light-sweep" aria-hidden="true" />

            {/* Photo Element (Preserves Aspect Ratio with Zero Stretching) */}
            <img
              key={`img-${animKey}-${photoSrc}`}
              src={photoSrc}
              alt={photoLabel}
              className={`reveal-photo-img mode-${revealMode} ${isRevealed ? 'state-revealed' : 'state-hidden'}`}
            />

            {/* Armed Curtain Prompt */}
            {!isRevealed && (
              <div className="reveal-armed-overlay">
                <p style={{ color: 'rgba(226, 232, 240, 0.85)', fontSize: '0.95rem' }}>
                  Ready to unveil: <strong>{photoLabel}</strong>
                </p>
                <button
                  type="button"
                  className="reveal-trigger-btn"
                  onClick={() => setIsRevealed(true)}
                >
                  <Eye size={18} aria-hidden="true" />
                  <span>Reveal Photo</span>
                </button>
              </div>
            )}
          </div>

          {uploadError && (
            <div style={{ marginTop: '0.75rem', padding: '0.65rem 1rem', borderRadius: '10px', background: 'rgba(220, 38, 38, 0.16)', border: '1px solid rgba(248, 113, 113, 0.4)', color: '#FECACA', fontSize: '0.86rem' }}>
              {uploadError}
            </div>
          )}

          {/* Controls Toolbar */}
          <div className="reveal-controls-bar">
            <div className="reveal-btn-group">
              <label className="reveal-btn reveal-btn-gold">
                <Upload size={15} aria-hidden="true" />
                <span>Upload Photo</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  style={{ display: 'none' }}
                />
              </label>

              <button
                type="button"
                className="reveal-btn reveal-btn-glass"
                onClick={() => triggerReplay()}
              >
                <Play size={15} aria-hidden="true" />
                <span>Replay Reveal</span>
              </button>

              <button
                type="button"
                className="reveal-btn reveal-btn-glass"
                onClick={handleHoldCurtain}
              >
                <Eye size={15} aria-hidden="true" />
                <span>Hide Curtain</span>
              </button>

              <button
                type="button"
                className="reveal-btn reveal-btn-glass"
                onClick={handleRestoreOriginal}
                disabled={!isCustomPhoto}
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>Restore Original Photo</span>
              </button>

              <button
                type="button"
                className="reveal-btn reveal-btn-glass"
                onClick={() => setIsFullscreen((f) => !f)}
                aria-label="Toggle fullscreen view"
              >
                <Maximize2 size={15} aria-hidden="true" />
                <span>Fullscreen</span>
              </button>
            </div>

            <div className="reveal-mode-pills" role="group" aria-label="Reveal animation style">
              {REVEAL_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`reveal-mode-pill ${revealMode === m.id ? 'active' : ''}`}
                  onClick={() => triggerReplay(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="reveal-meta-strip">
            <span>Active Photo: <strong style={{ color: '#F8FAFC' }}>{photoLabel}</strong></span>
            <span>Instant client-side preview • Original aspect ratio preserved</span>
          </div>
        </div>
      </div>
    </div>
  );
}
