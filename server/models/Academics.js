import mongoose from 'mongoose';

const academicsSchema = new mongoose.Schema(
  {
    heroBadge: { type: String, default: 'Academic Framework & Syllabi' },
    sessionBadge: { type: String, default: 'Academic Excellence • Session 2026–27' },
    heroTitle: { type: String, default: 'Academic Rigor. Scientific Discovery.' },
    heroSubtitle: {
      type: String,
      default: 'Structured learning pathways from foundational primary curiosity to specialized senior secondary scientific research and national competitive readiness.'
    },
    classesOfferedText: {
      type: String,
      default: 'Pre-Primary, Primary (1-5), Middle (6-8), Secondary (9-10), Sr. Secondary Science (11-12)'
    },
    curriculumText: { type: String, default: 'CBSE pattern science & holistic value curriculum' },
    subjectsOverview: {
      type: String,
      default: 'Physics, Chemistry, Mathematics, Biology, Computer Science, English, Hindi, Social Studies'
    },
    methodologyText: {
      type: String,
      default: 'Interactive digital smartboards, practical science labs, experiential project learning'
    },
    examSystemText: {
      type: String,
      default: 'Weekly periodic unit tests, term exams, practical viva, pre-board mock exams'
    },
    dualPrepBadge: { type: String, default: 'Competitive Foundation Integration' },
    dualPrepTitle: { type: String, default: 'Board Mastery + Competitive Readiness' },
    dualPrepDescription: {
      type: String,
      default: 'Synchronized preparation aligning NCERT board fundamentals directly with JEE, NEET, and Olympiad problem-solving depth.'
    }
  },
  { timestamps: true }
);

export default mongoose.model('Academics', academicsSchema);
