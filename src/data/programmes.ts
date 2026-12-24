import { getCollection } from 'astro:content';

export async function getProgrammes() {
  return (await getCollection('programs')).sort((a, b) => a.data.order - b.data.order);
}

/** One sentence for cards. */
export const shortSummary = (excerpt = '') => summary(excerpt).match(/^.*?[.!?](?=\s|$)/)?.[0] ?? summary(excerpt);

/** The excerpt's first line. The CMS text also carries enrolment and ratio lines. */
export const summary = (excerpt = '') => excerpt.split('\n')[0].trim();

/** Tour-form option for each programme page. Values are what the CRM already receives. */
export const tourOptions: Record<string, string> = {
  playgroup: 'Playgroup (1.5+ yrs)',
  nursery: 'Nursery / Mont 1 (3+ yrs)',
  lkg: 'LKG / Mont 2 (4+ yrs)',
  ukg: 'UKG / Mont 3 (5+ yrs)',
  daycare: 'Daycare',
  afterschool: 'Afterschool',
};
