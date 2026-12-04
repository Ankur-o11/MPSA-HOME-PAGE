import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  ZoomIn,
  Sparkles,
  ArrowRight,
  ArrowLeftRight,
  Image as ImageIcon,
  Maximize2,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  GraduationCap,
  ImageOff,
  RefreshCw,
  ChevronDown,
  CheckCircle2,
  Heart,
  FileText
} from 'lucide-react';

import SEO from '../components/SEO';
import { galleryCategories, galleryData as defaultGalleryData } from '../data/gallery';
import { apiService } from '../services/api';
import { getUploadUrl } from '../config/api';
import { handleImageError, NEUTRAL_IMAGE_SVG } from '../utils/imageUtils';
import { selectWebsiteCards } from '../data/defaultWebsiteCards';

const FALLBACK_VISUALS = {
  School: '/images/about-campus-preview.webp',
  Students: '/images/hero-student-scene.webp',
  Events: '/images/about-campus-preview.webp',
  Sports: '/images/about-campus-preview.webp',
  'Cultural Activities': '/images/about-campus-preview.webp',
  'Educational Trips': '/images/hero-student-scene.webp',
  Competitions: '/images/hero-student-scene.webp'
};

function resolveGalleryImage(item) {
  if (
    item?.image &&
    item.image !== NEUTRAL_IMAGE_SVG &&
    !item.image.startsWith('data:image/svg+xml')
  ) {
    return getUploadUrl(item.image);
  }
  return FALLBACK_VISUALS[item?.category] || '/images/about-campus-preview.webp';
}

