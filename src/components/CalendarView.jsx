import { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useDiary } from '../hooks/useDiary';

const MOOD_COLORS = {
  happy: '#4a9e7a', sad: '#4a7ac0', anxious: '#c08a3c',
  angry: '#c05c5c', peaceful: '#4aa0a0', excited: '#8b6fd4',
  confused: '#c05c8a', neutral: '#9990c0',
};

export default function CalendarView({ onSelectEntry, onClose }) {
  const { entries } = useDiary();
  const [current, setCurrent] = useState(new Date());

  const monthStart = startOfMonth(current);
  const monthEnd = endOfMonth(current);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = getDay(monthStart);

  function entryForDay(day) {
    return entries.filter(e => isSameDay(new Date(e.updatedAt), day));
  }

  function prevMonth() {
    setCurrent(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }
  function nextMonth() {
    setCurrent(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  const weekDays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  return (
    <div className="entry-page fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <h2 style={{ fontSize: 28, fontWeight: 300, fontStyle: 'italic' }}>Mood calendar</h2>
        <button className="btn-icon" onClick={onClose}><X size={18} /></button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
        <button className="btn-icon" onClick={prevMonth}><ChevronLeft size={18} /></button>
        <span style={{ fontSize: 18, fontStyle: 'italic', fontWeight: 300, minWidth: 160, textAlign: 'center' }}>
          {format(current, 'MMMM yyyy')}
        </span>
        <button className="btn-icon" onClick={nextMonth}><ChevronRight size={18} /></button>
      </div>

      {/* Mood legend */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
        {Object.entries(MOOD_COLORS).map(([mood, color]) => (
          <span key={mood} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text3)' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, display: 'inline-block' }} />
            {mood}
          </span>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, marginBottom: 10 }}>
        {weekDays.map(d => (
          <div key={d} style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text3)', textAlign: 'center', padding: '4px 0' }}>{d}</div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
        {Array(startPad).fill(null).map((_, i) => <div key={`pad-${i}`} />)}
        {days.map(day => {
          const dayEntries = entryForDay(day);
          const mainMood = dayEntries[0]?.mood;
          const color = mainMood ? MOOD_COLORS[mainMood] : null;

          return (
            <div
              key={day.toISOString()}
              className={`cal-cell ${dayEntries.length > 0 ? 'has-entry' : ''}`}
              onClick={() => dayEntries.length > 0 && onSelectEntry(dayEntries[0].id)}
              style={color ? {
                background: color + '25',
                borderColor: color + '60',
                color: color,
              } : {}}
              title={dayEntries.length > 0 ? `${dayEntries.length} entry · ${mainMood || ''}` : ''}
            >
              {format(day, 'd')}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 32 }}>
        <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text3)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>
          This month
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {[
            { label: 'entries', value: entries.filter(e => {
              const d = new Date(e.updatedAt);
              return d.getMonth() === current.getMonth() && d.getFullYear() === current.getFullYear();
            }).length },
            { label: 'locked', value: entries.filter(e => e.hasEntryPassword && e.locked).length },
          ].map(stat => (
            <div key={stat.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 300, fontStyle: 'italic' }}>{stat.value}</div>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text3)' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
