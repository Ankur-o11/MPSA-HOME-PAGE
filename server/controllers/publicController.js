import mongoose from 'mongoose';
import Teacher from '../models/Teacher.js';
import Principal from '../models/Principal.js';
import Founder from '../models/Founder.js';
import FounderProfile from '../models/FounderProfile.js';
import Gallery from '../models/Gallery.js';
import Notice from '../models/Notice.js';
import Event from '../models/Event.js';
import Achievement from '../models/Achievement.js';
import Facility from '../models/Facility.js';
import Academics from '../models/Academics.js';
import Admissions from '../models/Admissions.js';
import ContactSettings from '../models/ContactSettings.js';
import Advantage from '../models/Advantage.js';
import AboutSettings from '../models/AboutSettings.js';
import HomeConfig from '../models/HomeConfig.js';
import WebsiteCard from '../models/WebsiteCard.js';
import StudentCard from '../models/StudentCard.js';
import { DEFAULT_HOME_CONFIG, mergeWithDefaultHomeConfig } from '../config/defaultHomeConfig.js';
import { DEFAULT_WEBSITE_CARDS } from '../../src/data/defaultWebsiteCards.js';

const CACHE_TTL_MS = 60 * 1000;
const publicCache = new Map();

export const invalidatePublicCache = () => {
  publicCache.clear();
};

const isDbReady = () => mongoose.connection.readyState === 1;

async function getCached(key, loader) {
  const entry = publicCache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL_MS) {
    return entry.data;
  }
  const data = await loader();
  if (isDbReady()) {
    publicCache.set(key, { ts: Date.now(), data });
  }
  return data;
}

