import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  X,
  ArrowRight,
  RefreshCw,
  UserCheck,
  GraduationCap,
  FlaskConical,
  Shield,
  Lightbulb,
  Compass,
  Users,
  Award,
  Calculator,
  Terminal,
  BookOpen,
  Microscope,
  Atom,
  Maximize2,
  Mail,
  Clock,
  ExternalLink
} from 'lucide-react';
import SEO from '../components/SEO';
import { apiService } from '../services/api';
import { getUploadUrl } from '../config/api';
import { selectWebsiteCards } from '../data/defaultWebsiteCards';
import { resolveCardIcon } from '../utils/cardIcons';

const DEPARTMENT_CHIPS = [
  { key: 'all', label: 'All Faculty' },
  { key: 'science', label: 'Science (PCM / PCB)' },
  { key: 'math', label: 'Mathematics & AI' },
  { key: 'cs', label: 'Computer Science' },
  { key: 'humanities', label: 'Languages & Humanities' }
];

const WING_CHIPS = [
  { key: 'all', label: 'All Wings' },
  { key: 'senior', label: 'Senior Secondary (XI-XII)' },
  { key: 'secondary', label: 'Secondary (IX-X)' },
  { key: 'middle', label: 'Middle School (VI-VIII)' },
  { key: 'primary', label: 'Primary (I-V)' }
];

function getInitials(name = 'Faculty') {
  const parts = String(name)
    .replace(/^(Dr\.|Mrs\.|Mr\.|Ms\.|Prof\.|Shri|Smt\.|Er\.)\s*/i, '')
    .trim()
    .split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase() || 'MP';
}

