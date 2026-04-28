import { useState } from 'react';
import { format } from 'date-fns';
import { Plus, Lock, Search, LogOut, BookOpen, Calendar } from 'lucide-react';
import { useDiary } from '../hooks/useDiary';

const MOODS = ['happy','sad','anxious','angry','peaceful','excited','confused','neutral'];

export default function Sidebar({ activeId, onSelect, onNew, onCalendar }) {
  const { entries, lockApp } = useDiary();
  const [search, setSearch] = useState('');
  const [moodFilter, setMoodFilter] = useState('');

  const filtered = entries.filter(e => {
    const matchSearch = !search || e.title.toLowerCase().includes(search.toLowerCase());
    const matchMood = !moodFilter || e.mood === moodFilter;
    return matchSearch && matchMood;
  });

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="app-logo"><span>W</span>hispers Within</div>
          <button
            className="btn-primary"
            onClick={onNew}
            style={{ padding: '6px 12px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 5 }}
          >
            <Plus size={14} /> New
          </button>
        </div>
      </div>

      <div className="sidebar-body">
        <div className="search-wrap" style={{ marginBottom: 12 }}>
          <Search size={13} className="search-icon" />
          <input
            className="search-bar"
            placeholder="search entries..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 14 }}>
          <span
            className={`tag-pill ${!moodFilter ? 'active' : ''}`}
            onClick={() => setMoodFilter('')}
          >all</span>
          {MOODS.map(m => (
            <span
              key={m}
              className={`tag-pill ${moodFilter === m ? 'active' : ''}`}
              onClick={() => setMoodFilter(f => f === m ? '' : m)}
            >{m}</span>
          ))}
        </div>

        <hr className="divider" style={{ marginBottom: 12 }} />

        <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text3)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
          {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
        </div>

        {filtered.length === 0 && (
          <div style={{ color: 'var(--text3)', fontSize: 13, fontStyle: 'italic', padding: '12px 4px' }}>
            No entries found.
          </div>
        )}

        {filtered.map(entry => (
          <div
            key={entry.id}
            className={`entry-list-item ${activeId === entry.id ? 'active' : ''}`}
            onClick={() => onSelect(entry.id)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
              {entry.hasEntryPassword && entry.locked && (
                <Lock size={10} style={{ color: 'var(--text3)', flexShrink: 0 }} />
              )}
              <span className={`entry-list-title ${entry.hasEntryPassword && entry.locked ? 'blurred' : ''}`}>
                {entry.hasEntryPassword && entry.locked ? 'Locked entry' : entry.title || 'Untitled'}
              </span>
            </div>
            <div className="entry-list-meta">
              <span>{format(new Date(entry.updatedAt), 'MMM d')}</span>
              {entry.mood && (
                <span className={`mood-badge mood-${entry.mood}`}>{entry.mood}</span>
              )}
              {entry.tags?.map(t => (
                <span key={t} style={{ color: 'var(--text3)' }}>#{t}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <button className="btn-ghost" onClick={onCalendar} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
          <Calendar size={14} /> Calendar
        </button>
        <button className="btn-ghost" onClick={lockApp} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
          <Lock size={14} /> Lock
        </button>
      </div>
    </div>
  );
}
