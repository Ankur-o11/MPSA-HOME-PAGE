import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const SITE_DOMAIN = 'https://mpsa-home-page.vercel.app';

const PRERENDER_ROUTES = [
  {
    slug: 'about',
    title: 'About Maharana Pratap Science Academy | MPSA School, Jalaun',
    description:
      'Learn about Maharana Pratap Science Academy (MPSA School / MPSA Inter College) in Jalaun, Uttar Pradesh. Discover our educational ethos, vision, mission, and campus infrastructure.'
  },
  {
    slug: 'academics',
    title: 'Academics & Curriculum | Maharana Pratap Science Academy (MPSA), Jalaun',
    description:
      'Explore academic curriculum, science labs, and learning programs at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, Uttar Pradesh.'
  },
  {
    slug: 'admissions',
    title: 'Admissions 2026–2027 | Maharana Pratap Science Academy (MPSA), Jalaun',
    description:
      'Apply for admission at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, Uttar Pradesh. Admission process, eligibility, documents, and online registration.'
  },
  {
    slug: 'facilities',
    title: 'Campus Facilities & Infrastructure | Maharana Pratap Science Academy (MPSA), Jalaun',
    description:
      'Explore science laboratories, computer lab, library, sports grounds, and campus infrastructure at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun.'
  },
  {
    slug: 'campus-life',
    canonicalSlug: 'facilities',
    title: 'Campus Facilities & Infrastructure | Maharana Pratap Science Academy (MPSA), Jalaun',
    description:
      'Explore science laboratories, computer lab, library, sports grounds, and campus infrastructure at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun.'
  },
  {
    slug: 'achievements',
    title: 'Achievements & Excellence | Maharana Pratap Science Academy (MPSA), Jalaun',
    description:
      'Explore academic milestones, student achievements, and awards at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, UP.'
  },
  {
    slug: 'results',
    canonicalSlug: 'achievements',
    title: 'Achievements & Excellence | Maharana Pratap Science Academy (MPSA), Jalaun',
    description:
      'Explore academic milestones, student achievements, and awards at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, UP.'
  },
  {
    slug: 'gallery',
    title: 'Campus Photo Gallery | Maharana Pratap Science Academy (MPSA), Jalaun',
    description:
      'A visual tour of campus infrastructure, practicals, activities, and events at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun.'
  },
  {
    slug: 'photo-reveal',
    title: 'Photo Reveal Experience | Maharana Pratap Science Academy (MPSA), Jalaun',
    description:
      'Interactive cinematic photo reveal showcase at Maharana Pratap Science Academy (MPSA School), Jalaun.'
  },
  {
    slug: 'notices',
    title: 'Latest Notices & Circulars | Maharana Pratap Science Academy (MPSA), Jalaun',
    description:
      'Stay updated with official announcements, exam dates, circulars, and holiday notifications from Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun.'
  },
  {
    slug: 'events',
    title: 'Upcoming Events & Activities | Maharana Pratap Science Academy (MPSA), Jalaun',
    description:
      'Explore academic expos, sports events, science workshops, and cultural activities at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun.'
  },
  {
    slug: 'contact',
    title: 'Contact MPSA School & Inter College | Maharana Pratap Science Academy, Jalaun',
    description:
      'Contact Maharana Pratap Science Academy (MPSA School / MPSA Inter College) in Jalaun, Uttar Pradesh. Address, office hours, phone numbers, and contact form.'
  },
  {
    slug: 'founder',
    title: "Founder's Profile & Legacy | Maharana Pratap Science Academy (MPSA), Jalaun",
    description:
      "Learn about the founder's vision and legacy behind Maharana Pratap Science Academy (MPSA School / MPSA Inter College) in Jalaun, Uttar Pradesh."
  },
  {
    slug: 'director',
    title: 'Director / Manager Profile | Maharana Pratap Science Academy (MPSA), Jalaun',
    description:
      'Read the message and vision from the Director / Manager of Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, Uttar Pradesh.'
  },
  {
    slug: 'director-manager',
    canonicalSlug: 'director',
    title: 'Director / Manager Profile | Maharana Pratap Science Academy (MPSA), Jalaun',
    description:
      'Read the message and vision from the Director / Manager of Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, Uttar Pradesh.'
  },
  {
    slug: 'principal-message',
    title: "Principal's Message | Maharana Pratap Science Academy (MPSA), Jalaun",
    description:
      "Read the Principal's message on educational commitment and student growth at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun."
  },
  {
    slug: 'faculty',
    title: 'Faculty & Teaching Staff | MPSA School & Inter College, Jalaun',
    description:
      'Meet the dedicated educators and teaching staff at Maharana Pratap Science Academy (MPSA School / MPSA Inter College), Jalaun, Uttar Pradesh.'
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy | Maharana Pratap Science Academy (MPSA)',
    description:
      'Privacy policy and data handling guidelines for Maharana Pratap Science Academy Inter College (MPSA School), Jalaun.'
  }
];

const escapeHtmlAttr = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

function prerenderSocialMetaPlugin() {
  return {
    name: 'mpsa-prerender-social-meta',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexHtmlPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;

      const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

      for (const route of PRERENDER_ROUTES) {
        const canonicalUrl = `${SITE_DOMAIN}/${route.canonicalSlug || route.slug}`;
        const safeTitle = escapeHtmlAttr(route.title);
        const safeDesc = escapeHtmlAttr(route.description);

        const routeHtml = baseHtml
          .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
          .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/i, `$1${safeDesc}$2`)
          .replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/i, `$1${canonicalUrl}$2`)
          .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/i, `$1${safeTitle}$2`)
          .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/i, `$1${safeDesc}$2`)
          .replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/i, `$1${canonicalUrl}$2`)
          .replace(/(<meta\s+name="twitter:url"\s+content=")[^"]*(")/i, `$1${canonicalUrl}$2`)
          .replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i, `$1${safeTitle}$2`)
          .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i, `$1${safeDesc}$2`);

        fs.writeFileSync(path.join(distDir, `${route.slug}.html`), routeHtml, 'utf8');
      }
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), prerenderSocialMetaPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-router')) return 'router';
            if (id.includes('lucide-react')) return 'icons';
            if (id.includes('react-dom') || id.includes('/react/')) return 'react-vendor';
          }
        }
      }
    }
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
});
