import { NEUTRAL_AVATAR_SVG } from '../utils/imageUtils';

export const DEFAULT_HOME_CONFIG = {
  hero: {
    backgroundImage: '',
    backgroundMediaType: 'image',
    backgroundVideoUrl: '',
    backgroundPosX: 50,
    backgroundPosY: 50,
    backgroundBlur: 0,
    studentImage: '/images/hero-student-scene.webp',
    studentImageFit: 'cover',
    studentImageScale: 1,
    studentImagePosX: 0,
    studentImagePosY: 0,
    focalPointX: 74,
    focalPointY: 40,
    cropShape: 'full',
    cropAspect: 'free',
    showStudentImage: true,
    schoolName: 'MAHARANA PRATAP SCIENCE ACADEMY',
    heading: 'EMPOWERING MINDS.\nSHAPING FUTURE.',
    subtitle: 'Excellence in Pure & Applied Sciences Since 1995',
    searchPlaceholder: 'Find your path (e.g., JEE Advanced, NEET, Olympiad)...',
    searchDestination: '/academics',
    primaryCtaLabel: 'Explore Programs',
    primaryCtaLink: '/academics',
    secondaryCtaLabel: 'Admissions',
    secondaryCtaLink: '/admissions',
    textAlignment: 'center',
    textPosition: 'center',
    panelPosition: 'center',
    headingSize: 'md',
    showSchoolName: true,
    showHeading: true,
    showSubtitle: true,
    showSearchInput: true,
    showButtons: true,
    showAchievementCards: true,
    maxAchievementCards: 3,
    rotateAchievementCards: false
  },
  navigation: [
    { id: 'home', label: 'Home', to: '/', enabled: true, isCta: false },
    { id: 'about', label: 'About', to: '/about', enabled: true, isCta: false },
    { id: 'academics', label: 'Academics', to: '/academics', enabled: true, isCta: false },
    { id: 'achievements', label: 'Achievements', to: '/achievements', enabled: true, isCta: false },
    { id: 'campus-life', label: 'Campus Life', to: '/facilities', enabled: true, isCta: false },
    { id: 'admissions', label: 'Admissions', to: '/admissions', enabled: true, isCta: false },
    { id: 'apply-now', label: 'Apply Now', to: '/admissions', enabled: true, isCta: true }
  ],
  sections: [
    {
      key: 'about',
      enabled: true,
      order: 1,
      badge: 'About MPSA',
      title: 'Scientific Inquiry. Timeless Character.',
      description: 'Located in Jalaun, Uttar Pradesh, Maharana Pratap Science Academy Inter College unites modern laboratories, disciplined mentorship, and a calm learning environment built for curious minds.',
      image: '/images/about-campus-preview.webp',
      ctaLabel: 'Explore About MPSA',
      ctaLink: '/about'
    },
    {
      key: 'highlights',
      enabled: true,
      order: 2,
      badge: 'MPSA Highlights',
      title: 'Built for Meaningful Learning',
      description: 'Focused academic pathways from Primary foundations through Senior Secondary Science.',
      image: '',
      ctaLabel: 'Explore Academics',
      ctaLink: '/academics'
    },
    {
      key: 'achievements',
      enabled: true,
      order: 3,
      badge: 'Achievements',
      title: 'Student Excellence in Action',
      description: 'Recognized across board examinations, science olympiads, and inter-school championships.',
      image: '',
      ctaLabel: 'View All Achievements',
      ctaLink: '/achievements'
    },
    {
      key: 'gallery',
      enabled: true,
      order: 4,
      badge: 'Campus Glimpse',
      title: 'Life Inside MPSA',
      description: 'Natural light, active laboratories, and vibrant student spaces across our Jalaun campus.',
      image: '',
      ctaLabel: 'Open Photo Gallery',
      ctaLink: '/gallery'
    },
    {
      key: 'admissions',
      enabled: true,
      order: 5,
      badge: 'Admissions 2026–27',
      title: 'Begin Your Child’s Journey at MPSA',
      description: 'Applications are open for Classes 1st through 12th Science. Schedule a campus tour or submit an enquiry online.',
      image: '',
      ctaLabel: 'Apply for Admission',
      ctaLink: '/admissions',
      secondaryCtaLabel: 'Contact Admissions',
      secondaryCtaLink: '/contact'
    }
  ],
  theme: {
    glassTone: 'clear-glass',
    glassOpacity: 0.2,
    glassBlur: 14,
    accentColor: '#E4B853',
    secondaryColor: '#123B63',
    textColor: '#FFFFFF',
    borderStyle: 'subtle',
    backgroundStyle: 'warm-neutral'
  }
};

