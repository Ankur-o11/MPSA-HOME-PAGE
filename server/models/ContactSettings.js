import mongoose from 'mongoose';

const contactSettingsSchema = new mongoose.Schema(
  {
    schoolFullName: { type: String, default: 'MAHARANA PRATAP SCIENCE ACADEMY INTER COLLEGE' },
    schoolShortName: { type: String, default: 'MPSA School' },
    tagline: { type: String, default: 'Learning Today, Leading Tomorrow' },
    address: {
      type: String,
      default: 'Maharana Pratap Science Academy Inter College, Chholapur Road, Churkhibal, Jalaun, Uttar Pradesh - 285123, India'
    },
    landmark: { type: String, default: 'Chholapur Road, Churkhibal, Jalaun' },
    city: { type: String, default: 'Jalaun' },
    state: { type: String, default: 'Uttar Pradesh' },
    postalCode: { type: String, default: '285123' },
    phonePrimary: { type: String, default: '+91 98765 43210' },
    phoneSecondary: { type: String, default: '+91 01234 56789' },
    whatsappNumber: { type: String, default: '' },
    whatsappEnabled: { type: Boolean, default: true },
    emailGeneral: { type: String, default: 'info@mpsaschool.edu.in' },
    emailAdmissions: { type: String, default: 'admissions@mpsaschool.edu.in' },
    timingStudents: { type: String, default: 'Monday to Saturday: 8:00 AM – 2:15 PM' },
    timingOffice: { type: String, default: 'Monday to Saturday: 8:00 AM – 4:00 PM' },
    googleMapsEmbedUrl: { type: String, default: '' },
    googleMapsDirectionUrl: { type: String, default: 'https://www.google.com/maps' },
    facebookUrl: { type: String, default: 'https://facebook.com/mpsaschool' },
    facebookEnabled: { type: Boolean, default: true },
    instagramUrl: { type: String, default: 'https://www.instagram.com/mpsaschool/' },
    instagramEnabled: { type: Boolean, default: true },
    youtubeUrl: { type: String, default: 'https://youtube.com/mpsaschool' },
    youtubeEnabled: { type: Boolean, default: true },
    websiteUrl: { type: String, default: 'https://mpsa-home-page.vercel.app' },
    logoUrl: { type: String, default: '' },
    heroImage: { type: String, default: '' },
    heroBannerImage: { type: String, default: '' },
    aboutSectionImage: { type: String, default: '' },
    campusImage: { type: String, default: '' },
    ogImage: { type: String, default: '' },
    seoTitle: { type: String, default: 'Maharana Pratap Science Academy Inter College | MPSA School, Jalaun' },
    seoDescription: {
      type: String,
      default: 'Maharana Pratap Science Academy Inter College (MPSA School) in Jalaun, Uttar Pradesh. Explore academics, faculty, admissions, facilities, achievements, events and campus information.'
    },
    seoKeywords: {
      type: String,
      default: 'Maharana Pratap Science Academy, MPSA, MPSA School, MPSA Inter College, MPSA Jalaun'
    },
    footerDescription: {
      type: String,
      default: 'Excellence in science education, disciplined character, and calm mentorship in Jalaun, Uttar Pradesh.'
    },
    footerCopyright: {
      type: String,
      default: 'Maharana Pratap Science Academy. All Rights Reserved.'
    },
    // Per-page SEO & Hero override map keyed by page slug (about, academics, admissions, facilities, achievements, gallery, notices, events, contact, founder, director, principal, faculty)
    pageSeo: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

export default mongoose.model('ContactSettings', contactSettingsSchema);
