import { useCallback, useEffect, useRef, useState } from 'react';
import { Building2, LogOut, Loader2, MapPin, CalendarDays, RefreshCw, AlertCircle, CheckCircle2, FileText, Download, Receipt } from 'lucide-react';
import type { ClientAccess } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

interface SharedProject {
  project_id: string;
  project_name: string;
  project_code: string | null;
  description: string | null;
  location: string | null;
  project_status: string | null;
  health_status: string | null;
  start_date: string | null;
  expected_completion_date: string | null;
  progress_percent: number | null;
  can_view_progress: boolean;
  can_view_updates: boolean;
  can_view_documents: boolean;
  can_view_financials: boolean;
  contract_value: number | null;
}

interface SharedUpdate {
  update_id: string;
  title: string | null;
  content: string | null;
  progress_percent: number | null;
  created_at: string;
}

interface SharedDocument {
  document_id: string;
  name: string;
  description: string | null;
  document_number: string | null;
  document_category: string;
  revision: string;
  issued_at: string | null;
  file_path: string | null;
  file_type: string | null;
}

interface SharedInvoice {
  invoice_id: string;
  invoice_number: string;
  status: string;
  issue_date: string;
  due_date: string | null;
  total_amount: number;
  paid_amount: number;
  balance_due: number;
  currency: string;
  contract_value: number | null;
}

function formatMoney(value: number | null | undefined, currency: string) {
  if (value === null || value === undefined) return 'Not specified';
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(Number(value));
}

function formatDate(value: string | null) {
  if (!value) return 'Not specified';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? 'Not specified'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(parsed);
}

