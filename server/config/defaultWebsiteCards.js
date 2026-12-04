import WebsiteCard from '../models/WebsiteCard.js';
import { DEFAULT_WEBSITE_CARDS } from '../../src/data/defaultWebsiteCards.js';

let activeSeedPromise = null;

/**
 * Ensures all canonical default WebsiteCard entries exist in MongoDB without
 * overwriting existing admin-edited documents or creating duplicates.
 */
export async function ensureDefaultWebsiteCards() {
  if (activeSeedPromise) return activeSeedPromise;
  activeSeedPromise = (async () => {
    try {
      const existingKeys = await WebsiteCard.distinct('cardKey');
      const existingSet = new Set(existingKeys);
      const missing = DEFAULT_WEBSITE_CARDS.filter((card) => !existingSet.has(card.cardKey)).map(
        (card) => ({
          ...card,
          publishedAt: new Date()
        })
      );

      if (missing.length > 0) {
        await WebsiteCard.insertMany(missing, { ordered: false });
        console.log(`[WebsiteCards Sync] Seeded ${missing.length} default website cards.`);
      }
      return { inserted: missing.length, total: DEFAULT_WEBSITE_CARDS.length };
    } catch (err) {
      if (err?.code === 11000) {
        return { inserted: 0, total: DEFAULT_WEBSITE_CARDS.length };
      }
      console.warn('[WebsiteCards Sync Warning]', err.message);
      return { inserted: 0, error: err.message };
    } finally {
      activeSeedPromise = null;
    }
  })();
  return activeSeedPromise;
}
