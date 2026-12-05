import { Bell, Cake, CalendarDays, Lightbulb, MessageCircle, Sparkles, Users } from 'lucide-react';
import { AIResult, PageHeader } from '../components/ui.jsx';
import { useAI } from '../services/ai.js';
import { dueLabel, personSummary, upcomingItems } from '../utils/helpers.js';

export default function Dashboard({ people, reminders, go }) {
  const upcoming = upcomingItems(people, reminders);
  const ai = useAI();
  const soon = upcoming.filter((u) => u.days <= 14).slice(0, 3);

  const suggest = () => {
    const ctx = people.slice(0, 8).map(personSummary).join('\n\n');
    const dates = upcoming.slice(0, 5).map((u) => `${u.title} (${dueLabel(u.days)})`).join('; ');
    ai.run(`Today's date: ${new Date().toDateString()}.\nSaved people:\n${ctx || 'None yet'}\nUpcoming: ${dates || 'Nothing'}\n\nGive 3 short, specific social suggestions for today (e.g. a check-in message, a birthday plan). Mention people by name when it fits. One suggestion per block.`);
  };

  const Quick = ({ icon: Icon, title, text, to }) => (
    <button onClick={() => go(to)} className="card text-left transition hover:border-violet-500/50 hover:bg-white/[0.07]">
      <Icon className="mb-3 text-violet-300" size={22} /><p className="font-semibold">{title}</p><p className="text-sm text-zinc-400">{text}</p>
    </button>
  );

  return (
    <>
      <PageHeader title="Make every connection a little easier." subtitle="Here's what's happening in your social life." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card"><Users className="mb-3 text-violet-300" size={22} /><p className="text-3xl font-bold">{people.length}</p><p className="text-sm text-zinc-400">People saved</p></div>
        <div className="card"><CalendarDays className="mb-3 text-violet-300" size={22} /><p className="text-3xl font-bold">{upcoming.filter((u) => u.days <= 30).length}</p><p className="text-sm text-zinc-400">Dates in the next 30 days</p></div>
        <Quick icon={MessageCircle} title="Messages" text="Get help with a reply" to="messages" />
        <Quick icon={Lightbulb} title="Ideas" text="Hangouts, gifts and topics" to="ideas" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 font-semibold">Coming up</h2>
          {upcoming.length === 0 ? <p className="text-sm text-zinc-400">Nothing yet. Add a birthday on the People page or create a reminder.</p> : (
            <ul className="space-y-2">
              {upcoming.slice(0, 5).map((u) => (
                <li key={u.id} className="flex items-center justify-between gap-3 rounded-xl bg-black/30 px-3 py-2.5 text-sm">
                  <span className="flex min-w-0 items-center gap-2">{u.kind === 'birthday' ? <Cake size={16} className="shrink-0 text-violet-300" /> : <Bell size={16} className="shrink-0 text-violet-300" />}<span className="truncate">{u.title}</span></span>
                  <span className="shrink-0 text-zinc-400">{dueLabel(u.days)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-semibold">Today's suggestions</h2>
            <button className="btn-primary !py-1.5" onClick={suggest} disabled={ai.loading}><Sparkles size={15} />Get ideas</button>
          </div>
          {soon.map((u) => <p key={u.id} className="mb-1 text-sm text-zinc-300">• {u.title}: {dueLabel(u.days).toLowerCase()}.</p>)}
          {!soon.length && !ai.reply && !ai.loading && !ai.error && <p className="text-sm text-zinc-400">Tap "Get ideas" for suggestions based on the people you've saved.</p>}
          <AIResult {...ai} />
        </section>
      </div>
    </>
  );
}
