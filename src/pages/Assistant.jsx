import { useEffect, useRef, useState } from 'react';
import { Loader2, Send, Sparkles, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/ui.jsx';
import { SYSTEM_PROMPT, askAI } from '../services/ai.js';
import { personSummary } from '../utils/helpers.js';

const STARTERS = ['What should I say to a friend who seems upset with me?', 'Ideas for a small birthday celebration?', 'How do I reconnect with someone I haven’t talked to in a while?'];

export default function Assistant({ people }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || loading) return;
    const next = [...messages, { role: 'user', content }];
    setMessages(next); setInput(''); setError(''); setLoading(true);
    const context = people.length ? `\n\nThe user's saved people (use only if relevant):\n${people.slice(0, 10).map(personSummary).join('\n\n')}` : '';
    try {
      const reply = await askAI(next, SYSTEM_PROMPT + context);
      setMessages([...next, { role: 'assistant', content: reply.replace(/\n\s*---+\s*\n/g, '\n\n') }]);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="flex h-[calc(100vh-9rem)] min-h-[28rem] flex-col lg:h-[calc(100vh-6rem)]">
      <PageHeader title="AI Assistant" subtitle="Ask anything about your social life."
        action={messages.length > 0 && <button className="btn-ghost" onClick={() => { setMessages([]); setError(''); }}><Trash2 size={15} />Clear conversation</button>} />
      <div className="card flex-1 space-y-3 overflow-y-auto">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <Sparkles className="text-violet-300" />
            <p className="text-zinc-400">Try one of these, or type your own.</p>
            {STARTERS.map((s) => <button key={s} className="btn-ghost max-w-full !whitespace-normal text-left" onClick={() => send(s)}>{s}</button>)}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === 'user' ? 'bg-violet-600 text-white' : 'bg-white/10 text-zinc-100'}`}>{m.content}</div>
          </div>
        ))}
        {loading && <div className="flex items-center gap-2 text-sm text-zinc-400"><Loader2 className="animate-spin" size={16} />Thinking…</div>}
        {error && <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</div>}
        <div ref={end} />
      </div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about messages, plans, gifts…" aria-label="Message" />
        <button className="btn-primary" disabled={loading || !input.trim()} aria-label="Send"><Send size={16} /></button>
      </form>
    </div>
  );
}
