import Advantage from '../models/Advantage.js';

let activeAdvSeedPromise = null;

export const DEFAULT_ADVANTAGES_SEED = [
  {
    title: 'Science & Innovation Labs',
    subtitle: 'Advanced Facility',
    description: 'Dedicated Physics, Chemistry, Biology, and Computer labs built for practical inquiry.',
    icon: 'FlaskConical',
    buttonText: '14 Active Specialized Lab Units',
    buttonLink: '/facilities',
    displayOrder: 1,
    isActive: true
  },
  {
    title: 'Values & Discipline',
    subtitle: 'Holistic Culture',
    description: 'Structured mentorship that balances academic rigor with integrity and self-reliance.',
    icon: 'ShieldCheck',
    buttonText: 'Disciplined Conduct Code',
    buttonLink: '/about',
    displayOrder: 2,
    isActive: true
  },
  {
    title: 'Experienced Faculty',
    subtitle: 'Scholars & Mentors',
    description: 'Post-graduate subject specialists offering focused guidance from Primary to Class XII.',
    icon: 'BookOpen',
    buttonText: '1:12 Faculty-to-Student Ratio',
    buttonLink: '/faculty',
    displayOrder: 3,
    isActive: true
  },
  {
    title: 'Sports & Co-Curricular',
    subtitle: 'Physical Excellence',
    description: 'Inter-house athletics, science expos, and cultural forums for balanced development.',
    icon: 'Trophy',
    buttonText: 'State Champions U-17',
    buttonLink: '/achievements',
    displayOrder: 4,
    isActive: true
  }
];

export async function ensureDefaultAdvantages() {
  if (activeAdvSeedPromise) return activeAdvSeedPromise;
  activeAdvSeedPromise = (async () => {
    try {
      const count = await Advantage.countDocuments();
      if (count > 0) return { inserted: 0, total: count };
      await Advantage.insertMany(DEFAULT_ADVANTAGES_SEED);
      console.log('[Advantages Sync] Seeded 4 default homepage highlight cards.');
      return { inserted: DEFAULT_ADVANTAGES_SEED.length, total: DEFAULT_ADVANTAGES_SEED.length };
    } catch (err) {
      console.warn('[Advantages Sync Warning]', err.message);
      return { inserted: 0, error: err.message };
    } finally {
      activeAdvSeedPromise = null;
    }
  })();
  return activeAdvSeedPromise;
}
