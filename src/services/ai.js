import { useState } from 'react';

export const SYSTEM_PROMPT = `You are Social Life Assistant, a warm, practical coach for everyday friendships and relationships.
Write like a thoughtful friend: natural, friendly, respectful, never stiff or robotic. Be concise unless detail helps.
Never claim to know real-time business availability, prices or opening hours; suggest and let the user verify.
When asked for several options (messages, ideas, gifts, starters), put each option in its own block and separate blocks with a line containing only ---. Do not add text outside the blocks unless needed.`;

export async function askAI(messages, system = SYSTEM_PROMPT) {
  let res;
  try {
    res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, system }),
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong while connecting to the AI. Please try again.');
  if (!data.reply) throw new Error('The AI returned an empty answer. Please try again.');
  return data.reply;
}

// One-shot generation with loading / error / result state.
export function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reply, setReply] = useState('');
  const run = async (prompt) => {
    setLoading(true); setError(''); setReply('');
    try { setReply(await askAI([{ role: 'user', content: prompt }])); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  return { loading, error, reply, run };
}
