import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    year: { type: String, required: true },
    category: { type: String, required: true, default: 'Academic' },
    image: { type: String, default: '' },
    description: { type: String, required: true },
    buttonText: { type: String, default: '', trim: true },
    buttonLink: { type: String, default: '', trim: true },
    isPublished: { type: Boolean, default: true },
    // Spatial Hero Mini-Card metadata (optional for backward compatibility)
    cardType: {
      type: String,
      enum: ['news', 'topper', 'tour', 'achievement', 'highlight'],
      default: 'achievement'
    },
    cardTitle: { type: String, default: '' },
    studentName: { type: String, default: '' },
    studentClass: { type: String, default: '' },
    rank: { type: String, default: '' },
    percentage: { type: String, default: '' },
    competitionOrExam: { type: String, default: '' },
    session: { type: String, default: '' },
    linkTo: { type: String, default: '' },
    positionSide: { type: String, enum: ['auto', 'left', 'right'], default: 'auto' },
    showOnHome: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 }
  },
  { timestamps: true }
);

achievementSchema.index({ isPublished: 1, displayOrder: 1, createdAt: -1 });
achievementSchema.index({ showOnHome: 1, isPublished: 1, displayOrder: 1 });

export default mongoose.model('Achievement', achievementSchema);
