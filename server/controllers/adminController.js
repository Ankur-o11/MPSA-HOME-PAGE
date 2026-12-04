import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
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
import { ensureDefaultWebsiteCards } from '../config/defaultWebsiteCards.js';
import { ensureDefaultStudentCards } from '../config/defaultStudentCards.js';
import { invalidatePublicCache } from './publicController.js';

// Dashboard Summary Stats
export const getAdminDashboardStats = async (req, res) => {
  try {
    const [totalTeachers, totalGallery, publishedNotices, upcomingEvents, totalAchievements] = await Promise.all([
      Teacher.countDocuments(),
      Gallery.countDocuments(),
      Notice.countDocuments({ isPublished: true }),
      Event.countDocuments({ isUpcoming: true, isPublished: true }),
      Achievement.countDocuments()
    ]);

    res.json({
      success: true,
      stats: {
        totalTeachers,
        totalGallery,
        publishedNotices,
        upcomingEvents,
        totalAchievements
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error loading dashboard statistics' });
  }
};

// Teacher CRUD
export const getAllTeachersAdmin = async (req, res) => {
  try {
    const teachers = await Teacher.find().sort({ displayOrder: 1, createdAt: -1 });
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching teachers' });
  }
};

export const createTeacher = async (req, res) => {
  try {
    const teacherData = req.body;
    if (typeof teacherData.qualifications === 'string') {
      teacherData.qualifications = teacherData.qualifications.split(',').map(q => q.trim()).filter(Boolean);
    }
    if (!teacherData.customId) {
      teacherData.customId = `t_${Date.now()}`;
    }
    const teacher = new Teacher(teacherData);
    await teacher.save();
    invalidatePublicCache();
    res.status(201).json({ success: true, teacher });
  } catch (err) {
    console.error('Error creating teacher:', err);
    res.status(400).json({ message: 'Error creating teacher', error: err.message });
  }
};

export const updateTeacher = async (req, res) => {
  try {
    const teacherData = req.body;
    if (typeof teacherData.qualifications === 'string') {
      teacherData.qualifications = teacherData.qualifications.split(',').map(q => q.trim()).filter(Boolean);
    }
    const teacher = await Teacher.findByIdAndUpdate(req.params.id, teacherData, { new: true });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });
    invalidatePublicCache();
    res.json({ success: true, teacher });
  } catch (err) {
    res.status(400).json({ message: 'Error updating teacher', error: err.message });
  }
};

export const deleteTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.findByIdAndDelete(req.params.id);
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });
    invalidatePublicCache();
    res.json({ success: true, message: 'Teacher deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting teacher' });
  }
};

// Principal Update
export const updatePrincipal = async (req, res) => {
  try {
    let principal = await Principal.findOne();
    if (!principal) {
      principal = new Principal(req.body);
    } else {
      Object.assign(principal, req.body);
    }
    await principal.save();
    invalidatePublicCache();
    res.json({ success: true, principal });
  } catch (err) {
    res.status(400).json({ message: 'Error updating principal profile' });
  }
};

// Director / Manager Update (uses Founder model)
export const updateFounder = async (req, res) => {
  try {
    let founder = await Founder.findOne();
    if (!founder) {
      founder = new Founder(req.body);
    } else {
      Object.assign(founder, req.body);
    }
    await founder.save();
    invalidatePublicCache();
    res.json({ success: true, founder });
  } catch (err) {
    res.status(400).json({ message: 'Error updating director section' });
  }
};

export const updateDirector = updateFounder;

// Dedicated Founder Profile Admin Controllers
export const getFounderProfileAdmin = async (req, res) => {
  try {
    let profile = await FounderProfile.findOne();
    if (!profile) {
      profile = new FounderProfile();
      await profile.save();
    }
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching founder profile' });
  }
};

export const updateFounderProfile = async (req, res) => {
  try {
    let profile = await FounderProfile.findOne();
    if (!profile) {
      profile = new FounderProfile(req.body);
    } else {
      Object.assign(profile, req.body);
    }
    await profile.save();
    invalidatePublicCache();
    res.json({ success: true, profile });
  } catch (err) {
    res.status(400).json({ message: 'Error updating founder profile' });
  }
};

// Helper for optimizing base64 image strings using Sharp
export const optimizeBase64Image = async (imageStr) => {
  if (!imageStr || !imageStr.startsWith('data:image')) return imageStr;
  try {
    const parts = imageStr.split(';base64,');
    if (parts.length !== 2) return imageStr;

    const mime = parts[0].replace('data:', '');
    if (mime.includes('svg')) return imageStr;

    const buffer = Buffer.from(parts[1], 'base64');
    const optimizedBuffer = await sharp(buffer)
      .resize({
        width: 1000,
        height: 1000,
        fit: 'inside',
        withoutEnlargement: true
      })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();

    return `data:image/jpeg;base64,${optimizedBuffer.toString('base64')}`;
  } catch (err) {
    console.warn('Base64 image optimization warning:', err.message);
    return imageStr;
  }
};