export const DEFAULT_SPATIAL_CARDS = [
  {
    id: 'spatial-news-default',
    cardType: 'news',
    cardTitle: 'STUDENT ACHIEVEMENT',
    title: 'JEE / NEET Success',
    session: '2025–26',
    year: '2025–26',
    competitionOrExam: 'All India Rank 14 & 48',
    description: 'All India Rank 14 & 48',
    linkTo: '/achievements',
    positionSide: 'left',
    image: '',
    showOnHome: true,
    isPublished: true
  },
  {
    id: 'spatial-topper-default',
    cardType: 'topper',
    cardTitle: 'SCHOOL TOPPER',
    studentName: 'Aarav Sharma',
    studentClass: 'CBSE Board',
    rank: 'KVPY Fellow',
    percentage: '96.8%',
    session: '2025–26',
    title: 'Class XII Science Board Topper',
    description: '96.8% CBSE Board • KVPY Fellow',
    year: '2026',
    category: 'Academic',
    linkTo: '/achievements',
    positionSide: 'left',
    image: NEUTRAL_AVATAR_SVG,
    showOnHome: true,
    isPublished: true
  },
  {
    id: 'spatial-tour-default',
    cardType: 'tour',
    cardTitle: 'CAMPUS TOUR',
    title: 'Explore MPSA Spatial Labs & Observatory',
    description: 'Immersive scientific exploration',
    year: '2026',
    category: 'Campus',
    linkTo: '/facilities',
    positionSide: 'right',
    image: '/images/about-campus-preview.webp',
    showOnHome: true,
    isPublished: true
  }
];

export function mergeHomeConfig(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    hero: { ...DEFAULT_HOME_CONFIG.hero, ...(src.hero || {}) },
    navigation: Array.isArray(src.navigation) && src.navigation.length > 0
      ? src.navigation
      : DEFAULT_HOME_CONFIG.navigation,
    sections: Array.isArray(src.sections) && src.sections.length > 0
      ? src.sections
      : DEFAULT_HOME_CONFIG.sections,
    theme: { ...DEFAULT_HOME_CONFIG.theme, ...(src.theme || {}) }
  };
}

function hexToRgba(hex, opacity) {
  if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) {
    return `rgba(18, 26, 38, ${opacity})`;
  }
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const int = parseInt(full, 16);
  if (Number.isNaN(int)) return `rgba(18, 26, 38, ${opacity})`;
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export function buildSpatialThemeVars(theme = {}) {
  const merged = { ...DEFAULT_HOME_CONFIG.theme, ...theme };
  const opacity = Math.min(0.75, Math.max(0.08, Number(merged.glassOpacity) ?? 0.2));
  const blur = Math.min(28, Math.max(6, Number(merged.glassBlur) ?? 14));

  let glassBase = '#111A26';
  let defaultText = '#FFFFFF';
  if (merged.glassTone === 'light-frost') {
    glassBase = '#FFFFFF';
    defaultText = '#18222F';
  } else if (merged.glassTone === 'warm-stone') {
    glassBase = '#F5EFE4';
    defaultText = '#1D2430';
  } else if (merged.glassTone === 'deep-charcoal') {
    glassBase = '#0F1724';
    defaultText = '#FFFFFF';
  }

  return {
    '--spatial-accent': merged.accentColor || '#E4B853',
    '--spatial-secondary': merged.secondaryColor || '#123B63',
    '--spatial-text': merged.textColor || defaultText,
    '--spatial-glass-bg': hexToRgba(glassBase, opacity),
    '--spatial-glass-card-bg': hexToRgba(glassBase, Math.min(0.78, opacity + 0.14)),
    '--spatial-glass-blur': `${blur}px`
  };
}
