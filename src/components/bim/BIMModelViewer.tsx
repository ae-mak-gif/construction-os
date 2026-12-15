import { useEffect, useRef, useState } from 'react';
import * as OBC from '@thatopen/components';
import type { BCFTopics, Viewpoints, World } from '@thatopen/components';
import * as FRAGS from '@thatopen/fragments';
import * as THREE from 'three';
import fragmentsWorkerUrl from '@thatopen/fragments/worker?url';
import { extractBIMQuantityPreview, type BIMQuantitySummary } from '@/lib/bim/ifcQuantities';

type SelectedItem = Record<string, unknown>;
export type BIMBCFRuntime = { bcfTopics: BCFTopics; viewpoints: Viewpoints; world: World };

type BIMModelViewerProps = {
  modelName: string;
  sourceUrl?: string;
  fragmentUrl?: string;
  onConversionStart?: () => Promise<void>;
  onFragmentsReady?: (buffer: ArrayBuffer | Uint8Array) => Promise<void>;
  onProcessingError?: (message: string) => Promise<void>;
  onElementSelected?: (item: SelectedItem | null) => void;
  authorEmail?: string;
  onBcfReady?: (runtime: BIMBCFRuntime | null) => void;
  onModelSummary?: (summary: BIMQuantitySummary | null) => void;
};

