import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true }
});

const admissionsSchema = new mongoose.Schema(
  {
    sessionYear: { type: String, default: '2026–2027' },
    isOpen: { type: Boolean, default: true },
    heroBadge: { type: String, default: 'Admissions Now Open' },
    heroTitle: { type: String, default: 'Begin Your Future at MPSA.' },
    heroSubtitle: {
      type: String,
      default: 'Transparent, merit-oriented enrollment welcoming curious learners from Nursery to Class XII in Jalaun.'
    },
    processSteps: [
      {
        stepNumber: Number,
        title: String,
        description: String
      }
    ],
    requiredDocuments: [String],
    eligibilityNotes: {
      type: String,
      default: 'Child should meet minimum age criteria by March 31st of the admission year.'
    },
    feeNote: {
      type: String,
      default: 'Contact the school office directly or submit an enquiry for fee information tailored to your child grade level.'
    },
    faqs: [faqSchema]
  },
  { timestamps: true }
);

export default mongoose.model('Admissions', admissionsSchema);
