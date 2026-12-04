import React, { Suspense, lazy } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';

// Global Core Public Styles (Secondary CSS loaded on demand via SecondaryPagesLayout)
import './styles/global.css';
import './styles/navbar.css';
import './styles/home.css';
import './styles/footer.css';

// Context
import { AuthProvider } from './admin/context/AuthContext';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

// Public Home Page (Eager for immediate first-paint)
import Home from './pages/Home';

// Secondary Public Pages (Lazy-loaded for lightweight initial bundle)
const About = lazy(() => import('./pages/About'));
const Director = lazy(() => import('./pages/Director'));
const Founder = lazy(() => import('./pages/Founder'));
const PrincipalMessage = lazy(() => import('./pages/PrincipalMessage'));
const Academics = lazy(() => import('./pages/Academics'));
const Faculty = lazy(() => import('./pages/Faculty'));
const TeacherProfile = lazy(() => import('./pages/TeacherProfile'));
const Facilities = lazy(() => import('./pages/Facilities'));
const Admissions = lazy(() => import('./pages/Admissions'));
const Achievements = lazy(() => import('./pages/Achievements'));
const Gallery = lazy(() => import('./pages/Gallery'));
const PhotoReveal = lazy(() => import('./pages/PhotoReveal'));
const Notices = lazy(() => import('./pages/Notices'));
const Events = lazy(() => import('./pages/Events'));
const Contact = lazy(() => import('./pages/Contact'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const NotFound = lazy(() => import('./pages/NotFound'));
const SecondaryPagesLayout = lazy(() => import('./components/SecondaryPagesLayout'));

// Admin Components & Pages (Lazy-loaded so public visitors never download admin bundle)
const ProtectedRoute = lazy(() => import('./admin/components/ProtectedRoute'));
const AdminLayout = lazy(() => import('./admin/components/AdminLayout'));
const AdminLogin = lazy(() => import('./admin/pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./admin/pages/AdminDashboard'));
const ManageHomepage = lazy(() => import('./admin/pages/ManageHomepage'));
const ManageWebsiteCards = lazy(() => import('./admin/pages/ManageWebsiteCards'));
const ManageStudentCards = lazy(() => import('./admin/pages/ManageStudentCards'));
const ManageTeachers = lazy(() => import('./admin/pages/ManageTeachers'));
const ManagePrincipal = lazy(() => import('./admin/pages/ManagePrincipal'));
const ManageFounder = lazy(() => import('./admin/pages/ManageFounder'));
const ManageFounderProfile = lazy(() => import('./admin/pages/ManageFounderProfile'));
const ManageGallery = lazy(() => import('./admin/pages/ManageGallery'));
const ManageNotices = lazy(() => import('./admin/pages/ManageNotices'));
const ManageEvents = lazy(() => import('./admin/pages/ManageEvents'));
const ManageAchievements = lazy(() => import('./admin/pages/ManageAchievements'));
const ManageFacilities = lazy(() => import('./admin/pages/ManageFacilities'));
const ManageAcademics = lazy(() => import('./admin/pages/ManageAcademics'));
const ManageAdmissions = lazy(() => import('./admin/pages/ManageAdmissions'));
const ManageContact = lazy(() => import('./admin/pages/ManageContact'));
const ManageSettings = lazy(() => import('./admin/pages/ManageSettings'));
const ManageAdvantages = lazy(() => import('./admin/pages/ManageAdvantages'));
const ManageAbout = lazy(() => import('./admin/pages/ManageAbout'));

function RouteLoader() {
  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B', fontSize: '0.95rem' }}>
      Loading...
    </div>
  );
}

// Public Website Layout Wrapper
function PublicLayout() {
  return (
    <div className="app-main-wrapper">
      <ScrollToTop />
      <Navbar />
      <main className="app-content-body">
        <Suspense fallback={<RouteLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          {/* PUBLIC WEBSITE ROUTES (NO LOGIN REQUIRED) */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route element={<SecondaryPagesLayout />}>
              <Route path="/about" element={<About />} />
              <Route path="/director" element={<Director />} />
              <Route path="/director-manager" element={<Director />} />
              <Route path="/founder" element={<Founder />} />
              <Route path="/principal-message" element={<PrincipalMessage />} />
              <Route path="/academics" element={<Academics />} />
              <Route path="/faculty" element={<Faculty />} />
              <Route path="/faculty/:id" element={<TeacherProfile />} />
              <Route path="/facilities" element={<Facilities />} />
              <Route path="/campus-life" element={<Facilities />} />
              <Route path="/admissions" element={<Admissions />} />
              <Route path="/achievements" element={<Achievements />} />
              <Route path="/results" element={<Achievements />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/photo-reveal" element={<PhotoReveal />} />
              <Route path="/notices" element={<Notices />} />
              <Route path="/events" element={<Events />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>

          {/* ADMIN AUTH LOGIN ROUTE */}
          <Route element={<SecondaryPagesLayout />}>
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* PROTECTED ADMIN PANEL ROUTES */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="homepage" element={<ManageHomepage />} />
            <Route path="cards" element={<ManageWebsiteCards />} />
            <Route path="student-cards" element={<ManageStudentCards />} />
            <Route path="teachers" element={<ManageTeachers />} />
            <Route path="principal" element={<ManagePrincipal />} />
            <Route path="director" element={<ManageFounder />} />
            <Route path="founder" element={<ManageFounder />} />
            <Route path="founder-profile" element={<ManageFounderProfile />} />
            <Route path="gallery" element={<ManageGallery />} />
            <Route path="notices" element={<ManageNotices />} />
            <Route path="events" element={<ManageEvents />} />
            <Route path="achievements" element={<ManageAchievements />} />
            <Route path="facilities" element={<ManageFacilities />} />
            <Route path="advantages" element={<ManageAdvantages />} />
            <Route path="about" element={<ManageAbout />} />
            <Route path="academics" element={<ManageAcademics />} />
            <Route path="admissions" element={<ManageAdmissions />} />
            <Route path="contact" element={<ManageContact />} />
            <Route path="settings" element={<ManageSettings />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}
