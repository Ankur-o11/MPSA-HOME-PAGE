import mongoose from 'mongoose';

const websiteCardSchema = new mongoose.Schema(
  {
    cardKey: { type: String, required: true, unique: true, trim: true },
    page: {
      type: String,
      required: true,
      trim: true,
      enum: [
        'home',
        'about',
        'academics',
        'admissions',
        'facilities',
        'achievements',
        'gallery',
        'founder',
        'director',
        'principal',
        'faculty',
        'contact'
      ]
    },
    section: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    image: { type: String, default: '' },
    badge: { type: String, default: '', trim: true },
    icon: { type: String, default: '', trim: true },
    buttonText: { type: String, default: '', trim: true },
    buttonLink: { type: String, default: '', trim: true },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
    // Draft & Preview staging before publishing live
    hasDraft: { type: Boolean, default: false },
    draft: { type: mongoose.Schema.Types.Mixed, default: null },
    publishedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

websiteCardSchema.index({ page: 1, section: 1, displayOrder: 1 });
websiteCardSchema.index({ isActive: 1, displayOrder: 1, createdAt: 1 });

export default mongoose.model('WebsiteCard', websiteCardSchema);
