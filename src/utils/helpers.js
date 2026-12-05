import { useEffect, useState } from 'react';

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial; } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked */ } }, [key, value]);
  return [value, setValue];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

// Days until a YYYY-MM-DD date. Yearly dates (birthdays) roll to the next occurrence.
export function daysUntil(dateStr, yearly = true) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const target = new Date(yearly ? today.getFullYear() : y, m - 1, d);
  if (yearly && target < today) target.setFullYear(target.getFullYear() + 1);
  return Math.round((target - today) / 86400000);
}

export function dueLabel(n) {
  if (n === null) return '';
  if (n < 0) return `${-n} day${n === -1 ? '' : 's'} overdue`;
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  return `${n} days left`;
}

export function upcomingItems(people, reminders) {
  const items = [];
  people.forEach((p) => {
    const b = daysUntil(p.birthday); if (b !== null) items.push({ id: `b${p.id}`, kind: 'birthday', title: `${p.name}'s birthday`, days: b });
    const i = daysUntil(p.importantDate); if (i !== null) items.push({ id: `i${p.id}`, kind: 'date', title: `${p.name}: ${p.importantLabel || 'Important date'}`, days: i });
  });
  reminders.filter((r) => !r.done).forEach((r) => {
    items.push({ id: `r${r.id}`, kind: r.type, title: r.title, days: daysUntil(r.date, r.yearly) });
  });
  return items.filter((x) => x.days !== null).sort((a, b) => a.days - b.days);
}

export function personSummary(p) {
  return [`Name: ${p.name}`, `Relationship: ${p.relationship}`, p.birthday && `Birthday: ${p.birthday}`,
    p.interests && `Interests: ${p.interests}`, p.favorites && `Favorite things: ${p.favorites}`, p.notes && `Notes: ${p.notes}`]
    .filter(Boolean).join('\n');
}
