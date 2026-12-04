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

export function mergeWithDefaultHomeConfig(raw = {}) {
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
