import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { AlertCircle, Box, FileBox, Info, Layers3, RefreshCw, Upload } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import type { BIMBCFRuntime } from '@/components/bim/BIMModelViewer';
import { BIMIssuesPanel } from '@/components/bim/BIMIssuesPanel';
import { BIMQuantitiesPreview } from '@/components/bim/BIMQuantitiesPreview';
import { BIMBOQMappingPreview } from '@/components/bim/BIMBOQMappingPreview';
import type { BIMQuantitySummary } from '@/lib/bim/ifcQuantities';
import { useAuth } from '@/context/AuthContext';
import { useBuildFlowData } from '@/context/BuildFlowDataContext';
import { supabase } from '@/lib/supabase';

type Model = { id: string; project_id: string; model_name: string; discipline: string; status: string; current_version_id: string | null; source_application: string | null };
type Version = { id: string; model_id: string; version_number: string; original_filename: string; storage_path: string; preview_storage_path: string | null; file_size_bytes: number; status: string; processing_status: string };
const BIMModelViewer = lazy(() => import('@/components/bim/BIMModelViewer').then((module) => ({ default: module.BIMModelViewer })));
const maxFileBytes = 50 * 1024 * 1024;
const sizeLabel = (bytes: number) => bytes < 1048576 ? Math.round(bytes / 1024) + ' KB' : (bytes / 1048576).toFixed(1) + ' MB';

