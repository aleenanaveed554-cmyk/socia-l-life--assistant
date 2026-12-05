import { useState } from 'react';
import { Gift, Pencil, Plus, Search, Send, Trash2, Users, MessageCircle, Coffee } from 'lucide-react';
import { AIResult, EmptyState, Modal, PageHeader } from '../components/ui.jsx';
import { useAI } from '../services/ai.js';
import { dueLabel, daysUntil, personSummary, uid } from '../utils/helpers.js';

const RELATIONSHIPS = ['Friend', 'Best Friend', 'Family', 'Classmate', 'Colleague', 'Other'];
const EMPTY = { name: '', relationship: 'Friend', birthday: '', importantDate: '', importantLabel: '', interests: '', favorites: '', notes: '', avatar: '' };

function Avatar({ p, size = 'h-12 w-12' }) {
  const [broken, setBroken] = useState(false);
  if (p.avatar && !broken) return <img src={p.avatar} alt="" onError={() => setBroken(true)} className={`${size} shrink-0 rounded-full object-cover`} />;
  return <div className={`${size} flex shrink-0 items-center justify-center rounded-full bg-violet-500/20 font-semibold text-violet-200`}>{p.name.trim()[0]?.toUpperCase() || '?'}</div>;
}

function PersonForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState(initial);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => { e.preventDefault(); if (!f.name.trim()) return setErr('Name is required.'); onSave({ ...f, name: f.name.trim() }); };
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div><label className="label">Name</label><input className="input" value={f.name} onChange={set('name')} placeholder="Sara" /></div>
      <div><label className="label">Relationship</label><select className="input" value={f.relationship} onChange={set('relationship')}>{RELATIONSHIPS.map((r) => <option key={r}>{r}</option>)}</select></div>
      <div><label className="label">Birthday</label><input type="date" className="input" value={f.birthday} onChange={set('birthday')} /></div>
      <div><label className="label">Important date</label><input type="date" className="input" value={f.importantDate} onChange={set('importantDate')} /></div>
      <div className="sm:col-span-2"><label className="label">What is the important date?</label><input className="input" value={f.importantLabel} onChange={set('importantLabel')} placeholder="Friendship anniversary" /></div>
      <div className="sm:col-span-2"><label className="label">Interests</label><input className="input" value={f.interests} onChange={set('interests')} placeholder="Photography, football, baking" /></div>
      <div className="sm:col-span-2"><label className="label">Favorite things</label><input className="input" value={f.favorites} onChange={set('favorites')} placeholder="Chai, sushi, lo-fi music" /></div>
      <div className="sm:col-span-2"><label className="label">Notes</label><textarea rows={3} className="input" value={f.notes} onChange={set('notes')} placeholder="Prefers calls over texts" /></div>
      <div className="sm:col-span-2"><label className="label">Profile image URL (optional)</label><input className="input" value={f.avatar} onChange={set('avatar')} placeholder="https://…" /></div>
      <div className="flex items-center gap-3 sm:col-span-2"><button className="btn-primary">Save person</button><button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>{err && <span className="text-sm text-red-300">{err}</span>}</div>
    </form>
  );
}