export function BIMModelViewer({ modelName, sourceUrl, fragmentUrl, onFragmentsReady, onConversionStart, onProcessingError, onElementSelected, authorEmail, onBcfReady, onModelSummary }: BIMModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const elementCallbackRef = useRef(onElementSelected);
  const bcfCallbackRef = useRef(onBcfReady);
  const summaryCallbackRef = useRef(onModelSummary);
  const conversionStartCallbackRef = useRef(onConversionStart);
  const fragmentsReadyCallbackRef = useRef(onFragmentsReady);
  const processingErrorCallbackRef = useRef(onProcessingError);
  const [status, setStatus] = useState('Preparing viewer…');
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => { elementCallbackRef.current = onElementSelected; }, [onElementSelected]);
  useEffect(() => { bcfCallbackRef.current = onBcfReady; }, [onBcfReady]);
  useEffect(() => { summaryCallbackRef.current = onModelSummary; }, [onModelSummary]);
  useEffect(() => { conversionStartCallbackRef.current = onConversionStart; }, [onConversionStart]);
  useEffect(() => { fragmentsReadyCallbackRef.current = onFragmentsReady; }, [onFragmentsReady]);
  useEffect(() => { processingErrorCallbackRef.current = onProcessingError; }, [onProcessingError]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || (!sourceUrl && !fragmentUrl)) return;

    let disposed = false;
    let components: OBC.Components | null = null;
    let clickHandler: ((event: MouseEvent) => void) | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let loadedModel: FRAGS.FragmentsModel | null = null;

    const initialise = async () => {
      try {
        setError('');
        setSelectedItem(null);
        setIsReady(false);
        setStatus('Initialising 3D scene…');

        components = new OBC.Components();
        const worlds = components.get(OBC.Worlds);
        const world = worlds.create<OBC.SimpleScene, OBC.OrthoPerspectiveCamera, OBC.SimpleRenderer>();
        world.scene = new OBC.SimpleScene(components);
        world.scene.setup();
        world.scene.three.background = new THREE.Color('#f8fafc');
        world.renderer = new OBC.SimpleRenderer(components, container);
        world.camera = new OBC.OrthoPerspectiveCamera(components);
        await world.camera.controls.setLookAt(68, 23, -8.5, 21.5, -5.5, 23);
        components.init();
        components.get(OBC.Grids).create(world);
        const viewpoints = components.get(OBC.Viewpoints);
        viewpoints.world = world;
        const bcfTopics = components.get(OBC.BCFTopics);
        const bcfAuthor = authorEmail || 'BuildFlow user';
        bcfTopics.setup({
          author: bcfAuthor,
          types: new Set([...bcfTopics.config.types, 'Design Query', 'Clash', 'Coordination', 'RFI', 'Other']),
          statuses: new Set(['Active', 'In Progress', 'Done', 'In Review', 'Closed']),
          users: new Set([bcfAuthor]),
          version: '3',
        });
        bcfCallbackRef.current?.({ bcfTopics, viewpoints, world });

        const fragments = components.get(OBC.FragmentsManager);
        fragments.init(fragmentsWorkerUrl);
        world.camera.controls.addEventListener('update', () => fragments.core.update());
        fragments.list.onItemSet.add(({ value: model }) => {
          model.useCamera(world.camera.three);
          world.scene.three.add(model.object);
          fragments.core.update(true);
        });

        const modelId = 'buildflow-' + modelName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        if (fragmentUrl) {
          setStatus('Loading optimised model…');
          const response = await fetch(fragmentUrl);
          if (!response.ok) throw new Error('The processed model file could not be downloaded.');
          const buffer = await response.arrayBuffer();
          if (disposed) return;
          await fragments.core.load(buffer, { modelId });
          loadedModel = [...fragments.list.values()].find((candidate) => candidate.modelId === modelId) ?? null;
        } else if (sourceUrl) {
          setStatus('Preparing IFC conversion…');
          const loader = components.get(OBC.IfcLoader);
          await loader.setup({ autoSetWasm: true });
          const response = await fetch(sourceUrl);
          if (!response.ok) throw new Error('The original IFC file could not be downloaded.');
          const buffer = new Uint8Array(await response.arrayBuffer());
          if (disposed) return;
          try {
            await conversionStartCallbackRef.current?.();
          } catch (processingStartError) {
            setError(processingStartError instanceof Error ? 'The model can still be viewed in this session, but BuildFlow could not reserve a reusable processed copy: ' + processingStartError.message : 'The model can still be viewed in this session, but its reusable processed copy could not be reserved.');
          }
          setStatus('Converting IFC geometry to Fragments…');
          const model = await loader.load(buffer, true, modelId);
          loadedModel = model;
          if (disposed) return;
          try {
            const fragmentsBuffer = await model.getBuffer(false);
            await fragmentsReadyCallbackRef.current?.(fragmentsBuffer);
          } catch (derivativeError) {
            const message = derivativeError instanceof Error ? derivativeError.message : 'The optimised model could not be saved.';
            setError('The IFC model is available for this session, but its reusable Fragments copy could not be saved: ' + message);
            try { await processingErrorCallbackRef.current?.(message); } catch { /* Preserve the usable session model if status reporting fails. */ }
          }
        }
        if (disposed) return;
        await fragments.core.update(true);
        setIsReady(true);
        setStatus('Model loaded. Reading a bounded preview of IFC quantities…');
        if (loadedModel) {
          try {
            const summary = await extractBIMQuantityPreview(loadedModel, (scanned, total) => {
              if (!disposed) setStatus('Reading IFC quantities: ' + scanned.toLocaleString() + ' of ' + total.toLocaleString() + ' elements…');
            });
            if (!disposed) summaryCallbackRef.current?.(summary);
          } catch (quantityError) {
            if (!disposed) setError(quantityError instanceof Error ? 'The 3D model is ready, but its quantity preview could not be extracted: ' + quantityError.message : 'The 3D model is ready, but its quantity preview could not be extracted.');
          }
        }
        if (!disposed) setStatus('Model loaded. Select an element to inspect its information.');
        canvas = world.renderer.three.domElement;
        clickHandler = async (event: MouseEvent) => {
          const [model] = fragments.list.values();
          if (!model) return;
          try {
            const result = await model.raycast({
              camera: world.camera.three,
              mouse: new THREE.Vector2(event.clientX, event.clientY),
              dom: canvas!,
            });
            if (!result || result.localId === undefined) {
              setSelectedItem(null);
              elementCallbackRef.current?.(null);
              return;
            }
            const [item] = await model.getItemsData([result.localId]);
            if (disposed) return;
            setSelectedItem((item ?? null) as SelectedItem | null);
            elementCallbackRef.current?.((item ?? null) as SelectedItem | null);
            await fragments.highlight({
              color: new THREE.Color('#0f766e'),
              renderedFaces: FRAGS.RenderedFaces.ONE,
              opacity: 1,
              transparent: false,
            }, { [model.modelId]: new Set([result.localId]) });
            await fragments.core.update(true);
          } catch (selectionError) {
            setError(selectionError instanceof Error ? selectionError.message : 'Could not inspect the selected model element.');
          }
        };
        canvas.addEventListener('click', clickHandler);
      } catch (initialiseError) {
        if (!disposed) {
          const message = initialiseError instanceof Error ? initialiseError.message : 'The BIM viewer could not load this model.';
          setError(message);
          setStatus('Viewer could not load the model.');
          try { await processingErrorCallbackRef.current?.(message); } catch { /* Keep the original viewer failure visible. */ }
        }
      }
    };

    void initialise();
    return () => {
      disposed = true;
      if (canvas && clickHandler) canvas.removeEventListener('click', clickHandler);
      bcfCallbackRef.current?.(null);
      summaryCallbackRef.current?.(null);
      components?.dispose();
      container.replaceChildren();
    };
  }, [modelName, sourceUrl, fragmentUrl, authorEmail]);

  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-xs text-gray-500">{status}</p>
      {isReady && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">3D model ready</span>}
    </div>
    {error && <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">{error}</div>}
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_280px]">
      <div ref={containerRef} className="relative h-[520px] min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-slate-50" />
      <aside className="min-h-[180px] rounded-xl border border-gray-200 bg-white p-4">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Selected element</h4>
        {selectedItem ? <pre className="mt-3 max-h-[470px] overflow-auto whitespace-pre-wrap break-words text-[11px] leading-5 text-gray-700">{JSON.stringify(selectedItem, null, 2)}</pre>
          : <p className="mt-3 text-xs leading-5 text-gray-500">Click a wall, door, beam or other model element to inspect its available IFC properties.</p>}
      </aside>
    </div>
  </div>;
}