// Gallery CRUD
export const getAllGalleryAdmin = async (req, res) => {
  try {
    const gallery = await Gallery.find().sort({ createdAt: -1 });
    res.json(gallery);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching gallery' });
  }
};

export const createGalleryItem = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (payload.image) {
      payload.image = await optimizeBase64Image(payload.image);
    }
    const item = new Gallery(payload);
    await item.save();
    invalidatePublicCache();
    res.status(201).json({ success: true, item });
  } catch (err) {
    res.status(400).json({ message: 'Error creating gallery item' });
  }
};

export const updateGalleryItem = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (payload.image) {
      payload.image = await optimizeBase64Image(payload.image);
    }
    const item = await Gallery.findByIdAndUpdate(req.params.id, payload, { new: true });
    if (!item) return res.status(404).json({ success: false, message: 'Gallery item not found' });
    invalidatePublicCache();
    res.json({ success: true, item });
  } catch (err) {
    res.status(400).json({ message: 'Error updating gallery item' });
  }
};

export const deleteGalleryItem = async (req, res) => {
  try {
    await Gallery.findByIdAndDelete(req.params.id);
    invalidatePublicCache();
    res.json({ success: true, message: 'Gallery item deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting gallery item' });
  }
};

// Notices CRUD
export const getAllNoticesAdmin = async (req, res) => {
  try {
    const notices = await Notice.find().sort({ createdAt: -1 });
    res.json(notices);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching notices' });
  }
};

export const createNotice = async (req, res) => {
  try {
    const notice = new Notice(req.body);
    await notice.save();
    invalidatePublicCache();
    res.status(201).json({ success: true, notice });
  } catch (err) {
    res.status(400).json({ message: 'Error creating notice' });
  }
};

export const updateNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
    invalidatePublicCache();
    res.json({ success: true, notice });
  } catch (err) {
    res.status(400).json({ message: 'Error updating notice' });
  }
};

export const deleteNotice = async (req, res) => {
  try {
    await Notice.findByIdAndDelete(req.params.id);
    invalidatePublicCache();
    res.json({ success: true, message: 'Notice deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting notice' });
  }
};

// Events CRUD
export const getAllEventsAdmin = async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching events' });
  }
};

export const createEvent = async (req, res) => {
  try {
    const event = new Event(req.body);
    await event.save();
    invalidatePublicCache();
    res.status(201).json({ success: true, event });
  } catch (err) {
    res.status(400).json({ message: 'Error creating event' });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    invalidatePublicCache();
    res.json({ success: true, event });
  } catch (err) {
    res.status(400).json({ message: 'Error updating event' });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    invalidatePublicCache();
    res.json({ success: true, message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting event' });
  }
};

// Achievements CRUD
export const getAllAchievementsAdmin = async (req, res) => {
  try {
    const achievements = await Achievement.find().sort({ displayOrder: 1, createdAt: -1 });
    res.json(achievements);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching achievements' });
  }
};

export const createAchievement = async (req, res) => {
  try {
    const achievement = new Achievement(req.body);
    await achievement.save();
    invalidatePublicCache();
    res.status(201).json({ success: true, achievement });
  } catch (err) {
    res.status(400).json({ message: 'Error creating achievement' });
  }
};

export const updateAchievement = async (req, res) => {
  try {
    const achievement = await Achievement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!achievement) return res.status(404).json({ success: false, message: 'Achievement not found' });
    invalidatePublicCache();
    res.json({ success: true, achievement });
  } catch (err) {
    res.status(400).json({ message: 'Error updating achievement' });
  }
};

export const deleteAchievement = async (req, res) => {
  try {
    await Achievement.findByIdAndDelete(req.params.id);
    invalidatePublicCache();
    res.json({ success: true, message: 'Achievement deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting achievement' });
  }
};

// Facilities CRUD
export const getAllFacilitiesAdmin = async (req, res) => {
  try {
    const facilities = await Facility.find().sort({ displayOrder: 1 });
    res.json(facilities);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching facilities' });
  }
};

export const createFacility = async (req, res) => {
  try {
    const facility = new Facility(req.body);
    await facility.save();
    invalidatePublicCache();
    res.status(201).json({ success: true, facility });
  } catch (err) {
    res.status(400).json({ message: 'Error creating facility' });
  }
};

export const updateFacility = async (req, res) => {
  try {
    const facility = await Facility.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!facility) return res.status(404).json({ success: false, message: 'Facility not found' });
    invalidatePublicCache();
    res.json({ success: true, facility });
  } catch (err) {
    res.status(400).json({ message: 'Error updating facility' });
  }
};

