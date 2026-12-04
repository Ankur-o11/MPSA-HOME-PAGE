import express from 'express';
import {
  getPublicBootstrap,
  getPublicTeachers,
  getPublicTeacherById,
  getPublicPrincipal,
  getPublicFounder,
  getPublicDirector,
  getPublicFounderProfile,
  getPublicGallery,
  getPublicNotices,
  getPublicEvents,
  getPublicEventById,
  getPublicAdvantages,
  getPublicAboutSettings,
  getPublicAchievements,
  getPublicFacilities,
  getPublicAcademics,
  getPublicAdmissions,
  getPublicContactSettings,
  getPublicHomeConfig,
  getPublicWebsiteCards,
  getPublicStudentCards
} from '../controllers/publicController.js';

const router = express.Router();

// Short edge/browser cache with fast background revalidation while preserving near-instant CMS freshness
router.use((req, res, next) => {
  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
  }
  next();
});

router.get('/bootstrap', getPublicBootstrap);
router.get('/teachers', getPublicTeachers);
router.get('/teachers/:id', getPublicTeacherById);
router.get('/principal', getPublicPrincipal);
router.get('/founder', getPublicFounder);
router.get('/director', getPublicDirector);
router.get('/founder-profile', getPublicFounderProfile);
router.get('/gallery', getPublicGallery);
router.get('/notices', getPublicNotices);
router.get('/events', getPublicEvents);
router.get('/events/:id', getPublicEventById);
router.get('/advantages', getPublicAdvantages);
router.get('/about-settings', getPublicAboutSettings);
router.get('/achievements', getPublicAchievements);
router.get('/facilities', getPublicFacilities);
router.get('/academics', getPublicAcademics);
router.get('/admissions', getPublicAdmissions);
router.get('/contact-settings', getPublicContactSettings);
router.get('/site-settings', getPublicContactSettings);
router.get('/home-config', getPublicHomeConfig);
router.get('/website-cards', getPublicWebsiteCards);
router.get('/student-cards', getPublicStudentCards);

export default router;
