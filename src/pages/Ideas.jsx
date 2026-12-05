import { useState } from 'react';
import { AiTool, PageHeader } from '../components/ui.jsx';

const TABS = ['Hangouts', 'Gifts', 'Conversation starters'];
const REL = ['Friend', 'Best Friend', 'Family', 'Classmate', 'Colleague', 'Other'];

export default function Ideas() {
  const [tab, setTab] = useState(TABS[0]);
  return (
    <>
      <PageHeader title="Ideas" subtitle="Plans, gifts and things to talk about." />
      <div className="mb-5 flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-black/30 p-1">
        {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition ${tab === t ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-white'}`}>{t}</button>)}
      </div>

      {tab === 'Hangouts' && <AiTool key="h" button="Plan hangouts" fields={[
        { name: 'people', label: 'Number of people', placeholder: '4', required: true },
        { name: 'budget', label: 'Budget', placeholder: 'Rs. 3000 total', required: true },
        { name: 'city', label: 'City / location', placeholder: 'Islamabad', required: true },
        { name: 'time', label: 'Available time', options: ['Morning', 'Afternoon', 'Evening', 'Late night', 'Whole day'] },
        { name: 'activity', label: 'Preferred activity', placeholder: 'Food, games, outdoors… (optional)' },
        { name: 'mood', label: 'Mood', options: ['Relaxing', 'Adventurous', 'Fun & lively', 'Cozy', 'Creative'] },
      ]} buildPrompt={(v) => `Plan hangouts. People: ${v.people}. Budget: ${v.budget}. City: ${v.city}. Time: ${v.time}. Preferred activity: ${v.activity || 'open'}. Mood: ${v.mood}.\nGive 4 realistic ideas. For each: Activity, Estimated budget, Why it fits, Things to bring/consider. Do not claim specific venues are open or available; suggest types of places to check.`} />}

      {tab === 'Gifts' && <AiTool key="g" button="Find gifts" fields={[
        { name: 'person', label: 'Person', placeholder: 'Sara', required: true },
        { name: 'relationship', label: 'Relationship', options: REL },
        { name: 'age', label: 'Age range', placeholder: '20–25' },
        { name: 'occasion', label: 'Occasion', placeholder: 'Birthday', required: true },
        { name: 'budget', label: 'Budget', placeholder: 'Rs. 2000–4000', required: true },
        { name: 'interests', label: 'Interests', placeholder: 'Reading, coffee, art' },
      ]} buildPrompt={(v) => `Gift ideas for ${v.person} (${v.relationship}, age ${v.age || 'unknown'}). Occasion: ${v.occasion}. Budget: ${v.budget}. Interests: ${v.interests || 'unknown'}.\nGive 5 ideas. For each: Gift name, Why it fits, Approximate budget range, and a short optional message to include.`} />}

      {tab === 'Conversation starters' && <AiTool key="c" button="Get starters" fields={[
        { name: 'type', label: 'Person type', placeholder: 'Old school friend', required: true },
        { name: 'relationship', label: 'Relationship', options: REL },
        { name: 'interests', label: 'Interests', placeholder: 'Cricket, movies' },
        { name: 'situation', label: 'Situation', multiline: true, wide: true, placeholder: 'I haven’t talked to them in a month.' },
      ]} buildPrompt={(v) => `Conversation starters for: ${v.type} (${v.relationship}). Interests: ${v.interests || 'unknown'}. Situation: ${v.situation || 'general'}.\nGive 6 natural, casual starters. Avoid awkward or formal questions. One per block.`} />}
    </>
  );
}
