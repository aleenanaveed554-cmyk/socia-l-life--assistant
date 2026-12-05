import { useState } from 'react';
import { Check, Copy, Loader2, Sparkles, X } from 'lucide-react';
import { useAI } from '../services/ai.js';

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-white/10 bg-[#120d1f] p-5 sm:rounded-3xl sm:p-6 ${wide ? 'max-w-2xl' : 'max-w-lg'}`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>{subtitle && <p className="mt-1 text-zinc-400">{subtitle}</p>}</div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="card flex flex-col items-center py-12 text-center">
      <div className="mb-3 rounded-2xl bg-violet-500/15 p-3 text-violet-300"><Icon size={24} /></div>
      <p className="font-semibold">{title}</p>
      <p className="mb-4 mt-1 max-w-sm text-sm text-zinc-400">{text}</p>
      {action}
    </div>
  );
}

export function CopyButton({ text }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* clipboard blocked */ }
  };
  return (
    <button onClick={copy} className="btn-ghost !px-3 !py-1.5 text-xs">
      {done ? <Check size={14} /> : <Copy size={14} />}{done ? 'Copied' : 'Copy'}
    </button>
  );
}

// Splits the AI reply on "---" lines and shows each option as its own card with a Copy button.
export function AIResult({ loading, error, reply }) {
  if (loading) return <div className="card mt-5 flex items-center gap-3 text-zinc-300"><Loader2 className="animate-spin" size={18} />Thinking it through…</div>;
  if (error) return <div className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>;
  if (!reply) return null;
  const blocks = reply.split(/\n\s*---+\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="mt-5 space-y-3">
      {blocks.map((b, i) => (
        <div key={i} className="card">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">{b}</p>
          <div className="mt-3"><CopyButton text={b} /></div>
        </div>
      ))}
    </div>
  );
}

// Generic form -> prompt -> AI results. Powers Messages, Starters, Hangouts and Gifts.
export function AiTool({ fields, buildPrompt, button = 'Generate' }) {
  const init = Object.fromEntries(fields.map((f) => [f.name, f.options ? f.options[0] : '']));
  const [values, setValues] = useState(init);
  const [formError, setFormError] = useState('');
  const ai = useAI();
  const submit = (e) => {
    e.preventDefault();
    const missing = fields.find((f) => f.required && !values[f.name].trim());
    if (missing) return setFormError(`Please fill in: ${missing.label}`);
    setFormError('');
    ai.run(buildPrompt(values));
  };
  return (
    <>
      <form onSubmit={submit} className="card grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.name} className={f.wide ? 'sm:col-span-2' : ''}>
            <label className="label" htmlFor={f.name}>{f.label}</label>
            {f.options ? (
              <select id={f.name} className="input" value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}>
                {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : f.multiline ? (
              <textarea id={f.name} rows={3} className="input" placeholder={f.placeholder} value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
            ) : (
              <input id={f.name} className="input" placeholder={f.placeholder} value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
            )}
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button className="btn-primary" disabled={ai.loading}><Sparkles size={16} />{button}</button>
          {formError && <span className="text-sm text-red-300">{formError}</span>}
        </div>
      </form>
      <AIResult {...ai} />
    </>
  );
}
