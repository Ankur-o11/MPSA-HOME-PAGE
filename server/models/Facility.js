import mongoose from 'mongoose';

const facilitySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    category: { type: String, required: true, default: 'Infrastructure' },
    image: { type: String, required: true },
    description: { type: String, required: true },
    specLeft: { type: String, default: '', trim: true },
    specRight: { type: String, default: '', trim: true },
    buttonText: { type: String, default: '', trim: true },
    buttonLink: { type: String, default: '', trim: true },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

facilitySchema.index({ isActive: 1, displayOrder: 1, createdAt: 1 });

export default mongoose.model('Facility', facilitySchema);
