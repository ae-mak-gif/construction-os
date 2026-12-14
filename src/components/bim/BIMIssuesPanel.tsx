import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, MessageSquare, Plus, Send } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { supabase } from '@/lib/supabase';

type Issue = {
  id: string;
  issue_type: string;
  title: string;
  description: string | null;
  severity: string;
  status: string;
  element_global_ids: string[];
  due_date: string | null;
  created_at: string;
};
type IssueComment = {
  id: string;
  issue_id: string;
  comment_text: string;
  created_by: string | null;
  created_at: string;
};

type BIMIssuesPanelProps = {
  organizationId: string;
  projectId: string;
  modelId: string;
  modelVersionId: string;
  userId: string;
  selectedElement: { globalId: string; name?: string } | null;
};

export function BIMIssuesPanel({ organizationId, projectId, modelId, modelVersionId, userId, selectedElement }: BIMIssuesPanelProps) {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [comments, setComments] = useState<IssueComment[]>([]);
  const [selectedIssueId, setSelectedIssueId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [issueType, setIssueType] = useState('design_query');
  const [severity, setSeverity] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadIssues = useCallback(async () => {
    setLoading(true);
    const { data, error: queryError } = await supabase.from('bim_issues')
      .select('id,issue_type,title,description,severity,status,element_global_ids,due_date,created_at')
      .eq('organization_id', organizationId).eq('project_id', projectId).eq('model_id', modelId)
      .order('created_at', { ascending: false });
    if (queryError) { setError(queryError.message); setIssues([]); }
    else { setIssues((data ?? []) as Issue[]); setError(''); }
    setLoading(false);
  }, [organizationId, projectId, modelId]);

  const loadComments = useCallback(async () => {
    if (!selectedIssueId) { setComments([]); return; }
    const { data, error: queryError } = await supabase.from('bim_issue_comments')
      .select('id,issue_id,comment_text,created_by,created_at')
      .eq('organization_id', organizationId).eq('project_id', projectId).eq('issue_id', selectedIssueId)
      .order('created_at', { ascending: true });
    if (queryError) { setError(queryError.message); setComments([]); }
    else setComments((data ?? []) as IssueComment[]);
  }, [organizationId, projectId, selectedIssueId]);

  useEffect(() => { void loadIssues(); }, [loadIssues]);
  useEffect(() => { void loadComments(); }, [loadComments]);

  const createIssue = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setNotice('');
    if (!title.trim()) { setError('Enter an issue title.'); return; }
    setSaving(true);
    const { data, error: insertError } = await supabase.from('bim_issues').insert({
      organization_id: organizationId,
      project_id: projectId,
      model_id: modelId,
      model_version_id: modelVersionId || null,
      issue_type: issueType,
      title: title.trim(),
      description: description.trim() || null,
      severity,
      status: 'open',
      element_global_ids: selectedElement?.globalId ? [selectedElement.globalId] : [],
      viewpoint: {},
      due_date: dueDate || null,
      created_by: userId,
    }).select('id').single();
    if (insertError || !data) {
      setError(insertError?.message ?? 'The design issue could not be registered.');
    } else {
      setTitle(''); setDescription(''); setDueDate('');
      setSelectedIssueId(data.id);
      setNotice('Issue registered and linked to the selected model revision.');
      await loadIssues();
    }
    setSaving(false);
  };

  const updateStatus = async (issue: Issue, status: string) => {
    setError(''); setNotice('');
    const { error: updateError } = await supabase.from('bim_issues')
      .update({ status }).eq('id', issue.id).eq('organization_id', organizationId).eq('project_id', projectId);
    if (updateError) setError(updateError.message);
    else { setNotice('Issue status updated.'); await loadIssues(); }
  };

  const addComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError('');
    if (!selectedIssueId || !commentText.trim()) return;
    setSaving(true);
    const { error: insertError } = await supabase.from('bim_issue_comments').insert({
      organization_id: organizationId, project_id: projectId, issue_id: selectedIssueId,
      comment_text: commentText.trim(), created_by: userId,
    });
    if (insertError) setError(insertError.message);
    else { setCommentText(''); await loadComments(); }
    setSaving(false);
  };

  const selectedIssue = issues.find((issue) => issue.id === selectedIssueId) ?? null;

  return <div className="space-y-4">
    <div className="flex items-center gap-2"><MessageSquare size={17} className="text-brand-700" /><h3 className="text-sm font-semibold text-gray-800">Design coordination and issues</h3></div>
    {error && <div role="alert" className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"><AlertCircle size={15} className="mt-0.5 shrink-0" /><p>{error}</p></div>}
    {notice && <div role="status" className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800"><CheckCircle2 size={15} className="mt-0.5 shrink-0" /><p>{notice}</p></div>}
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
      <Card>
        <CardHeader title="Register a design issue" subtitle="Record a coordination query against this model revision." />
        <CardBody>
          <form onSubmit={(event) => void createIssue(event)} className="space-y-3">
            <label className="block space-y-1"><span className="text-xs font-semibold text-gray-600">Issue title</span><input value={title} onChange={(event) => setTitle(event.target.value)} required className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" placeholder="e.g. Pipe route conflicts with beam" /></label>
            <label className="block space-y-1"><span className="text-xs font-semibold text-gray-600">Description</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" placeholder="Describe the coordination issue and required resolution…" /></label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block space-y-1"><span className="text-xs font-semibold text-gray-600">Type</span><select value={issueType} onChange={(event) => setIssueType(event.target.value)} className="w-full rounded-lg border border-gray-200 px-2 py-2 text-sm"><option value="design_query">Design query</option><option value="clash">Clash</option><option value="coordination">Coordination</option><option value="rfi">RFI</option><option value="other">Other</option></select></label>
              <label className="block space-y-1"><span className="text-xs font-semibold text-gray-600">Severity</span><select value={severity} onChange={(event) => setSeverity(event.target.value)} className="w-full rounded-lg border border-gray-200 px-2 py-2 text-sm"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></select></label>
              <label className="block space-y-1"><span className="text-xs font-semibold text-gray-600">Due date</span><input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="w-full rounded-lg border border-gray-200 px-2 py-2 text-sm" /></label>
            </div>
            <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-800">{selectedElement?.globalId ? <span>Linked element: <strong>{selectedElement.name || selectedElement.globalId}</strong> · {selectedElement.globalId}</span> : 'No element selected. This issue will be linked to the model and revision.'}</div>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"><Plus size={15} /> Register issue</button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Issue register" subtitle={issues.length + ' recorded issue(s) for this model'} />
        <CardBody className="p-0">
          {loading ? <p className="p-5 text-sm text-gray-500">Loading issues…</p> : issues.length === 0 ? <p className="p-5 text-sm text-gray-500">No design or coordination issues have been registered.</p> :
            <div className="divide-y divide-gray-100">{issues.map((issue) => <button key={issue.id} type="button" onClick={() => setSelectedIssueId(issue.id)} className={'block w-full px-4 py-3 text-left hover:bg-gray-50 ' + (selectedIssueId === issue.id ? 'bg-blue-50' : '')}>
              <div className="flex items-start justify-between gap-3"><span className="text-sm font-medium text-gray-800">{issue.title}</span><span className="shrink-0 rounded-full bg-gray-100 px-2 py-1 text-[10px] capitalize text-gray-600">{issue.severity}</span></div>
              <p className="mt-1 text-xs capitalize text-gray-500">{issue.issue_type.replace('_', ' ')} · {issue.status.replace('_', ' ')}{issue.due_date ? ' · Due ' + issue.due_date : ''}</p>
              {issue.element_global_ids?.length > 0 && <p className="mt-1 truncate text-[10px] text-gray-400">Element {issue.element_global_ids[0]}</p>}
            </button>)}</div>}
        </CardBody>
      </Card>
    </div>

    <Card>
      <CardHeader title={selectedIssue ? selectedIssue.title : 'Issue discussion'} subtitle={selectedIssue ? 'Comments and resolution tracking' : 'Select an issue from the register to open its discussion.'} />
      <CardBody>
        {selectedIssue ? <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-gray-500">Severity: <strong className="capitalize">{selectedIssue.severity}</strong></div>
            <label className="flex items-center gap-2 text-xs text-gray-600">Status
              <select value={selectedIssue.status} onChange={(event) => void updateStatus(selectedIssue, event.target.value)} className="rounded-lg border border-gray-200 px-2 py-1.5 text-xs"><option value="open">Open</option><option value="in_review">In review</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select>
            </label>
          </div>
          {selectedIssue.description && <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">{selectedIssue.description}</p>}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Discussion</h4>
            {comments.length === 0 ? <p className="text-xs text-gray-500">No comments yet.</p> : <div className="max-h-56 space-y-2 overflow-y-auto">{comments.map((comment) => <div key={comment.id} className="rounded-lg bg-gray-50 p-3"><p className="whitespace-pre-wrap text-sm text-gray-700">{comment.comment_text}</p><p className="mt-1 text-[10px] text-gray-400">{new Date(comment.created_at).toLocaleString()}</p></div>)}</div>}
            <form onSubmit={(event) => void addComment(event)} className="flex items-end gap-2"><textarea value={commentText} onChange={(event) => setCommentText(event.target.value)} rows={2} className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm" placeholder="Add a coordination comment…" /><button type="submit" disabled={saving || !commentText.trim()} className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-3 py-2.5 text-xs font-semibold text-white disabled:opacity-50"><Send size={14} /> Send</button></form>
          </div>
        </div> : <p className="text-sm text-gray-500">Select an issue to review its details, update its status and add discussion comments.</p>}
      </CardBody>
    </Card>
  </div>;
}
