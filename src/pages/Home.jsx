import React, { useState, useEffect, useMemo } from 'react';
import SEO from '../components/SEO';
import Lightbox from '../components/Lightbox';
import SpatialHero from '../components/spatial/SpatialHero';
import SpatialHomeContent from '../components/spatial/SpatialHomeContent';

import { SCHOOL_CONFIG } from '../data/config';
import { achievementsData as defaultAchievements } from '../data/achievements';
import { galleryData as defaultGallery } from '../data/gallery';
import { DEFAULT_HOME_CONFIG, mergeHomeConfig, buildSpatialThemeVars } from '../data/spatialHomeDefaults';
import { apiService } from '../services/api';

const DEFAULT_ADVANTAGES = [
  {
    title: 'Science & Innovation Labs',
    description: 'Dedicated Physics, Chemistry, Biology, and Computer labs built for practical inquiry.',
    icon: 'FlaskConical'
  },
  {
    title: 'Values & Discipline',
    description: 'Structured mentorship that balances academic rigor with integrity and self-reliance.',
    icon: 'ShieldCheck'
  },
  {
    title: 'Experienced Faculty',
    description: 'Post-graduate subject specialists offering focused guidance from Primary to Class XII.',
    icon: 'BookOpen'
  },
  {
    title: 'Sports & Co-Curricular',
    description: 'Inter-house athletics, science expos, and cultural forums for balanced development.',
    icon: 'Trophy'
  }
];

export default function Home() {
  const [selectedGalleryItem, setSelectedGalleryItem] = useState(null);
  const [homeConfig, setHomeConfig] = useState(DEFAULT_HOME_CONFIG);
  const [siteSettings, setSiteSettings] = useState(SCHOOL_CONFIG);
  const [aboutSettings, setAboutSettings] = useState(null);
  const [advantages, setAdvantages] = useState(DEFAULT_ADVANTAGES);
  const [achievements, setAchievements] = useState(defaultAchievements);
  const [gallery, setGallery] = useState(defaultGallery);
  const [websiteCards, setWebsiteCards] = useState(null);
  const [studentCards, setStudentCards] = useState(null);
  const [studentCardsLoading, setStudentCardsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const boot = await apiService.getBootstrap();
        if (!active || !boot) return;

        if (boot.homeConfig) setHomeConfig(mergeHomeConfig(boot.homeConfig));
        if (boot.contactSettings) setSiteSettings(boot.contactSettings);
        if (boot.aboutSettings) setAboutSettings(boot.aboutSettings);
        if (Array.isArray(boot.advantages)) setAdvantages(boot.advantages);
        if (Array.isArray(boot.achievements)) setAchievements(boot.achievements);
        const gItems = Array.isArray(boot.gallery) ? boot.gallery : (boot.gallery?.data || []);
        if (gItems.length > 0) setGallery(gItems);
        if (Array.isArray(boot.websiteCards)) setWebsiteCards(boot.websiteCards);

        if (Array.isArray(boot.studentCards)) {
          setStudentCards(boot.studentCards);
        } else {
          const sc = await apiService.getStudentCards();
          if (active && Array.isArray(sc)) setStudentCards(sc);
        }
      } finally {
        if (active) setStudentCardsLoading(false);
      }
    }
    loadHomeData();
    return () => { active = false; };
  }, []);

  const themeVars = useMemo(() => buildSpatialThemeVars(homeConfig.theme), [homeConfig.theme]);

  const homeSchema = {
    '@context': 'https://schema.org',
    '@type': ['School', 'EducationalOrganization'],
    name: 'Maharana Pratap Science Academy',
    alternateName: ['MPSA School', 'MPSA Inter College', 'MPSA', 'Maharana Pratap Science Academy Inter College'],
    url: 'https://mpsa-home-page.vercel.app/',
    description:
      siteSettings?.seoDescription ||
      'Maharana Pratap Science Academy (MPSA School / MPSA Inter College) in Jalaun, Uttar Pradesh. Explore academics, faculty, admissions, facilities, achievements, events and campus information.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Chholapur Road, Churkhibal',
      addressLocality: 'Jalaun',
      addressRegion: 'Uttar Pradesh',
      postalCode: '285123',
      addressCountry: 'IN'
    }
  };

  return (
    <div
      className="spatial-home"
      style={themeVars}
      data-glass-tone={homeConfig.theme?.glassTone || 'clear-glass'}
      data-border-style={homeConfig.theme?.borderStyle || 'subtle'}
      data-bg-style={homeConfig.theme?.backgroundStyle || 'warm-neutral'}
    >
      <SEO
        title={siteSettings?.seoTitle || 'Maharana Pratap Science Academy (MPSA) | MPSA School, Jalaun'}
        description={
          siteSettings?.seoDescription ||
          'Maharana Pratap Science Academy (MPSA School / MPSA Inter College) in Jalaun, Uttar Pradesh. Explore academics, faculty, admissions, facilities, achievements, events and campus information.'
        }
        keywords="Maharana Pratap Science Academy, MPSA, MPSA School, MPSA Inter College, MPSA Jalaun, MPSA School Jalaun, MPSA Inter College Jalaun, Maharana Pratap Science Academy Jalaun"
        canonicalUrl="/"
        schema={homeSchema}
      />

      <SpatialHero
        config={homeConfig}
        contactSettings={siteSettings}
        achievements={achievements}
        websiteCards={websiteCards}
        studentCards={studentCards}
        studentCardsLoading={studentCardsLoading}
      />

      <SpatialHomeContent
        config={homeConfig}
        advantages={advantages}
        achievements={achievements}
        gallery={gallery}
        aboutSettings={aboutSettings}
        contactSettings={siteSettings}
        onSelectGalleryItem={setSelectedGalleryItem}
      />

      {selectedGalleryItem && (
        <Lightbox
          item={selectedGalleryItem}
          onClose={() => setSelectedGalleryItem(null)}
        />
      )}
    </div>
  );
}
