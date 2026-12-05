import { AiTool, PageHeader } from '../components/ui.jsx';

const TONES = ['Casual', 'Friendly', 'Funny', 'Polite', 'Warm', 'Short'];

export default function Messages() {
  return (
    <>
      <PageHeader title="Messages" subtitle="Describe the situation and get replies you can send." />
      <AiTool
        button="Write replies"
        fields={[
          { name: 'situation', label: 'What do you need to say or reply to?', multiline: true, wide: true, required: true, placeholder: 'My friend invited me somewhere but I can’t go.' },
          { name: 'tone', label: 'Tone', options: TONES },
        ]}
        buildPrompt={(v) => `Situation: ${v.situation}\nMain tone: ${v.tone}\n\nWrite 3 reply options I can send as-is. Label each block "Option 1 — ${v.tone}", then "Option 2 — Friendly" (or the closest alternative tone), then "Option 3 — Short". Put only the message text under each label.`}
      />
    </>
  );
}
