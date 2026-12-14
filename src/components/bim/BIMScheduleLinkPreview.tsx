import { useMemo } from 'react';
import { CalendarRange, Link2, ShieldCheck } from 'lucide-react';
import type { BIMQuantitySummary } from '@/lib/bim/ifcQuantities';
import { suggestBIMScheduleLinks, type BIMScheduleActivity } from '@/lib/bim/scheduleMapping';

type Props = { summary: BIMQuantitySummary | null; activities: BIMScheduleActivity[] };

export function BIMScheduleLinkPreview({ summary, activities }: Props) {
  const suggestions = useMemo(
    () => summary ? suggestBIMScheduleLinks(summary.samples, activities) : [],
    [summary, activities],
  );
  if (!summary) return null;

  return <section className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-center gap-2">
        <CalendarRange size={18} className="text-brand-700" />
        <div><h4 className="text-sm font-semibold text-gray-800">Model-to-schedule coordination</h4>
          <p className="text-xs text-gray-500">Suggested links to activities in this project schedule.</p></div>
      </div>
      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">Review only</span>
    </div>
    <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-900">
      <ShieldCheck size={15} className="mt-0.5 shrink-0" />
      <p>These are description-based suggestions, not a construction programme or progress measurement. No schedule dates, activity status or progress values are changed.</p>
    </div>
    {!activities.length
      ? <p className="rounded-lg border border-dashed border-gray-200 p-4 text-sm text-gray-500">No schedule activities exist for this project yet. Add activities in Project Schedule before reviewing model coordination.</p>
      : suggestions.length
        ? <div className="space-y-2">{suggestions.slice(0, 12).map((item) => <div key={item.sample.globalId + item.activity.id} className="grid gap-2 rounded-lg border border-gray-100 p-3 md:grid-cols-[minmax(0,1fr)_24px_minmax(0,1fr)_auto] md:items-center">
          <div className="min-w-0"><p className="truncate text-xs font-semibold text-gray-700">{item.sample.elementName}</p><p className="text-[10px] text-gray-400">{item.sample.ifcClass} · {item.sample.globalId}</p></div>
          <Link2 size={15} className="text-gray-400" />
          <div className="min-w-0"><p className="truncate text-xs font-semibold text-gray-700">{String(item.activity.name ?? 'Unnamed activity')}</p><p className="text-[10px] text-gray-400">{String(item.activity.activity_code ?? 'No activity code')} · {String(item.activity.status ?? 'Not set')} · {Number(item.activity.progress_percent ?? 0)}% progress</p></div>
          <div className="text-left md:text-right"><p className="text-[10px] font-semibold capitalize text-gray-700">{item.confidence}</p><p className="text-[10px] text-gray-400">{Math.round(item.score * 100)}% text similarity</p></div>
          <p className="md:col-span-4 text-[10px] text-gray-500">Shared terms: {item.sharedTerms.join(', ')}</p>
        </div>)}</div>
        : <p className="rounded-lg border border-dashed border-gray-200 p-4 text-xs text-gray-500">No activity passed the conservative description-matching threshold. Review the model and schedule manually rather than forcing a link.</p>}
    <p className="text-[11px] leading-5 text-gray-500">Saved model/activity links and progress evidence require the trusted BIM schema, authorised mapping and authenticated acceptance tests.</p>
  </section>;
}
