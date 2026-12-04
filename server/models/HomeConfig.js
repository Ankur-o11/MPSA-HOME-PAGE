import mongoose from 'mongoose';
import { DEFAULT_HOME_CONFIG } from '../config/defaultHomeConfig.js';

const navItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true },
    to: { type: String, required: true, trim: true },
    enabled: { type: Boolean, default: true },
    isCta: { type: Boolean, default: false }
  },
  { _id: false }
);

const sectionItemSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 1 },
    badge: { type: String, default: '' },
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    ctaLabel: { type: String, default: '' },
    ctaLink: { type: String, default: '' },
    secondaryCtaLabel: { type: String, default: '' },
    secondaryCtaLink: { type: String, default: '' }
  },
  { _id: false }
);

const layoutPayloadSchema = new mongoose.Schema(
  {
    hero: {
      backgroundImage: { type: String, default: DEFAULT_HOME_CONFIG.hero.backgroundImage },
      backgroundMediaType: { type: String, enum: ['image', 'video'], default: 'image' },
      backgroundVideoUrl: { type: String, default: '' },
      backgroundPosX: { type: Number, default: 50 },
      backgroundPosY: { type: Number, default: 50 },
      backgroundBlur: { type: Number, default: 0 },
      studentImage: { type: String, default: DEFAULT_HOME_CONFIG.hero.studentImage },
      studentImageFit: { type: String, enum: ['cover', 'contain'], default: 'cover' },
      studentImageScale: { type: Number, default: 1 },
      studentImagePosX: { type: Number, default: 0 },
      studentImagePosY: { type: Number, default: 0 },
      focalPointX: { type: Number, default: 74 },
      focalPointY: { type: Number, default: 40 },
      cropShape: { type: String, enum: ['full', 'soft-edge', 'arch', 'rounded'], default: 'full' },
      cropAspect: { type: String, enum: ['free', '16:9', '4:3', '3:4', '1:1'], default: 'free' },
      showStudentImage: { type: Boolean, default: true },
      schoolName: { type: String, default: DEFAULT_HOME_CONFIG.hero.schoolName },
      heading: { type: String, default: DEFAULT_HOME_CONFIG.hero.heading },
      subtitle: { type: String, default: DEFAULT_HOME_CONFIG.hero.subtitle },
      searchPlaceholder: { type: String, default: DEFAULT_HOME_CONFIG.hero.searchPlaceholder },
      searchDestination: { type: String, default: DEFAULT_HOME_CONFIG.hero.searchDestination },
      primaryCtaLabel: { type: String, default: DEFAULT_HOME_CONFIG.hero.primaryCtaLabel },
      primaryCtaLink: { type: String, default: DEFAULT_HOME_CONFIG.hero.primaryCtaLink },
      secondaryCtaLabel: { type: String, default: DEFAULT_HOME_CONFIG.hero.secondaryCtaLabel },
      secondaryCtaLink: { type: String, default: DEFAULT_HOME_CONFIG.hero.secondaryCtaLink },
      textAlignment: { type: String, enum: ['left', 'center', 'right'], default: 'left' },
      textPosition: { type: String, enum: ['left', 'center', 'right'], default: 'left' },
      panelPosition: { type: String, enum: ['left', 'center', 'right'], default: 'center' },
      headingSize: { type: String, enum: ['sm', 'md', 'lg'], default: 'md' },
      showSchoolName: { type: Boolean, default: true },
      showHeading: { type: Boolean, default: true },
      showSubtitle: { type: Boolean, default: true },
      showSearchInput: { type: Boolean, default: true },
      showButtons: { type: Boolean, default: true },
      showAchievementCards: { type: Boolean, default: true },
      maxAchievementCards: { type: Number, default: 3 },
      rotateAchievementCards: { type: Boolean, default: false }
    },
    navigation: {
      type: [navItemSchema],
      default: () => DEFAULT_HOME_CONFIG.navigation
    },
    sections: {
      type: [sectionItemSchema],
      default: () => DEFAULT_HOME_CONFIG.sections
    },
    theme: {
      glassTone: { type: String, enum: ['clear-glass', 'light-frost', 'warm-stone', 'deep-charcoal'], default: 'clear-glass' },
      glassOpacity: { type: Number, default: 0.2 },
      glassBlur: { type: Number, default: 14 },
      accentColor: { type: String, default: '#E4B853' },
      secondaryColor: { type: String, default: '#123B63' },
      textColor: { type: String, default: '#FFFFFF' },
      borderStyle: { type: String, enum: ['subtle', 'crisp', 'minimal'], default: 'subtle' },
      backgroundStyle: { type: String, enum: ['warm-neutral', 'soft-sand', 'slate-daylight'], default: 'warm-neutral' }
    }
  },
  { _id: false }
);

const homeConfigSchema = new mongoose.Schema(
  {
    draft: { type: layoutPayloadSchema, default: () => DEFAULT_HOME_CONFIG },
    published: { type: layoutPayloadSchema, default: () => DEFAULT_HOME_CONFIG },
    lastDraftSavedAt: { type: Date, default: Date.now },
    lastPublishedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model('HomeConfig', homeConfigSchema);
