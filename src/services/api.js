import { teachersData } from '../data/teachers';
import { noticesData } from '../data/notices';
import { upcomingEvents, previousEvents } from '../data/events';
import { achievementsData } from '../data/achievements';
import { facilitiesData } from '../data/facilities';
import { galleryData } from '../data/gallery';
import { SCHOOL_CONFIG } from '../data/config';
import { DEFAULT_HOME_CONFIG } from '../data/spatialHomeDefaults';
import { DEFAULT_WEBSITE_CARDS } from '../data/defaultWebsiteCards';
import { API_BASE_URL } from '../config/api';
import { NEUTRAL_AVATAR_SVG } from '../utils/imageUtils';

const apiCache = new Map();
const pendingRequests = new Map();
const CACHE_TTL_MS = 30000;
const STORAGE_PREFIX = 'mpsa_swr_v2:';
const CMS_STAMP_KEY = 'mpsa_cms_updated_at';
const contactListeners = new Set();

function notifyContactListeners(data) {
  contactListeners.forEach((cb) => {
    try {
      cb(data);
    } catch {
      // ignore subscriber errors
    }
  });
}

export const subscribeContactSettings = (cb) => {
  contactListeners.add(cb);
  const cached = getCachedContactSettings();
  if (cached) cb(cached);
  return () => contactListeners.delete(cb);
};

