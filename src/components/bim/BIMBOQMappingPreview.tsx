import { useMemo } from 'react';
import { AlertCircle, GitBranch, ShieldCheck } from 'lucide-react';
import type { BIMQuantitySummary } from '@/lib/bim/ifcQuantities';
import { suggestBIMBOQMappings, type BIMBOQItem } from '@/lib/bim/boqMapping';

type Props = {
  summary: BIMQuantitySummary | null;
  boqItems: BIMBOQItem[];
};

export function BIMBOQMappingPreview({ summary, boqItems }: Props) {
  const suggestions = useMemo(
    () => summary ? suggestBIMBOQMappings(summary.samples, boqItems) : [],
    [summary, boqItems],
  );
  if (!summary) return null;

  return <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-center gap-2">
        <GitBranch size={18} className="text-brand-700" />
        <div>
          <h4 className="text-sm font-semibold text-gray-800">BIM-to-BOQ review suggestions</h4>
          <p className="mt-0.5 text-xs text-gray-500">Candidate links from the current preview and this project's existing BOQ.</p>
        </div>
      </div>
      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">Not approved</span>
    </div>

    <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-900">
      <ShieldCheck size={15} className="mt-0.5 shrink-0" />
      <p>Suggestions require a compatible, recognised unit and matching description terms. They are advisory only. No BOQ, rate, budget, cost, schedule or procurement record is changed.</p>
    </div>

    {!boqItems.length
      ? <p className="rounded-lg border border-dashed border-gray-200 p-4 text-sm text-gray-500">No existing BOQ items are available for this project. Create the commercial BOQ in the Estimating/BOQ workflow before reviewing model measurements.</p>
      : suggestions.length
        ? <div className="overflow-x-auto rounded-lg border border-gray-100">
          <table className="min-w-[760px] w-full text-left text-xs">
            <thead className="bg-gray-50 text-[10px] uppercase tracking-wide text-gray-500"><tr><th className="px-3 py-2">IFC source</th><th className="px-3 py-2">Suggested BOQ item</th><th className="px-3 py-2 text-right">Model quantity</th><th className="px-3 py-2 text-right">BOQ quantity</th><th className="px-3 py-2">Match</th></tr></thead>
            <tbody className="divide-y divide-gray-100">{suggestions.slice(0, 20).map((candidate, index) => <tr key={candidate.sample.globalId + candidate.boqItem.id + index}>
              <td className="px-3 py-2"><p className="font-medium text-gray-700">{candidate.sample.elementName}</p><p className="text-[10px] text-gray-400">{candidate.sample.ifcClass} · {candidate.sample.globalId}</p><p className="text-[10px] text-gray-500">{candidate.sample.quantityName}</p></td>
              <td className="px-3 py-2"><p className="font-medium text-gray-700">{String(candidate.boqItem.item_code ?? 'BOQ item')}</p><p className="max-w-64 text-gray-500">{String(candidate.boqItem.description ?? '')}</p></td>
              <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-gray-700">{candidate.comparableQuantity.toLocaleString(undefined, { maximumFractionDigits: 4 })} {candidate.comparableUnit}</td>
              <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-gray-700">{Number.isFinite(Number(candidate.boqItem.quantity)) ? Number(candidate.boqItem.quantity).toLocaleString() : '—'} {String(candidate.boqItem.unit ?? '')}</td>
              <td className="px-3 py-2"><span className="font-medium capitalize text-gray-700">{candidate.confidence}</span><p className="text-[10px] text-gray-400">{Math.round(candidate.score * 100)}% text similarity</p></td>
            </tr>)}</tbody>
          </table>
        </div>
        : <div className="flex items-start gap-2 rounded-lg border border-dashed border-gray-200 p-4 text-xs text-gray-500"><AlertCircle size={15} className="mt-0.5 shrink-0" /><p>No candidate passed the conservative description and unit-compatibility checks. Review the source quantities and BOQ descriptions manually; BuildFlow will not infer missing units or force a match.</p></div>}

    <p className="text-[11px] leading-5 text-gray-500">This is a non-persistent review preview. Formal mapping decisions, approver identity and audit history will be enabled only after the trusted extraction and mapping schema is installed and its access controls have passed authenticated tests.</p>
  </section>;
}
