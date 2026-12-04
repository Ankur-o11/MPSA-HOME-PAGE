import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    date: { type: String, required: true },
    category: { type: String, required: true, default: 'General' },
    description: { type: String, required: true },
    image: { type: String, default: '' },
    buttonText: { type: String, default: '', trim: true },
    displayOrder: { type: Number, default: 0 },
    isImportant: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    downloadUrl: { type: String, default: '' }
  },
  { timestamps: true }
);

noticeSchema.index({ isPublished: 1, createdAt: -1 });

export default mongoose.model('Notice', noticeSchema);
