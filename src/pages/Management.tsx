import { useState } from 'react';
import { useBuildFlowData } from '@/context/BuildFlowDataContext';
import type { BuildFlowRow } from '@/lib/buildflowData';
import { Search, Plus, Wrench, HardHat, Users, ShieldAlert, FileBarChart, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader, CardBody, StatCard } from '@/components/ui/Card';
import { Table, Th, Td, Tr } from '@/components/ui/Table';
import { StatusBadge, Badge } from '@/components/ui/Badge';
import { formatFullCurrency, formatDateShort } from '@/utils/format';

// ── HR & Staff ───────────────────────────────────────────────
export function HR() {
  const { create, records } = useBuildFlowData();
  const staffRows = records.staff ?? [];
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ first_name: '', last_name: '', employee_number: '', job_title: '', department: '', email: '', phone: '', hire_date: '' });
  const filtered = staffRows.filter((s) => [s.first_name, s.last_name, s.job_title, s.department, s.employee_number].some((value) => String(value ?? '').toLowerCase().includes(search.toLowerCase())));
  const departments = Array.from(new Set(staffRows.map((s) => String(s.department ?? '')).filter(Boolean)));
  const active = staffRows.filter((s) => s.employment_status === 'active').length;
  const onLeave = staffRows.filter((s) => s.employment_status === 'on_leave').length;
  const saveStaff = async () => {
    if (!form.first_name.trim() || !form.last_name.trim()) { setError('Enter the staff member’s first and last name.'); return; }
    setSaving(true); setError('');
    try {
      await create('staff', { first_name: form.first_name.trim(), last_name: form.last_name.trim(), employee_number: form.employee_number.trim() || null, job_title: form.job_title.trim() || null, department: form.department.trim() || null, email: form.email.trim() || null, phone: form.phone.trim() || null, hire_date: form.hire_date || null, employment_status: 'active' });
      setForm({ first_name: '', last_name: '', employee_number: '', job_title: '', department: '', email: '', phone: '', hire_date: '' });
      setShowAdd(false);
    } catch (e) { setError(e instanceof Error ? e.message : 'Staff record could not be saved.'); }
    finally { setSaving(false); }
  };
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Staff" value={String(staffRows.length)} icon={<Users size={20} />} accent="blue" />
        <StatCard label="Departments" value={String(departments.length)} icon={<HardHat size={20} />} accent="green" />
        <StatCard label="Active" value={String(active)} icon={<CheckCircle2 size={20} />} accent="green" />
        <StatCard label="On Leave" value={String(onLeave)} icon={<AlertTriangle size={20} />} accent="amber" />
      </div>
      <Card>
        <CardHeader title="Staff Directory" subtitle={`${filtered.length} staff members`} action={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5"><Search size={14} className="text-gray-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search staff..." className="bg-transparent text-sm outline-none w-32 md:w-48" /></div>
            <button type="button" onClick={() => { setError(''); setShowAdd(true); }} className="flex items-center gap-1.5 bg-brand-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg"><Plus size={16} /> Add Staff</button>
          </div>
        } />
        {showAdd && <CardBody className="border-b border-gray-100">
          {error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {([['first_name','First name'],['last_name','Last name'],['employee_number','Employee number'],['job_title','Job title'],['department','Department'],['email','Email'],['phone','Phone']] as const).map(([key,label]) => <label key={key} className="text-sm text-gray-600">{label}<input value={form[key]} onChange={e=>setForm(current=>({...current,[key]:e.target.value}))} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2" /></label>)}
            <label className="text-sm text-gray-600">Hire date<input type="date" value={form.hire_date} onChange={e=>setForm(current=>({...current,hire_date:e.target.value}))} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2" /></label>
          </div>
          <div className="mt-3 flex gap-2"><button type="button" disabled={saving} onClick={()=>void saveStaff()} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white disabled:opacity-50">{saving?'Saving…':'Save staff member'}</button><button type="button" onClick={()=>setShowAdd(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button></div>
        </CardBody>}
        <CardBody className="p-0 overflow-x-auto">
          <Table><thead><tr><Th>Employee</Th><Th>Role</Th><Th>Department</Th><Th>Contact</Th><Th>Employee No.</Th><Th>Status</Th></tr></thead><tbody>
            {filtered.map((s) => <Tr key={s.id}><Td><p className="font-medium text-gray-700">{[s.first_name,s.last_name].filter(Boolean).join(' ')}</p><p className="text-xs text-gray-400">{s.id}</p></Td><Td className="text-gray-600">{String(s.job_title ?? '—')}</Td><Td><Badge variant="blue">{String(s.department ?? 'Unassigned')}</Badge></Td><Td><p className="text-xs text-gray-500">{String(s.phone ?? '—')}</p><p className="text-xs text-gray-400">{String(s.email ?? '')}</p></Td><Td className="text-xs text-gray-500">{String(s.employee_number ?? '—')}</Td><Td><StatusBadge status={String(s.employment_status === 'on_leave' ? 'On Leave' : s.employment_status ?? 'active')} /></Td></Tr>)}
          </tbody></Table>
          {!filtered.length && <p className="p-6 text-sm text-gray-500">{staffRows.length ? 'No staff match this search.' : 'No staff records yet. Add your first staff member to begin the directory.'}</p>}
        </CardBody>
      </Card>
    </div>
  );
}

// ── Workshop ─────────────────────────────────────────────────
export function Workshop() {
  const { create, update, records } = useBuildFlowData();
  const orders = records.work_orders ?? [];
  const projects = records.projects ?? [];
  const equipmentRows = records.equipment ?? [];
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', description: '', project_id: '', equipment_id: '', priority: 'medium', scheduled_date: '', estimated_cost: '' });
  const counts = { open: orders.filter(o=>o.status==='open').length, active: orders.filter(o=>o.status==='in_progress').length, complete: orders.filter(o=>o.status==='completed').length };
  const saveOrder = async () => {
    if (!form.title.trim()) { setError('Enter a work order title.'); return; }
    const cost = form.estimated_cost.trim() ? Number(form.estimated_cost) : null;
    if (cost !== null && (!Number.isFinite(cost) || cost < 0)) { setError('Enter a valid non-negative estimated cost.'); return; }
    setSaving(true); setError('');
    try {
      await create('work_orders', { title: form.title.trim(), description: form.description.trim() || null, project_id: form.project_id || null, equipment_id: form.equipment_id || null, priority: form.priority, scheduled_date: form.scheduled_date || null, estimated_cost: cost, status: 'open' });
      setForm({ title: '', description: '', project_id: '', equipment_id: '', priority: 'medium', scheduled_date: '', estimated_cost: '' }); setShowAdd(false);
    } catch (e) { setError(e instanceof Error ? e.message : 'Work order could not be saved.'); }
    finally { setSaving(false); }
  };
  const advanceOrder = async (order: BuildFlowRow) => {
    const next = order.status === 'open' ? 'in_progress' : order.status === 'in_progress' ? 'completed' : null;
    if (!next) return;
    setError('');
    try { await update('work_orders', order.id, { status: next, ...(next === 'completed' ? { completed_at: new Date().toISOString() } : {}) }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Work order status could not be updated.'); }
  };
  return <div className="space-y-6">
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatCard label="Total Work Orders" value={String(orders.length)} icon={<Wrench size={20}/>} accent="blue"/>
      <StatCard label="Open" value={String(counts.open)} icon={<AlertTriangle size={20}/>} accent="amber"/>
      <StatCard label="In Progress" value={String(counts.active)} icon={<HardHat size={20}/>} accent="blue"/>
      <StatCard label="Completed" value={String(counts.complete)} icon={<CheckCircle2 size={20}/>} accent="green"/>
    </div>
    <Card><CardHeader title="Work Orders" subtitle={`${orders.length} live orders`} action={<button type="button" onClick={()=>{setError('');setShowAdd(true);}} className="flex items-center gap-1.5 bg-brand-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-brand-700"><Plus size={16}/> New Order</button>}/>
      {showAdd && <CardBody className="border-b border-gray-100">
        {error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm text-gray-600">Title<input value={form.title} onChange={e=>setForm(v=>({...v,title:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
          <label className="text-sm text-gray-600">Project<select value={form.project_id} onChange={e=>setForm(v=>({...v,project_id:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="">General / unassigned</option>{projects.map(p=><option key={p.id} value={p.id}>{String(p.name)}</option>)}</select></label>
          <label className="text-sm text-gray-600">Equipment<select value={form.equipment_id} onChange={e=>setForm(v=>({...v,equipment_id:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="">Not linked</option>{equipmentRows.map(e=><option key={e.id} value={e.id}>{String(e.name)}</option>)}</select></label>
          <label className="text-sm text-gray-600">Priority<select value={form.priority} onChange={e=>setForm(v=>({...v,priority:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label>
          <label className="text-sm text-gray-600">Scheduled date<input type="date" value={form.scheduled_date} onChange={e=>setForm(v=>({...v,scheduled_date:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
          <label className="text-sm text-gray-600">Estimated cost<input type="number" min="0" step="0.01" value={form.estimated_cost} onChange={e=>setForm(v=>({...v,estimated_cost:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
          <label className="text-sm text-gray-600 sm:col-span-2 lg:col-span-3">Description<textarea value={form.description} onChange={e=>setForm(v=>({...v,description:e.target.value}))} rows={2} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        </div>
        <div className="mt-3 flex gap-2"><button type="button" disabled={saving} onClick={()=>void saveOrder()} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white disabled:opacity-50">{saving?'Saving…':'Save work order'}</button><button type="button" onClick={()=>setShowAdd(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button></div>
      </CardBody>}
      <CardBody className="p-0 overflow-x-auto"><Table><thead><tr><Th>Work order</Th><Th>Project</Th><Th>Equipment</Th><Th>Scheduled</Th><Th>Priority</Th><Th>Status</Th><Th>Action</Th></tr></thead><tbody>
        {orders.map(o=><Tr key={o.id}><Td><p className="font-medium text-gray-700">{String(o.title)}</p><p className="text-xs text-gray-400">{String(o.work_order_number ?? '')}</p></Td><Td className="text-xs text-gray-500">{String(projects.find(p=>p.id===o.project_id)?.name ?? 'General')}</Td><Td className="text-xs text-gray-500">{String(equipmentRows.find(e=>e.id===o.equipment_id)?.name ?? '—')}</Td><Td className="text-xs text-gray-500">{o.scheduled_date ? formatDateShort(String(o.scheduled_date)) : '—'}</Td><Td><StatusBadge status={String(o.priority ?? 'medium')}/></Td><Td><StatusBadge status={String(o.status ?? 'open')}/></Td><Td>{o.status !== 'completed' && o.status !== 'cancelled' ? <button type="button" onClick={()=>void advanceOrder(o)} className="text-xs font-medium text-brand-700 hover:underline">{o.status === 'open' ? 'Start' : 'Complete'}</button> : '—'}</Td></Tr>)}
      </tbody></Table>{!orders.length && <p className="p-6 text-sm text-gray-500">No work orders yet. Create one to track workshop and maintenance work.</p>}</CardBody>
    </Card>
  </div>;
}

// ── Equipment ────────────────────────────────────────────────
export function EquipmentPage() {
  const { create, records } = useBuildFlowData();
  const equipmentRows = records.equipment ?? [];
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ equipment_code: '', name: '', category: '', description: '', serial_number: '', purchase_date: '', purchase_cost: '' });
  const inUse = equipmentRows.filter(e => e.status === 'assigned').length;
  const available = equipmentRows.filter(e => e.status === 'available').length;
  const maintenance = equipmentRows.filter(e => e.status === 'maintenance').length;
  const saveEquipment = async () => {
    if (!form.equipment_code.trim() || !form.name.trim()) { setError('Enter an equipment code and name.'); return; }
    const cost = form.purchase_cost.trim() ? Number(form.purchase_cost) : null;
    if (cost !== null && (!Number.isFinite(cost) || cost < 0)) { setError('Enter a valid non-negative purchase cost.'); return; }
    setSaving(true); setError('');
    try {
      await create('equipment', { equipment_code: form.equipment_code.trim(), name: form.name.trim(), category: form.category.trim() || null, description: form.description.trim() || null, serial_number: form.serial_number.trim() || null, purchase_date: form.purchase_date || null, purchase_cost: cost, status: 'available' });
      setForm({ equipment_code: '', name: '', category: '', description: '', serial_number: '', purchase_date: '', purchase_cost: '' }); setShowAdd(false);
    } catch (e) { setError(e instanceof Error ? e.message : 'Equipment could not be saved.'); }
    finally { setSaving(false); }
  };
  return <div className="space-y-6">
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatCard label="Total Equipment" value={String(equipmentRows.length)} icon={<HardHat size={20}/>} accent="blue"/>
      <StatCard label="In Use" value={String(inUse)} icon={<HardHat size={20}/>} accent="green"/>
      <StatCard label="Available" value={String(available)} icon={<CheckCircle2 size={20}/>} accent="blue"/>
      <StatCard label="Under Maintenance" value={String(maintenance)} icon={<Wrench size={20}/>} accent="amber"/>
    </div>
    <Card><CardHeader title="Equipment Register" subtitle={`${equipmentRows.length} live items`} action={<button type="button" onClick={()=>{setError('');setShowAdd(true);}} className="flex items-center gap-1.5 bg-brand-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-brand-700"><Plus size={16}/> Add Equipment</button>}/>
      {showAdd && <CardBody className="border-b border-gray-100">
        {error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm text-gray-600">Equipment code<input value={form.equipment_code} onChange={e=>setForm(v=>({...v,equipment_code:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
          <label className="text-sm text-gray-600">Equipment name<input value={form.name} onChange={e=>setForm(v=>({...v,name:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
          <label className="text-sm text-gray-600">Category<input value={form.category} onChange={e=>setForm(v=>({...v,category:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
          <label className="text-sm text-gray-600">Serial number<input value={form.serial_number} onChange={e=>setForm(v=>({...v,serial_number:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
          <label className="text-sm text-gray-600">Purchase date<input type="date" value={form.purchase_date} onChange={e=>setForm(v=>({...v,purchase_date:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
          <label className="text-sm text-gray-600">Purchase cost<input type="number" min="0" step="0.01" value={form.purchase_cost} onChange={e=>setForm(v=>({...v,purchase_cost:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
          <label className="text-sm text-gray-600 sm:col-span-2 lg:col-span-3">Description<textarea value={form.description} onChange={e=>setForm(v=>({...v,description:e.target.value}))} rows={2} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        </div>
        <div className="mt-3 flex gap-2"><button type="button" disabled={saving} onClick={()=>void saveEquipment()} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white disabled:opacity-50">{saving?'Saving…':'Save equipment'}</button><button type="button" onClick={()=>setShowAdd(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button></div>
      </CardBody>}
      <CardBody className="p-0 overflow-x-auto"><Table><thead><tr><Th>Equipment</Th><Th>Code</Th><Th>Category</Th><Th>Serial no.</Th><Th>Purchase date</Th><Th>Purchase cost</Th><Th>Status</Th></tr></thead><tbody>
        {equipmentRows.map(e=><Tr key={e.id}><Td className="font-medium text-gray-700">{String(e.name)}</Td><Td className="text-xs text-gray-500">{String(e.equipment_code)}</Td><Td className="text-gray-500">{String(e.category ?? '—')}</Td><Td className="text-xs text-gray-500">{String(e.serial_number ?? '—')}</Td><Td className="text-xs text-gray-500">{e.purchase_date ? formatDateShort(String(e.purchase_date)) : '—'}</Td><Td className="text-gray-500">{e.purchase_cost == null ? '—' : formatFullCurrency(Number(e.purchase_cost))}</Td><Td><StatusBadge status={String(e.status === 'assigned' ? 'In Use' : e.status === 'maintenance' ? 'Under Maintenance' : e.status ?? 'available')}/></Td></Tr>)}
      </tbody></Table>{!equipmentRows.length && <p className="p-6 text-sm text-gray-500">No equipment registered yet. Add your first item to begin tracking company assets.</p>}</CardBody>
    </Card>
  </div>;
}

// ── Risk & Quality ───────────────────────────────────────────
export function RiskQuality() {
  const { create, update, records } = useBuildFlowData();
  const riskRows = records.risks ?? [];
  const issueRows = records.quality_issues ?? [];
  const projects = records.projects ?? [];
  const [tab, setTab] = useState<'risks' | 'issues' | 'safety'>('risks');
  const [showRisk, setShowRisk] = useState(false);
  const [showIssue, setShowIssue] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [riskForm, setRiskForm] = useState({ title: '', description: '', project_id: '', likelihood: 'medium', impact: 'medium', mitigation_plan: '', due_date: '' });
  const [issueForm, setIssueForm] = useState({ title: '', description: '', project_id: '', category: 'Snag', severity: 'medium', corrective_action: '', due_date: '' });
  const openRisks = riskRows.filter(r => r.status === 'open' || r.status === 'mitigating').length;
  const safetyItems = issueRows.filter(q => String(q.category ?? '').toLowerCase().includes('safety'));
  const projectName = (id: unknown) => String(projects.find(p=>p.id===id)?.name ?? 'Unassigned project');
  const saveRisk = async () => {
    if (!riskForm.title.trim()) { setError('Enter a risk title.'); return; }
    setSaving(true); setError('');
    try {
      await create('risks', { title: riskForm.title.trim(), description: riskForm.description.trim() || null, project_id: riskForm.project_id || null, likelihood: riskForm.likelihood, impact: riskForm.impact, mitigation_plan: riskForm.mitigation_plan.trim() || null, due_date: riskForm.due_date || null, status: 'open' });
      setRiskForm({ title: '', description: '', project_id: '', likelihood: 'medium', impact: 'medium', mitigation_plan: '', due_date: '' }); setShowRisk(false);
    } catch (e) { setError(e instanceof Error ? e.message : 'Risk could not be saved.'); }
    finally { setSaving(false); }
  };
  const saveIssue = async () => {
    if (!issueForm.title.trim()) { setError('Enter an issue or observation title.'); return; }
    setSaving(true); setError('');
    try {
      await create('quality_issues', { title: issueForm.title.trim(), description: issueForm.description.trim() || null, project_id: issueForm.project_id || null, category: issueForm.category, severity: issueForm.severity, corrective_action: issueForm.corrective_action.trim() || null, due_date: issueForm.due_date || null, status: 'open' });
      setIssueForm({ title: '', description: '', project_id: '', category: 'Snag', severity: 'medium', corrective_action: '', due_date: '' }); setShowIssue(false);
    } catch (e) { setError(e instanceof Error ? e.message : 'Issue could not be saved.'); }
    finally { setSaving(false); }
  };
  const advanceRisk = async (row: BuildFlowRow) => {
    const next = row.status === 'open' ? 'mitigating' : row.status === 'mitigating' ? 'closed' : null;
    if (!next) return;
    setError('');
    try { await update('risks', row.id, { status: next }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Risk status could not be updated.'); }
  };
  const advanceIssue = async (row: BuildFlowRow) => {
    const next = row.status === 'open' ? 'under_review' : row.status === 'under_review' ? 'resolved' : null;
    if (!next) return;
    setError('');
    try { await update('quality_issues', row.id, { status: next, ...(next === 'resolved' ? { resolved_at: new Date().toISOString() } : {}) }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Issue status could not be updated.'); }
  };
  return <div className="space-y-6">
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatCard label="Total Risks" value={String(riskRows.length)} icon={<ShieldAlert size={20}/>} accent="blue"/>
      <StatCard label="Open Risks" value={String(openRisks)} icon={<AlertTriangle size={20}/>} accent="red"/>
      <StatCard label="Quality Issues" value={String(issueRows.length)} icon={<Wrench size={20}/>} accent="amber"/>
      <StatCard label="Safety Observations" value={String(safetyItems.length)} icon={<ShieldAlert size={20}/>} accent="orange"/>
    </div>
    <div className="flex items-center gap-1 border-b border-gray-200">{[{key:'risks',label:'Risk Register'},{key:'issues',label:'Issues & Snags'},{key:'safety',label:'Safety Observations'}].map(t=><button key={t.key} type="button" onClick={()=>setTab(t.key as typeof tab)} className={`px-4 py-2 text-sm font-medium border-b-2 ${tab===t.key?'border-brand-500 text-brand-600':'border-transparent text-gray-400 hover:text-gray-600'}`}>{t.label}</button>)}</div>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {tab === 'risks' && <Card><CardHeader title="Risk Register" subtitle={`${riskRows.length} live risks`} action={<button type="button" onClick={()=>{setError('');setShowRisk(true);}} className="flex items-center gap-1.5 bg-brand-600 text-white text-sm px-3 py-1.5 rounded-lg"><Plus size={16}/> Add Risk</button>}/>
      {showRisk && <CardBody className="border-b border-gray-100"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm">Risk title<input value={riskForm.title} onChange={e=>setRiskForm(v=>({...v,title:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        <label className="text-sm">Project<select value={riskForm.project_id} onChange={e=>setRiskForm(v=>({...v,project_id:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="">Unassigned</option>{projects.map(p=><option key={p.id} value={p.id}>{String(p.name)}</option>)}</select></label>
        <label className="text-sm">Likelihood<select value={riskForm.likelihood} onChange={e=>setRiskForm(v=>({...v,likelihood:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
        <label className="text-sm">Impact<select value={riskForm.impact} onChange={e=>setRiskForm(v=>({...v,impact:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
        <label className="text-sm">Due date<input type="date" value={riskForm.due_date} onChange={e=>setRiskForm(v=>({...v,due_date:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        <label className="text-sm">Mitigation plan<input value={riskForm.mitigation_plan} onChange={e=>setRiskForm(v=>({...v,mitigation_plan:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        <label className="text-sm sm:col-span-2 lg:col-span-3">Description<textarea value={riskForm.description} onChange={e=>setRiskForm(v=>({...v,description:e.target.value}))} rows={2} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
      </div><div className="mt-3 flex gap-2"><button type="button" disabled={saving} onClick={()=>void saveRisk()} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">{saving?'Saving…':'Save risk'}</button><button type="button" onClick={()=>setShowRisk(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button></div></CardBody>}
      <CardBody className="p-0 overflow-x-auto"><Table><thead><tr><Th>Risk</Th><Th>Project</Th><Th>Likelihood</Th><Th>Impact</Th><Th>Due date</Th><Th>Status</Th><Th>Mitigation</Th><Th>Action</Th></tr></thead><tbody>
        {riskRows.map(r=><Tr key={r.id}><Td className="font-medium text-gray-700">{String(r.title)}</Td><Td className="text-xs text-gray-500">{projectName(r.project_id)}</Td><Td><StatusBadge status={String(r.likelihood ?? 'medium')}/></Td><Td><StatusBadge status={String(r.impact ?? 'medium')}/></Td><Td className="text-xs text-gray-500">{r.due_date ? formatDateShort(String(r.due_date)) : '—'}</Td><Td><StatusBadge status={String(r.status ?? 'open')}/></Td><Td className="text-xs text-gray-500">{String(r.mitigation_plan ?? '—')}</Td><Td>{r.status !== 'closed' && r.status !== 'accepted' ? <button type="button" onClick={()=>void advanceRisk(r)} className="text-xs font-medium text-brand-700 hover:underline">{r.status==='open'?'Mitigate':'Close'}</button> : '—'}</Td></Tr>)}
      </tbody></Table>{!riskRows.length && <p className="p-6 text-sm text-gray-500">No risks recorded. Add a risk to start the register.</p>}</CardBody>
    </Card>}
    {(tab === 'issues' || tab === 'safety') && <Card><CardHeader title={tab==='safety'?'Safety Observations':'Issues, Snags & Defects'} subtitle={`${(tab==='safety'?safetyItems:issueRows.filter(q=>!String(q.category??'').toLowerCase().includes('safety'))).length} live records`} action={<button type="button" onClick={()=>{setIssueForm(v=>({...v,category:tab==='safety'?'Safety Observation':'Snag'}));setError('');setShowIssue(true);}} className="flex items-center gap-1.5 bg-brand-600 text-white text-sm px-3 py-1.5 rounded-lg"><Plus size={16}/> {tab==='safety'?'Add Observation':'Add Issue'}</button>}/>
      {showIssue && <CardBody className="border-b border-gray-100"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm">Title<input value={issueForm.title} onChange={e=>setIssueForm(v=>({...v,title:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        <label className="text-sm">Type<select value={issueForm.category} onChange={e=>setIssueForm(v=>({...v,category:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"><option>Snag</option><option>Defect</option><option>Safety Observation</option><option>Quality Issue</option></select></label>
        <label className="text-sm">Project<select value={issueForm.project_id} onChange={e=>setIssueForm(v=>({...v,project_id:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="">Unassigned</option>{projects.map(p=><option key={p.id} value={p.id}>{String(p.name)}</option>)}</select></label>
        <label className="text-sm">Severity<select value={issueForm.severity} onChange={e=>setIssueForm(v=>({...v,severity:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></select></label>
        <label className="text-sm">Due date<input type="date" value={issueForm.due_date} onChange={e=>setIssueForm(v=>({...v,due_date:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        <label className="text-sm">Corrective action<input value={issueForm.corrective_action} onChange={e=>setIssueForm(v=>({...v,corrective_action:e.target.value}))} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        <label className="text-sm sm:col-span-2 lg:col-span-3">Description<textarea value={issueForm.description} onChange={e=>setIssueForm(v=>({...v,description:e.target.value}))} rows={2} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
      </div><div className="mt-3 flex gap-2"><button type="button" disabled={saving} onClick={()=>void saveIssue()} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">{saving?'Saving…':'Save record'}</button><button type="button" onClick={()=>setShowIssue(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button></div></CardBody>}
      <CardBody className="p-0 overflow-x-auto"><Table><thead><tr><Th>Type</Th><Th>Description</Th><Th>Project</Th><Th>Severity</Th><Th>Due date</Th><Th>Status</Th><Th>Corrective action</Th><Th>Action</Th></tr></thead><tbody>
        {(tab==='safety'?safetyItems:issueRows.filter(q=>!String(q.category??'').toLowerCase().includes('safety'))).map(q=><Tr key={q.id}><Td><Badge variant={String(q.category??'').toLowerCase().includes('safety')?'red':'amber'}>{String(q.category ?? 'Issue')}</Badge></Td><Td className="font-medium text-gray-700">{String(q.title)}</Td><Td className="text-xs text-gray-500">{projectName(q.project_id)}</Td><Td><StatusBadge status={String(q.severity ?? 'medium')}/></Td><Td className="text-xs text-gray-500">{q.due_date ? formatDateShort(String(q.due_date)) : '—'}</Td><Td><StatusBadge status={String(q.status ?? 'open')}/></Td><Td className="text-xs text-gray-500">{String(q.corrective_action ?? '—')}</Td><Td>{q.status !== 'resolved' && q.status !== 'closed' ? <button type="button" onClick={()=>void advanceIssue(q)} className="text-xs font-medium text-brand-700 hover:underline">{q.status==='open'?'Review':'Resolve'}</button> : '—'}</Td></Tr>)}
      </tbody></Table>{!(tab==='safety'?safetyItems:issueRows.filter(q=>!String(q.category??'').toLowerCase().includes('safety'))).length && <p className="p-6 text-sm text-gray-500">No records yet. Add one to start tracking.</p>}</CardBody>
    </Card>}
  </div>;
}

// ── Reports ───────────────────────────────────────────────────
export function Reports() {
  const { records } = useBuildFlowData();
  const projects = records.projects ?? [];
  const invoices = records.invoices ?? [];
  const payments = records.payments ?? [];
  const risks = records.risks ?? [];
  const qualityIssues = records.quality_issues ?? [];
  const purchaseOrders = records.purchase_orders ?? [];
  const staff = records.staff ?? [];
  const equipment = records.equipment ?? [];
  const clients = records.clients ?? [];
  const siteDiaries = records.site_diaries ?? [];
  const tasks = records.tasks ?? [];

  const currency = (value: unknown) => new Intl.NumberFormat('en-ZW', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(value ?? 0));
  const projectName = (id: unknown) => String(projects.find(p => p.id === id)?.name ?? 'Unassigned');
  const openRisks = risks.filter(r => !['closed','accepted'].includes(String(r.status)));
  const openIssues = qualityIssues.filter(q => !['resolved','closed'].includes(String(q.status)));
  const outstanding = invoices.filter(i => !['paid','cancelled','draft'].includes(String(i.status))).reduce((sum,i)=>sum+Math.max(0,Number(i.total_amount??0)-(payments.filter(p=>p.invoice_id===i.id&&p.status==='received').reduce((v,p)=>v+Number(p.amount??0),0))),0);
  const received = payments.filter(p=>p.status==='received').reduce((sum,p)=>sum+Number(p.amount??0),0);
  const committed = purchaseOrders.filter(p=>!['cancelled','rejected'].includes(String(p.status))).reduce((sum,p)=>sum+Number(p.total_amount??p.total_cost??0),0);
  const activeProjects = projects.filter(p=>!['completed','cancelled'].includes(String(p.status)));
  const reportRows: { key:string; name:string; description:string; type:string; summary:string; rows:Record<string,unknown>[] }[] = [
    { key:'projects', name:'Project Portfolio', description:'Live project status, progress, contract value and deadlines.', type:'Projects', summary:`${activeProjects.length} active · ${projects.length} total`, rows:projects.map(p=>({project:String(p.name??''),status:String(p.status??''),progress_percent:Number(p.progress_percent??0),health_status:String(p.health_status??''),contract_value:Number(p.contract_value??0),start_date:String(p.start_date??''),end_date:String(p.end_date??'')})) },
    { key:'finance', name:'Financial Position', description:'Invoices, receipts, outstanding balances and recorded expenses.', type:'Finance', summary:`${currency(received)} received · ${currency(outstanding)} outstanding`, rows:invoices.map(i=>({invoice_number:String(i.invoice_number??i.id),project:projectName(i.project_id),status:String(i.status??''),total_amount:Number(i.total_amount??0),received_amount:payments.filter(p=>p.invoice_id===i.id&&p.status==='received').reduce((v,p)=>v+Number(p.amount??0),0),due_date:String(i.due_date??'')})) },
    { key:'risks', name:'Risk, Quality & Safety', description:'Open risks, quality issues and safety observations.', type:'Risk & Quality', summary:`${openRisks.length} open risks · ${openIssues.length} open issues`, rows:[...risks.map(r=>({record_type:'risk',title:String(r.title??''),project:projectName(r.project_id),status:String(r.status??''),likelihood:String(r.likelihood??''),impact:String(r.impact??''),due_date:String(r.due_date??'')})),...qualityIssues.map(q=>({record_type:'quality_or_safety',title:String(q.title??''),project:projectName(q.project_id),status:String(q.status??''),severity:String(q.severity??''),category:String(q.category??''),due_date:String(q.due_date??'')}))] },
    { key:'procurement', name:'Procurement Commitments', description:'Purchase orders, supplier references, project links and order status.', type:'Procurement', summary:`${purchaseOrders.length} orders · ${currency(committed)} committed`, rows:purchaseOrders.map(p=>({order_number:String(p.po_number??p.order_number??p.id),supplier_id:String(p.supplier_id??''),project:projectName(p.project_id),status:String(p.status??''),total_amount:Number(p.total_amount??p.total_cost??0),order_date:String(p.order_date??p.created_at??'')})) },
    { key:'resources', name:'People & Equipment', description:'Current staff and equipment registers.', type:'Resources', summary:`${staff.length} staff · ${equipment.length} equipment items`, rows:[...staff.map(s=>({record_type:'staff',name:[s.first_name,s.last_name].filter(Boolean).join(' '),role:String(s.job_title??''),department:String(s.department??''),status:String(s.employment_status??'')})),...equipment.map(e=>({record_type:'equipment',name:String(e.name??''),code:String(e.equipment_code??''),category:String(e.category??''),status:String(e.status??'')}))] },
    { key:'clients', name:'Client & Site Activity', description:'Client accounts, site diary entries and task delivery status.', type:'Clients & Operations', summary:`${clients.length} clients · ${siteDiaries.length} diary entries · ${tasks.length} tasks`, rows:[...clients.map(c=>({record_type:'client',name:String(c.name??''),status:String(c.status??''),email:String(c.email??''),phone:String(c.phone??'')})),...siteDiaries.map(d=>({record_type:'site_diary',project:projectName(d.project_id),diary_date:String(d.diary_date??''),work_performed:String(d.work_performed??''),labour_count:Number(d.labour_count??0)})),...tasks.map(t=>({record_type:'task',title:String(t.title??''),project:projectName(t.project_id),status:String(t.status??''),due_date:String(t.due_date??'')}))] },
  ];
  const exportReport = (name:string, rows:Record<string,unknown>[]) => {
    if (!rows.length) return;
    const columns = Array.from(new Set(rows.flatMap(row=>Object.keys(row))));
    const quote = (value:unknown) => `"${String(value??'').replace(/"/g,'""')}"`;
    const csv = [columns.map(quote).join(','),...rows.map(row=>columns.map(column=>quote(row[column])).join(','))].join('\r\n');
    const blob = new Blob([csv],{type:'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href=url; link.download=`buildflow-${name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  };
  return <div className="space-y-6">
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatCard label="Active Projects" value={String(activeProjects.length)} icon={<HardHat size={20}/>} accent="blue"/>
      <StatCard label="Cash Received" value={currency(received)} icon={<CheckCircle2 size={20}/>} accent="green"/>
      <StatCard label="Open Risks" value={String(openRisks.length)} icon={<AlertTriangle size={20}/>} accent="amber"/>
      <StatCard label="Purchase Orders" value={String(purchaseOrders.length)} icon={<FileBarChart size={20}/>} accent="blue"/>
    </div>
    <Card><CardHeader title="Live Management Reports" subtitle="Generated from your organisation's current BuildFlow records. Export any report as CSV."/>
      <CardBody><div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {reportRows.map(r=><div key={r.key} className="border border-gray-200 rounded-xl p-4 flex flex-col">
          <div className="flex items-start justify-between gap-2"><div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><FileBarChart size={20}/></div><Badge variant="gray">{r.type}</Badge></div>
          <h3 className="mt-3 text-sm font-semibold text-gray-800">{r.name}</h3>
          <p className="text-xs text-gray-500 mt-1">{r.description}</p>
          <p className="text-sm font-medium text-gray-700 mt-3">{r.summary}</p>
          <div className="mt-auto pt-4"><button type="button" disabled={!r.rows.length} onClick={()=>exportReport(r.key,r.rows)} className="w-full rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40">Export CSV ({r.rows.length})</button></div>
        </div>)}
      </div></CardBody>
    </Card>
    <p className="text-xs text-gray-400">Reports reflect records currently available to your signed-in organisation account. They are operational summaries, not audited financial statements.</p>
  </div>;
}