export function ClientPortal({ clientAccess, onSignOut }: {
  clientAccess: ClientAccess;
  onSignOut: () => void;
}) {
  const [projects, setProjects] = useState<SharedProject[]>([]);
  const [updates, setUpdates] = useState<SharedUpdate[]>([]);
  const [documents, setDocuments] = useState<SharedDocument[]>([]);
  const [invoices, setInvoices] = useState<SharedInvoice[]>([]);
  const [loadingDocuments, setLoadingDocuments] = useState(false);
  const [loadingFinancials, setLoadingFinancials] = useState(false);
  const [documentsError, setDocumentsError] = useState<string | null>(null);
  const [financialsError, setFinancialsError] = useState<string | null>(null);
  const [downloadingDocumentId, setDownloadingDocumentId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingUpdates, setLoadingUpdates] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatesError, setUpdatesError] = useState<string | null>(null);
  const updatesRequestId = useRef(0);

  const loadProjects = useCallback(async () => {
    setLoadingProjects(true);
    setError(null);
    const { data, error: queryError } = await supabase.rpc('get_client_portal_projects');
    if (queryError) {
      setProjects([]);
      setSelectedProjectId(null);
      setError('We could not load your shared projects. Please try again or contact the project administrator.');
    } else {
      const rows = (data ?? []) as SharedProject[];
      setProjects(rows);
      setSelectedProjectId((current) =>
        current && rows.some((project) => project.project_id === current)
          ? current
          : rows[0]?.project_id ?? null
      );
    }
    setLoadingProjects(false);
  }, []);

  const loadUpdates = useCallback(async (projectId: string) => {
    const requestId = ++updatesRequestId.current;
    setLoadingUpdates(true);
    setUpdates([]);
    setUpdatesError(null);
    try {
      const { data, error: queryError } = await supabase.rpc('get_client_portal_updates', {
        target_project_id: projectId,
      });
      if (requestId !== updatesRequestId.current) return;
      if (queryError) {
        setUpdatesError('Project updates are temporarily unavailable.');
      } else {
        setUpdates((data ?? []) as SharedUpdate[]);
      }
    } catch {
      if (requestId === updatesRequestId.current) {
        setUpdatesError('Project updates are temporarily unavailable.');
      }
    } finally {
      if (requestId === updatesRequestId.current) setLoadingUpdates(false);
    }
  }, []);

  useEffect(() => { void loadProjects(); }, [loadProjects]);

  const loadDocuments = useCallback(async (projectId: string) => {
    setLoadingDocuments(true);
    setDocumentsError(null);
    const { data, error: queryError } = await supabase.rpc('get_client_portal_documents', {
      target_project_id: projectId,
    });
    if (queryError) {
      setDocuments([]);
      setDocumentsError('Approved project documents are temporarily unavailable.');
    } else {
      setDocuments((data ?? []) as SharedDocument[]);
    }
    setLoadingDocuments(false);
  }, []);

  const loadFinancials = useCallback(async (projectId: string) => {
    setLoadingFinancials(true);
    setFinancialsError(null);
    const { data, error: queryError } = await supabase.rpc('get_client_portal_financials', {
      target_project_id: projectId,
    });
    if (queryError) {
      setInvoices([]);
      setFinancialsError('Client-facing financial information is temporarily unavailable.');
    } else {
      setInvoices((data ?? []) as SharedInvoice[]);
    }
    setLoadingFinancials(false);
  }, []);

  const downloadDocument = useCallback(async (document: SharedDocument) => {
    if (!document.file_path) return;
    setDownloadingDocumentId(document.document_id);
    const { data, error: signedUrlError } = await supabase.storage
      .from('project-documents')
      .createSignedUrl(document.file_path, 60);
    setDownloadingDocumentId(null);
    if (signedUrlError || !data?.signedUrl) {
      setDocumentsError('This document could not be opened. Please contact the project administrator.');
      return;
    }
    window.location.assign(data.signedUrl);
  }, []);

  const loadDocuments = useCallback(async (projectId: string) => {
    setLoadingDocuments(true);
    setDocumentsError(null);
    const { data, error: queryError } = await supabase.rpc('get_client_portal_documents', {
      target_project_id: projectId,
    });
    if (queryError) {
      setDocuments([]);
      setDocumentsError('Approved project documents are temporarily unavailable.');
    } else {
      setDocuments((data ?? []) as SharedDocument[]);
    }
    setLoadingDocuments(false);
  }, []);

  const loadFinancials = useCallback(async (projectId: string) => {
    setLoadingFinancials(true);
    setFinancialsError(null);
    const { data, error: queryError } = await supabase.rpc('get_client_portal_financials', {
      target_project_id: projectId,
    });
    if (queryError) {
      setInvoices([]);
      setFinancialsError('Client-facing financial information is temporarily unavailable.');
    } else {
      setInvoices((data ?? []) as SharedInvoice[]);
    }
    setLoadingFinancials(false);
  }, []);

  const downloadDocument = useCallback(async (document: SharedDocument) => {
    if (!document.file_path) return;
    setDownloadingDocumentId(document.document_id);
    const { data, error: signedUrlError } = await supabase.storage
      .from('project-documents')
      .createSignedUrl(document.file_path, 60);
    setDownloadingDocumentId(null);
    if (signedUrlError || !data?.signedUrl) {
      setDocumentsError('This document could not be opened. Please contact the project administrator.');
      return;
    }
    window.location.assign(data.signedUrl);
  }, []);

  const selectedProject = projects.find((project) => project.project_id === selectedProjectId) ?? null;

  useEffect(() => {
    if (selectedProject?.can_view_documents) {
      void loadDocuments(selectedProject.project_id);
    } else {
      setDocuments([]);
      setDocumentsError(null);
    }
    if (selectedProject?.can_view_financials) {
      void loadFinancials(selectedProject.project_id);
    } else {
      setInvoices([]);
      setFinancialsError(null);
    }
  }, [selectedProject?.project_id, selectedProject?.can_view_documents, selectedProject?.can_view_financials, loadDocuments, loadFinancials]);

  useEffect(() => {
    if (selectedProject?.can_view_updates) {
      void loadUpdates(selectedProject.project_id);
    } else {
      updatesRequestId.current += 1;
      setUpdates([]);
      setUpdatesError(null);
      setLoadingUpdates(false);
    }
    return () => { updatesRequestId.current += 1; };
  }, [selectedProject?.project_id, selectedProject?.can_view_updates, loadUpdates]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 lg:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
              <Building2 size={23} />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight">BuildFlow</p>
              <p className="text-xs text-slate-300">Client project portal</p>
            </div>
          </div>
          <button onClick={onSignOut} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-slate-200 hover:bg-white/10">
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 lg:px-6">
        <section>
          <p className="text-sm font-medium text-blue-700">Welcome</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">{clientAccess.client_name}</h1>
          <p className="mt-1 text-sm text-slate-500">Projects and updates that have been explicitly shared with your account.</p>
        </section>

        {loadingProjects ? (
          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
            <Loader2 className="mr-2 animate-spin" size={20} /> Loading your shared projects...
          </div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-white p-6">
            <div className="flex items-start gap-3 text-rose-700">
              <AlertCircle className="mt-0.5 shrink-0" size={19} />
              <p className="text-sm">{error}</p>
            </div>
            <button onClick={() => void loadProjects()} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white">
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <Building2 className="mx-auto text-slate-300" size={34} />
            <h2 className="mt-4 text-lg font-semibold text-slate-900">No projects shared yet</h2>
            <p className="mt-1 text-sm text-slate-500">Your project administrator has not shared a project with this account.</p>
          </div>
        ) : (
          <>
            {projects.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {projects.map((project) => (
                  <button key={project.project_id} onClick={() => setSelectedProjectId(project.project_id)}
                    className={`rounded-lg px-4 py-2 text-sm font-medium ${selectedProjectId === project.project_id ? 'bg-blue-700 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'}`}>
                    {project.project_name}
                  </button>
                ))}
              </div>
            )}

            {selectedProject && (
              <section className="space-y-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">{selectedProject.project_code || 'Shared project'}</p>
                      <h2 className="mt-1 text-xl font-bold text-slate-900">{selectedProject.project_name}</h2>
                      {selectedProject.description && <p className="mt-2 max-w-3xl text-sm text-slate-600">{selectedProject.description}</p>}
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 size={14} /> Shared with you
                    </span>
                  </div>

                  {selectedProject.location && (
                    <p className="mt-5 flex items-center gap-2 text-sm text-slate-500"><MapPin size={15} /> {selectedProject.location}</p>
                  )}

                  {selectedProject.can_view_progress && (
                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold text-slate-800">Project progress</h3>
                        <span className="text-lg font-bold tabular-nums text-slate-900">{Number(selectedProject.progress_percent ?? 0)}%</span>
                      </div>
                      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.max(0, Math.min(100, Number(selectedProject.progress_percent ?? 0)))}%` }} />
                      </div>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="flex items-start gap-2 text-sm text-slate-600">
                          <CalendarDays size={16} className="mt-0.5 text-slate-400" />
                          <span>Start date<br /><strong className="font-medium text-slate-800">{formatDate(selectedProject.start_date)}</strong></span>
                        </div>
                        <div className="flex items-start gap-2 text-sm text-slate-600">
                          <CalendarDays size={16} className="mt-0.5 text-slate-400" />
                          <span>Expected completion<br /><strong className="font-medium text-slate-800">{formatDate(selectedProject.expected_completion_date)}</strong></span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {selectedProject.can_view_updates && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="font-semibold text-slate-900">Project updates</h3>
                    {loadingUpdates ? (
                      <p className="mt-4 flex items-center gap-2 text-sm text-slate-500"><Loader2 size={16} className="animate-spin" /> Loading updates...</p>
                    ) : updatesError ? (
                      <p role="alert" className="mt-4 text-sm text-rose-700">{updatesError}</p>
                    ) : updates.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">No project updates have been published yet.</p>
                    ) : (
                      <ul className="mt-4 divide-y divide-slate-100">
                        {updates.map((update) => (
                          <li key={update.update_id} className="py-4 first:pt-0 last:pb-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-slate-800">{update.title || 'Project update'}</p>
                              <time className="text-xs text-slate-400">{formatDate(update.created_at)}</time>
                            </div>
                            {update.content && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{update.content}</p>}
                            {update.progress_percent !== null && <p className="mt-2 text-xs font-medium text-blue-700">Reported progress: {update.progress_percent}%</p>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {selectedProject.can_view_documents && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-2">
                      <FileText size={18} className="text-blue-700" />
                      <h3 className="font-semibold text-slate-900">Approved project documents</h3>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">Only documents approved by the project team and explicitly released to the client are shown.</p>
                    {loadingDocuments ? (
                      <p className="mt-4 flex items-center gap-2 text-sm text-slate-500"><Loader2 size={16} className="animate-spin" /> Loading documents...</p>
                    ) : documentsError ? (
                      <p role="alert" className="mt-4 text-sm text-rose-700">{documentsError}</p>
                    ) : documents.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">No approved documents have been released to you.</p>
                    ) : (
                      <ul className="mt-4 divide-y divide-slate-100">
                        {documents.map((document) => (
                          <li key={document.document_id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800">{document.name}</p>
                              <p className="mt-1 text-xs text-slate-500">{document.document_category.replace(/_/g, ' ')} · Rev {document.revision}{document.document_number ? ` · ${document.document_number}` : ''}{document.issued_at ? ` · Issued ${formatDate(document.issued_at)}` : ''}</p>
                              {document.description && <p className="mt-1 text-sm text-slate-600">{document.description}</p>}
                            </div>
                            <button type="button" onClick={() => void downloadDocument(document)} disabled={!document.file_path || downloadingDocumentId === document.document_id} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                              {downloadingDocumentId === document.document_id ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                              {document.file_path ? 'Open document' : 'No file attached'}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {selectedProject.can_view_financials && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-2">
                      <Receipt size={18} className="text-blue-700" />
                      <h3 className="font-semibold text-slate-900">Client financial information</h3>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">This view contains approved client invoices and payment balances only. Internal budgets, supplier costs, margins and expenses are not shared.</p>
                    {selectedProject.contract_value !== null && (
                      <div className="mt-4 rounded-lg bg-slate-50 p-4">
                        <p className="text-xs text-slate-500">Project contract value</p>
                        <p className="mt-1 text-lg font-bold text-slate-900">{formatMoney(selectedProject.contract_value, invoices[0]?.currency || 'USD')}</p>
                      </div>
                    )}
                    {loadingFinancials ? (
                      <p className="mt-4 flex items-center gap-2 text-sm text-slate-500"><Loader2 size={16} className="animate-spin" /> Loading financial information...</p>
                    ) : financialsError ? (
                      <p role="alert" className="mt-4 text-sm text-rose-700">{financialsError}</p>
                    ) : invoices.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">No client invoices have been issued for this project.</p>
                    ) : (
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[620px] text-left text-sm">
                          <thead><tr className="border-b border-slate-200 text-xs text-slate-500"><th className="py-2 pr-3 font-medium">Invoice</th><th className="py-2 pr-3 font-medium">Issued</th><th className="py-2 pr-3 font-medium">Due</th><th className="py-2 pr-3 text-right font-medium">Total</th><th className="py-2 pr-3 text-right font-medium">Paid</th><th className="py-2 text-right font-medium">Balance</th></tr></thead>
                          <tbody>{invoices.map((invoice) => (
                            <tr key={invoice.invoice_id} className="border-b border-slate-100 last:border-0">
                              <td className="py-3 pr-3"><span className="font-medium text-slate-800">{invoice.invoice_number}</span><span className="mt-1 block text-xs capitalize text-slate-500">{invoice.status.replace(/_/g, ' ')}</span></td>
                              <td className="py-3 pr-3 text-slate-600">{formatDate(invoice.issue_date)}</td>
                              <td className="py-3 pr-3 text-slate-600">{formatDate(invoice.due_date)}</td>
                              <td className="py-3 pr-3 text-right tabular-nums">{formatMoney(invoice.total_amount, invoice.currency)}</td>
                              <td className="py-3 pr-3 text-right tabular-nums">{formatMoney(invoice.paid_amount, invoice.currency)}</td>
                              <td className="py-3 text-right font-semibold tabular-nums">{formatMoney(invoice.balance_due, invoice.currency)}</td>
                            </tr>
                          ))}</tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