function Profile({ p, onEdit }) {
  const ai = useAI();
  const info = personSummary(p);
  const actions = [
    { icon: Send, label: 'Generate message', ask: `Write 3 personalized messages I could send to this person (casual check-in, warm, and short). Use their details naturally.` },
    { icon: Gift, label: 'Gift ideas', ask: `Suggest 4 gift ideas for this person. For each: gift name, why it fits, approximate budget range in PKR, and an optional note to include.` },
    { icon: MessageCircle, label: 'Conversation starters', ask: `Give 5 natural, non-awkward conversation starters for this person, one per block.` },
    { icon: Coffee, label: 'Hangout ideas', ask: `Suggest 4 hangout activities that match this person's interests. For each: activity, estimated budget in PKR, why it fits, things to bring.` },
  ];
  const row = (label, v) => v && <div><p className="text-xs text-zinc-500">{label}</p><p className="text-sm text-zinc-200">{v}</p></div>;
  const dates = [p.birthday && { t: 'Birthday', d: daysUntil(p.birthday) }, p.importantDate && { t: p.importantLabel || 'Important date', d: daysUntil(p.importantDate) }].filter(Boolean);
  return (
    <>
      <div className="mb-4 flex items-center gap-4"><Avatar p={p} size="h-16 w-16" /><div><p className="text-xl font-semibold">{p.name}</p><p className="text-sm text-zinc-400">{p.relationship}</p></div></div>
      <div className="grid gap-3 sm:grid-cols-2">{row('Interests', p.interests)}{row('Favorite things', p.favorites)}{row('Notes', p.notes)}
        {dates.map((x) => row(x.t, dueLabel(x.d)))}</div>
      <div className="mt-5 flex flex-wrap gap-2">
        {actions.map((a) => <button key={a.label} className="btn-ghost" disabled={ai.loading} onClick={() => ai.run(`${a.ask}\n\nPerson:\n${info}`)}><a.icon size={15} />{a.label}</button>)}
        <button className="btn-ghost" onClick={onEdit}><Pencil size={15} />Edit</button>
      </div>
      <AIResult {...ai} />
    </>
  );
}

export default function People({ people, setPeople }) {
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null); // { mode: 'add' | 'edit' | 'view', person }
  const list = people.filter((p) => `${p.name} ${p.relationship} ${p.interests}`.toLowerCase().includes(q.toLowerCase()));
  const save = (data) => {
    setPeople(modal.mode === 'add' ? [...people, { ...data, id: uid() }] : people.map((p) => (p.id === data.id ? data : p)));
    setModal(null);
  };
  const remove = (p) => { if (window.confirm(`Delete ${p.name}?`)) setPeople(people.filter((x) => x.id !== p.id)); };
  const current = modal?.person && people.find((p) => p.id === modal.person.id);

  return (
    <>
      <PageHeader title="People" subtitle="The people who matter to you." action={<button className="btn-primary" onClick={() => setModal({ mode: 'add', person: EMPTY })}><Plus size={16} />Add person</button>} />
      {people.length > 0 && <div className="relative mb-4"><Search size={16} className="absolute left-3.5 top-3.5 text-zinc-500" /><input className="input !pl-10" placeholder="Search by name, relationship or interest" value={q} onChange={(e) => setQ(e.target.value)} /></div>}
      {people.length === 0 ? <EmptyState icon={Users} title="No one saved yet" text="Add a friend with their birthday and interests to unlock personalized messages and gift ideas." action={<button className="btn-primary" onClick={() => setModal({ mode: 'add', person: EMPTY })}>Add your first person</button>} />
        : list.length === 0 ? <p className="text-zinc-400">No one matches "{q}".</p>
        : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <div key={p.id} className="card flex items-center gap-3">
              <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => setModal({ mode: 'view', person: p })}>
                <Avatar p={p} /><div className="min-w-0"><p className="truncate font-semibold">{p.name}</p><p className="truncate text-sm text-zinc-400">{p.relationship}{p.birthday ? ` · ${dueLabel(daysUntil(p.birthday))}` : ''}</p></div>
              </button>
              <button className="rounded-lg p-2 text-zinc-400 hover:bg-white/10" aria-label={`Edit ${p.name}`} onClick={() => setModal({ mode: 'edit', person: p })}><Pencil size={16} /></button>
              <button className="rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-red-300" aria-label={`Delete ${p.name}`} onClick={() => remove(p)}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>}
      {modal && (
        <Modal wide title={modal.mode === 'add' ? 'Add person' : modal.mode === 'edit' ? 'Edit person' : 'Profile'} onClose={() => setModal(null)}>
          {modal.mode === 'view' && current ? <Profile p={current} onEdit={() => setModal({ mode: 'edit', person: current })} />
            : <PersonForm initial={modal.person} onSave={save} onCancel={() => setModal(null)} />}
        </Modal>
      )}
    </>
  );
}
