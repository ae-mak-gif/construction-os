import type { BIMQuantitySample } from '@/lib/bim/ifcQuantities';

export type BIMBOQItem = {
  id: string;
  item_code?: unknown;
  description?: unknown;
  unit?: unknown;
  quantity?: unknown;
  status?: unknown;
};

export type BIMBOQCandidate = {
  sample: BIMQuantitySample;
  boqItem: BIMBOQItem;
  score: number;
  confidence: 'strong suggestion' | 'possible suggestion' | 'weak suggestion';
  comparableQuantity: number;
  comparableUnit: string;
  variance: number | null;
  reasons: string[];
};

type UnitDefinition = { dimension: string; toBase: number; canonical: string };
const UNIT_DEFINITIONS: Record<string, UnitDefinition> = {
  m: { dimension: 'length', toBase: 1, canonical: 'm' },
  metre: { dimension: 'length', toBase: 1, canonical: 'm' },
  meter: { dimension: 'length', toBase: 1, canonical: 'm' },
  mm: { dimension: 'length', toBase: 0.001, canonical: 'm' },
  millimetre: { dimension: 'length', toBase: 0.001, canonical: 'm' },
  millimeter: { dimension: 'length', toBase: 0.001, canonical: 'm' },
  cm: { dimension: 'length', toBase: 0.01, canonical: 'm' },
  ft: { dimension: 'length', toBase: 0.3048, canonical: 'm' },
  'm2': { dimension: 'area', toBase: 1, canonical: 'm²' },
  'm²': { dimension: 'area', toBase: 1, canonical: 'm²' },
  sqm: { dimension: 'area', toBase: 1, canonical: 'm²' },
  'mm2': { dimension: 'area', toBase: 0.000001, canonical: 'm²' },
  'mm²': { dimension: 'area', toBase: 0.000001, canonical: 'm²' },
  'm3': { dimension: 'volume', toBase: 1, canonical: 'm³' },
  'm³': { dimension: 'volume', toBase: 1, canonical: 'm³' },
  cum: { dimension: 'volume', toBase: 1, canonical: 'm³' },
  'mm3': { dimension: 'volume', toBase: 1e-9, canonical: 'm³' },
  kg: { dimension: 'mass', toBase: 1, canonical: 'kg' },
  kilogram: { dimension: 'mass', toBase: 1, canonical: 'kg' },
  t: { dimension: 'mass', toBase: 1000, canonical: 'kg' },
  tonne: { dimension: 'mass', toBase: 1000, canonical: 'kg' },
  tonnes: { dimension: 'mass', toBase: 1000, canonical: 'kg' },
  hr: { dimension: 'time', toBase: 1, canonical: 'hr' },
  hour: { dimension: 'time', toBase: 1, canonical: 'hr' },
  hours: { dimension: 'time', toBase: 1, canonical: 'hr' },
  day: { dimension: 'time', toBase: 24, canonical: 'hr' },
  days: { dimension: 'time', toBase: 24, canonical: 'hr' },
  ea: { dimension: 'count', toBase: 1, canonical: 'ea' },
  nr: { dimension: 'count', toBase: 1, canonical: 'ea' },
  no: { dimension: 'count', toBase: 1, canonical: 'ea' },
  item: { dimension: 'count', toBase: 1, canonical: 'ea' },
  items: { dimension: 'count', toBase: 1, canonical: 'ea' },
  pcs: { dimension: 'count', toBase: 1, canonical: 'ea' },
  piece: { dimension: 'count', toBase: 1, canonical: 'ea' },
  pieces: { dimension: 'count', toBase: 1, canonical: 'ea' },
};

const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'from', 'into', 'item', 'work', 'supply', 'install', 'installation', 'including', 'all', 'as', 'of', 'to', 'in', 'on', 'by', 'qto', 'quantity', 'quantities']);

function unitDefinition(value: unknown): UnitDefinition | null {
  if (typeof value !== 'string') return null;
  const key = value.trim().toLowerCase().replace(/\s+/g, '').replace(/²/g, '2').replace(/³/g, '3');
  return UNIT_DEFINITIONS[key] ?? null;
}

function tokens(value: unknown): Set<string> {
  if (typeof value !== 'string') return new Set();
  return new Set(value.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^IFC/i, '').toLowerCase()
    .replace(/^qto\s*/i, '').replace(/[^a-z0-9]+/g, ' ').split(/\s+/)
    .map((token) => token.trim()).filter((token) => token.length > 2 && !STOP_WORDS.has(token)));
}

function similarity(left: Set<string>, right: Set<string>): number {
  if (!left.size || !right.size) return 0;
  let common = 0;
  for (const token of left) if (right.has(token)) common += 1;
  return common / (left.size + right.size - common);
}

/**
 * Produces review-only BIM-to-BOQ suggestions. It never persists a mapping,
 * approves a quantity, or mutates the authoritative BOQ.
 */
export function suggestBIMBOQMappings(
  samples: BIMQuantitySample[],
  boqItems: BIMBOQItem[],
): BIMBOQCandidate[] {
  const candidates: BIMBOQCandidate[] = [];
  for (const sample of samples) {
    const sourceUnit = unitDefinition(sample.unit);
    if (!sourceUnit || !Number.isFinite(sample.value)) continue;
    const sourceTokens = tokens([sample.ifcClass, sample.elementName, sample.quantitySet, sample.quantityName].join(' '));
    if (!sourceTokens.size) continue;

    for (const boqItem of boqItems) {
      const targetUnit = unitDefinition(boqItem.unit);
      if (!targetUnit || targetUnit.dimension !== sourceUnit.dimension) continue;
      const description = String(boqItem.description ?? '');
      const itemTokens = tokens(description + ' ' + String(boqItem.item_code ?? ''));
      const score = similarity(sourceTokens, itemTokens);
      if (score < 0.12) continue;
      const comparableQuantity = sample.value * sourceUnit.toBase / targetUnit.toBase;
      const boqQuantity = Number(boqItem.quantity);
      const variance = Number.isFinite(boqQuantity) ? comparableQuantity - boqQuantity : null;
      const reasons = [
        'Measurement dimensions are compatible (' + sourceUnit.dimension + ').',
        'Source and BOQ descriptions share ' + [...sourceTokens].filter((token) => itemTokens.has(token)).slice(0, 5).join(', ') + '.',
      ];
      candidates.push({
        sample, boqItem, score,
        confidence: score >= 0.45 ? 'strong suggestion' : score >= 0.25 ? 'possible suggestion' : 'weak suggestion',
        comparableQuantity, comparableUnit: targetUnit.canonical, variance, reasons,
      });
    }
  }
  return candidates.sort((a, b) => b.score - a.score).slice(0, 100);
}