export const getPublicBootstrap = async (req, res) => {
  try {
    if (!isDbReady()) {
      return res.json({
        contactSettings: new ContactSettings().toObject(),
        homeConfig: DEFAULT_HOME_CONFIG,
        aboutSettings: new AboutSettings().toObject(),
        advantages: [],
        achievements: [],
        gallery: [],
        websiteCards: DEFAULT_WEBSITE_CARDS.filter((c) => c.isActive !== false),
        studentCards: []
      });
    }

    const payload = await getCached('bootstrap', async () => {
      const [
        contactDoc,
        homeDoc,
        aboutDoc,
        advantages,
        achievements,
        galleryItems,
        websiteCards,
        studentCards
      ] = await Promise.all([
        ContactSettings.findOne().lean(),
        HomeConfig.findOne().lean(),
        AboutSettings.findOne().lean(),
        Advantage.find({ isActive: true }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
        Achievement.find({ isPublished: true }).sort({ displayOrder: 1, createdAt: -1 }).lean(),
        Gallery.find({ isPublished: true }).sort({ displayOrder: 1, createdAt: -1 }).limit(4).lean(),
        WebsiteCard.find({ isActive: true }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
        StudentCard.find({ isActive: true }).sort({ displayOrder: 1, createdAt: 1 }).lean()
      ]);

      return {
        contactSettings: contactDoc || new ContactSettings().toObject(),
        homeConfig: homeDoc ? mergeWithDefaultHomeConfig(homeDoc.published) : DEFAULT_HOME_CONFIG,
        aboutSettings: aboutDoc || new AboutSettings().toObject(),
        advantages: advantages || [],
        achievements: achievements || [],
        gallery: galleryItems || [],
        websiteCards: websiteCards || [],
        studentCards: studentCards || []
      };
    });

    res.json(payload);
  } catch (err) {
    res.status(500).json({ message: 'Error loading initial site data' });
  }
};

export const getPublicTeachers = async (req, res) => {
  try {
    const teachers = await getCached('teachers', () =>
      Teacher.find({ isActive: true }).sort({ displayOrder: 1, createdAt: 1 }).lean()
    );
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching teachers data' });
  }
};

export const getPublicTeacherById = async (req, res) => {
  try {
    const { id } = req.params;
    const teacher = await getCached(`teacher:${id}`, async () => {
      const query = mongoose.isValidObjectId(id)
        ? { $or: [{ _id: id }, { customId: id }] }
        : { customId: id };
      return Teacher.findOne(query).lean();
    });
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching teacher profile' });
  }
};

export const getPublicPrincipal = async (req, res) => {
  try {
    const principal = await getCached('principal', async () => {
      const doc = await Principal.findOne().lean();
      return doc || new Principal().toObject();
    });
    res.json(principal);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching principal data' });
  }
};

// Director / Manager (uses Founder model to preserve existing data)
export const getPublicFounder = async (req, res) => {
  try {
    const founder = await getCached('founder', async () => {
      const doc = (await Founder.findOne().lean()) || new Founder().toObject();
      if (!doc.designation || doc.designation.toLowerCase().includes('founder')) {
        doc.designation = 'Director / Manager, MPSA School';
      }
      return doc;
    });
    res.json(founder);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching director data' });
  }
};

export const getPublicDirector = getPublicFounder;

// Dedicated Founder Profile
export const getPublicFounderProfile = async (req, res) => {
  try {
    const profile = await getCached('founder-profile', async () => {
      const doc = await FounderProfile.findOne().lean();
      return doc || new FounderProfile().toObject();
    });
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching founder profile data' });
  }
};

export const getPublicGallery = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    let limit = Math.max(1, parseInt(req.query.limit, 10) || 20);
    if (limit > 30) limit = 30;

    const payload = await getCached(`gallery:${page}:${limit}`, async () => {
      const filter = { isPublished: true };
      const skip = (page - 1) * limit;

      const [total, items] = await Promise.all([
        Gallery.countDocuments(filter),
        Gallery.find(filter)
          .sort({ displayOrder: 1, createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean()
      ]);

      return {
        success: true,
        data: items,
        pagination: {
          page,
          limit,
          total,
          hasMore: skip + items.length < total
        }
      };
    });

    return res.json(payload);
  } catch (err) {
    console.error('Error fetching public gallery:', err);
    res.status(500).json({ message: 'Error fetching gallery images', success: false });
  }
};

export const getPublicNotices = async (req, res) => {
  try {
    const notices = await getCached('notices', () =>
      Notice.find({ isPublished: true }).sort({ createdAt: -1 }).lean()
    );
    res.json(notices);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching notices' });
  }
};

export const getPublicEvents = async (req, res) => {
  try {
    const events = await getCached('events', () =>
      Event.find({ isPublished: true }).sort({ displayOrder: 1, createdAt: -1 }).lean()
    );
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching events' });
  }
};

export const getPublicEventById = async (req, res) => {
  try {
    const event = await getCached(`event:${req.params.id}`, () =>
      Event.findOne({ _id: req.params.id, isPublished: true }).lean()
    );
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching event details' });
  }
};

export const getPublicAdvantages = async (req, res) => {
  try {
    const advantages = await getCached('advantages', () =>
      Advantage.find({ isActive: true }).sort({ displayOrder: 1, createdAt: 1 }).lean()
    );
    res.json(advantages);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching school advantages' });
  }
};

export const getPublicAboutSettings = async (req, res) => {
  try {
    const about = await getCached('about-settings', async () => {
      const doc = await AboutSettings.findOne().lean();
      return doc || new AboutSettings().toObject();
    });
    res.json(about);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching about page content' });
  }
};

export const getPublicAchievements = async (req, res) => {
  try {
    const achievements = await getCached('achievements', () =>
      Achievement.find({ isPublished: true }).sort({ displayOrder: 1, createdAt: -1 }).lean()
    );
    res.json(achievements);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching achievements' });
  }
};

export const getPublicHomeConfig = async (req, res) => {
  try {
    const config = await getCached('home-config', async () => {
      const doc = await HomeConfig.findOne().lean();
      return doc ? mergeWithDefaultHomeConfig(doc.published) : DEFAULT_HOME_CONFIG;
    });
    return res.json(config);
  } catch (err) {
    return res.json(DEFAULT_HOME_CONFIG);
  }
};

export const getPublicFacilities = async (req, res) => {
  try {
    const facilities = await getCached('facilities', () =>
      Facility.find({ isActive: true }).sort({ displayOrder: 1, createdAt: 1 }).lean()
    );
    res.json(facilities);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching facilities' });
  }
};

export const getPublicAcademics = async (req, res) => {
  try {
    const academics = await getCached('academics', async () => {
      const doc = await Academics.findOne().lean();
      return doc || new Academics().toObject();
    });
    res.json(academics);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching academics data' });
  }
};

export const getPublicAdmissions = async (req, res) => {
  try {
    const admissions = await getCached('admissions', async () => {
      const doc = await Admissions.findOne().lean();
      return doc || new Admissions().toObject();
    });
    res.json(admissions);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching admissions data' });
  }
};

export const getPublicContactSettings = async (req, res) => {
  try {
    const settings = await getCached('contact-settings', async () => {
      const doc = await ContactSettings.findOne().lean();
      return doc || new ContactSettings().toObject();
    });
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching contact settings' });
  }
};

export const getPublicWebsiteCards = async (req, res) => {
  try {
    if (!isDbReady()) {
      const { page, section } = req.query;
      const offlineCards = DEFAULT_WEBSITE_CARDS.filter(
        (c) =>
          c.isActive !== false &&
          (!page || c.page === page) &&
          (!section || c.section === section)
      );
      return res.status(503).json({ message: 'Database unavailable', fallback: offlineCards });
    }
    const { page, section } = req.query;
    const filter = { isActive: true };
    if (page) filter.page = String(page).trim();
    if (section) filter.section = String(section).trim();
    const cacheKey = `website-cards:${filter.page || 'all'}:${filter.section || 'all'}`;
    const cards = await getCached(cacheKey, () =>
      WebsiteCard.find(filter).sort({ displayOrder: 1, createdAt: 1 }).lean()
    );
    res.json(cards);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching website cards' });
  }
};

export const getPublicStudentCards = async (req, res) => {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ message: 'Database unavailable' });
    }
    const { studentClass, academicSession } = req.query;
    const filter = { isActive: true };
    if (studentClass && studentClass !== 'all') {
      filter.studentClass = String(studentClass).trim();
    }
    if (academicSession && academicSession !== 'all') {
      filter.academicSession = String(academicSession).trim();
    }
    const cacheKey = `student-cards:${filter.studentClass || 'all'}:${filter.academicSession || 'all'}`;
    const cards = await getCached(cacheKey, () =>
      StudentCard.find(filter).sort({ displayOrder: 1, createdAt: 1 }).lean()
    );
    res.json(cards);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching student cards' });
  }
};
