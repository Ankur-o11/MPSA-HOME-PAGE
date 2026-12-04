import StudentCard from '../models/StudentCard.js';
import Achievement from '../models/Achievement.js';

let activeStudentSeedPromise = null;

// Canonical initial Homepage student records matching the existing Homepage spatial cards
const EXISTING_HOMEPAGE_STUDENT_CARDS = [
  {
    sourceKey: 'spatial-topper-default',
    studentName: 'Aarav Sharma',
    photo: '',
    studentClass: 'CBSE Board • Class XII',
    academicSession: '2025–26',
    achievementTitle: 'Class XII Science Board Topper',
    achievementDescription: '96.8% Aggregate in Science Stream Examinations',
    rankOrAward: '96.8% • KVPY Fellow',
    cardBadge: 'SCHOOL TOPPER',
    linkTo: '/achievements',
    displayOrder: 1,
    isActive: true
  },
  {
    sourceKey: 'spatial-news-default',
    studentName: 'MPSA Merit Cohort',
    photo: '',
    studentClass: 'Class XII Science',
    academicSession: '2025–26',
    achievementTitle: 'JEE / NEET Success',
    achievementDescription: 'All India Rank 14 & 48 in National Science & Engineering Entrances',
    rankOrAward: 'All India Rank 14 & 48',
    cardBadge: 'STUDENT ACHIEVEMENT',
    linkTo: '/achievements',
    displayOrder: 2,
    isActive: true
  }
];

/**
 * Ensures Homepage student cards exist in StudentCard without duplicates and
 * preserves any existing student-specific Achievement records via migration.
 */
export async function ensureDefaultStudentCards() {
  if (activeStudentSeedPromise) return activeStudentSeedPromise;
  activeStudentSeedPromise = (async () => {
    try {
      const count = await StudentCard.countDocuments();
      if (count > 0) {
        return { inserted: 0, total: count };
      }

      // First migrate any existing Achievement documents that already store real student details
      const existingStudentAchievements = await Achievement.find({
        studentName: { $exists: true, $ne: '' }
      })
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean();

      const toInsert = [];
      const seenKeys = new Set();

      existingStudentAchievements.forEach((ach, idx) => {
        const key = `ach-${ach._id}`;
        if (seenKeys.has(key)) return;
        seenKeys.add(key);

        // Skip huge legacy base64 blobs on migration so MongoDB stays lean
        const safePhoto =
          ach.image && !(ach.image.startsWith('data:') && ach.image.length > 65000)
            ? ach.image
            : '';

        toInsert.push({
          sourceKey: key,
          studentName: ach.studentName,
          photo: safePhoto,
          studentClass: ach.studentClass || 'Class XII',
          academicSession: ach.session || ach.year || '2025–26',
          achievementTitle: ach.title || 'Student Achievement',
          achievementDescription: ach.description || ach.competitionOrExam || '',
          rankOrAward: [ach.percentage, ach.rank].filter(Boolean).join(' • '),
          cardBadge: ach.cardTitle || 'SCHOOL TOPPER',
          linkTo: ach.linkTo || '/achievements',
          displayOrder: ach.displayOrder ?? idx + 1,
          isActive: ach.isPublished !== false,
          publishedAt: new Date()
        });
      });

      // Seed the two canonical existing Homepage student cards if not already migrated
      EXISTING_HOMEPAGE_STUDENT_CARDS.forEach((card) => {
        if (!seenKeys.has(card.sourceKey)) {
          toInsert.push({ ...card, publishedAt: new Date() });
        }
      });

      if (toInsert.length > 0) {
        await StudentCard.insertMany(toInsert, { ordered: false });
        console.log(`[StudentCards Sync] Migrated/seeded ${toInsert.length} student card(s).`);
      }

      return { inserted: toInsert.length, total: toInsert.length };
    } catch (err) {
      if (err?.code === 11000) {
        return { inserted: 0 };
      }
      console.warn('[StudentCards Sync Warning]', err.message);
      return { inserted: 0, error: err.message };
    } finally {
      activeStudentSeedPromise = null;
    }
  })();
  return activeStudentSeedPromise;
}