export const deleteFacility = async (req, res) => {
  try {
    await Facility.findByIdAndDelete(req.params.id);
    invalidatePublicCache();
    res.json({ success: true, message: 'Facility deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting facility' });
  }
};

// Academics Update
export const updateAcademics = async (req, res) => {
  try {
    let academics = await Academics.findOne();
    if (!academics) academics = new Academics(req.body);
    else Object.assign(academics, req.body);
    await academics.save();
    invalidatePublicCache();
    res.json({ success: true, academics });
  } catch (err) {
    res.status(400).json({ message: 'Error updating academics info' });
  }
};

// Admissions Update
export const updateAdmissions = async (req, res) => {
  try {
    let admissions = await Admissions.findOne();
    if (!admissions) admissions = new Admissions(req.body);
    else Object.assign(admissions, req.body);
    await admissions.save();
    invalidatePublicCache();
    res.json({ success: true, admissions });
  } catch (err) {
    res.status(400).json({ message: 'Error updating admissions settings' });
  }
};

// Contact Settings Update
export const updateContactSettings = async (req, res) => {
  try {
    let settings = await ContactSettings.findOne();
    if (!settings) settings = new ContactSettings(req.body);
    else {
      Object.assign(settings, req.body);
      if (req.body.pageSeo) settings.markModified('pageSeo');
    }
    await settings.save();
    invalidatePublicCache();
    res.json({ success: true, settings });
  } catch (err) {
    res.status(400).json({ message: 'Error updating site contact settings' });
  }
};

// Advantages CRUD
export const getAllAdvantagesAdmin = async (req, res) => {
  try {
    const advantages = await Advantage.find().sort({ displayOrder: 1, createdAt: 1 });
    res.json(advantages);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching advantages' });
  }
};

export const createAdvantage = async (req, res) => {
  try {
    const advantage = new Advantage(req.body);
    await advantage.save();
    invalidatePublicCache();
    res.status(201).json({ success: true, advantage });
  } catch (err) {
    res.status(400).json({ message: 'Error creating advantage' });
  }
};

export const updateAdvantage = async (req, res) => {
  try {
    const advantage = await Advantage.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!advantage) return res.status(404).json({ success: false, message: 'Advantage not found' });
    invalidatePublicCache();
    res.json({ success: true, advantage });
  } catch (err) {
    res.status(400).json({ message: 'Error updating advantage' });
  }
};

export const deleteAdvantage = async (req, res) => {
  try {
    await Advantage.findByIdAndDelete(req.params.id);
    invalidatePublicCache();
    res.json({ success: true, message: 'Advantage deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting advantage' });
  }
};

// About Settings Handlers
export const getAboutSettingsAdmin = async (req, res) => {
  try {
    let about = await AboutSettings.findOne();
    if (!about) about = new AboutSettings();
    res.json(about);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching about settings' });
  }
};

export const updateAboutSettings = async (req, res) => {
  try {
    let about = await AboutSettings.findOne();
    if (!about) about = new AboutSettings(req.body);
    else Object.assign(about, req.body);
    await about.save();
    invalidatePublicCache();
    res.json({ success: true, about });
  } catch (err) {
    res.status(400).json({ message: 'Error updating about settings' });
  }
};

// Spatial UI Home Config (Draft / Preview / Publish)
export const getHomeConfigAdmin = async (req, res) => {
  try {
    let doc = await HomeConfig.findOne();
    if (!doc) {
      doc = new HomeConfig({
        draft: DEFAULT_HOME_CONFIG,
        published: DEFAULT_HOME_CONFIG
      });
      await doc.save();
    }
    return res.json({
      success: true,
      draft: mergeWithDefaultHomeConfig(doc.draft?.toObject ? doc.draft.toObject() : doc.draft),
      published: mergeWithDefaultHomeConfig(doc.published?.toObject ? doc.published.toObject() : doc.published),
      lastDraftSavedAt: doc.lastDraftSavedAt,
      lastPublishedAt: doc.lastPublishedAt
    });
  } catch (err) {
    console.error('Error loading home config:', err);
    return res.status(500).json({ success: false, message: 'Error loading homepage configuration' });
  }
};