function parseExperienceYears(expText = '') {
  const match = String(expText).match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

function inferDepartment(teacher) {
  const subj = String(teacher.subject || '').toLowerCase();
  const desig = String(teacher.designation || '').toLowerCase();
  const text = `${subj} ${desig}`;

  if (text.includes('computer') || text.includes('it') || text.includes('coding') || text.includes('ai')) {
    return 'cs';
  }
  if (text.includes('math')) {
    return 'math';
  }
  if (
    text.includes('physics') ||
    text.includes('chemistry') ||
    text.includes('biology') ||
    text.includes('science') ||
    text.includes('biotech')
  ) {
    return 'science';
  }
  return 'humanities';
}

function matchesWing(teacher, wingKey) {
  if (wingKey === 'all') return true;
  const cg = String(teacher.classGroup || '').toLowerCase();
  const cls = String(teacher.classes || '').toLowerCase();
  const combined = `${cg} ${cls}`;

  if (wingKey === 'senior') {
    return combined.includes('sr. secondary') || combined.includes('11') || combined.includes('12') || combined.includes('xi');
  }
  if (wingKey === 'secondary') {
    return (
      (combined.includes('secondary') && !combined.startsWith('sr. secondary')) ||
      combined.includes('9th') ||
      combined.includes('10th') ||
      combined.includes('ix')
    );
  }
  if (wingKey === 'middle') {
    return combined.includes('middle') || combined.includes('6th') || combined.includes('7th') || combined.includes('8th');
  }
  if (wingKey === 'primary') {
    return combined.includes('primary') || combined.includes('1st') || combined.includes('5th');
  }
  return true;
}

function formatQualifications(quals) {
  if (Array.isArray(quals)) return quals.join(' · ');
  return quals || 'Postgraduate & B.Ed.';
}

function FacultyAvatar({ teacher, small = false, failedPhotos, onImageError }) {
  const teacherId = teacher._id || teacher.id || teacher.name;
  const resolved = teacher.photo ? getUploadUrl(teacher.photo) : '';
  const hasPhoto =
    Boolean(resolved) &&
    !resolved.startsWith('data:image/svg+xml') &&
    !failedPhotos[teacherId];

  if (hasPhoto) {
    return (
      <img
        src={resolved}
        alt={teacher.name}
        loading="lazy"
        decoding="async"
        onError={() => onImageError(teacherId)}
      />
    );
  }

  return (
    <div className="faculty-spatial-monogram">
      <div className={`faculty-spatial-monogram-circle ${small ? 'faculty-spatial-monogram-circle--sm' : ''}`}>
        {getInitials(teacher.name)}
      </div>
      {!small && (
        <span style={{ fontSize: '0.72rem', color: '#94a3b8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {teacher.subject || 'Faculty'}
        </span>
      )}
    </div>
  );
}

export default function Faculty() {
  const [teachers, setTeachers] = useState([]);
  const [websiteCards, setWebsiteCards] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [wingFilter, setWingFilter] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [lightboxItem, setLightboxItem] = useState(null);
  const [failedPhotos, setFailedPhotos] = useState({});

  useEffect(() => {
    let active = true;
    async function loadData() {
      setLoading(true);
      try {
        const [data, cardsData] = await Promise.all([
          apiService.getTeachers(),
          apiService.getWebsiteCards('faculty')
        ]);
        if (!active) return;
        if (Array.isArray(data)) setTeachers(data);
        if (Array.isArray(cardsData)) setWebsiteCards(cardsData);
      } catch (err) {
        console.error('Failed to load faculty:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const credoCards = selectWebsiteCards(websiteCards, 'faculty', 'credo');
  const philosophyCards = selectWebsiteCards(websiteCards, 'faculty', 'philosophy');
  const departmentCards = selectWebsiteCards(websiteCards, 'faculty', 'departments');
  const galleryTiles = selectWebsiteCards(websiteCards, 'faculty', 'gallery').map((c, idx) => ({
    id: c._id || c.cardKey || `m-${idx}`,
    span: c.meta?.span || 'std',
    tag: c.subtitle || c.badge,
    title: c.title,
    subtitle: c.description,
    src: getUploadUrl(c.image) || '/images/hero-student-scene.webp'
  }));

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedTeacher(null);
        setLightboxItem(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const markPhotoFailed = (id) => {
    setFailedPhotos((prev) => ({ ...prev, [id]: true }));
  };

  // Pick a senior science educator for Hero Centerpiece & Spotlight
  const spotlightTeacher = useMemo(() => {
    if (!teachers.length) return null;
    const physicsLead = teachers.find((t) =>
      String(t.subject || '').toLowerCase().includes('physics')
    );
    if (physicsLead) return physicsLead;
    return [...teachers].sort(
      (a, b) => parseExperienceYears(b.experience) - parseExperienceYears(a.experience)
    )[0];
  }, [teachers]);

  const mosaicTeachers = useMemo(() => {
    if (!teachers.length) return [];
    const lead = spotlightTeacher || teachers[0];
    const others = teachers.filter((t) => t !== lead).slice(0, 3);
    return { lead, satellites: others };
  }, [teachers, spotlightTeacher]);

  const filteredTeachers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = teachers.filter((teacher) => {
      const qualString = Array.isArray(teacher.qualifications)
        ? teacher.qualifications.join(' ')
        : String(teacher.qualifications || '');
      const matchesSearch =
        !q ||
        String(teacher.name || '').toLowerCase().includes(q) ||
        String(teacher.subject || '').toLowerCase().includes(q) ||
        String(teacher.designation || '').toLowerCase().includes(q) ||
        String(teacher.classes || '').toLowerCase().includes(q) ||
        qualString.toLowerCase().includes(q);

      const matchesDept = deptFilter === 'all' || inferDepartment(teacher) === deptFilter;
      const matchesLevel = matchesWing(teacher, wingFilter);

      return matchesSearch && matchesDept && matchesLevel;
    });

    if (sortBy === 'name-asc') {
      return [...list].sort((a, b) => String(a.name).localeCompare(String(b.name)));
    }
    if (sortBy === 'name-desc') {
      return [...list].sort((a, b) => String(b.name).localeCompare(String(a.name)));
    }
    if (sortBy === 'exp-desc') {
      return [...list].sort(
        (a, b) => parseExperienceYears(b.experience) - parseExperienceYears(a.experience)
      );
    }
    return list;
  }, [teachers, searchTerm, deptFilter, wingFilter, sortBy]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setDeptFilter('all');
    setWingFilter('all');
    setSortBy('default');
  };

  const handleDepartmentJump = (deptKey) => {
    setDeptFilter(deptKey);
    const el = document.getElementById('faculty-directory');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const facultySchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Faculty Directory - Maharana Pratap Science Academy Inter College',
    description:
      'Meet the dedicated educators and teaching staff at Maharana Pratap Science Academy Inter College (MPSA School), Jalaun, Uttar Pradesh.'
  };

  return (
    <div className="faculty-spatial">
      <SEO
        title="Faculty & Teaching Staff | MPSA School & Inter College, Jalaun"
        description="Meet the dedicated educators and teaching staff at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, Uttar Pradesh."
        keywords="Faculty MPSA School, Teachers Maharana Pratap Science Academy, MPSA Inter College Faculty Jalaun, Educators MPSA Jalaun"
        canonicalUrl="/faculty"
        schema={facultySchema}
      />

      {/* 1. Hero Section */}
      <section className="faculty-spatial-hero">
        <div className="faculty-spatial-container">
          <nav className="faculty-spatial-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span style={{ color: '#f2ca50', fontWeight: 600 }}>Faculty &amp; Educators</span>
          </nav>

          <div className="faculty-spatial-hero-grid">
            <div>
              <div className="faculty-spatial-eyebrow">
                <span className="faculty-spatial-pulse" />
                <span>Our Educators · Our Strength</span>
              </div>

              <h1 className="faculty-spatial-h1">
                The Minds Behind Every{' '}
                <span className="faculty-spatial-gold">Bright Future.</span>
              </h1>

              <p className="faculty-spatial-hero-sub">
                Meet the scholars, researchers, and pedagogues who inspire curiosity, nurture scientific rigour, instill discipline, and mentor Jalaun&apos;s next generation of scientists, doctors, and innovators.
              </p>

              <div className="faculty-spatial-hero-ctas">
                <a href="#faculty-directory" className="admissions-spatial-btn-gold">
                  <span>Explore Our Faculty</span>
                  <ArrowRight size={17} />
                </a>
                <a href="#teaching-philosophy" className="admissions-spatial-btn-glass">
                  <span>Our Teaching Philosophy</span>
                </a>
              </div>

              <div className="faculty-spatial-metrics">
                <div>
                  <span className="faculty-spatial-metric-val">
                    {teachers.length > 0 ? `${teachers.length}+` : '38+'}
                  </span>
                  <span className="faculty-spatial-metric-lbl">Distinguished Mentors</span>
                </div>
                <div>
                  <span className="faculty-spatial-metric-val faculty-spatial-metric-val--light">
                    14:1
                  </span>
                  <span className="faculty-spatial-metric-lbl">Student-Faculty Ratio</span>
                </div>
                <div>
                  <span className="faculty-spatial-metric-val faculty-spatial-metric-val--amber">
                    96.4%
                  </span>
                  <span className="faculty-spatial-metric-lbl">Board &amp; Competitive Index</span>
                </div>
              </div>
            </div>

            {/* Right Column: Asymmetric Mosaic */}
            <div className="faculty-spatial-mosaic">
              <div className="faculty-spatial-mosaic-bg" aria-hidden="true" />

              {mosaicTeachers.lead ? (
                <>
                  <div
                    className="faculty-spatial-mosaic-center"
                    onClick={() => setSelectedTeacher(mosaicTeachers.lead)}
                  >
                    <div className="faculty-spatial-avatar-box">
                      <FacultyAvatar
                        teacher={mosaicTeachers.lead}
                        failedPhotos={failedPhotos}
                        onImageError={markPhotoFailed}
                      />
                      <span className="faculty-spatial-mosaic-tag">
                        {mosaicTeachers.lead.subject || 'Faculty Lead'}
                      </span>
                    </div>
                    <div className="faculty-spatial-mosaic-meta">
                      <h3 className="faculty-spatial-mosaic-name">{mosaicTeachers.lead.name}</h3>
                      <p className="faculty-spatial-mosaic-sub">
                        {mosaicTeachers.lead.experience || 'Senior Mentor'} ·{' '}
                        {mosaicTeachers.lead.classes || 'Senior Wing'}
                      </p>
                    </div>
                  </div>

                  {mosaicTeachers.satellites.map((sat, idx) => {
                    const posClass =
                      idx === 0
                        ? 'faculty-spatial-mosaic-sat--tr'
                        : idx === 1
                        ? 'faculty-spatial-mosaic-sat--bl'
                        : 'faculty-spatial-mosaic-sat--br';
                    return (
                      <div
                        key={sat._id || sat.id || idx}
                        className={`faculty-spatial-mosaic-sat ${posClass}`}
                        onClick={() => setSelectedTeacher(sat)}
                      >
                        <div className="faculty-spatial-avatar-box">
                          <FacultyAvatar
                            teacher={sat}
                            small
                            failedPhotos={failedPhotos}
                            onImageError={markPhotoFailed}
                          />
                        </div>
                        <div className="faculty-spatial-mosaic-meta faculty-spatial-mosaic-meta--sm">
                          <p className="faculty-spatial-mosaic-name faculty-spatial-mosaic-name--sm">
                            {sat.name}
                          </p>
                          <p className="faculty-spatial-mosaic-sub faculty-spatial-mosaic-sub--muted">
                            {sat.subject}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </>
              ) : (
                <div className="faculty-spatial-mosaic-center">
                  <div className="faculty-spatial-avatar-box">
                    <div className="faculty-spatial-monogram">
                      <div className="faculty-spatial-monogram-circle">
                        <GraduationCap size={28} />
                      </div>
                      <span style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>
                        MPSA Faculty Roster
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Teaching Community */}
      <section className="faculty-spatial-section faculty-spatial-section--alt">
        <div className="faculty-spatial-container">
          <div className="faculty-spatial-split-head">
            <div style={{ maxWidth: '640px' }}>
              <div className="faculty-spatial-eyebrow">
                <span>Our Teaching Community</span>
              </div>
              <h2 className="faculty-spatial-h2">Dedicated Educators. Inspired Learners.</h2>
            </div>
            <p className="faculty-spatial-lead" style={{ maxWidth: '500px' }}>
              Our faculty is committed to fostering conceptual clarity, scientific thinking, creativity, discipline, and lifelong learning through meaningful classroom experiences and individual mentorship.
            </p>
          </div>

          <div className="faculty-spatial-cols3">
            {credoCards.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, Lightbulb);
              const tone = card.meta?.tone || (idx === 1 ? 'blue' : idx === 2 ? 'amber' : 'gold');
              return (
                <div key={card._id || card.cardKey || idx} className="faculty-spatial-credo-card">
                  <div
                    className={`faculty-spatial-icon-box ${
                      tone === 'blue'
                        ? 'faculty-spatial-icon-box--blue'
                        : tone === 'amber'
                        ? 'faculty-spatial-icon-box--amber'
                        : ''
                    }`}
                  >
                    <IconComp size={24} />
                  </div>
                  <h3 className="faculty-spatial-card-title">{card.title}</h3>
                  <p className="faculty-spatial-card-desc">{card.description}</p>
                  <div
                    className={`faculty-spatial-credo-foot ${
                      tone === 'blue'
                        ? 'faculty-spatial-credo-foot--blue'
                        : tone === 'amber'
                        ? 'faculty-spatial-credo-foot--amber'
                        : ''
                    }`}
                  >
                    <span>{card.badge || card.buttonText}</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Faculty Spotlight */}
      {spotlightTeacher && (
        <section className="faculty-spatial-section">
          <div className="faculty-spatial-container">
            <div style={{ marginBottom: '2rem' }}>
              <div className="faculty-spatial-eyebrow">
                <span>Faculty Spotlight</span>
              </div>
              <h2 className="faculty-spatial-h2">Inspiring Beyond the Classroom.</h2>
            </div>

            <div className="faculty-spatial-spotlight">
              <div className="faculty-spatial-spotlight-media">
                <div className="faculty-spatial-spotlight-frame">
                  <FacultyAvatar
                    teacher={spotlightTeacher}
                    failedPhotos={failedPhotos}
                    onImageError={markPhotoFailed}
                  />
                </div>
                <div className="faculty-spatial-spotlight-exp">
                  <GraduationCap size={28} color="#f2ca50" />
                  <div>
                    <div
                      style={{
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontWeight: 800,
                        fontSize: '1.1rem',
                        color: '#ffffff'
                      }}
                    >
                      {spotlightTeacher.experience || '15+ Years'}
                    </div>
                    <div
                      style={{
                        fontSize: '0.68rem',
                        color: '#94a3b8',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        fontWeight: 700
                      }}
                    >
                      Academic Mentorship
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="faculty-spatial-spotlight-tags">
                  <span className="faculty-spatial-tag">
                    {spotlightTeacher.subject || 'Senior Science'}
                  </span>
                  <span className="faculty-spatial-tag faculty-spatial-tag--neutral">
                    {spotlightTeacher.designation || 'Faculty Lead'}
                  </span>
                </div>

                <h3 className="faculty-spatial-spotlight-name">{spotlightTeacher.name}</h3>
                <p className="faculty-spatial-spotlight-quals">
                  {formatQualifications(spotlightTeacher.qualifications)}
                </p>

                <blockquote className="faculty-spatial-spotlight-quote">
                  &ldquo;{spotlightTeacher.bioFull || spotlightTeacher.bioShort}&rdquo;
                </blockquote>

                <div className="faculty-spatial-spotlight-stats">
                  <div>
                    <span className="faculty-spatial-stat-lbl">Classes Mentored</span>
                    <span className="faculty-spatial-stat-val">
                      {spotlightTeacher.classes || 'XI & XII'}
                    </span>
                  </div>
                  <div>
                    <span className="faculty-spatial-stat-lbl">Division</span>
                    <span className="faculty-spatial-stat-val">
                      {spotlightTeacher.classGroup || 'Sr. Secondary'}
                    </span>
                  </div>
                  <div>
                    <span className="faculty-spatial-stat-lbl">Office Hours</span>
                    <span className="faculty-spatial-stat-val" style={{ color: '#f2ca50' }}>
                      {spotlightTeacher.officeHours || 'Mon - Fri'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="admissions-spatial-btn-gold"
                  onClick={() => setSelectedTeacher(spotlightTeacher)}
                >
                  <span>View Full Academic Profile</span>
                  <ExternalLink size={16} />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. Faculty Directory & Advanced Filter */}
      <section className="faculty-spatial-section faculty-spatial-section--alt" id="faculty-directory">
        <div className="faculty-spatial-container">
          <div className="faculty-spatial-split-head">
            <div>
              <div className="faculty-spatial-eyebrow">
                <span>Academic Roster</span>
              </div>
              <h2 className="faculty-spatial-h2">Meet Our Faculty</h2>
              <p className="faculty-spatial-lead">
                Discover the educators guiding our students across subjects and academic wings.
              </p>
            </div>
            <div className="faculty-spatial-count-pill">
              <span>Showing</span>
              <strong>{filteredTeachers.length}</strong>
              <span>of {teachers.length} Educators</span>
            </div>
          </div>

          {/* Search & Multi-Filter Console */}
          <div className="faculty-spatial-console">
            <div className="faculty-spatial-console-top">
              <div className="faculty-spatial-search-wrap">
                <Search size={18} className="faculty-spatial-search-icon" />
                <input
                  type="text"
                  className="faculty-spatial-search-input"
                  placeholder="Search teachers, subjects, classes, or qualifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    className="faculty-spatial-clear-btn"
                    onClick={() => setSearchTerm('')}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="faculty-spatial-sort-wrap">
                <span className="faculty-spatial-sort-lbl">Sort By:</span>
                <select
                  className="faculty-spatial-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="default">Default Order</option>
                  <option value="name-asc">Name (A–Z)</option>
                  <option value="name-desc">Name (Z–A)</option>
                  <option value="exp-desc">Experience (High to Low)</option>
                </select>
              </div>
            </div>

            <div className="faculty-spatial-filter-group">
              <span className="faculty-spatial-filter-label">Department:</span>
              <div className="faculty-spatial-chips">
                {DEPARTMENT_CHIPS.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    className={`faculty-spatial-chip ${
                      deptFilter === key ? 'faculty-spatial-chip--active' : ''
                    }`}
                    onClick={() => setDeptFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="faculty-spatial-filter-group">
              <span className="faculty-spatial-filter-label">Academic Wing:</span>
              <div className="faculty-spatial-chips">
                {WING_CHIPS.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    className={`faculty-spatial-chip ${
                      wingFilter === key ? 'faculty-spatial-chip--active' : ''
                    }`}
                    onClick={() => setWingFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Faculty Grid */}
          {loading ? (
            <div className="faculty-spatial-grid">
              {[1, 2, 3, 4].map((idx) => (
                <div key={idx} className="faculty-spatial-card" style={{ opacity: 0.65 }}>
                  <div className="faculty-spatial-card-media">
                    <div className="faculty-spatial-monogram">
                      <div className="faculty-spatial-monogram-circle">...</div>
                    </div>
                  </div>
                  <div className="faculty-spatial-card-body">
                    <span className="faculty-spatial-card-subj">Loading</span>
                    <h3 className="faculty-spatial-card-name">Loading Faculty Profile...</h3>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredTeachers.length > 0 ? (
            <div className="faculty-spatial-grid">
              {filteredTeachers.map((teacher) => {
                const tid = teacher._id || teacher.id || teacher.name;
                return (
                  <article key={tid} className="faculty-spatial-card">
                    <div className="faculty-spatial-card-media">
                      <FacultyAvatar
                        teacher={teacher}
                        failedPhotos={failedPhotos}
                        onImageError={markPhotoFailed}
                      />
                      {teacher.experience && (
                        <span className="faculty-spatial-exp-badge">{teacher.experience}</span>
                      )}
                    </div>

                    <div className="faculty-spatial-card-body">
                      <span className="faculty-spatial-card-subj">
                        {teacher.subject || 'Faculty'}
                      </span>
                      <h3 className="faculty-spatial-card-name">{teacher.name}</h3>
                      <p className="faculty-spatial-card-qual">
                        {formatQualifications(teacher.qualifications)}
                      </p>
                      <p className="faculty-spatial-card-cls">
                        {teacher.classes ? `Classes ${teacher.classes}` : teacher.classGroup}
                      </p>

                      <button
                        type="button"
                        className="faculty-spatial-card-btn"
                        onClick={() => setSelectedTeacher(teacher)}
                      >
                        <span>View Profile</span>
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="faculty-spatial-empty">
              <UserCheck size={42} color="#94a3b8" style={{ margin: '0 auto 0.9rem' }} />
              <h3 className="faculty-spatial-card-title" style={{ marginBottom: '0.45rem' }}>
                No Educators Matching Your Search
              </h3>
              <p className="faculty-spatial-lead" style={{ marginBottom: '1.25rem' }}>
                Try resetting your department or academic wing filters, or refine your search keyword.
              </p>
              <button
                type="button"
                className="admissions-spatial-btn-gold"
                onClick={handleResetFilters}
              >
                <RefreshCw size={15} />
                <span>Reset All Filters</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 6. Our Teaching Philosophy (4 Pillars) */}
      <section className="faculty-spatial-section" id="teaching-philosophy">
        <div className="faculty-spatial-container">
          <div style={{ textAlign: 'center', maxWidth: '760px', margin: '0 auto 3rem' }}>
            <div className="faculty-spatial-eyebrow">
              <span>Core Educational Axiom</span>
            </div>
            <h2 className="faculty-spatial-h2">Teaching That Inspires. Learning That Lasts.</h2>
            <p className="faculty-spatial-lead">
              At Maharana Pratap Science Academy, education is more than passing board examinations—it is the deliberate cultivation of intellect, analytical clarity, and personal resilience.
            </p>
          </div>

          <div className="faculty-spatial-cols4">
            {philosophyCards.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, Lightbulb);
              const num = card.meta?.num || card.badge || String(idx + 1).padStart(2, '0');
              return (
                <div key={card._id || card.cardKey || idx} className="faculty-spatial-pillar">
                  <div className="faculty-spatial-pillar-head">
                    <span className="faculty-spatial-pillar-num">{num}</span>
                    <IconComp size={24} color="#f2ca50" />
                  </div>
                  <h3 className="faculty-spatial-card-title">{card.title}</h3>
                  <p className="faculty-spatial-card-desc">{card.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Academic Departments */}
      <section className="faculty-spatial-section faculty-spatial-section--alt">
        <div className="faculty-spatial-container">
          <div style={{ marginBottom: '2.25rem' }}>
            <div className="faculty-spatial-eyebrow">
              <span>Organizational Wings</span>
            </div>
            <h2 className="faculty-spatial-h2">Academic Departments</h2>
            <p className="faculty-spatial-lead">
              Specialized faculty groups dedicated to vertical academic mastery.
            </p>
          </div>

          <div className="faculty-spatial-cols3">
            {departmentCards.map((card, idx) => {
              const IconComp = resolveCardIcon(card.icon, Atom);
              const tone = card.meta?.tone || (idx % 3 === 1 ? 'blue' : idx % 3 === 2 ? 'amber' : 'gold');
              const deptKey = card.meta?.deptKey || card.badge || 'science';
              return (
                <div key={card._id || card.cardKey || idx} className="faculty-spatial-dept-card">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div
                      className={`faculty-spatial-icon-box ${
                        tone === 'blue'
                          ? 'faculty-spatial-icon-box--blue'
                          : tone === 'amber'
                          ? 'faculty-spatial-icon-box--amber'
                          : ''
                      }`}
                    >
                      <IconComp size={22} />
                    </div>
                    <h3 className="faculty-spatial-card-title">{card.title}</h3>
                    <p className="faculty-spatial-card-desc">{card.description}</p>
                  </div>

                  <button
                    type="button"
                    className="faculty-spatial-dept-link"
                    onClick={() => handleDepartmentJump(deptKey)}
                  >
                    <span>{card.buttonText || 'View Educators'}</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Academic Activities & Laboratory Mentorship */}
      <section className="faculty-spatial-section">
        <div className="faculty-spatial-container">
          <div style={{ marginBottom: '2.25rem' }}>
            <div className="faculty-spatial-eyebrow">
              <span>Experiential Apprenticeship</span>
            </div>
            <h2 className="faculty-spatial-h2">Mentorship in Action</h2>
            <p className="faculty-spatial-lead">
              Moments of academic inquiry, laboratory guidance, and collaborative discovery across MPSA.
            </p>
          </div>

          <div className="faculty-spatial-gallery-grid">
            {galleryTiles.map((item) => (
              <div
                key={item.id}
                className={`faculty-spatial-gal-tile ${
                  item.span === 'wide'
                    ? 'faculty-spatial-gal-tile--wide'
                    : item.span === 'tall'
                    ? 'faculty-spatial-gal-tile--tall'
                    : ''
                }`}
                onClick={() => setLightboxItem(item)}
              >
                <img src={item.src} alt={item.title} loading="lazy" />
                <div className="faculty-spatial-gal-overlay" aria-hidden="true" />
                <div className="faculty-spatial-gal-caption">
                  <div>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                        color: '#f2ca50'
                      }}
                    >
                      {item.tag}
                    </span>
                    <h4
                      style={{
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontSize: '1.05rem',
                        fontWeight: 700,
                        color: '#ffffff',
                        margin: '0.2rem 0 0'
                      }}
                    >
                      {item.title}
                    </h4>
                  </div>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '9999px',
                      background: 'rgba(242, 202, 80, 0.2)',
                      color: '#f2ca50',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Maximize2 size={16} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Join Our Educational Community */}
      <section className="faculty-spatial-section faculty-spatial-section--alt">
        <div className="faculty-spatial-container">
          <div className="faculty-spatial-cta-card">
            <div style={{ maxWidth: '580px' }}>
              <div className="faculty-spatial-eyebrow">
                <span>Careers &amp; Academic Fellowships</span>
              </div>
              <h2 className="faculty-spatial-h2">Passion for Teaching? Grow With MPSA.</h2>
              <p className="faculty-spatial-lead">
                Join an educational community dedicated to learning, discovery, discipline, and the development of young minds.
              </p>
            </div>
            <Link to="/contact" className="admissions-spatial-btn-gold">
              <span>Contact the School</span>
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* 10. Closing Inspirational Finale */}
      <section className="faculty-spatial-finale">
        <div className="faculty-spatial-container" style={{ maxWidth: '820px' }}>
          <h2 className="faculty-spatial-h2" style={{ fontSize: 'clamp(2.1rem, 4vw, 3.2rem)' }}>
            Every Great Future Begins With a{' '}
            <span className="faculty-spatial-gold">Great Teacher.</span>
          </h2>
          <p className="faculty-spatial-lead" style={{ marginBottom: '2rem' }}>
            At Maharana Pratap Science Academy, educators are more than teachers. They are mentors, guides, and inspirations who help students discover what they are capable of becoming.
          </p>
          <a href="#faculty-directory" className="admissions-spatial-btn-glass">
            <span>Back to Top of Faculty Roster</span>
          </a>
        </div>
      </section>

      {/* Interactive Teacher Profile Modal */}
      {selectedTeacher && (
        <div
          className="faculty-spatial-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedTeacher(null);
          }}
        >
          <div className="faculty-spatial-modal-card" role="dialog" aria-modal="true">
            <button
              type="button"
              aria-label="Close faculty profile"
              className="faculty-spatial-modal-close"
              onClick={() => setSelectedTeacher(null)}
            >
              <X size={18} />
            </button>

            <div className="faculty-spatial-modal-grid">
              <div>
                <div className="faculty-spatial-spotlight-frame" style={{ marginBottom: '1rem' }}>
                  <FacultyAvatar
                    teacher={selectedTeacher}
                    failedPhotos={failedPhotos}
                    onImageError={markPhotoFailed}
                  />
                </div>
                {selectedTeacher.experience && (
                  <div
                    style={{
                      padding: '0.85rem 1rem',
                      borderRadius: '0.9rem',
                      background: '#141820',
                      border: '1px solid rgba(255,255,255,0.08)'
                    }}
                  >
                    <span className="faculty-spatial-stat-lbl">Experience</span>
                    <span className="faculty-spatial-stat-val" style={{ color: '#f2ca50' }}>
                      {selectedTeacher.experience}
                    </span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <span className="faculty-spatial-tag" style={{ display: 'inline-block', marginBottom: '0.55rem' }}>
                    {selectedTeacher.designation || selectedTeacher.subject}
                  </span>
                  <h3 className="faculty-spatial-spotlight-name">{selectedTeacher.name}</h3>
                  <p className="faculty-spatial-spotlight-quals" style={{ marginBottom: 0 }}>
                    {formatQualifications(selectedTeacher.qualifications)}
                  </p>
                </div>

                <div className="faculty-spatial-modal-meta-grid">
                  <div>
                    <span className="faculty-spatial-stat-lbl">Primary Subject</span>
                    <span className="faculty-spatial-stat-val">{selectedTeacher.subject}</span>
                  </div>
                  <div>
                    <span className="faculty-spatial-stat-lbl">Classes Mentored</span>
                    <span className="faculty-spatial-stat-val">
                      {selectedTeacher.classes || selectedTeacher.classGroup || 'All Sections'}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="faculty-spatial-card-title" style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>
                    Pedagogical Profile
                  </h4>
                  <p className="faculty-spatial-card-desc">
                    {selectedTeacher.bioFull || selectedTeacher.bioShort}
                  </p>
                </div>

                {(selectedTeacher.email || selectedTeacher.officeHours) && (
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '1rem',
                      fontSize: '0.84rem',
                      color: '#cbd5e1'
                    }}
                  >
                    {selectedTeacher.email && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Mail size={15} color="#f2ca50" />
                        <span>{selectedTeacher.email}</span>
                      </span>
                    )}
                    {selectedTeacher.officeHours && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Clock size={15} color="#b4c8e5" />
                        <span>{selectedTeacher.officeHours}</span>
                      </span>
                    )}
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.5rem' }}>
                  {(selectedTeacher._id || selectedTeacher.id) && (
                    <Link
                      to={`/faculty/${selectedTeacher._id || selectedTeacher.id}`}
                      className="admissions-spatial-btn-gold"
                    >
                      <span>Open Full Page</span>
                      <ArrowRight size={16} />
                    </Link>
                  )}
                  <button
                    type="button"
                    className="admissions-spatial-btn-glass"
                    onClick={() => setSelectedTeacher(null)}
                  >
                    <span>Close</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Lightbox Modal */}
      {lightboxItem && (
        <div
          className="faculty-spatial-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxItem(null);
          }}
        >
          <div className="faculty-spatial-lightbox-inner">
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                aria-label="Close lightbox"
                className="faculty-spatial-modal-close"
                style={{ position: 'static' }}
                onClick={() => setLightboxItem(null)}
              >
                <X size={18} />
              </button>
            </div>
            <img
              src={lightboxItem.src}
              alt={lightboxItem.title}
              className="faculty-spatial-lightbox-img"
            />
            <p style={{ textAlign: 'center', color: '#e2e8f0', margin: 0 }}>
              <strong>{lightboxItem.title}</strong> — {lightboxItem.subtitle}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
