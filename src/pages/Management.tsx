import { useState } from 'react';
import { useBuildFlowData } from '@/context/BuildFlowDataContext';
import { Search, Plus, Wrench, HardHat, Users, ShieldAlert, FileBarChart, Star, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader, CardBody, StatCard } from '@/components/ui/Card';
import { Table, Th, Td, Tr } from '@/components/ui/Table';
import { StatusBadge, Badge, HealthBadge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { risks, qualityIssues } from '@/data/mockData';
import { formatFullCurrency, formatDate, formatDateShort } from '@/utils/format';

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
            {filtered.map((s) => <Tr key={s.id}><Td><p className="font-medium text-gray-700">{[s.first_name,s.last_name].filter(Boolean).join(' ')}</p><p className="text-xs text-gray-400">{s.id}</p></Td><Td className="text-gray-600">{String(s.job_title ?? '—')}</Td><Td><Badge variant="blue">{String(s.department ?? 'Unassigned')}</Badge></Td><Td><p className="text-xs text-gray-500">{String(s.phone ?? '—')}</p><p className="text-xs text-gray-400">{String(s.email ?? '')}</p></Td><Td className="text-xs text-gray-500">{String(s.employee_number ?? '—')}</Td><Td><StatusBadge status={s.employment_status === 'on_leave' ? 'On Leave' : s.employment_status ?? 'active'} /></Td></Tr>)}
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
  const advanceOrder = async (order: any) => {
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
        {orders.map(o=><Tr key={o.id}><Td><p className="font-medium text-gray-700">{String(o.title)}</p><p className="text-xs text-gray-400">{String(o.work_order_number ?? '')}</p></Td><Td className="text-xs text-gray-500">{String(projects.find(p=>p.id===o.project_id)?.name ?? 'General')}</Td><Td className="text-xs text-gray-500">{String(equipmentRows.find(e=>e.id===o.equipment_id)?.name ?? '—')}</Td><Td className="text-xs text-gray-500">{o.scheduled_date ? formatDateShort(String(o.scheduled_date)) : '—'}</Td><Td><StatusBadge status={o.priority ?? 'medium'}/></Td><Td><StatusBadge status={o.status ?? 'open'}/></Td><Td>{o.status !== 'completed' && o.status !== 'cancelled' ? <button type="button" onClick={()=>void advanceOrder(o)} className="text-xs font-medium text-brand-700 hover:underline">{o.status === 'open' ? 'Start' : 'Complete'}</button> : '—'}</Td></Tr>)}
      </tbody></Table>{!orders.length && <p className="p-6 text-sm text-gray-500">No work orders yet. Create one to track workshop and maintenance work.</p>}</CardBody>
    </Card>
  </div>;
}

// ── Equipment ────────────────────────────────────────────────
export function EquipmentPage() {
  const { create, records } = useBuildFlowData();
  const equipmentRows = records.equipment ?? [];
  const projects = records.projects ?? [];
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
        {equipmentRows.map(e=><Tr key={e.id}><Td className="font-medium text-gray-700">{String(e.name)}</Td><Td className="text-xs text-gray-500">{String(e.equipment_code)}</Td><Td className="text-gray-500">{String(e.category ?? '—')}</Td><Td className="text-xs text-gray-500">{String(e.serial_number ?? '—')}</Td><Td className="text-xs text-gray-500">{e.purchase_date ? formatDateShort(String(e.purchase_date)) : '—'}</Td><Td className="text-gray-500">{e.purchase_cost == null ? '—' : formatFullCurrency(Number(e.purchase_cost))}</Td><Td><StatusBadge status={e.status === 'assigned' ? 'In Use' : e.status === 'maintenance' ? 'Under Maintenance' : e.status ?? 'available'}/></Td></Tr>)}
      </tbody></Table>{!equipmentRows.length && <p className="p-6 text-sm text-gray-500">No equipment registered yet. Add your first item to begin tracking company assets.</p>}</CardBody>
    </Card>
  </div>;
}

// ── Risk & Quality ───────────────────────────────────────────
export function RiskQuality() {
  const [tab, setTab] = useState<'risks' | 'issues' | 'safety'>('risks');

  const openRisks = risks.filter((r) => r.status === 'Open').length;
  const openIssues = qualityIssues.filter((q) => q.status === 'Open' || q.status === 'In Progress').length;
  const safetyItems = qualityIssues.filter((q) => q.type === 'Safety Observation');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Risks" value={String(risks.length)} icon={<ShieldAlert size={20} />} accent="blue" />
        <StatCard label="Open Risks" value={String(openRisks)} icon={<AlertTriangle size={20} />} accent="red" />
        <StatCard label="Quality Issues" value={String(qualityIssues.length)} icon={<Wrench size={20} />} accent="amber" />
        <StatCard label="Safety Obs." value={String(safetyItems.length)} icon={<ShieldAlert size={20} />} accent="orange" />
      </div>

      <div className="flex items-center gap-1 border-b border-gray-200">
        {[
          { key: 'risks', label: 'Risk Register' },
          { key: 'issues', label: 'Issues & Snags' },
          { key: 'safety', label: 'Safety Observations' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as any)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key ? 'border-brand-500 text-brand-600' : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'risks' && (
        <Card>
          <CardHeader title="Risk Register" subtitle={`${risks.length} risks`} />
          <CardBody className="p-0">
            <Table>
              <thead>
                <tr>
                  <Th>ID</Th>
                  <Th>Risk</Th>
                  <Th>Project</Th>
                  <Th>Probability</Th>
                  <Th>Impact</Th>
                  <Th>Owner</Th>
                  <Th>Status</Th>
                  <Th>Mitigation</Th>
                </tr>
              </thead>
              <tbody>
                {risks.map((r) => (
                  <Tr key={r.id}>
                    <Td className="font-mono text-xs text-gray-400">{r.id}</Td>
                    <Td className="font-medium text-gray-700">{r.risk}</Td>
                    <Td className="text-gray-500 text-xs">{r.project}</Td>
                    <Td><StatusBadge status={r.probability} /></Td>
                    <Td><StatusBadge status={r.impact} /></Td>
                    <Td className="text-gray-500">{r.owner}</Td>
                    <Td><StatusBadge status={r.status} /></Td>
                    <Td className="text-gray-500 text-xs">{r.mitigation}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </CardBody>
        </Card>
      )}

      {tab === 'issues' && (
        <Card>
          <CardHeader title="Issues, Snags & Defects" subtitle={`${qualityIssues.length} items`} />
          <CardBody className="p-0">
            <Table>
              <thead>
                <tr>
                  <Th>ID</Th>
                  <Th>Type</Th>
                  <Th>Description</Th>
                  <Th>Project</Th>
                  <Th>Location</Th>
                  <Th>Reported By</Th>
                  <Th>Date</Th>
                  <Th>Status</Th>
                  <Th>Action</Th>
                </tr>
              </thead>
              <tbody>
                {qualityIssues.map((q) => (
                  <Tr key={q.id}>
                    <Td className="font-mono text-xs text-gray-400">{q.id}</Td>
                    <Td><Badge variant={q.type === 'Safety Observation' ? 'red' : q.type === 'Defect' ? 'amber' : 'orange'}>{q.type}</Badge></Td>
                    <Td className="font-medium text-gray-700">{q.description}</Td>
                    <Td className="text-gray-500 text-xs">{q.project}</Td>
                    <Td className="text-gray-500 text-xs">{q.location}</Td>
                    <Td className="text-gray-500">{q.reportedBy}</Td>
                    <Td className="text-gray-500 text-xs">{formatDateShort(q.date)}</Td>
                    <Td><StatusBadge status={q.status} /></Td>
                    <Td className="text-gray-500 text-xs">{q.action}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </CardBody>
        </Card>
      )}

      {tab === 'safety' && (
        <div className="space-y-4">
          {safetyItems.map((s) => (
            <Card key={s.id} className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <ShieldAlert size={20} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold text-gray-700">{s.description}</p>
                    <StatusBadge status={s.status} />
                  </div>
                  <p className="text-xs text-gray-400">{s.project} · {s.location} · {s.reportedBy} · {formatDateShort(s.date)}</p>
                  <p className="text-sm text-gray-600 mt-2"><span className="font-medium">Corrective Action:</span> {s.action}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Reports ───────────────────────────────────────────────────
export function Reports() {
  const reports = [
    { name: 'Monthly Project Summary', desc: 'Overview of all active projects', date: '2026-09-01', type: 'Monthly' },
    { name: 'Financial Performance', desc: 'Revenue, cost, and margin analysis', date: '2026-09-01', type: 'Financial' },
    { name: 'Risk & Safety Report', desc: 'Open risks and safety observations', date: '2026-08-28', type: 'Safety' },
    { name: 'Procurement Summary', desc: 'Purchase orders and supplier performance', date: '2026-08-25', type: 'Procurement' },
    { name: 'Resource Utilisation', desc: 'Staff and equipment allocation', date: '2026-08-20', type: 'Resources' },
    { name: 'Client Status Report', desc: 'Client accounts and outstanding balances', date: '2026-08-15', type: 'Client' },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Reports" subtitle="Generated reports and summaries" />
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reports.map((r) => (
              <div key={r.name} className="border border-gray-200 rounded-xl p-4 hover:shadow-card-hover hover:border-gray-300 cursor-pointer transition-all">
                <div className="flex items-start justify-between mb-2">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <FileBarChart size={20} />
                  </div>
                  <Badge variant="gray">{r.type}</Badge>
                </div>
                <h3 className="text-sm font-semibold text-gray-800">{r.name}</h3>
                <p className="text-xs text-gray-400 mt-1">{r.desc}</p>
                <p className="text-xs text-gray-400 mt-3">Generated: {formatDate(r.date)}</p>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
