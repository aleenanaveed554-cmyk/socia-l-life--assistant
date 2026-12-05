// Serverless endpoint. The Groq key lives only here (process.env), never in the browser.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'The AI is not set up yet. Add GROQ_API_KEY to your environment variables.' });
  }

  const { messages, system } = req.body || {};
  const valid = Array.isArray(messages) && messages.length > 0 &&
    messages.every((m) => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content.trim());
  if (!valid) return res.status(400).json({ error: 'Please enter a message first.' });

  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
  const trimmed = messages.slice(-20).map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: 0.8,
        max_tokens: 1200,
        messages: [{ role: 'system', content: String(system || '').slice(0, 4000) }, ...trimmed],
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error('Groq error:', r.status, data?.error?.message);
      return res.status(502).json({ error: 'Something went wrong while connecting to the AI. Please try again.' });
    }
    return res.status(200).json({ reply: data.choices?.[0]?.message?.content?.trim() || '' });
  } catch (err) {
    console.error('Groq request failed:', err.message);
    return res.status(502).json({ error: 'Something went wrong while connecting to the AI. Please try again.' });
  }
}