export const saveHomeConfigDraft = async (req, res) => {
  try {
    const payload = mergeWithDefaultHomeConfig(req.body);
    let doc = await HomeConfig.findOne();
    if (!doc) {
      doc = new HomeConfig({
        draft: payload,
        published: DEFAULT_HOME_CONFIG,
        lastDraftSavedAt: new Date()
      });
    } else {
      doc.draft = payload;
      doc.lastDraftSavedAt = new Date();
    }
    await doc.save();
    return res.json({
      success: true,
      message: 'Homepage draft saved successfully',
      draft: mergeWithDefaultHomeConfig(doc.draft?.toObject ? doc.draft.toObject() : doc.draft),
      lastDraftSavedAt: doc.lastDraftSavedAt
    });
  } catch (err) {
    console.error('Error saving home draft:', err);
    return res.status(400).json({ success: false, message: 'Error saving homepage draft' });
  }
};

export const publishHomeConfig = async (req, res) => {
  try {
    let doc = await HomeConfig.findOne();
    const hasBody = req.body && Object.keys(req.body).length > 0;
    const payload = hasBody
      ? mergeWithDefaultHomeConfig(req.body)
      : mergeWithDefaultHomeConfig(doc?.draft?.toObject ? doc.draft.toObject() : doc?.draft);

    if (!doc) {
      doc = new HomeConfig({
        draft: payload,
        published: payload,
        lastDraftSavedAt: new Date(),
        lastPublishedAt: new Date()
      });
    } else {
      doc.draft = payload;
      doc.published = payload;
      doc.lastDraftSavedAt = new Date();
      doc.lastPublishedAt = new Date();
    }
    await doc.save();
    invalidatePublicCache();

    return res.json({
      success: true,
      message: 'Homepage published successfully',
      draft: mergeWithDefaultHomeConfig(doc.draft?.toObject ? doc.draft.toObject() : doc.draft),
      published: mergeWithDefaultHomeConfig(doc.published?.toObject ? doc.published.toObject() : doc.published),
      lastDraftSavedAt: doc.lastDraftSavedAt,
      lastPublishedAt: doc.lastPublishedAt
    });
  } catch (err) {
    console.error('Error publishing home config:', err);
    return res.status(400).json({ success: false, message: 'Error publishing homepage' });
  }
};

export const resetHomeConfigDraft = async (req, res) => {
  try {
    let doc = await HomeConfig.findOne();
    if (!doc) {
      doc = new HomeConfig({ draft: DEFAULT_HOME_CONFIG, published: DEFAULT_HOME_CONFIG });
    } else {
      doc.draft = mergeWithDefaultHomeConfig(doc.published?.toObject ? doc.published.toObject() : doc.published);
      doc.lastDraftSavedAt = new Date();
    }
    await doc.save();
    return res.json({
      success: true,
      message: 'Draft reverted to published version',
      draft: mergeWithDefaultHomeConfig(doc.draft?.toObject ? doc.draft.toObject() : doc.draft),
      lastDraftSavedAt: doc.lastDraftSavedAt
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: 'Error resetting draft' });
  }
};

