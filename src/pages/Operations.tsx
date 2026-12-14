import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Check,
  X,
  ArrowRight,
} from 'lucide-react';
import { Card, CardHeader, CardBody, StatCard } from '@/components/ui/Card';
import { Table, Th, Td, Tr } from '@/components/ui/Table';
import { StatusBadge, Badge } from '@/components/ui/Badge';
import {
  calendarEvents,
  boqItems as mockBoqItems,
  type Task,
  type PurchaseRequest,
} from '@/data/mockData';
import { formatFullCurrency, formatDateShort } from '@/utils/format';
import { useBuildFlowData } from '@/context/BuildFlowDataContext';

// ── Tasks & Calendar ──────────────────────────────────────────
export function TasksCalendar() {
  const { create, update, records } = useBuildFlowData();
  const projectById = useMemo(() => new Map((records.projects ?? []).map((row) => [row.id, row])), [records.projects]);
  const staffById = useMemo(() => new Map((records.staff ?? []).map((row) => [row.id, row])), [records.staff]);
  const liveTasks = useMemo<Task[]>(() => (records.tasks ?? []).map((row) => {
    const assignee = row.assigned_to ? staffById.get(String(row.assigned_to)) : undefined;
    const assigneeName = assignee ? [assignee.first_name, assignee.last_name].filter(Boolean).join(' ').trim() : '';
    return {
      id: row.id,
      title: String(row.title ?? ''),
      project: String(projectById.get(String(row.project_id))?.name ?? 'Unassigned project'),
      assignee: assigneeName || (row.assigned_to ? 'Assigned user' : 'Unassigned'),
      dueDate: String(row.due_date ?? ''),
      priority: row.priority === 'high' || row.priority === 'urgent' ? 'High' : row.priority === 'low' ? 'Low' : 'Medium',
      status: row.status === 'completed' ? 'Done' : row.status === 'in_progress' ? 'In Progress' : row.status === 'blocked' ? 'Review' : 'To Do',
    } as Task;
  }), [records.tasks, projectById, staffById]);
  const liveCalendarEvents = useMemo(() => (records.calendar_events ?? []).map((row) => ({ id: row.id, title: String(row.title ?? ''), date: String(row.start_at ?? '').slice(0, 10), time: String(row.start_at ?? '').slice(11, 16), type: row.event_type === 'inspection' ? 'inspection' : row.event_type === 'deadline' ? 'deadline' : row.event_type === 'client-meeting' ? 'client-meeting' : row.event_type === 'site-meeting' ? 'site-meeting' : 'project-meeting', project: String(projectById.get(String(row.project_id))?.name ?? 'General') } as (typeof calendarEvents)[number])), [records.calendar_events, projectById]);
  const [tab, setTab] = useState<'tasks' | 'calendar'>('tasks');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [taskItems, setTaskItems] = useState(liveTasks);
  useEffect(() => { setTaskItems(liveTasks); }, [liveTasks]);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskProjectId, setTaskProjectId] = useState('');
  const [taskAssigneeId, setTaskAssigneeId] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskPriority, setTaskPriority] = useState<Task['priority']>('Medium');
  const [taskError, setTaskError] = useState('');
  const [taskSaving, setTaskSaving] = useState(false);
  const [taskActionError, setTaskActionError] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventStart, setEventStart] = useState('');
  const [eventEnd, setEventEnd] = useState('');
  const [eventProject, setEventProject] = useState('');
  const [eventType, setEventType] = useState('project-meeting');
  const [eventError, setEventError] = useState('');
  const [eventSaving, setEventSaving] = useState(false);
  const createCalendarEvent = async () => {
    if (!eventTitle.trim() || !eventStart) { setEventError('Enter an event title and start date/time.'); return; }
    setEventSaving(true); setEventError('');
    try {
      await create('calendar_events', { title: eventTitle.trim(), start_at: new Date(eventStart).toISOString(), end_at: eventEnd ? new Date(eventEnd).toISOString() : null, project_id: eventProject || null, event_type: eventType });
      setEventTitle(''); setEventStart(''); setEventEnd(''); setEventProject(''); setShowEventModal(false);
    } catch (error) { setEventError(error instanceof Error ? error.message : 'Calendar event could not be saved.'); }
    finally { setEventSaving(false); }
  };

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const overdueTasks = taskItems.filter((task) => task.status !== 'Done' && Boolean(task.dueDate) && task.dueDate < todayKey);
  const filteredTasks = statusFilter === 'All'
    ? taskItems
    : statusFilter === 'Overdue'
      ? overdueTasks
      : taskItems.filter((task) => task.status === statusFilter);

  const taskStatuses = ['All', 'To Do', 'In Progress', 'Review', 'Done', 'Overdue'];

  const overdueCount = overdueTasks.length;
  const inProgressCount = taskItems.filter((t) => t.status === 'In Progress').length;
  const doneCount = taskItems.filter((t) => t.status === 'Done').length;

  const createTask = async () => {
    const title = taskTitle.trim();
    const linkedProject = (records.projects ?? []).find((project) => project.id === taskProjectId);
    const linkedStaff = taskAssigneeId
      ? (records.staff ?? []).find((member) => member.id === taskAssigneeId)
      : undefined;

    if (!title) {
      setTaskError('Enter a task title.');
      return;
    }
    if (!linkedProject) {
      setTaskError('Select a valid project from your organisation.');
      return;
    }
    if (taskAssigneeId && !linkedStaff) {
      setTaskError('The selected assignee is no longer available. Refresh the page and try again.');
      return;
    }

    const dueDate = taskDueDate || (() => {
      const today = new Date();
      return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    })();
    setTaskSaving(true);
    setTaskError('');
    try {
      const saved = await create('tasks', {
        title,
        project_id: linkedProject.id,
        assigned_to: linkedStaff?.id ?? null,
        status: 'todo',
        priority: taskPriority.toLowerCase(),
        due_date: dueDate,
      });
      const newTask: Task = {
        id: saved.id,
        title,
        project: String(linkedProject.name),
        assignee: linkedStaff ? `${linkedStaff.first_name ?? ''} ${linkedStaff.last_name ?? ''}`.trim() || 'Assigned user' : 'Unassigned',
        dueDate,
        priority: taskPriority,
        status: 'To Do',
      };
      setTaskItems((current) => [newTask, ...current]);
      setTaskTitle('');
      setTaskProjectId('');
      setTaskAssigneeId('');
      setTaskDueDate('');
      setTaskPriority('Medium');
      setShowTaskModal(false);
    } catch (error) {
      setTaskError(error instanceof Error ? error.message : 'Unable to save this task. Please try again.');
    } finally {
      setTaskSaving(false);
    }
  };

  const advanceTask = async (id: string) => {
    const stages: Task['status'][] = ['To Do', 'In Progress', 'Review', 'Done'];
    const selectedTask = taskItems.find((task) => task.id === id);
    if (!selectedTask) return;
    const currentIndex = stages.indexOf(selectedTask.status);
    if (currentIndex < 0 || currentIndex >= stages.length - 1) return;
    const next = stages[currentIndex + 1];
    setTaskActionError('');
    try {
      if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) throw new Error('This task is not linked to a saved database record. Refresh the task list before editing.');
      await update('tasks', id, { status: next === 'Done' ? 'completed' : next === 'Review' ? 'blocked' : next.toLowerCase().replace(' ', '_') });
      setTaskItems(current => current.map(task => task.id === id ? { ...task, status: next } : task));
    } catch (error) {
      setTaskActionError(error instanceof Error ? error.message : 'Task status could not be updated.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Tasks"
          value={String(taskItems.length)}
          icon={<Check size={20} />}
          accent="blue"
        />
        <StatCard
          label="In Progress"
          value={String(inProgressCount)}
          icon={<ArrowRight size={20} />}
          accent="orange"
        />
        <StatCard
          label="Overdue"
          value={String(overdueCount)}
          icon={<AlertTriangle size={20} />}
          accent="red"
        />
        <StatCard
          label="Completed"
          value={String(doneCount)}
          icon={<Check size={20} />}
          accent="green"
        />
      </div>

      <div className="flex items-center gap-1 border-b border-gray-200">
        {['tasks', 'calendar'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t as 'tasks' | 'calendar')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${
              tab === t
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            {t === 'tasks' ? 'Tasks' : 'Calendar'}
          </button>
        ))}
      </div>

      {tab === 'tasks' ? (
        <>
        {taskActionError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{taskActionError}</p>}
        <Card>
          <CardHeader
            title="All Tasks"
            subtitle={`${filteredTasks.length} tasks`}
            action={
              <div className="flex items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white text-gray-600 outline-none"
                >
                  {taskStatuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => setShowTaskModal(true)}
                  className="flex items-center gap-1.5 bg-brand-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-brand-700 transition-colors"
                >
                  <Plus size={16} /> New Task
                </button>
              </div>
            }
          />

          <CardBody className="p-0">
            <Table>
              <thead>
                <tr>
                  <Th>Task</Th>
                  <Th>Project</Th>
                  <Th>Assignee</Th>
                  <Th>Due Date</Th>
                  <Th>Priority</Th>
                  <Th>Status</Th>
                  <Th>Action</Th>
                </tr>
              </thead>

              <tbody>
                {filteredTasks.map((t) => (
                  <Tr key={t.id}>
                    <Td className="font-medium text-gray-700">{t.title}</Td>
                    <Td className="text-gray-500 text-xs">{t.project}</Td>
                    <Td className="text-gray-500">{t.assignee}</Td>
                    <Td className="text-gray-500 text-xs">
                      {formatDateShort(t.dueDate)}
                    </Td>
                    <Td>
                      <StatusBadge status={t.priority} />
                    </Td>
                    <Td>
                      <StatusBadge status={t.status} />
                    </Td>
                    <Td>
                      {t.status !== 'Done' && t.status !== 'Overdue' ? (
                        <button
                          onClick={() => advanceTask(t.id)}
                          className="text-xs font-medium text-brand-600 hover:text-brand-700"
                        >
                          Advance
                        </button>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </CardBody>
        </Card>
        </>
      ) : (
        <CalendarView
          currentMonth={currentMonth}
          setCurrentMonth={setCurrentMonth}
          events={liveCalendarEvents}
          onAddEvent={() => setShowEventModal(true)}
        />
      )}

      {showEventModal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"><div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"><h3 className="text-lg font-semibold">Create calendar event</h3>{eventError && <p role="alert" className="mt-3 text-sm text-red-600">{eventError}</p>}<div className="mt-4 space-y-3"><input value={eventTitle} onChange={e=>setEventTitle(e.target.value)} placeholder="Event title" className="w-full rounded-lg border px-3 py-2 text-sm"/><label className="block text-sm">Start date/time<input type="datetime-local" value={eventStart} onChange={e=>setEventStart(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label><label className="block text-sm">End date/time (optional)<input type="datetime-local" value={eventEnd} onChange={e=>setEventEnd(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label><label className="block text-sm">Project<select value={eventProject} onChange={e=>setEventProject(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="">Organisation-wide</option>{(records.projects ?? []).map(p=><option key={p.id} value={p.id}>{String(p.name)}</option>)}</select></label><label className="block text-sm">Event type<select value={eventType} onChange={e=>setEventType(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="project-meeting">Project meeting</option><option value="site-meeting">Site meeting</option><option value="inspection">Inspection</option><option value="deadline">Deadline</option><option value="client-meeting">Client meeting</option></select></label></div><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={()=>setShowEventModal(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button><button type="button" disabled={eventSaving} onClick={()=>void createCalendarEvent()} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">{eventSaving?'Saving…':'Save event'}</button></div></div></div>}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-gray-800">Create New Task</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Add a task to the project workflow
                </p>
              </div>

              <button
                onClick={() => setShowTaskModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {taskError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{taskError}</p>}
              <input
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Task title"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
              />

              <label className="block text-sm text-gray-600">
                Project
                <select
                  value={taskProjectId}
                  onChange={(e) => setTaskProjectId(e.target.value)}
                  className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
                  required
                >
                  <option value="">Select a project</option>
                  {(records.projects ?? []).map((project) => (
                    <option key={project.id} value={project.id}>{String(project.name)}</option>
                  ))}
                </select>
              </label>

              <label className="block text-sm text-gray-600">
                Assignee (optional)
                <select
                  value={taskAssigneeId}
                  onChange={(e) => setTaskAssigneeId(e.target.value)}
                  className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
                >
                  <option value="">Unassigned</option>
                  {(records.staff ?? []).map((member) => (
                    <option key={member.id} value={member.id}>
                      {`${member.first_name ?? ''} ${member.last_name ?? ''}`.trim() || 'Staff member'}
                    </option>
                  ))}
                </select>
              </label>

              <input
                type="date"
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
              />

              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as Task['priority'])}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
              <button
                onClick={() => setShowTaskModal(false)}
                className="px-4 py-2 text-sm text-gray-500"
              >
                Cancel
              </button>

              <button
                onClick={() => void createTask()}
                disabled={taskSaving || !taskTitle.trim() || !taskProjectId}
                className="px-4 py-2 text-sm font-medium bg-brand-600 text-white rounded-lg disabled:opacity-40"
              >
                {taskSaving ? 'Saving…' : 'Create Task'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CalendarView({
  currentMonth,
  setCurrentMonth,
  events,
  onAddEvent,
}: {
  currentMonth: Date;
  setCurrentMonth: (d: Date) => void;
  events: (typeof calendarEvents);
  onAddEvent: () => void;
}) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const days: (number | null)[] = [];

  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const dateStr = (d: number) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const eventsForDay = (d: number) =>
    events.filter((e) => e.date === dateStr(d));

  const eventTypeColors: Record<string, string> = {
    'project-meeting': 'bg-blue-50 text-blue-700 border-blue-200',
    'site-meeting': 'bg-teal-50 text-teal-700 border-teal-200',
    inspection: 'bg-amber-50 text-amber-700 border-amber-200',
    deadline: 'bg-red-50 text-red-700 border-red-200',
    'client-meeting': 'bg-purple-50 text-purple-700 border-purple-200',
  };

  return (
    <Card>
      <CardHeader
        title={monthName}
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
              className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50"
            >
              <ChevronLeft size={16} />
            </button>

            <button
              onClick={() => setCurrentMonth(new Date())}
              className="text-sm font-medium text-brand-600 px-3 py-1"
            >
              Today
            </button>

            <button type="button" onClick={onAddEvent} className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white">Add event</button>
            <button
              onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
              className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        }
      />

      <CardBody>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div
              key={d}
              className="text-center text-xs font-semibold text-gray-400 py-2"
            >
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((d, i) => {
            if (d === null)
              return <div key={i} className="min-h-20 rounded-lg" />;

            const dayEvents = eventsForDay(d);
            const today = new Date();
            const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

            return (
              <div
                key={i}
                className={`min-h-20 rounded-lg border p-1.5 ${
                  isToday
                    ? 'border-brand-300 bg-brand-50/30'
                    : 'border-gray-100'
                }`}
              >
                <p
                  className={`text-xs font-medium mb-1 ${
                    isToday ? 'text-brand-600' : 'text-gray-500'
                  }`}
                >
                  {d}
                </p>

                <div className="space-y-0.5">
                  {dayEvents.slice(0, 2).map((e) => (
                    <div
                      key={e.id}
                      className={`text-[10px] px-1.5 py-0.5 rounded border truncate ${
                        eventTypeColors[e.type] ||
                        'bg-gray-50 text-gray-600 border-gray-200'
                      }`}
                    >
                      {e.time} {e.title}
                    </div>
                  ))}

                  {dayEvents.length > 2 && (
                    <p className="text-[10px] text-gray-400 px-1">
                      +{dayEvents.length - 2} more
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-gray-100">
          {Object.entries(eventTypeColors).map(([type, cls]) => (
            <div key={type} className="flex items-center gap-1.5">
              <div className={`w-3 h-3 rounded border ${cls}`} />
              <span className="text-xs text-gray-500 capitalize">
                {type.replace('-', ' ')}
              </span>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

// ── BOQ & Estimates ───────────────────────────────────────────
export function BOQEstimates() {
  const { records, create, update, remove } = useBuildFlowData();
  const projectById = useMemo(() => new Map((records.projects ?? []).map((row) => [row.id, row])), [records.projects]);
  const liveBoqItems = useMemo(() => (records.boq_items ?? []).map((row) => ({ id: row.id, item: String(row.item_code ?? row.description ?? ''), description: String(row.description ?? ''), qty: Number(row.quantity ?? 1), unit: String(row.unit ?? ''), unitCost: Number(row.unit_rate ?? 0), category: String(row.category ?? 'Materials'), project: String(projectById.get(String(row.project_id))?.name ?? 'Unassigned project') } as (typeof mockBoqItems)[number])), [records.boq_items, projectById]);
  const [projectFilter, setProjectFilter] = useState('All');
  const [items, setItems] = useState(liveBoqItems);
  useEffect(() => { setItems(liveBoqItems); }, [liveBoqItems]);
  const [showBoqForm,setShowBoqForm]=useState(false); const [editingBoqId,setEditingBoqId]=useState<string|null>(null);
  const [boqProjectId,setBoqProjectId]=useState(''); const [boqItemCode,setBoqItemCode]=useState(''); const [boqDescription,setBoqDescription]=useState(''); const [boqQty,setBoqQty]=useState('1'); const [boqUnit,setBoqUnit]=useState('item'); const [boqRate,setBoqRate]=useState('0'); const [boqCategory,setBoqCategory]=useState('Materials'); const [boqError,setBoqError]=useState(''); const [boqSaving,setBoqSaving]=useState(false); const [boqActionError,setBoqActionError]=useState(''); const [boqRemovingId,setBoqRemovingId]=useState<string|null>(null);

  const projects = [
    'All',
    ...Array.from(new Set(items.map((b) => b.project))),
  ];

  const filtered =
    projectFilter === 'All'
      ? items
      : items.filter((i) => i.project === projectFilter);

  const subtotal = filtered.reduce((s, i) => s + i.qty * i.unitCost, 0);
  const contingency = subtotal * 0.05;
  const markup = subtotal * 0.15;
  const total = subtotal + contingency + markup;

  const categoryColors: Record<string, React.ComponentProps<typeof Badge>['variant']> = {
    Materials: 'blue',
    Labour: 'green',
    Equipment: 'orange',
    Subcontractors: 'purple',
  };

  const resetBoqForm=()=>{setShowBoqForm(false);setEditingBoqId(null);setBoqProjectId('');setBoqItemCode('');setBoqDescription('');setBoqQty('1');setBoqUnit('item');setBoqRate('0');setBoqCategory('Materials');setBoqError('');};
  const openNewBoqForm=()=>{setEditingBoqId(null);setBoqProjectId(projectFilter==='All'?'':String((records.projects??[]).find(p=>p.name===projectFilter)?.id??''));setBoqItemCode('');setBoqDescription('');setBoqQty('1');setBoqUnit('item');setBoqRate('0');setBoqCategory('Materials');setBoqError('');setShowBoqForm(true);};
  const openEditBoqForm=(item:typeof liveBoqItems[number])=>{const source=(records.boq_items??[]).find(row=>row.id===item.id);if(!source)return;setEditingBoqId(item.id);setBoqProjectId(String(source.project_id));setBoqItemCode(String(source.item_code??''));setBoqDescription(String(source.description??''));setBoqQty(String(source.quantity??1));setBoqUnit(String(source.unit??'item'));setBoqRate(String(source.unit_rate??0));setBoqCategory(String(source.category??'Materials'));setBoqError('');setShowBoqForm(true);};
  const saveBoqItem=async()=>{const qty=Number(boqQty),rate=Number(boqRate);if(!boqProjectId||!boqDescription.trim()||!Number.isFinite(qty)||qty<=0||!Number.isFinite(rate)||rate<0){setBoqError('Select a project, enter a description, a quantity greater than zero and a non-negative unit rate.');return;}setBoqSaving(true);setBoqError('');try{const values={project_id:boqProjectId,item_code:boqItemCode.trim()||null,description:boqDescription.trim(),quantity:qty,unit:boqUnit.trim()||null,unit_rate:rate,total_amount:qty*rate,category:boqCategory,status:'planned'};const saved=editingBoqId?await update('boq_items',editingBoqId,values):await create('boq_items',values);const projectName=String((records.projects??[]).find(p=>p.id===boqProjectId)?.name??'Project');const next={id:saved.id,item:String(saved.item_code??saved.description??''),description:String(saved.description??''),qty:Number(saved.quantity??1),unit:String(saved.unit??''),unitCost:Number(saved.unit_rate??0),category:String(saved.category??'Materials'),project:projectName} as typeof liveBoqItems[number];setItems(current=>editingBoqId?current.map(row=>row.id===editingBoqId?next:row):[...current,next]);resetBoqForm();}catch(error){setBoqError(error instanceof Error?error.message:'BOQ item could not be saved.');}finally{setBoqSaving(false);}};
  const removeItem=async(id:string)=>{if(boqRemovingId)return;if(!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)){setBoqActionError('This item is a sample or unsaved record and cannot be deleted.');return;}setBoqActionError('');setBoqRemovingId(id);try{await remove('boq_items',id);setItems(current=>current.filter(item=>item.id!==id));}catch(error){setBoqActionError(error instanceof Error?error.message:'BOQ item could not be removed.');}finally{setBoqRemovingId(null);}};

  return (
    <div className="space-y-6">
      {showBoqForm && <Card><CardHeader title={editingBoqId?'Edit BOQ line item':'Add BOQ line item'}/><CardBody><div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm">Project<select value={boqProjectId} onChange={e=>setBoqProjectId(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="">Select project</option>{(records.projects??[]).map(p=><option key={p.id} value={p.id}>{String(p.name)}</option>)}</select></label>
        <label className="text-sm">Item code<input value={boqItemCode} onChange={e=>setBoqItemCode(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        <label className="text-sm md:col-span-2">Description<input value={boqDescription} onChange={e=>setBoqDescription(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        <label className="text-sm">Quantity<input type="number" min="0.001" step="any" value={boqQty} onChange={e=>setBoqQty(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        <label className="text-sm">Unit<input value={boqUnit} onChange={e=>setBoqUnit(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        <label className="text-sm">Unit rate<input type="number" min="0" step="any" value={boqRate} onChange={e=>setBoqRate(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
        <label className="text-sm">Category<select value={boqCategory} onChange={e=>setBoqCategory(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2">{['Materials','Labour','Equipment','Subcontractors'].map(v=><option key={v}>{v}</option>)}</select></label>
      </div>{boqError&&<p role="alert" className="mt-3 text-sm text-red-600">{boqError}</p>}<div className="mt-4 flex gap-2"><button type="button" disabled={boqSaving} onClick={()=>void saveBoqItem()} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">{boqSaving?'Saving…':'Save BOQ item'}</button><button type="button" onClick={resetBoqForm} className="rounded-lg border px-4 py-2 text-sm">Cancel</button></div></CardBody></Card>}
      {boqActionError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{boqActionError}</p>}
      <Card>
        <CardHeader
          title="Bill of Quantities"
          subtitle={`${filtered.length} line items`}
          action={
            <div className="flex items-center gap-2">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white text-gray-600 outline-none"
              >
                {projects.map((p) => (
                  <option key={p} value={p}>
                    {p === 'All' ? 'All Projects' : p}
                  </option>
                ))}
              </select>

              <button
                onClick={openNewBoqForm}
                className="flex items-center gap-1.5 bg-brand-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-brand-700 transition-colors"
              >
                <Plus size={16} /> Add Item
              </button>
            </div>
          }
        />

        <CardBody className="p-0">
          <Table>
            <thead>
              <tr>
                <Th>Item</Th>
                <Th>Description</Th>
                <Th>Category</Th>
                <Th>Qty</Th>
                <Th>Unit</Th>
                <Th>Unit Cost</Th>
                <Th>Total</Th>
                <Th></Th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((i) => (
                <Tr key={i.id}>
                  <Td className="font-medium text-gray-700">{i.item}</Td>
                  <Td className="text-gray-500 text-xs">{i.description}</Td>
                  <Td>
                    <Badge variant={categoryColors[i.category] ?? 'gray'}>
                      {i.category}
                    </Badge>
                  </Td>
                  <Td className="text-gray-600">
                    {i.qty.toLocaleString()}
                  </Td>
                  <Td className="text-gray-500">{i.unit}</Td>
                  <Td className="text-gray-600">
                    {formatFullCurrency(i.unitCost)}
                  </Td>
                  <Td className="font-semibold text-gray-700">
                    {formatFullCurrency(i.qty * i.unitCost)}
                  </Td>
                  <Td><div className="flex gap-2"><button type="button" onClick={()=>openEditBoqForm(i)} className="text-xs text-brand-600">Edit</button><button type="button" disabled={boqRemovingId!==null} onClick={()=>void removeItem(i.id)} aria-label={`Delete BOQ item ${i.item}`} className="text-gray-300 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"><X size={14}/></button></div></Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </CardBody>

        <div className="border-t border-gray-100 px-5 py-4 bg-gray-50/50">
          <div className="ml-auto max-w-xs space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-semibold text-gray-700">
                {formatFullCurrency(subtotal)}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Contingency (5%)</span>
              <span className="font-semibold text-gray-700">
                {formatFullCurrency(contingency)}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Markup (15%)</span>
              <span className="font-semibold text-gray-700">
                {formatFullCurrency(markup)}
              </span>
            </div>

            <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
              <span className="font-bold text-gray-800">
                Estimated Project Value
              </span>
              <span className="font-bold text-brand-600">
                {formatFullCurrency(total)}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ── Procurement ──────────────────────────────────────────────
export function Procurement() {
  const { create, records } = useBuildFlowData();
  const projectById = useMemo(() => new Map((records.projects ?? []).map((row) => [row.id, row])), [records.projects]);
  const liveRequests = useMemo<PurchaseRequest[]>(() => (records.purchase_requests ?? []).map((row) => {
    const quantityLine = String(row.notes ?? '').split(/\r?\n/).find((line) => /^Quantity:/i.test(line));
    const quantityMatch = quantityLine?.match(/^Quantity:\s*([0-9]+(?:\.[0-9]+)?)\s*(.*)$/i);
    return {
      id: String(row.request_number ?? row.id),
      item: String(row.description ?? ''),
      project: String(projectById.get(String(row.project_id))?.name ?? 'Unassigned project'),
      qty: quantityMatch ? Number(quantityMatch[1]) : 1,
      unit: quantityMatch?.[2]?.trim() || 'item',
      estCost: Number(row.estimated_amount ?? 0),
      requestedBy: row.requested_by ? 'Account user' : '—',
      date: String(row.created_at ?? '').slice(0, 10),
      status: row.status === 'approved' ? 'Approved' : row.status === 'ordered' ? 'PO Issued' : row.status === 'fulfilled' ? 'Delivered' : row.status === 'rejected' ? 'Rejected' : row.status === 'cancelled' ? 'Cancelled' : 'Requested',
      supplier: 'Not assigned',
    } as PurchaseRequest;
  }), [records.purchase_requests, projectById]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [requests, setRequests] = useState(liveRequests);
  useEffect(() => { setRequests(liveRequests); }, [liveRequests]);
  const [showModal, setShowModal] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [requestSaving, setRequestSaving] = useState(false);

  const [item, setItem] = useState('');
  const [project, setProject] = useState('');
  const [qty, setQty] = useState('1');
  const [unit, setUnit] = useState('pcs');
  const [estCost, setEstCost] = useState('');

  const statuses = [
    'All',
    'Requested',
    'Approved',
    'PO Issued',
    'Delivered',
    'Rejected',
    'Cancelled',
  ];

  const filtered =
    statusFilter === 'All'
      ? requests
      : requests.filter((p) => p.status === statusFilter);

  const workflowSteps = [
    'Request',
    'Approval',
    'Purchase Order',
    'Supplier',
    'Delivery',
    'Inventory',
    'Project',
  ];

  const createRequest = async () => {
    if (requestSaving) return;
    const quantity = Number(qty);
    const estimatedCost = Number(estCost);
    const linkedProject = (records.projects ?? []).find((row) => row.id === project);
    if (!item.trim() || !linkedProject || !unit.trim() || !Number.isFinite(quantity) || quantity <= 0 || !estCost.trim() || !Number.isFinite(estimatedCost) || estimatedCost < 0) {
      setRequestError('Enter an item, select a project, provide a unit, use a quantity greater than zero and enter a valid non-negative estimated cost.');
      return;
    }
    setRequestError('');
    setRequestSaving(true);
    const today = new Date();
    const requiredDate = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
    try {
      const saved = await create('purchase_requests', { project_id: linkedProject.id, description: item.trim(), status: 'pending', estimated_amount: estimatedCost, required_date: requiredDate, notes: `Quantity: ${quantity} ${unit.trim()}` });
      const newRequest: PurchaseRequest = {
        id: String(saved.request_number ?? saved.id),
        item: String(saved.description ?? item.trim()),
        project: String(linkedProject.name),
        qty: quantity,
        unit: unit.trim(),
        estCost: estimatedCost,
        supplier: 'Pending',
        requestedBy: 'Team member',
        date: String(saved.created_at ?? requiredDate).slice(0, 10),
        status: 'Requested',
      };
      setRequests((current) => [newRequest, ...current]);
      setItem('');
      setProject('');
      setQty('1');
      setUnit('pcs');
      setEstCost('');
      setShowModal(false);
    } catch (error) {
      console.error('Unable to save purchase request:', error);
      setRequestError(error instanceof Error ? error.message : 'Unable to save this purchase request.');
    } finally {
      setRequestSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Procurement Workflow"
          subtitle="From request to project delivery"
        />

        <CardBody>
          <div className="flex items-center gap-1 overflow-x-auto">
            {workflowSteps.map((step, i) => (
              <div
                key={step}
                className="flex items-center gap-1 shrink-0"
              >
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 border border-gray-200">
                  <div className="w-6 h-6 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-xs font-bold">
                    {i + 1}
                  </div>

                  <span className="text-xs font-medium text-gray-600 whitespace-nowrap">
                    {step}
                  </span>
                </div>

                {i < workflowSteps.length - 1 && (
                  <ArrowRight size={14} className="text-gray-300" />
                )}
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Purchase Requests"
          subtitle={`${filtered.length} requests`}
          action={
            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white text-gray-600 outline-none"
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <button
                onClick={() => { setRequestError(''); setShowModal(true); }}
                className="flex items-center gap-1.5 bg-brand-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-brand-700 transition-colors"
              >
                <Plus size={16} /> New Request
              </button>
            </div>
          }
        />

        <CardBody className="p-0">
          <Table>
            <thead>
              <tr>
                <Th>ID</Th>
                <Th>Item</Th>
                <Th>Project</Th>
                <Th>Qty</Th>
                <Th>Est. Cost</Th>
                <Th>Supplier</Th>
                <Th>Requested By</Th>
                <Th>Date</Th>
                <Th>Status</Th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((p) => (
                <Tr key={p.id}>
                  <Td className="font-mono text-xs text-gray-400">
                    {p.id}
                  </Td>
                  <Td className="font-medium text-gray-700">
                    {p.item}
                  </Td>
                  <Td className="text-gray-500 text-xs">
                    {p.project}
                  </Td>
                  <Td className="text-gray-600">
                    {p.qty} {p.unit}
                  </Td>
                  <Td className="font-medium text-gray-700">
                    {formatFullCurrency(p.estCost)}
                  </Td>
                  <Td className="text-gray-500">{p.supplier}</Td>
                  <Td className="text-gray-500">{p.requestedBy}</Td>
                  <Td className="text-gray-500 text-xs">
                    {formatDateShort(p.date)}
                  </Td>
                  <Td>
                    <StatusBadge status={p.status} />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </CardBody>
      </Card>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-gray-800">
                  New Purchase Request
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Start a procurement workflow
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {requestError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{requestError}</p>}
              <input
                value={item}
                onChange={(e) => setItem(e.target.value)}
                placeholder="Item"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
              />

              <label className="block text-sm font-medium text-gray-700">Project
                <select value={project} onChange={(e) => setProject(e.target.value)} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none">
                  <option value="">Select project</option>
                  {(records.projects ?? []).map((row) => <option key={row.id} value={row.id}>{String(row.name)}</option>)}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min="0.001"
                  step="any"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  placeholder="Quantity"
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
                />

                <input
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="Unit"
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
                />
              </div>

              <input
                type="number"
                min="0"
                step="any"
                value={estCost}
                onChange={(e) => setEstCost(e.target.value)}
                placeholder="Estimated Cost"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm text-gray-500"
              >
                Cancel
              </button>

              <button
                onClick={createRequest}
                disabled={requestSaving}
                className="px-4 py-2 text-sm font-medium bg-brand-600 text-white rounded-lg disabled:opacity-40"
              >
                {requestSaving ? 'Saving…' : 'Create Request'}
              </button>
            </div>
          </div>
        </div>
            )}
    </div>
  );
}
export function Suppliers() {
  const { records, create, update } = useBuildFlowData();
  const rows = records.suppliers ?? [];
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const reset = () => { setName(''); setContact(''); setEmail(''); setPhone(''); setAddress(''); setPaymentTerms(''); setEditing(null); setShowForm(false); };
  const beginEdit = (row: typeof rows[number]) => { setEditing(row.id); setName(String(row.name ?? '')); setContact(String(row.contact_name ?? '')); setEmail(String(row.email ?? '')); setPhone(String(row.phone ?? '')); setAddress(String(row.address ?? '')); setPaymentTerms(String(row.payment_terms ?? '')); setShowForm(true); };
  const save = async () => {
    if (!name.trim()) return;
    setBusy(true); setError('');
    try {
      const values = { name: name.trim(), contact_name: contact.trim() || null, email: email.trim() || null, phone: phone.trim() || null, address: address.trim() || null, payment_terms: paymentTerms.trim() || null, status: 'active' };
      if (editing) await update('suppliers', editing, values); else await create('suppliers', values);
      reset();
    } catch (e) { setError(e instanceof Error ? e.message : 'Supplier could not be saved.'); }
    finally { setBusy(false); }
  };
  return <div className="space-y-6">
    <div className="flex items-start justify-between"><div><h1 className="text-2xl font-semibold text-gray-900">Suppliers</h1><p className="mt-1 text-sm text-gray-500">Manage supplier master data and procurement contacts.</p></div><button type="button" onClick={() => { reset(); setShowForm(true); }} className="flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white"><Plus size={15}/> Add supplier</button></div>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {showForm && <Card><CardHeader title={editing ? 'Edit supplier' : 'Add supplier'} /><CardBody><div className="grid gap-3 md:grid-cols-2">
      <label className="text-sm">Supplier name<input required value={name} onChange={e=>setName(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
      <label className="text-sm">Contact person<input value={contact} onChange={e=>setContact(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
      <label className="text-sm">Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
      <label className="text-sm">Phone<input value={phone} onChange={e=>setPhone(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
      <label className="text-sm">Address<input value={address} onChange={e=>setAddress(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
      <label className="text-sm">Payment terms<input value={paymentTerms} onChange={e=>setPaymentTerms(e.target.value)} placeholder="e.g. 30 days" className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
    </div><div className="mt-4 flex gap-2"><button type="button" disabled={busy || !name.trim()} onClick={()=>void save()} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white disabled:opacity-50">{busy?'Saving…':'Save supplier'}</button><button type="button" onClick={reset} className="rounded-lg border px-4 py-2 text-sm">Cancel</button></div></CardBody></Card>}
    <Card><CardHeader title="Supplier Directory" subtitle={rows.length + ' live supplier records'}/><CardBody><div className="overflow-x-auto"><Table><thead><tr><Th>Supplier</Th><Th>Contact</Th><Th>Status</Th><Th>Payment terms</Th><Th>Action</Th></tr></thead><tbody>{rows.map(row=><Tr key={row.id}><Td><div className="font-medium text-gray-900">{String(row.name)}</div><div className="text-xs text-gray-400">{String(row.address ?? '')}</div></Td><Td>{String(row.contact_name ?? '—')}<div className="text-xs text-gray-500">{String(row.email ?? row.phone ?? '')}</div></Td><Td><Badge>{String(row.status ?? 'active')}</Badge></Td><Td>{String(row.payment_terms ?? '—')}</Td><Td><button type="button" onClick={()=>beginEdit(row)} className="text-sm font-medium text-brand-600">Edit</button></Td></Tr>)}</tbody></Table>{!rows.length && <p className="p-6 text-sm text-gray-500">No suppliers registered yet. Add your first supplier.</p>}</div></CardBody></Card>
  </div>;
}

export function Inventory() {
  const { records, create, refresh } = useBuildFlowData();
  const rows = records.inventory_items ?? [];
  const projects = records.projects ?? [];
  const [showNew, setShowNew] = useState(false);
  const [showMovement, setShowMovement] = useState(false);
  const [movementType, setMovementType] = useState<'receipt' | 'issue'>('receipt');
  const [selectedItem, setSelectedItem] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [unit, setUnit] = useState('units');
  const [reorderLevel, setReorderLevel] = useState('0');
  const [itemUnitCost, setItemUnitCost] = useState('0');
  const [quantity, setQuantity] = useState('');
  const [unitCost, setUnitCost] = useState('0');
  const [projectId, setProjectId] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const addItem = async () => {
    const threshold = Number(reorderLevel);
    const cost = Number(itemUnitCost);
    if (!name.trim() || !unit.trim() || !Number.isFinite(threshold) || threshold < 0 || !Number.isFinite(cost) || cost < 0) {
      setError('Enter an item name, unit, and valid non-negative reorder level and unit cost.');
      return;
    }
    setBusy(true); setError('');
    try { const row = await create('inventory_items', { name: name.trim(), category: category.trim() || null, unit: unit.trim(), quantity_on_hand: 0, reorder_level: threshold, unit_cost: cost, status: 'active' }); setSelectedItem(row.id); setName(''); setCategory(''); setUnit('units'); setReorderLevel('0'); setItemUnitCost('0'); setShowNew(false); setNotice('Inventory item created. Record an opening receipt to add stock.'); }
    catch(e) { setError(e instanceof Error ? e.message : 'Inventory item could not be created.'); } finally { setBusy(false); }
  };
  const recordMovement = async () => {
    const qty = Number(quantity);
    if (!selectedItem || !Number.isFinite(qty) || qty <= 0) { setError('Select an item and enter a quantity greater than zero.'); return; }
    if (movementType === 'issue' && !projectId) { setError('Select the project receiving the stock issue.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const quantityDelta = movementType === 'issue' ? -qty : qty;
      const { error: rpcError } = await supabase.rpc('record_inventory_transaction', { p_inventory_item_id: selectedItem, p_quantity_delta: quantityDelta, p_unit_cost: Number(unitCost) || 0, p_notes: notes.trim() || null, p_project_id: projectId || null });
      if (rpcError) throw new Error(rpcError.message);
      await refresh(); setQuantity(''); setNotes(''); setProjectId(''); setMovementType('receipt'); setShowMovement(false);
      setNotice(movementType === 'issue' ? 'Stock issue recorded against the selected project. On-hand quantity and transaction history were updated atomically.' : 'Stock receipt recorded and on-hand quantity updated atomically.');
    } catch(e) { setError(e instanceof Error ? e.message : 'Stock movement could not be recorded.'); } finally { setBusy(false); }
  };
  return <div className="space-y-6">
    <div className="flex items-start justify-between"><div><h1 className="text-2xl font-semibold text-gray-900">Inventory</h1><p className="mt-1 text-sm text-gray-500">Manage stock items and record auditable stock receipts. Issues and returns require their own controlled project workflows.</p></div><div className="flex gap-2"><button type="button" onClick={()=>setShowNew(true)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm">Add item</button><button type="button" onClick={()=>setShowMovement(true)} disabled={!rows.length} className="flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm text-white disabled:opacity-50"><Plus size={15}/> Record receipt</button></div></div>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}{notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
    {showNew && <Card><CardHeader title="New inventory item"/><CardBody><div className="grid gap-3 md:grid-cols-3"><label className="text-sm">Item name<input value={name} onChange={e=>setName(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label><label className="text-sm">Category<input value={category} onChange={e=>setCategory(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label><label className="text-sm">Unit<input value={unit} onChange={e=>setUnit(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label><label className="text-sm">Reorder level<input type="number" min="0" step="any" value={reorderLevel} onChange={e=>setReorderLevel(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/><span className="mt-1 block text-xs text-gray-500">Warn when stock reaches this quantity.</span></label><label className="text-sm">Default unit cost<input type="number" min="0" step="any" value={itemUnitCost} onChange={e=>setItemUnitCost(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label></div><div className="mt-3 flex gap-2"><button type="button" disabled={busy || !name.trim()} onClick={()=>void addItem()} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">Save item</button><button type="button" onClick={()=>setShowNew(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button></div></CardBody></Card>}
    {showMovement && <Card><CardHeader title={movementType === "issue" ? "Issue stock to project" : "Record stock receipt"}/><CardBody><div className="grid gap-3 md:grid-cols-2"><label className="text-sm">Movement type<select value={movementType} onChange={e=>setMovementType(e.target.value as "receipt" | "issue")} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="receipt">Receipt into stock</option><option value="issue">Issue to project</option></select></label><label className="text-sm">Inventory item<select value={selectedItem} onChange={e=>setSelectedItem(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="">Select item</option>{rows.map(row=><option key={row.id} value={row.id}>{String(row.name)}</option>)}</select></label><label className="text-sm">{movementType === "issue" ? "Quantity issued" : "Quantity received"}<input type="number" min="0.001" step="any" value={quantity} onChange={e=>setQuantity(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label><label className="text-sm">Unit cost<input type="number" min="0" step="any" value={unitCost} onChange={e=>setUnitCost(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label><label className="text-sm">Project (optional)<select value={projectId} onChange={e=>setProjectId(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"><option value="">General stock</option>{projects.map(p=><option key={p.id} value={p.id}>{String(p.name)}</option>)}</select></label><label className="text-sm md:col-span-2">Reference / notes<input value={notes} onChange={e=>setNotes(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label></div><div className="mt-3 flex gap-2"><button type="button" disabled={busy} onClick={()=>void recordMovement()} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white disabled:opacity-50">{busy?'Saving…':movementType === 'issue' ? 'Record stock issue' : 'Record receipt'}</button><button type="button" onClick={()=>setShowMovement(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button></div></CardBody></Card>}
    <Card><CardHeader title="Inventory register" subtitle={rows.length + ' live stock items'}/><CardBody><div className="overflow-x-auto"><Table><thead><tr><Th>Item</Th><Th>Category</Th><Th>Quantity</Th><Th>Reorder level</Th><Th>Unit</Th><Th>Unit cost</Th><Th>Status</Th></tr></thead><tbody>{rows.map(row=>{const onHand=Number(row.quantity_on_hand ?? 0);const threshold=Number(row.reorder_level ?? 0);const stockStatus=onHand<=0?'Out of Stock':threshold>0&&onHand<=threshold?'Low Stock':'In Stock';return <Tr key={row.id}><Td className="font-medium">{String(row.name)}</Td><Td>{String(row.category ?? '—')}</Td><Td>{onHand}</Td><Td>{threshold}</Td><Td>{String(row.unit)}</Td><Td>{formatFullCurrency(Number(row.unit_cost ?? 0))}</Td><Td><Badge>{stockStatus}</Badge></Td></Tr>;})}</tbody></Table>{!rows.length && <p className="p-6 text-sm text-gray-500">No inventory items registered yet.</p>}</div></CardBody></Card>
  </div>;
}
