import type { FragmentsModel } from '@thatopen/fragments';

export type BIMQuantitySample = {
  globalId: string;
  ifcClass: string;
  elementName: string;
  quantitySet: string;
  quantityName: string;
  value: number;
  unit: string | null;
};

export type BIMQuantitySummary = {
  totalGeometricElements: number;
  scannedElements: number;
  elementsWithQuantities: number;
  quantitySetCount: number;
  quantityCount: number;
  isPartial: boolean;
  classCounts: Array<{ name: string; count: number }>;
  samples: BIMQuantitySample[];
};

const MAX_PREVIEW_ELEMENTS = 10000;
const BATCH_SIZE = 200;
const MAX_SAMPLE_ROWS = 200;

function scalar(value: unknown): unknown {
  if (value && typeof value === 'object' && 'value' in value) {
    return (value as { value: unknown }).value;
  }
  return value;
}

function textValue(value: unknown): string {
  const resolved = scalar(value);
  return typeof resolved === 'string' ? resolved.trim() : '';
}

function numericValue(value: unknown): number | null {
  const resolved = scalar(value);
  if (typeof resolved === 'number' && Number.isFinite(resolved)) return resolved;
  if (typeof resolved === 'string' && resolved.trim() !== '') {
    const parsed = Number(resolved);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

type QuantityValue = { name: string; value: number; unit: string | null };

function collectQuantityValues(node: unknown, output: QuantityValue[]): void {
  if (Array.isArray(node)) {
    for (const child of node) collectQuantityValues(child, output);
    return;
  }
  if (!node || typeof node !== 'object') return;

  const record = node as Record<string, unknown>;
  const name = textValue(record.Name);
  for (const [key, value] of Object.entries(record)) {
    if (/^(Length|Area|Volume|Count|Weight|Time|Number|Mass)Value$/i.test(key)) {
      const number = numericValue(value);
      if (number !== null) {
        const unitRecord = record.Unit && typeof record.Unit === 'object'
          ? record.Unit as Record<string, unknown>
          : null;
        const unit = unitRecord
          ? textValue(unitRecord.Name) || textValue(unitRecord.UnitType) || null
          : null;
        output.push({ name: name || key.replace(/Value$/i, ''), value: number, unit });
      }
      continue;
    }
    collectQuantityValues(value, output);
  }
}

function collectQuantitySets(node: unknown, output: Array<{ name: string; values: QuantityValue[] }>): void {
  if (Array.isArray(node)) {
    for (const child of node) collectQuantitySets(child, output);
    return;
  }
  if (!node || typeof node !== 'object') return;

  const record = node as Record<string, unknown>;
  const name = textValue(record.Name);
  const hasQuantityCollection = Array.isArray(scalar(record.Quantities)) || Array.isArray(record.Quantities);
  if (name && (name.startsWith('Qto_') || hasQuantityCollection)) {
    const values: QuantityValue[] = [];
    collectQuantityValues(record.Quantities ?? record, values);
    if (values.length) output.push({ name, values });
    return;
  }
  for (const value of Object.values(record)) collectQuantitySets(value, output);
}

/**
 * Reads a bounded, browser-safe preview of geometry-bearing IFC elements and
 * their imported quantity sets from a loaded Fragments model. This is a
 * preview only: it does not persist elements or change BOQ/commercial records.
 */
export async function extractBIMQuantityPreview(
  model: FragmentsModel,
  onProgress?: (scanned: number, total: number) => void,
): Promise<BIMQuantitySummary> {
  const allIds = await model.getItemsIdsWithGeometry();
  const ids = allIds.slice(0, MAX_PREVIEW_ELEMENTS);
  const categories = await model.getItemsOfCategories([/^IFC/i]) as Record<string, number[]>;
  const classById = new Map<number, string>();
  for (const [category, categoryIds] of Object.entries(categories)) {
    for (const id of categoryIds) classById.set(id, category);
  }

  const summary: BIMQuantitySummary = {
    totalGeometricElements: allIds.length,
    scannedElements: 0,
    elementsWithQuantities: 0,
    quantitySetCount: 0,
    quantityCount: 0,
    isPartial: ids.length < allIds.length,
    classCounts: [],
    samples: [],
  };
  const classCounts = new Map<string, number>();
  const config = {
    attributesDefault: true,
    relations: {
      IsDefinedBy: { attributes: true, relations: true },
      DefinesOccurrence: { attributes: false, relations: false },
    },
    relationsDefault: { attributes: false, relations: false },
  };

  for (let offset = 0; offset < ids.length; offset += BATCH_SIZE) {
    const batch = ids.slice(offset, offset + BATCH_SIZE);
    const [guids, rows] = await Promise.all([
      model.getGuidsByLocalIds(batch),
      model.getItemsData(batch, config),
    ]);

    rows.forEach((row, index) => {
      const localId = batch[index];
      const record = row as Record<string, unknown>;
      const ifcClass = classById.get(localId) ?? 'IFC element';
      // Fragments normally supplies GUIDs separately; retain the IFC attribute
      // as a real fallback when a GUID lookup is missing or incomplete.
      const globalId = guids[index] || textValue(record.GlobalId);
      const elementName = textValue(record.Name) || ifcClass;
      const quantitySets: Array<{ name: string; values: QuantityValue[] }> = [];
      collectQuantitySets(record, quantitySets);

      classCounts.set(ifcClass, (classCounts.get(ifcClass) ?? 0) + 1);
      summary.scannedElements += 1;
      if (quantitySets.length) summary.elementsWithQuantities += 1;
      summary.quantitySetCount += quantitySets.length;

      for (const set of quantitySets) {
        for (const quantity of set.values) {
          summary.quantityCount += 1;
          if (summary.samples.length < MAX_SAMPLE_ROWS && globalId) {
            summary.samples.push({
              globalId,
              ifcClass,
              elementName,
              quantitySet: set.name,
              quantityName: quantity.name,
              value: quantity.value,
              unit: quantity.unit,
            });
          }
        }
      }
    });

    onProgress?.(Math.min(offset + batch.length, ids.length), ids.length);
  }

  summary.classCounts = [...classCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  return summary;
}