export function BIMWorkspace() {
  const { membership, user } = useAuth();
  const { records } = useBuildFlowData();
  const projects = useMemo(() => records.projects ?? [], [records.projects]);
  const [models, setModels] = useState<Model[]>([]);
  const [versions, setVersions] = useState<Version[]>([]);
  const [projectId, setProjectId] = useState('');
  const [modelName, setModelName] = useState('');
  const [discipline, setDiscipline] = useState('architectural');
  const [sourceApplication, setSourceApplication] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [revisionFile, setRevisionFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [schemaReady, setSchemaReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedModelId, setSelectedModelId] = useState('');
  const [selectedVersionId, setSelectedVersionId] = useState('');
  const [viewerSourceUrl, setViewerSourceUrl] = useState('');
  const [viewerFragmentUrl, setViewerFragmentUrl] = useState('');
  const [selectedElement, setSelectedElement] = useState<Record<string, unknown> | null>(null);
  const [bcfRuntime, setBcfRuntime] = useState<BIMBCFRuntime | null>(null);
  const [quantitySummary, setQuantitySummary] = useState<BIMQuantitySummary | null>(null);

  const refresh = useCallback(async () => {
    if (!membership?.organization_id) { setModels([]); setVersions([]); setLoading(false); return; }
    setLoading(true);
    const [m, v] = await Promise.all([
      supabase.from('bim_models').select('id,project_id,model_name,discipline,status,current_version_id,source_application').eq('organization_id', membership.organization_id).order('created_at', { ascending: false }),
      supabase.from('bim_model_versions').select('id,model_id,version_number,original_filename,storage_path,preview_storage_path,file_size_bytes,status,processing_status').eq('organization_id', membership.organization_id).order('created_at', { ascending: false }),
    ]);
    if (m.error || v.error) {
      const message = m.error?.message ?? v.error?.message ?? 'BIM records could not be loaded.';
      const missing = /bim_models|bim_model_versions|does not exist|schema cache/i.test(message);
      setSchemaReady(false);
      setError(missing ? 'The BIM database foundation is prepared in the development branch but has not yet been installed. Upload is disabled until the reviewed schema and private storage bucket are authorised and applied.' : message);
      setModels([]); setVersions([]);
    } else {
      setSchemaReady(true); setError('');
      setModels((m.data ?? []) as Model[]); setVersions((v.data ?? []) as Version[]);
    }
    setLoading(false);
  }, [membership?.organization_id]);

  useEffect(() => { void refresh(); }, [refresh]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setNotice('');
    if (!membership?.organization_id || !user?.id || !projectId || !modelName.trim() || !file) { setError('Complete the project, model name and IFC file fields.'); return; }
    if (!file.name.toLowerCase().endsWith('.ifc') || file.size <= 0 || file.size > maxFileBytes) { setError('Choose a non-empty .ifc file no larger than 50 MB.'); return; }
    setSaving(true);
    try {
      const { data: model, error: modelError } = await supabase.from('bim_models').insert({
        organization_id: membership.organization_id, project_id: projectId, model_name: modelName.trim(),
        discipline, source_application: sourceApplication.trim() || 'IFC exchange file', status: 'active', created_by: user.id,
      }).select('id').single();
      if (modelError || !model) throw new Error(modelError?.message ?? 'Could not register the model.');
      const versionId = crypto.randomUUID();
      const path = membership.organization_id + '/' + projectId + '/' + model.id + '/' + versionId + '/source.ifc';
      const { data: version, error: versionError } = await supabase.from('bim_model_versions').insert({
        id: versionId, organization_id: membership.organization_id, project_id: projectId, model_id: model.id,
        version_number: '1', original_filename: file.name, storage_path: path,
        mime_type: file.type || 'application/octet-stream', file_size_bytes: file.size,
        status: 'uploading', processing_status: 'not_started', uploaded_by: user.id,
      }).select('id').single();
      if (versionError || !version) throw new Error(versionError?.message ?? 'Could not create the model version.');
      const { error: uploadError } = await supabase.storage.from('bim-models').upload(path, file, { upsert: false, contentType: file.type || 'application/octet-stream' });
      if (uploadError) {
        await supabase.from('bim_model_versions').update({ status: 'upload_failed' }).eq('id', version.id);
        throw new Error(uploadError.message);
      }
      const { error: updateVersionError } = await supabase.from('bim_model_versions').update({ status: 'uploaded', processing_status: 'not_started' }).eq('id', version.id);
      if (updateVersionError) throw new Error(updateVersionError.message);
      const { error: updateModelError } = await supabase.from('bim_models').update({ current_version_id: version.id }).eq('id', model.id);
      if (updateModelError) throw new Error(updateModelError.message);
      setModelName(''); setSourceApplication(''); setFile(null); setProjectId('');
      setNotice('IFC source file uploaded and registered. Open the model below to prepare and save its optimised 3D representation.');
      setSelectedModelId(model.id);
      setSelectedVersionId('');
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'The model could not be uploaded.'); await refresh(); }
    finally { setSaving(false); }
  };

  const projectName = (id: string) => String(projects.find((project) => project.id === id)?.name ?? 'Project');
  const selected = models.find((model) => model.id === selectedModelId);
  const selectedVersions = versions.filter((version) => version.model_id === selectedModelId);
  const selectedVersion = selected ? versions.find((version) => version.id === selectedVersionId && version.model_id === selected.id) ?? versions.find((version) => version.id === selected.current_version_id) ?? selectedVersions[0] : undefined;
  const totalBytes = versions.reduce((sum, version) => sum + Number(version.file_size_bytes || 0), 0);

  const submitRevision = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setNotice('');
    if (!membership?.organization_id || !user?.id || !selected || !revisionFile) { setError('Choose an IFC file for the selected model revision.'); return; }
    if (!revisionFile.name.toLowerCase().endsWith('.ifc') || revisionFile.size <= 0 || revisionFile.size > maxFileBytes) { setError('Choose a non-empty .ifc file no larger than 50 MB.'); return; }
    setSaving(true);
    const nextVersion = String(selectedVersions.reduce((max, version) => Math.max(max, Number(version.version_number) || 0), 0) + 1);
    const versionId = crypto.randomUUID();
    const path = membership.organization_id + '/' + selected.project_id + '/' + selected.id + '/' + versionId + '/source.ifc';
    try {
      const { error: versionError } = await supabase.from('bim_model_versions').insert({
        id: versionId, organization_id: membership.organization_id, project_id: selected.project_id,
        model_id: selected.id, version_number: nextVersion, original_filename: revisionFile.name,
        storage_path: path, mime_type: revisionFile.type || 'application/octet-stream',
        file_size_bytes: revisionFile.size, status: 'uploading', processing_status: 'not_started', uploaded_by: user.id,
      });
      if (versionError) throw new Error(versionError.message);
      const { error: uploadError } = await supabase.storage.from('bim-models').upload(path, revisionFile, { upsert: false, contentType: revisionFile.type || 'application/octet-stream' });
      if (uploadError) {
        await supabase.from('bim_model_versions').update({ status: 'upload_failed' }).eq('id', versionId);
        throw new Error(uploadError.message);
      }
      const { error: readyError } = await supabase.from('bim_model_versions').update({ status: 'uploaded' }).eq('id', versionId);
      if (readyError) throw new Error(readyError.message);
      const { error: currentError } = await supabase.from('bim_models').update({ current_version_id: versionId }).eq('id', selected.id);
      if (currentError) throw new Error(currentError.message);
      setRevisionFile(null);
      setSelectedVersionId(versionId);
      setNotice('Revision ' + nextVersion + ' uploaded. The previous source revision remains preserved in the model history.');
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The model revision could not be uploaded.');
      await refresh();
    } finally { setSaving(false); }
  };



  const orgIdForViewer = membership?.organization_id ?? '';
  const selectedModelIdForViewer = selected?.id ?? '';
  const selectedProjectIdForViewer = selected?.project_id ?? '';
  const selectedVersionIdForViewer = selectedVersion?.id ?? '';
  const selectedVersionStoragePath = selectedVersion?.storage_path ?? '';
  const selectedVersionPreviewPath = selectedVersion?.preview_storage_path ?? null;
  const selectedVersionProcessingStatus = selectedVersion?.processing_status ?? '';
  const selectedElementGlobalId = selectedElement?.GlobalId ?? selectedElement?.globalId ?? selectedElement?.GlobalID;
  const selectedElementName = selectedElement?.Name ?? selectedElement?.name;
  const selectedElementForIssues = selectedElementGlobalId ? { globalId: String(selectedElementGlobalId), name: selectedElementName ? String(selectedElementName) : undefined } : null;
  const handleElementSelected = useCallback((item: Record<string, unknown> | null) => setSelectedElement(item), []);
  const handleBcfReady = useCallback((runtime: BIMBCFRuntime | null) => setBcfRuntime(runtime), []);

  useEffect(() => { setSelectedElement(null); }, [selectedVersionIdForViewer]);

  useEffect(() => {
    let cancelled = false;
    const loadSecureModelUrl = async () => {
      if (!selectedVersionIdForViewer || !selectedVersionStoragePath) {
        setViewerSourceUrl(''); setViewerFragmentUrl(''); return;
      }
      const useFragments = selectedVersionProcessingStatus === 'ready' && !!selectedVersionPreviewPath;
      const path = useFragments ? selectedVersionPreviewPath! : selectedVersionStoragePath;
      const { data, error: signedUrlError } = await supabase.storage.from('bim-models').createSignedUrl(path, 3600);
      if (cancelled) return;
      if (signedUrlError || !data?.signedUrl) {
        setViewerSourceUrl(''); setViewerFragmentUrl('');
        setError(signedUrlError?.message ?? 'A secure model viewing link could not be created.');
        return;
      }
      setViewerSourceUrl(useFragments ? '' : data.signedUrl);
      setViewerFragmentUrl(useFragments ? data.signedUrl : '');
    };
    void loadSecureModelUrl();
    return () => { cancelled = true; };
  }, [selectedVersionIdForViewer, selectedVersionStoragePath, selectedVersionPreviewPath, selectedVersionProcessingStatus]);

  const startConversion = useCallback(async () => {
    if (!orgIdForViewer || !selectedProjectIdForViewer || !selectedModelIdForViewer || !selectedVersionIdForViewer) return;
    const path = orgIdForViewer + '/' + selectedProjectIdForViewer + '/' + selectedModelIdForViewer + '/' + selectedVersionIdForViewer + '/model.frag';
    const { error: updateError } = await supabase.from('bim_model_versions')
      .update({ preview_storage_path: path, processing_status: 'processing', processing_error: null })
      .eq('id', selectedVersionIdForViewer);
    if (updateError) throw new Error(updateError.message);
  }, [orgIdForViewer, selectedProjectIdForViewer, selectedModelIdForViewer, selectedVersionIdForViewer]);

  const saveFragments = useCallback(async (buffer: ArrayBuffer | Uint8Array) => {
    if (!orgIdForViewer || !selectedProjectIdForViewer || !selectedModelIdForViewer || !selectedVersionIdForViewer) return;
    const path = orgIdForViewer + '/' + selectedProjectIdForViewer + '/' + selectedModelIdForViewer + '/' + selectedVersionIdForViewer + '/model.frag';
    try {
      const payload = buffer instanceof Uint8Array
        ? buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer
        : buffer;
      const blob = new Blob([payload], { type: 'application/octet-stream' });
      const { error: uploadError } = await supabase.storage.from('bim-models').upload(path, blob, { upsert: false, contentType: 'application/octet-stream' });
      if (uploadError) {
        const { data: existing } = await supabase.storage.from('bim-models').createSignedUrl(path, 60);
        if (!existing?.signedUrl) throw new Error(uploadError.message);
      }
      const { error: readyError } = await supabase.from('bim_model_versions')
        .update({ processing_status: 'ready', processed_at: new Date().toISOString(), processing_error: null })
        .eq('id', selectedVersionIdForViewer);
      if (readyError) throw new Error(readyError.message);
      setNotice('Optimised Fragments model saved. Future sessions will load the processed model instead of converting the IFC again.');
      await refresh();
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : 'The optimised model could not be saved.';
      await supabase.from('bim_model_versions').update({ processing_status: 'failed', processing_error: message }).eq('id', selectedVersionIdForViewer);
      throw saveError;
    }
  }, [orgIdForViewer, selectedProjectIdForViewer, selectedModelIdForViewer, selectedVersionIdForViewer, refresh]);

  const failConversion = useCallback(async (message: string) => {
    if (!selectedVersionIdForViewer) return;
    await supabase.from('bim_model_versions').update({ processing_status: 'failed', processing_error: message }).eq('id', selectedVersionIdForViewer);
    await refresh();
  }, [selectedVersionIdForViewer, refresh]);

  return <div className="space-y-6">
    <div className="rounded-2xl bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white">
      <div className="flex items-center gap-2 text-brand-300 text-xs font-semibold uppercase tracking-wider"><Layers3 size={15} /> Digital construction</div>
      <h2 className="mt-3 text-2xl font-bold">BIM workspace</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-navy-200">Connect open IFC building models to BuildFlow projects, BOQs, cost control, procurement, schedules and site progress. BuildFlow complements specialist BIM authoring software; it does not replace it.</p>
    </div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Stat label="Registered models" value={String(models.length)} icon={<Box size={19} />} />
      <Stat label="Model revisions" value={String(versions.length)} icon={<FileBox size={19} />} />
      <Stat label="Source storage" value={sizeLabel(totalBytes)} icon={<Layers3 size={19} />} />
    </div>
    {error && <div role="alert" className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><AlertCircle size={18} /><p>{error}</p></div>}
    {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</div>}
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
      <Card><CardHeader title="Project model register" subtitle="Organisation-scoped model records and revisions." action={<button type="button" onClick={() => void refresh()} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs"><RefreshCw size={14} /> Refresh</button>} /><CardBody className="p-0">
        {loading ? <p className="p-8 text-center text-sm text-gray-500">Loading BIM register…</p> : models.length === 0 ? <div className="p-8 text-center"><Box size={30} className="mx-auto text-gray-300" /><p className="mt-3 text-sm font-semibold text-gray-700">No BIM models registered</p><p className="mt-1 text-xs text-gray-500">The first IFC model can be registered when the BIM schema is enabled.</p></div> :
          <div className="overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-4 py-3">Model</th><th className="px-4 py-3">Project</th><th className="px-4 py-3">Discipline</th><th className="px-4 py-3">Revision</th></tr></thead><tbody className="divide-y divide-gray-100">{models.map((model) => {
            const latest = versions.find((version) => version.id === model.current_version_id) ?? versions.find((version) => version.model_id === model.id);
            return <tr key={model.id} className={selectedModelId === model.id ? 'bg-blue-50' : ''}><td className="px-4 py-3"><button type="button" onClick={() => { setSelectedModelId(model.id); setSelectedVersionId(''); }} className="font-medium text-gray-800 hover:text-brand-700">{model.model_name}</button></td><td className="px-4 py-3 text-gray-600">{projectName(model.project_id)}</td><td className="px-4 py-3 capitalize text-gray-600">{model.discipline}</td><td className="px-4 py-3 text-gray-600">{latest?.version_number ?? '—'}</td></tr>;
          })}</tbody></table></div>}
      </CardBody></Card>
      <Card><CardHeader title="Register an IFC model" subtitle="Initial upload limit: 50 MB per file." /><CardBody>
        <form onSubmit={(event) => void submit(event)} className="space-y-4">
          <Field label="Project"><select value={projectId} onChange={(event) => setProjectId(event.target.value)} disabled={!schemaReady || saving} required className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm"><option value="">Select a project</option>{projects.map((project) => <option key={project.id} value={project.id}>{String(project.name)}</option>)}</select></Field>
          <Field label="Model name"><input value={modelName} onChange={(event) => setModelName(event.target.value)} disabled={!schemaReady || saving} required className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm" placeholder="Main building – coordinated model" /></Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><Field label="Discipline"><select value={discipline} onChange={(event) => setDiscipline(event.target.value)} disabled={!schemaReady || saving} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm"><option value="architectural">Architectural</option><option value="structural">Structural</option><option value="mechanical">Mechanical</option><option value="electrical">Electrical</option><option value="plumbing">Plumbing</option><option value="civil">Civil / infrastructure</option><option value="federated">Federated</option><option value="other">Other</option></select></Field><Field label="Authoring application"><input value={sourceApplication} onChange={(event) => setSourceApplication(event.target.value)} disabled={!schemaReady || saving} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm" placeholder="Revit, Archicad, Tekla…" /></Field></div>
          <Field label="IFC source file"><input type="file" accept=".ifc" disabled={!schemaReady || saving} onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-gray-700" />{file && <p className="mt-2 text-xs text-gray-500">{file.name} · {sizeLabel(file.size)}</p>}</Field>
          <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-800"><Info size={15} className="mt-0.5 shrink-0" /><p>IFC only in this first upload increment. IFCZIP and native authoring files are deferred. The browser checks file extension and size; Supabase policies independently enforce tenant and project access.</p></div>
          <button type="submit" disabled={!schemaReady || saving || !projects.length} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"><Upload size={16} />{saving ? 'Uploading model…' : 'Register and upload IFC'}</button>
        </form>
      </CardBody></Card>
    </div>
    {selected && <Card><CardHeader title={selected.model_name} subtitle={projectName(selected.project_id)} /><CardBody className="space-y-4">
      {selectedVersion && (viewerSourceUrl || viewerFragmentUrl)
        ? <Suspense fallback={<div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center text-sm text-gray-500">Loading the BIM viewer engine…</div>}><BIMModelViewer modelName={selected.model_name} sourceUrl={viewerSourceUrl || undefined} fragmentUrl={viewerFragmentUrl || undefined} onConversionStart={startConversion} onFragmentsReady={saveFragments} onProcessingError={failConversion} onElementSelected={handleElementSelected} authorEmail={user?.email ?? undefined} onBcfReady={handleBcfReady} onModelSummary={setQuantitySummary} /></Suspense>
        : <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center"><Layers3 size={30} className="mx-auto text-gray-400" /><p className="mt-3 text-sm font-semibold text-gray-700">Preparing secure model viewer…</p><p className="mx-auto mt-1 max-w-xl text-xs leading-5 text-gray-500">BuildFlow creates a short-lived, project-authorised viewing link for the selected model revision.</p></div>}
      {quantitySummary && <BIMQuantitiesPreview summary={quantitySummary} />}
      {quantitySummary && <BIMBOQMappingPreview summary={quantitySummary} boqItems={(records.boq_items ?? []).filter((item) => item.project_id === selected.project_id)} />}
      {membership?.organization_id && user?.id && selectedVersion && <BIMIssuesPanel
        organizationId={membership.organization_id}
        projectId={selected.project_id}
        modelId={selected.id}
        modelVersionId={selectedVersion.id}
        userId={user.id}
        selectedElement={selectedElementForIssues}
        bcfTopics={bcfRuntime?.bcfTopics ?? null}
        viewpoints={bcfRuntime?.viewpoints ?? null}
        world={bcfRuntime?.world ?? null}
      />}
      <form onSubmit={(event) => void submitRevision(event)} className="grid grid-cols-1 items-end gap-3 rounded-xl border border-gray-200 p-4 md:grid-cols-[minmax(0,1fr)_auto]">
        <Field label="Upload a new IFC revision"><input type="file" accept=".ifc" disabled={!schemaReady || saving} onChange={(event) => setRevisionFile(event.target.files?.[0] ?? null)} className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-gray-700" />{revisionFile && <span className="text-xs text-gray-500">{revisionFile.name} · {sizeLabel(revisionFile.size)}</span>}</Field>
        <button type="submit" disabled={!schemaReady || saving || !revisionFile} className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"><Upload size={15} /> Upload revision</button>
      </form>
      <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Revision history</h4>
      <div className="divide-y divide-gray-100 rounded-lg border border-gray-100">{selectedVersions.map((version) => <div key={version.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"><div><p className="font-medium text-gray-700">Revision {version.version_number}{version.id === selected.current_version_id ? ' · Current' : ''}</p><p className="text-xs text-gray-400">{version.original_filename} · {sizeLabel(Number(version.file_size_bytes))}</p></div><div className="flex items-center gap-2"><span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">{version.status} · {version.processing_status}</span><button type="button" onClick={() => setSelectedVersionId(version.id)} className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">View</button></div></div>)}</div>
    </CardBody></Card>}
  </div>;
}

function Stat({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return <Card><CardBody className="flex items-center justify-between"><div><p className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</p><p className="mt-2 text-2xl font-bold text-gray-800">{value}</p></div><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">{icon}</div></CardBody></Card>;
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block space-y-1.5"><span className="text-xs font-semibold text-gray-600">{label}</span>{children}</label>;
}