export const getCachedContactSettings = () => {
  const mem = apiCache.get(`${API_BASE_URL}/public/contact-settings`);
  if (mem?.data) return mem.data;
  try {
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${API_BASE_URL}/public/contact-settings`);
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed?.data || null;
    }
  } catch {
    // ignore storage errors
  }
  return null;
};

export const clearApiCache = () => {
  apiCache.clear();
  pendingRequests.clear();
  try {
    const keysToRemove = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => sessionStorage.removeItem(k));
    localStorage.setItem(CMS_STAMP_KEY, String(Date.now()));
  } catch {
    // ignore storage restrictions
  }
};

function readSessionCache(url) {
  try {
    const stamp = Number(localStorage.getItem(CMS_STAMP_KEY) || 0);
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${url}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (stamp && parsed.timestamp < stamp) {
      sessionStorage.removeItem(`${STORAGE_PREFIX}${url}`);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCacheEntry(url, data) {
  const entry = { timestamp: Date.now(), data };
  apiCache.set(url, entry);
  try {
    // Avoid exceeding sessionStorage quota on very large base64 galleries
    const serialized = JSON.stringify(entry);
    if (serialized.length < 400000) {
      sessionStorage.setItem(`${STORAGE_PREFIX}${url}`, serialized);
    }
  } catch {
    // ignore storage quota errors
  }
  if (url.endsWith('/public/contact-settings') || url.endsWith('/public/site-settings')) {
    notifyContactListeners(data);
  }
}

async function fetchWithFallback(url, fallbackData) {
  const now = Date.now();
  const stamp = (() => {
    try {
      return Number(localStorage.getItem(CMS_STAMP_KEY) || 0);
    } catch {
      return 0;
    }
  })();

  if (apiCache.has(url)) {
    const cached = apiCache.get(url);
    if ((!stamp || cached.timestamp >= stamp) && now - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }
    apiCache.delete(url);
  }

  const sessCached = readSessionCache(url);
  if (sessCached && now - sessCached.timestamp < CACHE_TTL_MS) {
    apiCache.set(url, sessCached);
    return sessCached.data;
  }

  if (pendingRequests.has(url)) {
    return pendingRequests.get(url);
  }

  const fetchPromise = (async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const res = await fetch(url, {
        signal: controller.signal,
        cache: stamp && now - stamp < 120000 ? 'no-store' : 'default',
        headers: { Accept: 'application/json' }
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) ? data.length > 0 : Boolean(data)) {
          writeCacheEntry(url, data);
          return data;
        }
      }
    } catch {
      // Graceful fallback to last session cache or static fallback data
      if (sessCached?.data) return sessCached.data;
    } finally {
      pendingRequests.delete(url);
    }
    return fallbackData;
  })();

  pendingRequests.set(url, fetchPromise);
  return fetchPromise;
}

export const apiService = {
  // Single-request Homepage + Shared Brand Bootstrap
  async getBootstrap() {
    const url = `${API_BASE_URL}/public/bootstrap`;
    const fallback = {
      contactSettings: SCHOOL_CONFIG,
      homeConfig: DEFAULT_HOME_CONFIG,
      aboutSettings: null,
      advantages: null,
      achievements: achievementsData,
      gallery: galleryData.slice(0, 4),
      websiteCards: DEFAULT_WEBSITE_CARDS,
      studentCards: null
    };

    const data = await fetchWithFallback(url, fallback);
    if (data && data !== fallback) {
      if (data.contactSettings) writeCacheEntry(`${API_BASE_URL}/public/contact-settings`, data.contactSettings);
      if (data.homeConfig) writeCacheEntry(`${API_BASE_URL}/public/home-config`, data.homeConfig);
      if (data.aboutSettings) writeCacheEntry(`${API_BASE_URL}/public/about-settings`, data.aboutSettings);
      if (Array.isArray(data.advantages) && data.advantages.length > 0) {
        writeCacheEntry(`${API_BASE_URL}/public/advantages`, data.advantages);
      }
      if (Array.isArray(data.achievements) && data.achievements.length > 0) {
        writeCacheEntry(`${API_BASE_URL}/public/achievements`, data.achievements);
      }
      if (Array.isArray(data.gallery) && data.gallery.length > 0) {
        writeCacheEntry(`${API_BASE_URL}/public/gallery?page=1&limit=4`, {
          success: true,
          data: data.gallery,
          pagination: { page: 1, limit: 4, total: data.gallery.length, hasMore: false }
        });
      }
      if (Array.isArray(data.websiteCards)) {
        writeCacheEntry(`${API_BASE_URL}/public/website-cards`, data.websiteCards);
      }
      if (Array.isArray(data.studentCards)) {
        writeCacheEntry(`${API_BASE_URL}/public/student-cards`, data.studentCards);
      }
    }
    return data;
  },

  async getTeachers() {
    return fetchWithFallback(`${API_BASE_URL}/public/teachers`, teachersData);
  },

  async getTeacherById(id) {
    const fallbackTeacher = teachersData.find((t) => t.id === id || t._id === id);
    try {
      const res = await fetch(`${API_BASE_URL}/public/teachers/${id}`);
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return fallbackTeacher;
  },

  async getPrincipal() {
    return fetchWithFallback(`${API_BASE_URL}/public/principal`, {
      name: 'Dr. [Principal Name Placeholder]',
      designation: 'Principal, MPSA School',
      photo: NEUTRAL_AVATAR_SVG,
      qualifications: 'Ph.D., M.Sc., B.Ed.',
      experience: '18+ Years in Education',
      messageQuote: 'At Maharana Pratap Science Academy, we view education as a transformative journey...',
      fullMessage: 'Dear Parents, Guardians, and Dearest Students...',
      educationalVision: 'Fostering conceptual clarity, hands-on scientific research...'
    });
  },

  async getFounder() {
    return fetchWithFallback(`${API_BASE_URL}/public/founder`, {
      name: 'Shri [Director / Manager Name Placeholder]',
      designation: 'Director / Manager, MPSA School',
      photo: NEUTRAL_AVATAR_SVG,
      intro: 'A visionary educator and philanthropist steering Maharana Pratap Science Academy...',
      visionQuote: 'Education is the greatest light that can ignite a human mind...',
      storyText: 'The journey of Maharana Pratap Science Academy began with a deep conviction...',
      timeline: [],
      gallery: []
    });
  },

  async getDirector() {
    return this.getFounder();
  },

  async getFounderProfile() {
    return fetchWithFallback(`${API_BASE_URL}/public/founder-profile`, {
      name: 'Shri [Founder Name Placeholder]',
      designation: 'Founder & Visionary Patron, MPSA School',
      photo: NEUTRAL_AVATAR_SVG,
      profession: 'Visionary Educator & Philanthropist',
      biography: 'Founder biography and inspiring journey.',
      intro: 'A visionary pioneer who laid the foundation of Maharana Pratap Science Academy.',
      education: 'Higher Degrees in Science & Pedagogy',
      experience: 'Decades of Educational Service',
      contribution: 'Conceptualization and foundation of MPSA School.',
      vision: 'Building nation builders through scientific temper and character discipline.',
      achievements: 'Established Maharana Pratap Science Academy Inter College in the region.',
      visionQuote: 'Education is the greatest light that can ignite a human mind.',
      storyText: 'The noble dream to establish Maharana Pratap Science Academy...',
      timeline: [],
      gallery: []
    });
  },

  async getGallery(params = {}) {
    const page = params.page || 1;
    const limit = params.limit || 20;
    const url = `${API_BASE_URL}/public/gallery?page=${page}&limit=${limit}`;
    const fallbackRes = {
      success: true,
      data: galleryData.slice((page - 1) * limit, page * limit),
      pagination: {
        page,
        limit,
        total: galleryData.length,
        hasMore: page * limit < galleryData.length
      }
    };
    return fetchWithFallback(url, fallbackRes);
  },

  async getNotices() {
    return fetchWithFallback(`${API_BASE_URL}/public/notices`, noticesData);
  },

  async getEvents() {
    return fetchWithFallback(`${API_BASE_URL}/public/events`, [
      ...upcomingEvents.map((e) => ({ ...e, isUpcoming: true })),
      ...previousEvents.map((e) => ({ ...e, isUpcoming: false }))
    ]);
  },

  async getAchievements() {
    return fetchWithFallback(`${API_BASE_URL}/public/achievements`, achievementsData);
  },

  async getFacilities() {
    return fetchWithFallback(`${API_BASE_URL}/public/facilities`, facilitiesData);
  },

  async getAcademics() {
    return fetchWithFallback(`${API_BASE_URL}/public/academics`, null);
  },

  async getAdmissions() {
    return fetchWithFallback(`${API_BASE_URL}/public/admissions`, null);
  },

  async getEventById(id) {
    return fetchWithFallback(`${API_BASE_URL}/public/events/${id}`, null);
  },

  async getAdvantages() {
    return fetchWithFallback(`${API_BASE_URL}/public/advantages`, null);
  },

  async getAboutSettings() {
    return fetchWithFallback(`${API_BASE_URL}/public/about-settings`, null);
  },

  async getContactSettings() {
    return fetchWithFallback(`${API_BASE_URL}/public/contact-settings`, SCHOOL_CONFIG);
  },

  async getSiteSettings() {
    return fetchWithFallback(`${API_BASE_URL}/public/site-settings`, SCHOOL_CONFIG);
  },

  async getHomeConfig() {
    return fetchWithFallback(`${API_BASE_URL}/public/home-config`, DEFAULT_HOME_CONFIG);
  },

  async getWebsiteCards(page = '', section = '') {
    const params = new URLSearchParams();
    if (page) params.set('page', page);
    if (section) params.set('section', section);
    const qs = params.toString();
    const url = `${API_BASE_URL}/public/website-cards${qs ? `?${qs}` : ''}`;

    const filterOffline = () =>
      DEFAULT_WEBSITE_CARDS.filter(
        (c) =>
          c.isActive !== false &&
          (!page || c.page === page) &&
          (!section || c.section === section)
      );

    const now = Date.now();
    const stamp = (() => {
      try {
        return Number(localStorage.getItem(CMS_STAMP_KEY) || 0);
      } catch {
        return 0;
      }
    })();

    const filterList = (list) =>
      list.filter((c) => (!page || c.page === page) && (!section || c.section === section));

    // Reuse fresh all-cards entry from cache (e.g. seeded by getBootstrap)
    const allUrl = `${API_BASE_URL}/public/website-cards`;
    if (apiCache.has(allUrl)) {
      const allCached = apiCache.get(allUrl);
      if ((!stamp || allCached.timestamp >= stamp) && now - allCached.timestamp < CACHE_TTL_MS) {
        return filterList(allCached.data);
      }
    }

    if (apiCache.has(url)) {
      const cached = apiCache.get(url);
      if ((!stamp || cached.timestamp >= stamp) && now - cached.timestamp < CACHE_TTL_MS) {
        return cached.data;
      }
      apiCache.delete(url);
    }

    const sessCached = readSessionCache(url) || (qs ? readSessionCache(allUrl) : null);
    if (sessCached && now - sessCached.timestamp < CACHE_TTL_MS) {
      const matched = sessCached === readSessionCache(allUrl) ? filterList(sessCached.data) : sessCached.data;
      apiCache.set(url, { timestamp: sessCached.timestamp, data: matched });
      return matched;
    }

    if (pendingRequests.has(url)) {
      return pendingRequests.get(url);
    }

    const reqPromise = (async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(url, {
          signal: controller.signal,
          cache: stamp && now - stamp < 120000 ? 'no-store' : 'default',
          headers: { Accept: 'application/json' }
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            writeCacheEntry(url, data);
            return data;
          }
        }
      } catch {
        if (sessCached?.data) {
          return Array.isArray(sessCached.data) ? filterList(sessCached.data) : filterOffline();
        }
      } finally {
        pendingRequests.delete(url);
      }
      return filterOffline();
    })();

    pendingRequests.set(url, reqPromise);
    return reqPromise;
  },

  async getStudentCards() {
    const url = `${API_BASE_URL}/public/student-cards`;
    const now = Date.now();
    const stamp = (() => {
      try {
        return Number(localStorage.getItem(CMS_STAMP_KEY) || 0);
      } catch {
        return 0;
      }
    })();

    if (apiCache.has(url)) {
      const cached = apiCache.get(url);
      if ((!stamp || cached.timestamp >= stamp) && now - cached.timestamp < CACHE_TTL_MS) {
        return cached.data;
      }
      apiCache.delete(url);
    }

    const sessCached = readSessionCache(url);
    if (sessCached && now - sessCached.timestamp < CACHE_TTL_MS) {
      apiCache.set(url, sessCached);
      return sessCached.data;
    }

    if (pendingRequests.has(url)) {
      return pendingRequests.get(url);
    }

    const reqPromise = (async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(url, {
          signal: controller.signal,
          cache: stamp && now - stamp < 120000 ? 'no-store' : 'default',
          headers: { Accept: 'application/json' }
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            writeCacheEntry(url, data);
            return data;
          }
        }
      } catch {
        if (Array.isArray(sessCached?.data)) return sessCached.data;
      } finally {
        pendingRequests.delete(url);
      }
      return null;
    })();

    pendingRequests.set(url, reqPromise);
    return reqPromise;
  }
};
