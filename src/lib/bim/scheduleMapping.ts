import type { BIMQuantitySample } from '@/lib/bim/ifcQuantities';

export type BIMScheduleActivity = {
  id: string;
  name?: unknown;
  activity_code?: unknown;
  description?: unknown;
  planned_start?: unknown;
  planned_finish?: unknown;
  status?: unknown;
  progress_percent?: unknown;
};

export type BIMScheduleCandidate = {
  sample: BIMQuantitySample;
  activity: BIMScheduleActivity;
  score: number;
  confidence: 'strong suggestion' | 'possible suggestion' | 'weak suggestion';
  sharedTerms: string[];
};

const STOP = new Set(['the','and','for','with','from','into','item','work','supply','install','installation','including','all','as','of','to','in','on','by','ifc','element','activity','phase','stage','construction']);

function words(value: unknown): Set<string> {
  return new Set(String(value ?? '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ').split(/\s+/)
    .map((word) => word.trim()).filter((word) => word.length > 2 && !STOP.has(word)));
}

function similarity(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let overlap = 0;
  for (const term of a) if (b.has(term)) overlap++;
  return overlap / (a.size + b.size - overlap);
}

/** Advisory-only model-element to schedule-activity suggestions; never persists progress. */
export function suggestBIMScheduleLinks(
  samples: BIMQuantitySample[],
  activities: BIMScheduleActivity[],
): BIMScheduleCandidate[] {
  const candidates: BIMScheduleCandidate[] = [];
  for (const sample of samples) {
    const source = words([sample.ifcClass, sample.elementName, sample.quantitySet, sample.quantityName].join(' '));
    if (!source.size) continue;
    const ranked = activities.map((activity) => {
      const target = words([activity.activity_code, activity.name, activity.description].join(' '));
      const sharedTerms = [...source].filter((term) => target.has(term));
      return { activity, score: similarity(source, target), sharedTerms };
    }).filter((item) => item.score >= 0.18 && item.sharedTerms.length > 0)
      .sort((a, b) => b.score - a.score);
    const best = ranked[0];
    if (!best) continue;
    candidates.push({
      sample, activity: best.activity, score: best.score, sharedTerms: best.sharedTerms.slice(0, 6),
      confidence: best.score >= 0.45 ? 'strong suggestion' : best.score >= 0.28 ? 'possible suggestion' : 'weak suggestion',
    });
  }
  return candidates.sort((a, b) => b.score - a.score).slice(0, 30);
}
