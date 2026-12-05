import { useState } from 'react';
import { Bell, Check, Pencil, Plus, Trash2, Undo2 } from 'lucide-react';
import { EmptyState, Modal, PageHeader } from '../components/ui.jsx';
import { daysUntil, dueLabel, uid } from '../utils/helpers.js';

const TYPES = ['Birthday', 'Anniversary', 'Important date', 'Event', 'Follow-up'];
const ICON = { Birthday: '🎂', Anniversary: '💞', 'Important date': '⭐', Event: '📅', 'Follow-up': '💬' };
const EMPTY = { title: '', type: 'Event', date: '', yearly: false, done: false };

export default function Reminders({ reminders, setReminders }) {
  const [form, setForm] = useState(null);
  const [err, setErr] = useState('');
  const withDays = reminders.map((r) => ({ ...r, days: daysUntil(r.date, r.yearly) }));
  const active = withDays.filter((r) => !r.done).sort((a, b) => a.days - b.days);
  const done = withDays.filter((r) => r.done);

  const save = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.date) return setErr('Add a title and a date.');
    setReminders(form.id ? reminders.map((r) => (r.id === form.id ? form : r)) : [...reminders, { ...form, id: uid() }]);
    setForm(null); setErr('');
  };
  const toggle = (id) => setReminders(reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r)));
  const del = (id) => setReminders(reminders.filter((r) => r.id !== id));

  const Row = ({ r }) => (
    <div className={`card flex items-center gap-3 !py-3.5 ${r.done ? 'opacity-50' : ''}`}>
      <span className="text-xl">{ICON[r.type]}</span>
      <div className="min-w-0 flex-1"><p className={`truncate font-medium ${r.done ? 'line-through' : ''}`}>{r.title}</p><p className={`text-sm ${r.days < 0 && !r.done ? 'text-red-300' : 'text-zinc-400'}`}>{r.done ? 'Completed' : dueLabel(r.days)} · {r.date}{r.yearly ? ' · every year' : ''}</p></div>
      <button className="rounded-lg p-2 text-zinc-400 hover:bg-white/10" aria-label={r.done ? 'Mark not done' : 'Mark done'} onClick={() => toggle(r.id)}>{r.done ? <Undo2 size={16} /> : <Check size={16} />}</button>
      <button className="rounded-lg p-2 text-zinc-400 hover:bg-white/10" aria-label="Edit" onClick={() => setForm(r)}><Pencil size={16} /></button>
      <button className="rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-red-300" aria-label="Delete" onClick={() => del(r.id)}><Trash2 size={16} /></button>
    </div>
  );

  return (
    <>
      <PageHeader title="Reminders" subtitle="Dates and follow-ups you don't want to miss." action={<button className="btn-primary" onClick={() => { setErr(''); setForm(EMPTY); }}><Plus size={16} />Add reminder</button>} />
      {reminders.length === 0 ? <EmptyState icon={Bell} title="No reminders yet" text="Save a birthday, a meet-up or a message you need to follow up on." action={<button className="btn-primary" onClick={() => setForm(EMPTY)}>Add a reminder</button>} />
        : <div className="space-y-3">{active.map((r) => <Row key={r.id} r={r} />)}
          {done.length > 0 && <><p className="pt-3 text-sm text-zinc-500">Completed</p>{done.map((r) => <Row key={r.id} r={r} />)}</>}</div>}
      {form && (
        <Modal title={form.id ? 'Edit reminder' : 'New reminder'} onClose={() => setForm(null)}>
          <form onSubmit={save} className="grid gap-4">
            <div><label className="label">Title</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Sara's birthday" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Type</label><select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
              <div><label className="label">Date</label><input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            </div>
            <label className="flex items-center gap-2 text-sm text-zinc-300"><input type="checkbox" checked={form.yearly} onChange={(e) => setForm({ ...form, yearly: e.target.checked })} />Repeats every year</label>
            <div className="flex items-center gap-3"><button className="btn-primary">Save reminder</button><button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button>{err && <span className="text-sm text-red-300">{err}</span>}</div>
          </form>
        </Modal>
      )}
    </>
  );
}
