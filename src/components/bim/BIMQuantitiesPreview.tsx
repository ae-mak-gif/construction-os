import { AlertCircle, Ruler } from 'lucide-react';
import type { BIMQuantitySummary } from '@/lib/bim/ifcQuantities';

type BIMQuantitiesPreviewProps = { summary: BIMQuantitySummary | null };

export function BIMQuantitiesPreview({ summary }: BIMQuantitiesPreviewProps) {
  if (!summary) return null;

  return <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-center gap-2">
        <Ruler size={18} className="text-brand-700" />
        <div>
          <h4 className="text-sm font-semibold text-gray-800">IFC quantity preview</h4>
          <p className="mt-0.5 text-xs text-gray-500">Read from the selected model revision's imported IFC quantity sets.</p>
        </div>
      </div>
      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">Preview only</span>
    </div>

    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Metric label="Geometric elements" value={summary.totalGeometricElements.toLocaleString()} />
      <Metric label="Scanned" value={summary.scannedElements.toLocaleString()} />
      <Metric label="With quantities" value={summary.elementsWithQuantities.toLocaleString()} />
      <Metric label="Quantity values" value={summary.quantityCount.toLocaleString()} />
    </div>

    {summary.isPartial && <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900"><AlertCircle size={15} className="mt-0.5 shrink-0" /><p>For browser safety, this preview scans the first 10,000 geometric elements. A full trusted extraction will use the controlled processing path before commercial use.</p></div>}

    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Element classes</p>
        {summary.classCounts.length ? <div className="space-y-2">{summary.classCounts.slice(0, 7).map((item) => <div key={item.name} className="flex items-center justify-between gap-2 text-xs"><span className="truncate text-gray-600">{item.name}</span><span className="font-semibold tabular-nums text-gray-800">{item.count.toLocaleString()}</span></div>)}</div> : <p className="text-xs text-gray-500">No IFC classes found.</p>}
      </div>
      <div className="min-w-0">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Sample quantity values</p>
        {summary.samples.length ? <div className="max-h-72 overflow-auto rounded-lg border border-gray-100">
          <table className="min-w-full text-left text-xs">
            <thead className="sticky top-0 bg-gray-50 text-[10px] uppercase tracking-wide text-gray-500"><tr><th className="px-3 py-2">Element</th><th className="px-3 py-2">Quantity set / value</th><th className="px-3 py-2 text-right">Value</th></tr></thead>
            <tbody className="divide-y divide-gray-100">{summary.samples.slice(0, 50).map((item, index) => <tr key={item.globalId + item.quantitySet + item.quantityName + index}>
              <td className="max-w-44 px-3 py-2"><p className="truncate font-medium text-gray-700">{item.elementName}</p><p className="truncate text-[10px] text-gray-400">{item.ifcClass} · {item.globalId}</p></td>
              <td className="max-w-48 px-3 py-2"><p className="truncate text-gray-700">{item.quantityName}</p><p className="truncate text-[10px] text-gray-400">{item.quantitySet}</p></td>
              <td className="whitespace-nowrap px-3 py-2 text-right font-medium tabular-nums text-gray-800">{item.value.toLocaleString(undefined, { maximumFractionDigits: 4 })} {item.unit ?? ''}</td>
            </tr>)}</tbody>
          </table>
        </div> : <div className="rounded-lg border border-dashed border-gray-200 p-5 text-center text-xs text-gray-500">No supported IFC quantity sets were found in the scanned elements. The model may contain geometry without exported Qto data.</div>}
      </div>
    </div>

    <p className="text-xs leading-5 text-gray-500">These are source-model measurements, not approved BOQ quantities. They are not saved to project records, do not change budgets and cannot create procurement commitments. Unit normalisation, trusted persistence and human-reviewed BOQ mapping are the next integration steps.</p>
  </section>;
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg bg-gray-50 p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{label}</p><p className="mt-1 text-lg font-bold tabular-nums text-gray-800">{value}</p></div>;
}