export default function Gallery() {
  const [galleryItems, setGalleryItems] = useState(defaultGalleryData);
  const [websiteCards, setWebsiteCards] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [revealPercent, setRevealPercent] = useState(50);
  const [magazineNotice, setMagazineNotice] = useState('');

  const revealContainerRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function loadInitialGallery() {
      setLoadingInitial(true);
      setError('');
      try {
        const [res, cardsData] = await Promise.all([
          apiService.getGallery({ page: 1, limit: 20 }),
          apiService.getWebsiteCards('gallery')
        ]);
        if (!active) return;
        if (Array.isArray(cardsData)) setWebsiteCards(cardsData);
        if (res) {
          const items = Array.isArray(res) ? res : res.data || [];
          if (items.length > 0) setGalleryItems(items);
          const moreAvailable = res.pagination ? res.pagination.hasMore : items.length >= 20;
          setHasMore(moreAvailable);
          setPage(1);
        }
      } catch {
        if (active) setError('Failed to load gallery images.');
      } finally {
        if (active) setLoadingInitial(false);
      }
    }
    loadInitialGallery();
    return () => {
      active = false;
    };
  }, []);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setError('');
    const nextPage = page + 1;
    try {
      const res = await apiService.getGallery({ page: nextPage, limit: 20 });
      if (res) {
        const newItems = Array.isArray(res) ? res : res.data || [];
        if (newItems && newItems.length > 0) {
          setGalleryItems((prev) => {
            const existingIds = new Set(prev.map((i) => i._id || i.id));
            const uniqueNew = newItems.filter((i) => !existingIds.has(i._id || i.id));
            return [...prev, ...uniqueNew];
          });
          setPage(nextPage);
        }
        const moreAvailable = res.pagination ? res.pagination.hasMore : newItems.length >= 20;
        setHasMore(moreAvailable);
      }
    } catch {
      setError('Could not load more images. Please check connection and retry.');
    } finally {
      setLoadingMore(false);
    }
  };

  const filteredItems = useMemo(() => {
    if (activeTab === 'All') return galleryItems;
    return galleryItems.filter((item) => item.category === activeTab);
  }, [galleryItems, activeTab]);

  const handleOpenLightboxByItem = useCallback(
    (targetItem, list = filteredItems) => {
      const idx = list.findIndex((i) => (i._id || i.id) === (targetItem?._id || targetItem?.id));
      if (idx !== -1) setLightboxIndex(idx);
    },
    [filteredItems]
  );

  const handleOpenHeroByIndex = (heroIdx) => {
    const item = galleryItems[heroIdx];
    if (!item) return;
    if (activeTab !== 'All') setActiveTab('All');
    const idx = galleryItems.findIndex((i) => (i._id || i.id) === (item._id || item.id));
    if (idx !== -1) setLightboxIndex(idx);
  };

  const handleCloseLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const handleNextLightbox = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      setLightboxIndex((prev) => {
        if (prev === null || filteredItems.length === 0) return null;
        return (prev + 1) % filteredItems.length;
      });
    },
    [filteredItems.length]
  );

  const handlePrevLightbox = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      setLightboxIndex((prev) => {
        if (prev === null || filteredItems.length === 0) return null;
        return (prev - 1 + filteredItems.length) % filteredItems.length;
      });
    },
    [filteredItems.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleCloseLightbox();
      if (e.key === 'ArrowLeft') handlePrevLightbox();
      if (e.key === 'ArrowRight') handleNextLightbox();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, handleCloseLightbox, handlePrevLightbox, handleNextLightbox]);

  const updateRevealPosition = (clientX) => {
    const el = revealContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setRevealPercent((x / rect.width) * 100);
  };

  const activeLightboxItem =
    lightboxIndex !== null && filteredItems[lightboxIndex] ? filteredItems[lightboxIndex] : null;

  const handleDownloadActivePhoto = () => {
    if (!activeLightboxItem) return;
    const src = resolveGalleryImage(activeLightboxItem);
    const link = document.createElement('a');
    link.href = src;
    link.download = `MPSA_${(activeLightboxItem.title || 'Photo').replace(/\s+/g, '_')}.webp`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const featuredHeroItem = galleryItems[0];
  const satTopLeft = galleryItems[1];
  const satBottomLeft = galleryItems[2];
  const satTopRight = galleryItems[3];
  const satBottomRight = galleryItems[5];

  const triggerMagazineNotice = () => {
    const msg = 'MPSA 2026 Annual Chronicle Magazine is available at the campus Library Desk.';
    setMagazineNotice(msg);
    setTimeout(() => {
      setMagazineNotice((cur) => (cur === msg ? '' : cur));
    }, 4500);
  };

  return (
    <div className="gallery-page gallery-spatial">
      <SEO
        title="Campus Photo Gallery | Maharana Pratap Science Academy (MPSA), Jalaun"
        description="A visual tour of campus infrastructure, practicals, activities, and events at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun."
        keywords="Gallery MPSA Inter College Jalaun, MPSA School Gallery, Photos Maharana Pratap Science Academy, Campus Images MPSA Jalaun"
        canonicalUrl="/gallery"
      />

      {/* Ambient Celestial Glows */}
      <div className="gallery-spatial-orb gallery-spatial-orb--top" aria-hidden="true" />
      <div className="gallery-spatial-orb gallery-spatial-orb--left" aria-hidden="true" />
      <div className="gallery-spatial-orb gallery-spatial-orb--right" aria-hidden="true" />

      {/* SECTION 1: CINEMATIC HERO — VISUAL GALLERY */}
      <section className="gallery-spatial-hero">
        <div className="gallery-spatial-container">
          <div className="gallery-spatial-hero-head">
            <div className="gallery-spatial-pill-top">
              <span className="about-spatial-pulse-dot" aria-hidden="true" />
              <span>Visual Gallery • Campus Memories</span>
            </div>

            <h1 className="gallery-spatial-title">
              LIFE AT <span className="gallery-spatial-gold-text">MPSA.</span>
            </h1>

            <p className="gallery-spatial-sub">
              Explore vibrant campus moments, student activities, school functions, achievements,
              and unforgettable memories at Uttar Pradesh&apos;s premier science academy.
            </p>

            <div className="gallery-spatial-meta-pill">
              <Camera size={16} color="#f2ca50" />
              <span style={{ color: '#dfe2eb' }}>
                {galleryItems.length} Curated Exhibitions
              </span>
              <span style={{ color: '#4d4635' }}>•</span>
              <span style={{ color: '#f2ca50' }}>4K Archival Resolution</span>
            </div>
          </div>

          {/* FLOATING GALLERY STAGE */}
          <div className="gallery-spatial-stage">
            {satTopLeft && (
              <div
                className="gallery-spatial-satellite gallery-spatial-satellite--tl"
                onClick={() => handleOpenHeroByIndex(1)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleOpenHeroByIndex(1)}
              >
                <img
                  src={resolveGalleryImage(satTopLeft)}
                  alt={satTopLeft.title}
                  onError={handleImageError}
                />
                <div className="gallery-spatial-satellite-cap">{satTopLeft.title}</div>
              </div>
            )}

            {satBottomLeft && (
              <div
                className="gallery-spatial-satellite gallery-spatial-satellite--bl"
                onClick={() => handleOpenHeroByIndex(2)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleOpenHeroByIndex(2)}
              >
                <img
                  src={resolveGalleryImage(satBottomLeft)}
                  alt={satBottomLeft.title}
                  onError={handleImageError}
                />
                <div className="gallery-spatial-satellite-cap">{satBottomLeft.title}</div>
              </div>
            )}

            {featuredHeroItem && (
              <div
                className="gallery-spatial-featured-card"
                onClick={() => handleOpenHeroByIndex(0)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleOpenHeroByIndex(0)}
              >
                <div className="gallery-spatial-featured-media">
                  <img
                    src={resolveGalleryImage(featuredHeroItem)}
                    alt={featuredHeroItem.title}
                    onError={handleImageError}
                  />
                  <div className="admissions-spatial-hero-scrim" aria-hidden="true" />

                  <div
                    style={{
                      position: 'absolute',
                      top: '1rem',
                      left: '1rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.32rem 0.8rem',
                      borderRadius: '9999px',
                      background: 'rgba(16, 20, 26, 0.78)',
                      backdropFilter: 'blur(12px)',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      color: '#f2ca50'
                    }}
                  >
                    <span
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '9999px',
                        background: '#f2ca50'
                      }}
                    />
                    <span>Featured Campus Architecture</span>
                  </div>

                  <div
                    style={{
                      position: 'absolute',
                      insetInline: '1.25rem',
                      bottom: '1.25rem',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'flex-end',
                      justifyContent: 'space-between',
                      gap: '0.75rem'
                    }}
                  >
                    <div>
                      <span
                        style={{
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.1em',
                          color: '#ecca89'
                        }}
                      >
                        Main Academy Quadrangle
                      </span>
                      <h3 style={{ margin: '0.15rem 0 0', fontSize: '1.3rem', color: '#dfe2eb' }}>
                        {featuredHeroItem.title}
                      </h3>
                      <p style={{ margin: '0.15rem 0 0', fontSize: '0.82rem', color: '#d0c5af' }}>
                        Jalaun, Uttar Pradesh • Estd 1995
                      </p>
                    </div>

                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.45rem 0.9rem',
                        borderRadius: '9999px',
                        background: '#d4af37',
                        color: '#3c2f00',
                        fontSize: '0.78rem',
                        fontWeight: 700
                      }}
                    >
                      <ZoomIn size={16} />
                      <span>View Fullscreen</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {satTopRight && (
              <div
                className="gallery-spatial-satellite gallery-spatial-satellite--tr"
                onClick={() => handleOpenHeroByIndex(3)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleOpenHeroByIndex(3)}
              >
                <img
                  src={resolveGalleryImage(satTopRight)}
                  alt={satTopRight.title}
                  onError={handleImageError}
                />
                <div className="gallery-spatial-satellite-cap">{satTopRight.title}</div>
              </div>
            )}

            {satBottomRight && (
              <div
                className="gallery-spatial-satellite gallery-spatial-satellite--br"
                onClick={() => handleOpenHeroByIndex(5)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleOpenHeroByIndex(5)}
              >
                <img
                  src={resolveGalleryImage(satBottomRight)}
                  alt={satBottomRight.title}
                  onError={handleImageError}
                />
                <div className="gallery-spatial-satellite-cap">{satBottomRight.title}</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 2: INTERACTIVE PHOTO REVEAL SLIDER */}
      <section className="gallery-spatial-section">
        <div className="gallery-spatial-container">
          <div className="gallery-spatial-reveal-vessel">
            <div className="gallery-spatial-reveal-head">
              <div style={{ maxWidth: '640px' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.3rem 0.8rem',
                    borderRadius: '9999px',
                    background: 'rgba(242, 202, 80, 0.12)',
                    color: '#f2ca50',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    marginBottom: '0.5rem'
                  }}
                >
                  <Sparkles size={14} />
                  <span>Interactive Lens Archive</span>
                </div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                    fontWeight: 700,
                    color: '#dfe2eb'
                  }}
                >
                  DISCOVER THE <span style={{ color: '#f2ca50' }}>MOMENT.</span>
                </h2>
                <p style={{ margin: '0.4rem 0 0', fontSize: '0.96rem', color: '#d0c5af' }}>
                  Every photograph tells a story. Slide horizontally to unveil the archival campus
                  highlight in full luminosity, or launch our interactive Photo Reveal Studio.
                </p>
              </div>

              <Link to="/photo-reveal" className="admissions-spatial-btn-gold">
                <span>EXPLORE PHOTO REVEAL</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            <div
              ref={revealContainerRef}
              className="gallery-spatial-reveal-canvas"
              onMouseMove={(e) => updateRevealPosition(e.clientX)}
              onMouseDown={(e) => updateRevealPosition(e.clientX)}
              onTouchStart={(e) => e.touches[0] && updateRevealPosition(e.touches[0].clientX)}
              onTouchMove={(e) => e.touches[0] && updateRevealPosition(e.touches[0].clientX)}
            >
              {/* Full Color Layer */}
              <div className="gallery-spatial-reveal-layer">
                <img
                  src="/images/about-campus-preview.webp"
                  alt="MPSA Campus Convocation Gold Luminosity"
                  onError={handleImageError}
                />
                <div className="admissions-spatial-hero-scrim" aria-hidden="true" />
                <div
                  style={{
                    position: 'absolute',
                    top: '1.25rem',
                    right: '1.25rem',
                    padding: '0.38rem 0.85rem',
                    borderRadius: '9999px',
                    background: 'rgba(16, 20, 26, 0.82)',
                    backdropFilter: 'blur(10px)',
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    color: '#dfe2eb'
                  }}
                >
                  Archival Capture: Full Gold Illumination
                </div>
                <div
                  style={{
                    position: 'absolute',
                    bottom: '1.5rem',
                    right: '1.5rem',
                    textAlign: 'right'
                  }}
                >
                  <span
                    style={{
                      display: 'block',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em',
                      color: '#f2ca50'
                    }}
                  >
                    Honoring Scholastic Eminence
                  </span>
                  <p style={{ margin: '0.15rem 0 0', fontSize: '1.1rem', fontWeight: 600, color: '#dfe2eb' }}>
                    MPSA Sovereign Quadrangle
                  </p>
                </div>
              </div>

              {/* Blueprint Filter Clip Layer */}
              <div
                className="gallery-spatial-reveal-layer"
                style={{
                  clipPath: `polygon(0 0, ${revealPercent}% 0, ${revealPercent}% 100%, 0 100%)`
                }}
              >
                <img
                  src="/images/hero-student-scene.webp"
                  alt="Archival Blueprint Record"
                  style={{ filter: 'grayscale(100%) contrast(1.2) brightness(0.85)' }}
                  onError={handleImageError}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(55, 74, 99, 0.42)',
                    mixBlendMode: 'color',
                    pointerEvents: 'none'
                  }}
                />
                <div className="admissions-spatial-hero-scrim" aria-hidden="true" />
                <div
                  style={{
                    position: 'absolute',
                    top: '1.25rem',
                    left: '1.25rem',
                    padding: '0.38rem 0.85rem',
                    borderRadius: '9999px',
                    background: 'rgba(10, 14, 20, 0.82)',
                    backdropFilter: 'blur(10px)',
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    color: '#d0c5af'
                  }}
                >
                  Archival Blueprint Record
                </div>
                <div style={{ position: 'absolute', bottom: '1.5rem', left: '1.5rem' }}>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em',
                      color: '#b4c8e5'
                    }}
                  >
                    Academic Vault • 2025
                  </span>
                  <p style={{ margin: '0.15rem 0 0', fontSize: '1.1rem', fontWeight: 600, color: '#dfe2eb' }}>
                    MPSA Learning Atrium
                  </p>
                </div>
              </div>

              <div
                className="gallery-spatial-reveal-divider"
                style={{ left: `${revealPercent}%` }}
              >
                <div className="gallery-spatial-reveal-handle">
                  <ArrowLeftRight size={18} />
                </div>
              </div>

              <div
                style={{
                  position: 'absolute',
                  bottom: '1rem',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  padding: '0.3rem 0.8rem',
                  borderRadius: '9999px',
                  background: 'rgba(16, 20, 26, 0.9)',
                  backdropFilter: 'blur(10px)',
                  fontSize: '0.65rem',
                  fontWeight: 600,
                  color: '#d0c5af',
                  pointerEvents: 'none',
                  zIndex: 12
                }}
              >
                Drag horizontally or hover to reveal
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: CATEGORY FILTERS & EDITORIAL ARCHIVE GRID */}
      <section className="gallery-spatial-section" id="editorial-grid">
        <div className="gallery-spatial-container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 2rem' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.3rem 0.85rem',
                borderRadius: '9999px',
                background: '#1c2026',
                color: '#ecca89',
                fontSize: '0.65rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                marginBottom: '0.5rem'
              }}
            >
              <ImageIcon size={14} />
              <span>Curated Photo Exhibitions</span>
            </div>
            <h2
              style={{
                margin: 0,
                fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: '#dfe2eb'
              }}
            >
              ACADEMY PHOTO ARCHIVE
            </h2>
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.94rem', color: '#d0c5af' }}>
              Explore thematic exhibitions spanning scientific inquiry, competitive triumphs, arts,
              and scholastic camaraderie.
            </p>
          </div>

          {/* Filter Strip */}
          <div className="gallery-spatial-filter-strip" role="tablist" aria-label="Gallery Categories">
            {galleryCategories.map((cat) => {
              const isActive = activeTab === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(cat)}
                  className={`gallery-spatial-filter-btn ${
                    isActive ? 'gallery-spatial-filter-btn--active' : ''
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {loadingInitial ? (
            <div className="gallery-spatial-archive-grid">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="gallery-spatial-archive-card"
                  style={{ height: '320px', opacity: 0.6 }}
                />
              ))}
            </div>
          ) : filteredItems.length > 0 ? (
            <div className="gallery-spatial-archive-grid">
              {filteredItems.map((item, idx) => {
                const isWide = activeTab === 'All' && idx === 0;
                return (
                  <div
                    key={item._id || item.id || item.title}
                    className={`gallery-spatial-archive-card ${
                      isWide ? 'gallery-spatial-archive-card--wide' : ''
                    }`}
                    onClick={() => handleOpenLightboxByItem(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && handleOpenLightboxByItem(item)}
                  >
                    <div className="gallery-spatial-archive-media">
                      <img
                        src={resolveGalleryImage(item)}
                        alt={item.title}
                        onError={handleImageError}
                      />
                      <div className="admissions-spatial-hero-scrim" aria-hidden="true" />

                      <div
                        style={{
                          position: 'absolute',
                          top: '1rem',
                          left: '1rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.45rem'
                        }}
                      >
                        <span
                          style={{
                            padding: '0.25rem 0.72rem',
                            borderRadius: '9999px',
                            background: 'rgba(242, 202, 80, 0.2)',
                            backdropFilter: 'blur(10px)',
                            color: '#f2ca50',
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            textTransform: 'uppercase'
                          }}
                        >
                          {item.category}
                        </span>
                      </div>

                      <div className="gallery-spatial-expand-badge">
                        <Maximize2 size={16} />
                      </div>

                      <div
                        style={{
                          position: 'absolute',
                          bottom: '1.15rem',
                          insetInline: '1.15rem'
                        }}
                      >
                        <span
                          style={{
                            display: 'block',
                            fontSize: '0.68rem',
                            fontWeight: 600,
                            color: '#ecca89',
                            marginBottom: '0.15rem'
                          }}
                        >
                          {item.date || 'MPSA Archive'}
                        </span>
                        <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#dfe2eb' }}>
                          {item.title}
                        </h3>
                        {isWide && item.caption && (
                          <p
                            style={{
                              margin: '0.25rem 0 0',
                              fontSize: '0.82rem',
                              color: '#d0c5af'
                            }}
                          >
                            {item.caption}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              style={{
                padding: '3rem',
                textAlign: 'center',
                borderRadius: '2rem',
                background: '#181c22',
                border: '1px solid rgba(77, 70, 53, 0.35)'
              }}
            >
              <ImageOff size={44} color="#99907c" style={{ margin: '0 auto 0.75rem' }} />
              <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.25rem', color: '#dfe2eb' }}>
                No Photos Found
              </h3>
              <p style={{ margin: 0, color: '#d0c5af' }}>
                No photos available in the &ldquo;{activeTab}&rdquo; category.
              </p>
            </div>
          )}

          {hasMore && (
            <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
              {error && (
                <p style={{ color: '#ffb4ab', marginBottom: '0.75rem', fontSize: '0.88rem' }}>
                  {error}
                </p>
              )}
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="admissions-spatial-btn-glass"
                style={{ cursor: 'pointer', margin: '0 auto' }}
              >
                {loadingMore ? (
                  <>
                    <RefreshCw size={16} />
                    <span>Loading More Photos...</span>
                  </>
                ) : (
                  <>
                    <span>Load More Photos</span>
                    <ChevronDown size={16} />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: FULLSCREEN PHOTO VIEWER (LIGHTBOX MODAL) */}
      {activeLightboxItem && (
        <div
          className="gallery-spatial-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          onClick={(e) => e.target === e.currentTarget && handleCloseLightbox()}
        >
          <div className="gallery-spatial-lb-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span
                style={{
                  padding: '0.32rem 0.78rem',
                  borderRadius: '9999px',
                  background: 'rgba(38, 42, 49, 0.85)',
                  color: '#f2ca50',
                  fontSize: '0.78rem',
                  fontWeight: 700
                }}
              >
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(filteredItems.length).padStart(2, '0')}
              </span>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: '#ecca89'
                }}
              >
                {activeLightboxItem.category}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={handleDownloadActivePhoto}
                title="Download High-Res"
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: '#1c2026',
                  color: '#dfe2eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <Download size={18} />
              </button>
              <button
                type="button"
                onClick={handleCloseLightbox}
                title="Close (Esc)"
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: '#1c2026',
                  color: '#dfe2eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <button
            type="button"
            className="gallery-spatial-lb-nav gallery-spatial-lb-nav--prev"
            onClick={handlePrevLightbox}
            aria-label="Previous photo"
          >
            <ChevronLeft size={26} />
          </button>

          <div
            style={{
              maxWidth: '960px',
              maxHeight: '82vh',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            <img
              src={resolveGalleryImage(activeLightboxItem)}
              alt={activeLightboxItem.title}
              onError={handleImageError}
              style={{
                maxHeight: '70vh',
                maxWidth: '100%',
                borderRadius: '1rem',
                objectFit: 'contain',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.9)'
              }}
            />
            <h4 style={{ margin: '1rem 0 0.25rem', fontSize: '1.15rem', color: '#dfe2eb' }}>
              {activeLightboxItem.title}
            </h4>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
              {activeLightboxItem.caption || 'Maharana Pratap Science Academy • Jalaun'}
            </p>
          </div>

          <button
            type="button"
            className="gallery-spatial-lb-nav gallery-spatial-lb-nav--next"
            onClick={handleNextLightbox}
            aria-label="Next photo"
          >
            <ChevronRight size={26} />
          </button>
        </div>
      )}

      {/* SECTION 5: HOLISTIC ACADEMY EXPERIENCE SECTION */}
      <section className="gallery-spatial-section">
        <div className="gallery-spatial-container">
          <div className="gallery-spatial-experience-vessel">
            <div style={{ maxWidth: '640px', marginBottom: '2rem' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.3rem 0.8rem',
                  borderRadius: '9999px',
                  background: 'rgba(242, 202, 80, 0.12)',
                  color: '#f2ca50',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  marginBottom: '0.5rem'
                }}
              >
                <BookOpen size={14} />
                <span>Holistic Academy Experience</span>
              </div>

              <h2
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                  fontWeight: 700,
                  color: '#dfe2eb'
                }}
              >
                MORE THAN CLASSROOMS. <br />
                <span style={{ color: '#f2ca50' }}>A WORLD OF MEMORIES.</span>
              </h2>

              <p style={{ margin: '0.5rem 0 0', fontSize: '0.96rem', color: '#d0c5af' }}>
                From everyday learning to extraordinary celebrations, discover the moments that make
                the MPSA journey special. We nurture intellectual curiosity, athletic vigor, and
                cultural depth.
              </p>
            </div>

            <div className="gallery-spatial-collage-grid">
              {(() => {
                const collageCards = selectWebsiteCards(websiteCards, 'gallery', 'collage');
                const heroCollage = collageCards.find((c) => c.meta?.featured) || collageCards[0];
                const sideCollage = collageCards.filter((c) => c !== heroCollage);
                return (
                  <>
                    {heroCollage && (
                      <div
                        style={{
                          position: 'relative',
                          borderRadius: '1.75rem',
                          overflow: 'hidden',
                          background: '#1c2026',
                          boxShadow: '0 22px 50px rgba(0, 0, 0, 0.55)'
                        }}
                      >
                        <div style={{ aspectRatio: '16 / 10', overflow: 'hidden' }}>
                          <img
                            src={getUploadUrl(heroCollage.image) || '/images/hero-student-scene.webp'}
                            alt={heroCollage.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            onError={handleImageError}
                          />
                          <div className="admissions-spatial-hero-scrim" aria-hidden="true" />
                          <div style={{ position: 'absolute', bottom: '1.5rem', insetInline: '1.5rem' }}>
                            <span
                              style={{
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em',
                                color: '#f2ca50'
                              }}
                            >
                              {heroCollage.subtitle || heroCollage.badge}
                            </span>
                            <h4 style={{ margin: '0.2rem 0', fontSize: '1.35rem', color: '#dfe2eb' }}>
                              {heroCollage.title}
                            </h4>
                            <p style={{ margin: 0, fontSize: '0.84rem', color: '#d0c5af' }}>
                              {heroCollage.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      {sideCollage.map((card, idx) => (
                        <div
                          key={card._id || card.cardKey || idx}
                          style={{
                            position: 'relative',
                            borderRadius: '1.5rem',
                            overflow: 'hidden',
                            background: '#1c2026',
                            boxShadow: '0 16px 36px rgba(0, 0, 0, 0.45)'
                          }}
                        >
                          <div style={{ aspectRatio: '16 / 9', overflow: 'hidden' }}>
                            <img
                              src={getUploadUrl(card.image) || '/images/about-campus-preview.webp'}
                              alt={card.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                              onError={handleImageError}
                            />
                            <div className="admissions-spatial-hero-scrim" aria-hidden="true" />
                            <div style={{ position: 'absolute', bottom: '1rem', insetInline: '1.15rem' }}>
                              <span
                                style={{
                                  fontSize: '0.625rem',
                                  fontWeight: 700,
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.1em',
                                  color: card.meta?.accentColor || (idx % 2 === 0 ? '#b4c8e5' : '#f2ca50')
                                }}
                              >
                                {card.subtitle || card.badge}
                              </span>
                              <h5 style={{ margin: '0.15rem 0 0', fontSize: '1.05rem', color: '#dfe2eb' }}>
                                {card.title}
                              </h5>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>

            <div className="gallery-spatial-stats-strip">
              {selectWebsiteCards(websiteCards, 'gallery', 'stats').map((stat, idx) => (
                <div key={stat._id || stat.cardKey || idx}>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '1.65rem',
                      fontWeight: 700,
                      color: stat.meta?.gold ? '#f2ca50' : '#dfe2eb'
                    }}
                  >
                    {stat.title}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: '#d0c5af' }}>
                    {stat.subtitle || stat.description}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: FINAL CALL TO ACTION */}
      <section className="gallery-spatial-section" style={{ paddingBottom: '4.5rem' }}>
        <div className="gallery-spatial-container">
          <div className="facilities-spatial-cta-vessel">
            <div style={{ position: 'relative', zIndex: 1, maxWidth: '720px', margin: '0 auto' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '9999px',
                  background: 'rgba(242, 202, 80, 0.18)',
                  color: '#f2ca50',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 0.75rem'
                }}
              >
                <Heart size={24} />
              </div>

              <h2
                style={{
                  margin: '0 0 0.5rem',
                  fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                  fontWeight: 700,
                  color: '#dfe2eb'
                }}
              >
                EVERY FRAME. A MEMORY. <span style={{ color: '#f2ca50' }}>A STORY.</span>
              </h2>

              <p
                style={{
                  margin: '0 auto 1.5rem',
                  maxWidth: '580px',
                  fontSize: '1rem',
                  lineHeight: 1.65,
                  color: '#d0c5af'
                }}
              >
                Every moment at MPSA captures learning, friendship, discovery, creativity, and
                growth. Become a part of our continuing chronicle of brilliance in Jalaun.
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.85rem'
                }}
              >
                <Link to="/admissions" className="admissions-spatial-btn-gold">
                  <span>Apply for Admission 2026–27</span>
                  <GraduationCap size={17} />
                </Link>
                <button
                  type="button"
                  onClick={triggerMagazineNotice}
                  className="admissions-spatial-btn-glass"
                  style={{ cursor: 'pointer' }}
                >
                  <FileText size={16} color="#f2ca50" />
                  <span>Annual Magazine Info</span>
                </button>
              </div>

              {magazineNotice && (
                <div style={{ marginTop: '1rem' }}>
                  <span className="facilities-spatial-toast">
                    <CheckCircle2 size={15} />
                    <span>{magazineNotice}</span>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