// Media Inventory Overview for Centralized Image Manager
export const getMediaInventory = async (req, res) => {
  try {
    const [contact, home, about, principal, director, founder, galleryCount, teachersCount, facilitiesCount] = await Promise.all([
      ContactSettings.findOne().lean(),
      HomeConfig.findOne().lean(),
      AboutSettings.findOne().lean(),
      Principal.findOne().lean(),
      Founder.findOne().lean(),
      FounderProfile.findOne().lean(),
      Gallery.countDocuments(),
      Teacher.countDocuments(),
      Facility.countDocuments()
    ]);

    return res.json({
      success: true,
      assets: [
        { key: 'logoUrl', label: 'Official School Logo', url: contact?.logoUrl || '', managePath: '/admin/settings' },
        { key: 'heroStudent', label: 'Homepage Student / Subject Image', url: home?.published?.hero?.studentImage || '', managePath: '/admin/homepage' },
        { key: 'heroBg', label: 'Homepage Background Image', url: home?.published?.hero?.backgroundImage || '', managePath: '/admin/homepage' },
        { key: 'campusImage', label: 'Campus Preview Image', url: contact?.campusImage || contact?.aboutSectionImage || '/images/about-campus-preview.webp', managePath: '/admin/settings' },
        { key: 'aboutImage', label: 'About Section Image', url: about?.aboutImage || '', managePath: '/admin/about' },
        { key: 'principalPhoto', label: 'Principal Photograph', url: principal?.photo || '', managePath: '/admin/principal' },
        { key: 'directorPhoto', label: 'Director / Manager Photograph', url: director?.photo || '', managePath: '/admin/director' },
        { key: 'founderPhoto', label: 'Founder Photograph', url: founder?.photo || '', managePath: '/admin/founder-profile' },
        { key: 'ogImage', label: 'Social Share OG Image', url: contact?.ogImage || '', managePath: '/admin/settings' }
      ],
      collections: { galleryCount, teachersCount, facilitiesCount }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error loading media inventory' });
  }
};

// Image Upload Endpoint (RULE #16)
export const handleImageUpload = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded or file format invalid' });
  }

  try {
    const rawMime = req.file.mimetype || 'image/jpeg';
    const preset = req.query?.preset || '';
    const isHeroPreset = preset === 'hero';
    const isLogoPreset = preset === 'logo';
    const isStudentPreset = preset === 'student';
    const preferFileUrl = isStudentPreset || req.query?.storage === 'file';
    const maxDimWidth = isHeroPreset ? 1680 : isLogoPreset ? 420 : isStudentPreset ? 600 : 1000;
    const maxDimHeight = isHeroPreset ? 1050 : isLogoPreset ? 420 : isStudentPreset ? 600 : 1000;
    const webpQuality = isLogoPreset ? 92 : 84;
    const ext = rawMime.includes('svg')
      ? (path.extname(req.file.originalname || '.svg').toLowerCase() || '.svg')
      : '.webp';
    const filename = `mpsa-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;

    let fileBuffer = req.file.buffer;
    if (!fileBuffer && req.file.path && fs.existsSync(req.file.path)) {
      fileBuffer = fs.readFileSync(req.file.path);
    }

    if (!fileBuffer) {
      return res.status(500).json({ message: 'Failed to read uploaded image buffer', success: false });
    }

    let finalBuffer = fileBuffer;
    let finalMime = rawMime;

    // Run Sharp WebP optimization if it's a standard bitmap image (skip SVG)
    if (!rawMime.includes('svg')) {
      try {
        finalBuffer = await sharp(fileBuffer)
          .rotate()
          .resize({
            width: maxDimWidth,
            height: maxDimHeight,
            fit: 'inside',
            withoutEnlargement: true
          })
          .webp({ quality: webpQuality })
          .toBuffer();
        finalMime = 'image/webp';
      } catch (sharpErr) {
        console.warn('Sharp optimization warning, falling back to raw buffer:', sharpErr.message);
      }
    }

    let savedLocalFile = false;
    try {
      const uploadDir = path.join(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      fs.writeFileSync(path.join(uploadDir, filename), finalBuffer);
      savedLocalFile = true;
    } catch (e) {
      // Ignore write errors in read-only serverless runtimes
    }

    const fileUrl =
      preferFileUrl && savedLocalFile
        ? `/uploads/${filename}`
        : `data:${finalMime};base64,${finalBuffer.toString('base64')}`;

    return res.json({
      success: true,
      message: 'Image uploaded and optimized successfully',
      url: fileUrl,
      filename
    });
  } catch (err) {
    console.error('Image upload processing error:', err);
    return res.status(500).json({ message: 'Error processing uploaded image file', success: false });
  }
};

// ================= WEBSITE CARDS CMS (Draft / Preview / Publish + CRUD) =================
const SAFE_WEBSITE_CARD_FIELDS = [
  'page',
  'section',
  'title',
  'subtitle',
  'description',
  'image',
  'badge',
  'icon',
  'buttonText',
  'buttonLink',
  'meta',
  'displayOrder',
  'isActive'
];

function isSafeLinkUrl(raw) {
  const val = String(raw || '').trim();
  if (!val) return true;
  const lower = val.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return false;
  }
  return (
    val.startsWith('/') ||
    val.startsWith('#') ||
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:')
  );
}

function sanitizeWebsiteCardInput(body = {}, existing = null) {
  const src = body && typeof body === 'object' ? body : {};
  const clean = {};

  for (const field of SAFE_WEBSITE_CARD_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(src, field)) {
      if (field === 'displayOrder') {
        clean[field] = Number.isFinite(Number(src[field])) ? Number(src[field]) : 0;
      } else if (field === 'isActive') {
        clean[field] = Boolean(src[field]);
      } else if (field === 'meta') {
        clean[field] = src[field] && typeof src[field] === 'object' ? src[field] : existing?.meta || {};
      } else {
        clean[field] = String(src[field] ?? '').trim();
      }
    }
  }

  return clean;
}

export const getAllWebsiteCardsAdmin = async (req, res) => {
  try {
    const count = await WebsiteCard.countDocuments();
    if (count === 0) {
      await ensureDefaultWebsiteCards();
    }

    const filter = {};
    if (req.query.page && req.query.page !== 'all') filter.page = String(req.query.page).trim();
    if (req.query.section && req.query.section !== 'all') {
      filter.section = String(req.query.section).trim();
    }

    const cards = await WebsiteCard.find(filter)
      .sort({ page: 1, section: 1, displayOrder: 1, createdAt: 1 })
      .lean();
    res.json(cards);
  } catch (err) {
    res.status(500).json({ message: 'Error loading website cards' });
  }
};

export const seedMissingWebsiteCards = async (req, res) => {
  try {
    const result = await ensureDefaultWebsiteCards();
    if (result.inserted > 0) invalidatePublicCache();
    const cards = await WebsiteCard.find()
      .sort({ page: 1, section: 1, displayOrder: 1, createdAt: 1 })
      .lean();
    res.json({ success: true, ...result, cards });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error seeding default website cards' });
  }
};

export const createWebsiteCard = async (req, res) => {
  try {
    const clean = sanitizeWebsiteCardInput(req.body);
    if (!clean.page || !clean.section || !clean.title) {
      return res.status(400).json({
        success: false,
        message: 'Page, section, and card title are required'
      });
    }
    if (!isSafeLinkUrl(clean.buttonLink)) {
      return res.status(400).json({
        success: false,
        message: 'Button link must start with /, #, https://, http://, mailto:, or tel:'
      });
    }

    const requestedKey = String(req.body?.cardKey || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-');
    const cardKey =
      requestedKey ||
      `${clean.page}-${clean.section}-${Date.now()}-${Math.round(Math.random() * 1e4)}`;

    const existingKey = await WebsiteCard.findOne({ cardKey }).lean();
    if (existingKey) {
      return res.status(409).json({
        success: false,
        message: `A card with key "${cardKey}" already exists`
      });
    }

    const saveMode = req.body?.saveMode === 'draft' ? 'draft' : 'publish';
    const docPayload = {
      cardKey,
      ...clean,
      publishedAt: saveMode === 'publish' ? new Date() : null
    };

    if (saveMode === 'draft') {
      docPayload.isActive = false;
      docPayload.hasDraft = true;
      docPayload.draft = clean;
    }

    const card = new WebsiteCard(docPayload);
    await card.save();
    if (saveMode === 'publish') invalidatePublicCache();
    res.status(201).json({ success: true, card });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message || 'Error creating website card' });
  }
};

export const updateWebsiteCard = async (req, res) => {
  try {
    const card = await WebsiteCard.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Website card not found' });
    }

    const clean = sanitizeWebsiteCardInput(req.body, card);
    if (Object.prototype.hasOwnProperty.call(clean, 'title') && !clean.title) {
      return res.status(400).json({ success: false, message: 'Card title cannot be empty' });
    }
    if (
      Object.prototype.hasOwnProperty.call(clean, 'buttonLink') &&
      !isSafeLinkUrl(clean.buttonLink)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Button link must start with /, #, https://, http://, mailto:, or tel:'
      });
    }

    const saveMode = req.body?.saveMode === 'draft' ? 'draft' : 'publish';

    if (saveMode === 'draft') {
      const mergedDraft = {
        page: clean.page ?? card.page,
        section: clean.section ?? card.section,
        title: clean.title ?? card.title,
        subtitle: clean.subtitle ?? card.subtitle,
        description: clean.description ?? card.description,
        image: clean.image ?? card.image,
        badge: clean.badge ?? card.badge,
        icon: clean.icon ?? card.icon,
        buttonText: clean.buttonText ?? card.buttonText,
        buttonLink: clean.buttonLink ?? card.buttonLink,
        meta: clean.meta ?? card.meta,
        displayOrder:
          clean.displayOrder !== undefined ? clean.displayOrder : card.displayOrder,
        isActive: clean.isActive !== undefined ? clean.isActive : card.isActive
      };
      card.draft = mergedDraft;
      card.hasDraft = true;
      await card.save();
      return res.json({ success: true, mode: 'draft', card });
    }

    Object.assign(card, clean);
    card.draft = null;
    card.hasDraft = false;
    card.publishedAt = new Date();
    await card.save();
    invalidatePublicCache();
    return res.json({ success: true, mode: 'publish', card });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message || 'Error updating website card' });
  }
};

export const publishWebsiteCard = async (req, res) => {
  try {
    const card = await WebsiteCard.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Website card not found' });
    }
    if (card.hasDraft && card.draft && typeof card.draft === 'object') {
      const cleanDraft = sanitizeWebsiteCardInput(card.draft, card);
      Object.assign(card, cleanDraft);
    }
    card.draft = null;
    card.hasDraft = false;
    card.publishedAt = new Date();
    await card.save();
    invalidatePublicCache();
    return res.json({ success: true, card });
  } catch (err) {
    return res.status(400).json({ success: false, message: 'Error publishing website card' });
  }
};

export const publishAllWebsiteCardDrafts = async (req, res) => {
  try {
    const draftCards = await WebsiteCard.find({ hasDraft: true });
    for (const card of draftCards) {
      if (card.draft && typeof card.draft === 'object') {
        const cleanDraft = sanitizeWebsiteCardInput(card.draft, card);
        Object.assign(card, cleanDraft);
      }
      card.draft = null;
      card.hasDraft = false;
      card.publishedAt = new Date();
      await card.save();
    }
    invalidatePublicCache();
    return res.json({ success: true, publishedCount: draftCards.length });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error publishing website card drafts' });
  }
};

export const discardWebsiteCardDraft = async (req, res) => {
  try {
    const card = await WebsiteCard.findByIdAndUpdate(
      req.params.id,
      { $set: { draft: null, hasDraft: false } },
      { new: true }
    );
    if (!card) {
      return res.status(404).json({ success: false, message: 'Website card not found' });
    }
    return res.json({ success: true, card });
  } catch (err) {
    return res.status(400).json({ success: false, message: 'Error discarding draft' });
  }
};

export const reorderWebsiteCards = async (req, res) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items provided to reorder' });
    }
    const ops = items
      .filter((entry) => entry && entry.id && Number.isFinite(Number(entry.displayOrder)))
      .map((entry) => ({
        updateOne: {
          filter: { _id: entry.id },
          update: { $set: { displayOrder: Number(entry.displayOrder) } }
        }
      }));
    if (ops.length > 0) {
      await WebsiteCard.bulkWrite(ops);
      invalidatePublicCache();
    }
    return res.json({ success: true, updatedCount: ops.length });
  } catch (err) {
    return res.status(400).json({ success: false, message: 'Error reordering website cards' });
  }
};

export const deleteWebsiteCard = async (req, res) => {
  try {
    const deleted = await WebsiteCard.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Website card not found' });
    }
    invalidatePublicCache();
    return res.json({ success: true, message: 'Website card deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error deleting website card' });
  }
};

// ================= STUDENT CARDS CMS (Homepage Student Cards CRUD + Draft / Preview / Publish) =================
const SAFE_STUDENT_CARD_FIELDS = [
  'studentName',
  'photo',
  'studentClass',
  'academicSession',
  'achievementTitle',
  'achievementDescription',
  'rankOrAward',
  'cardBadge',
  'linkTo',
  'displayOrder',
  'isActive'
];

function sanitizeStudentCardInput(body = {}) {
  const src = body && typeof body === 'object' ? body : {};
  const clean = {};

  for (const field of SAFE_STUDENT_CARD_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(src, field)) {
      if (field === 'displayOrder') {
        clean[field] = Number.isFinite(Number(src[field])) ? Number(src[field]) : 0;
      } else if (field === 'isActive') {
        clean[field] = Boolean(src[field]);
      } else {
        clean[field] = String(src[field] ?? '').trim();
      }
    }
  }
  return clean;
}

export const getAllStudentCardsAdmin = async (req, res) => {
  try {
    const count = await StudentCard.countDocuments();
    if (count === 0) {
      await ensureDefaultStudentCards();
    }

    const filter = {};
    if (req.query.studentClass && req.query.studentClass !== 'all') {
      filter.studentClass = String(req.query.studentClass).trim();
    }
    if (req.query.academicSession && req.query.academicSession !== 'all') {
      filter.academicSession = String(req.query.academicSession).trim();
    }

    const cards = await StudentCard.find(filter)
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();
    return res.json(cards);
  } catch (err) {
    return res.status(500).json({ message: 'Error loading student cards' });
  }
};

export const createStudentCard = async (req, res) => {
  try {
    const clean = sanitizeStudentCardInput(req.body);
    if (!clean.studentName || !clean.studentClass || !clean.academicSession || !clean.achievementTitle) {
      return res.status(400).json({
        success: false,
        message: 'Student Name, Class, Academic Session, and Achievement Title are required.'
      });
    }
    if (!isSafeLinkUrl(clean.linkTo)) {
      return res.status(400).json({
        success: false,
        message: 'Link URL must start with /, #, https://, http://, mailto:, or tel:'
      });
    }
    if (clean.photo && clean.photo.startsWith('data:') && clean.photo.length > 65000) {
      return res.status(400).json({
        success: false,
        message: 'Large Base64 photos are not stored in MongoDB. Upload photo via /api/admin/upload?preset=student.'
      });
    }

    const saveMode = req.body?.saveMode === 'draft' ? 'draft' : 'publish';
    const docPayload = {
      ...clean,
      publishedAt: saveMode === 'publish' ? new Date() : null
    };
    if (saveMode === 'draft') {
      docPayload.isActive = false;
      docPayload.hasDraft = true;
      docPayload.draft = clean;
    }

    const card = new StudentCard(docPayload);
    await card.save();
    if (saveMode === 'publish') invalidatePublicCache();
    return res.status(201).json({ success: true, card });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message || 'Error creating student card' });
  }
};

export const updateStudentCard = async (req, res) => {
  try {
    const card = await StudentCard.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Student card not found' });
    }

    const clean = sanitizeStudentCardInput(req.body);
    if (Object.prototype.hasOwnProperty.call(clean, 'studentName') && !clean.studentName) {
      return res.status(400).json({ success: false, message: 'Student Name cannot be empty' });
    }
    if (Object.prototype.hasOwnProperty.call(clean, 'linkTo') && !isSafeLinkUrl(clean.linkTo)) {
      return res.status(400).json({ success: false, message: 'Invalid link URL' });
    }
    if (clean.photo && clean.photo.startsWith('data:') && clean.photo.length > 65000) {
      return res.status(400).json({
        success: false,
        message: 'Large Base64 photos cannot be saved directly in MongoDB. Upload photo via the file uploader.'
      });
    }

    const saveMode = req.body?.saveMode === 'draft' ? 'draft' : 'publish';
    if (saveMode === 'draft') {
      const mergedDraft = {
        studentName: clean.studentName ?? card.studentName,
        photo: clean.photo !== undefined ? clean.photo : card.photo,
        studentClass: clean.studentClass ?? card.studentClass,
        academicSession: clean.academicSession ?? card.academicSession,
        achievementTitle: clean.achievementTitle ?? card.achievementTitle,
        achievementDescription: clean.achievementDescription ?? card.achievementDescription,
        rankOrAward: clean.rankOrAward ?? card.rankOrAward,
        cardBadge: clean.cardBadge ?? card.cardBadge,
        linkTo: clean.linkTo ?? card.linkTo,
        displayOrder:
          clean.displayOrder !== undefined ? clean.displayOrder : card.displayOrder,
        isActive: clean.isActive !== undefined ? clean.isActive : card.isActive
      };
      card.draft = mergedDraft;
      card.hasDraft = true;
      await card.save();
      return res.json({ success: true, mode: 'draft', card });
    }

    Object.assign(card, clean);
    card.draft = null;
    card.hasDraft = false;
    card.publishedAt = new Date();
    await card.save();
    invalidatePublicCache();
    return res.json({ success: true, mode: 'publish', card });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message || 'Error updating student card' });
  }
};

export const publishStudentCard = async (req, res) => {
  try {
    const card = await StudentCard.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Student card not found' });
    }
    if (card.hasDraft && card.draft && typeof card.draft === 'object') {
      const cleanDraft = sanitizeStudentCardInput(card.draft);
      Object.assign(card, cleanDraft);
    }
    card.draft = null;
    card.hasDraft = false;
    card.publishedAt = new Date();
    await card.save();
    invalidatePublicCache();
    return res.json({ success: true, card });
  } catch (err) {
    return res.status(400).json({ success: false, message: 'Error publishing student card' });
  }
};

export const discardStudentCardDraft = async (req, res) => {
  try {
    const card = await StudentCard.findByIdAndUpdate(
      req.params.id,
      { $set: { draft: null, hasDraft: false } },
      { new: true }
    );
    if (!card) {
      return res.status(404).json({ success: false, message: 'Student card not found' });
    }
    return res.json({ success: true, card });
  } catch (err) {
    return res.status(400).json({ success: false, message: 'Error discarding draft' });
  }
};

export const reorderStudentCards = async (req, res) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items provided to reorder' });
    }
    const ops = items
      .filter((entry) => entry && entry.id && Number.isFinite(Number(entry.displayOrder)))
      .map((entry) => ({
        updateOne: {
          filter: { _id: entry.id },
          update: { $set: { displayOrder: Number(entry.displayOrder) } }
        }
      }));
    if (ops.length > 0) {
      await StudentCard.bulkWrite(ops);
      invalidatePublicCache();
    }
    return res.json({ success: true, updatedCount: ops.length });
  } catch (err) {
    return res.status(400).json({ success: false, message: 'Error reordering student cards' });
  }
};

export const deleteStudentCard = async (req, res) => {
  try {
    const deleted = await StudentCard.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Student card not found' });
    }
    invalidatePublicCache();
    return res.json({ success: true, message: 'Student card deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error deleting student card' });
  }
};
