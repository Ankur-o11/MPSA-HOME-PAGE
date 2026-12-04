/**
 * MPSA SCHOOL CONFIGURATION & CONSTANTS
 * Fallback school defaults when backend settings are initializing.
 */

export const sanitizeExternalUrl = (urlStr) => {
  if (!urlStr || typeof urlStr !== 'string') return '';
  const cleaned = urlStr.trim();
  if (!cleaned || cleaned === '#' || cleaned.toLowerCase().startsWith('javascript:')) {
    return '';
  }
  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned;
  }
  return `https://${cleaned.replace(/^\/+/, '')}`;
};

export const formatInstagramUrl = (urlStr) => {
  if (!urlStr || typeof urlStr !== 'string') return '';
  let cleaned = urlStr.trim();
  if (!cleaned || cleaned === '#') return '';

  if (/^https?:\/\/(www\.)?instagram\.com\//i.test(cleaned)) {
    cleaned = cleaned.replace(/^https?:\/\/(www\.)?instagram\.com\//i, 'https://www.instagram.com/');
    if (!cleaned.endsWith('/')) {
      cleaned += '/';
    }
    return cleaned;
  }

  cleaned = cleaned.replace(/^@/, '').replace(/^\/+|\/+$/g, '');
  return cleaned ? `https://www.instagram.com/${cleaned}/` : '';
};

export const formatWhatsappUrl = (phoneOrUrl) => {
  if (!phoneOrUrl || typeof phoneOrUrl !== 'string') return '';
  const cleaned = phoneOrUrl.trim();
  if (!cleaned || cleaned === '#') return '';
  if (/^https?:\/\//i.test(cleaned)) return cleaned;
  const digits = cleaned.replace(/[^\d]/g, '');
  return digits.length >= 10 ? `https://wa.me/${digits}` : '';
};

export const SCHOOL_CONFIG = {
  fullName: 'MAHARANA PRATAP SCIENCE ACADEMY INTER COLLEGE',
  shortName: 'MPSA School',
  tagline: 'Learning Today, Leading Tomorrow',
  establishedYear: '1995',
  affiliation: 'CBSE / State Board',
  schoolCode: 'MPSA-ACC-2026',

  // Contact details
  address: 'Maharana Pratap Science Academy Inter College, Chholapur Road, Churkhibal, Jalaun, Uttar Pradesh - 285123, India',
  landmark: 'Chholapur Road, Churkhibal, Jalaun',
  city: 'Jalaun',
  state: 'Uttar Pradesh',
  postalCode: '285123',
  phonePrimary: '+91 98765 43210',
  phoneSecondary: '+91 01234 56789',
  whatsappNumber: '',
  whatsappEnabled: true,
  emailGeneral: 'info@mpsaschool.edu.in',
  emailAdmissions: 'admissions@mpsaschool.edu.in',
  timingStudents: 'Monday to Saturday: 8:00 AM – 2:15 PM',
  timingOffice: 'Monday to Saturday: 8:00 AM – 4:00 PM (Closed on Sundays & Gazetted Holidays)',

  // Google Maps Configuration
  GOOGLE_MAPS_EMBED_URL: '',
  GOOGLE_MAPS_DIRECTION_URL: 'https://www.google.com/maps',

  // Social Links
  socialLinks: {
    facebook: 'https://facebook.com/mpsaschool',
    instagram: 'https://www.instagram.com/mpsaschool/',
    youtube: 'https://youtube.com/mpsaschool'
  },
  facebookEnabled: true,
  instagramEnabled: true,
  youtubeEnabled: true,

  footerDescription: 'Excellence in science education, disciplined character, and calm mentorship in Jalaun, Uttar Pradesh.',
  footerCopyright: 'Maharana Pratap Science Academy. All Rights Reserved.',

  // Admissions Banner Config
  admissionSession: '2026–2027',
  isAdmissionOpen: true,
  admissionContactNumber: '+91 98765 43210'
};
