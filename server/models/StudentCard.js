import mongoose from 'mongoose';

const studentCardSchema = new mongoose.Schema(
  {
    sourceKey: { type: String, unique: true, sparse: true, trim: true },
    studentName: { type: String, required: [true, 'Student name is required'], trim: true },
    photo: {
      type: String,
      default: '',
      trim: true,
      validate: {
        validator: (val) => {
          if (!val) return true;
          // Prevent large Base64 blobs in MongoDB; prefer /uploads/... or external HTTPS URLs
          if (val.startsWith('data:') && val.length > 65000) return false;
          return true;
        },
        message: 'Please upload the student photo as a file (/uploads/...) instead of a large Base64 image.'
      }
    },
    studentClass: { type: String, required: [true, 'Class is required'], trim: true },
    academicSession: { type: String, required: [true, 'Academic session is required'], trim: true },
    achievementTitle: { type: String, required: [true, 'Achievement title is required'], trim: true },
    achievementDescription: { type: String, default: '', trim: true },
    rankOrAward: { type: String, default: '', trim: true },
    cardBadge: { type: String, default: 'SCHOOL TOPPER', trim: true },
    linkTo: { type: String, default: '/achievements', trim: true },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    hasDraft: { type: Boolean, default: false },
    draft: { type: mongoose.Schema.Types.Mixed, default: null },
    publishedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

studentCardSchema.index({ isActive: 1, displayOrder: 1, createdAt: 1 });
studentCardSchema.index({ studentClass: 1, academicSession: 1 });

export default mongoose.model('StudentCard', studentCardSchema);
