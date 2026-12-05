import { useState } from 'react';
import { Bell, Heart, LayoutDashboard, Lightbulb, Menu, MessageCircle, Sparkles, Users, X } from 'lucide-react';
import Dashboard from './pages/Dashboard.jsx';
import People from './pages/People.jsx';
import Messages from './pages/Messages.jsx';
import Ideas from './pages/Ideas.jsx';
import Reminders from './pages/Reminders.jsx';
import Assistant from './pages/Assistant.jsx';
import { useLocalStorage } from './utils/helpers.js';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'people', label: 'People', icon: Users },
  { id: 'messages', label: 'Messages', icon: MessageCircle },
  { id: 'ideas', label: 'Ideas', icon: Lightbulb },
  { id: 'reminders', label: 'Reminders', icon: Bell },
  { id: 'assistant', label: 'AI Assistant', icon: Sparkles },
];

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [open, setOpen] = useState(false);
  const [people, setPeople] = useLocalStorage('sla:people', []);
  const [reminders, setReminders] = useLocalStorage('sla:reminders', []);
  const [name, setName] = useLocalStorage('sla:name', '');
  const go = (id) => { setPage(id); setOpen(false); window.scrollTo(0, 0); };

  const Sidebar = (
    <div className="flex h-full flex-col p-5">
      <div className="mb-8 flex items-center gap-2.5">
        <div className="rounded-xl bg-violet-600 p-2"><Heart size={18} /></div>
        <div><p className="font-bold leading-tight">Social Life Assistant</p><p className="text-xs text-zinc-500">Make every connection a little easier.</p></div>
      </div>
      <nav className="space-y-1">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => go(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${page === id ? 'bg-violet-600/25 text-violet-100' : 'text-zinc-400 hover:bg-white/5 hover:text-white'}`}>
            <Icon size={18} />{label}
          </button>
        ))}
      </nav>
      <div className="mt-auto rounded-xl border border-white/10 bg-black/30 p-3">
        <label className="mb-1 block text-xs text-zinc-500" htmlFor="profile-name">Your name</label>
        <input id="profile-name" className="input !py-2" value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" />
        <button className="mt-2 text-xs text-zinc-500 hover:text-red-300" onClick={() => { if (window.confirm('Delete all saved people and reminders from this browser?')) { setPeople([]); setReminders([]); } }}>Clear all saved data</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-white/10 bg-black/40 lg:block">{Sidebar}</aside>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#09070f]/90 px-4 py-3 backdrop-blur lg:hidden">
        <span className="font-bold">Social Life Assistant</span>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-2 hover:bg-white/10"><Menu size={20} /></button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/70" />
          <div className="relative h-full w-72 max-w-[85%] border-r border-white/10 bg-[#120d1f]" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-3 rounded-lg p-2 hover:bg-white/10"><X size={18} /></button>
            {Sidebar}
          </div>
        </div>
      )}
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:ml-64 lg:max-w-none lg:px-10 lg:py-8">
        <div className="mx-auto max-w-5xl">
          {name && page === 'dashboard' && <p className="mb-1 text-sm text-violet-300">Hi, {name}</p>}
          {page === 'dashboard' && <Dashboard people={people} reminders={reminders} go={go} />}
          {page === 'people' && <People people={people} setPeople={setPeople} />}
          {page === 'messages' && <Messages />}
          {page === 'ideas' && <Ideas />}
          {page === 'reminders' && <Reminders reminders={reminders} setReminders={setReminders} />}
          {page === 'assistant' && <Assistant people={people} />}
        </div>
      </main>
    </div>
  );
}
