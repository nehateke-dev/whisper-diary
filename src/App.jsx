import { useState } from 'react';
import { useDiary } from './hooks/useDiary';
import LockScreen from './components/LockScreen';
import Sidebar from './components/Sidebar';
import EntryPage from './components/EntryPage';
import CalendarView from './components/CalendarView';
import { BookOpen } from 'lucide-react';

function EmptyState({ onNew }) {
  return (
    <div className="empty-state">
      <BookOpen size={40} style={{ color: 'var(--text3)', opacity: 0.5 }} />
      <p className="empty-state-title">Your vault is open</p>
      <p className="empty-state-sub">Select an entry or write something new</p>
      <button className="btn-primary" onClick={onNew} style={{ marginTop: 8 }}>
        + New Entry
      </button>
    </div>
  );
}

export default function App() {
  const { unlocked, relockEntry } = useDiary();
  const [activeId, setActiveId] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);

  if (!unlocked) return <LockScreen />;

  function handleNew() {
    if (activeId && activeId !== 'new') relockEntry(activeId);
    setShowCalendar(false);
    setActiveId('new');
  }

  function handleSelect(id) {
    if (activeId && activeId !== 'new' && activeId !== id) relockEntry(activeId);
    setShowCalendar(false);
    setActiveId(id);
  }

  function handleDelete() {
    setActiveId(null);
  }

  return (
    <div className="app-layout">
      <Sidebar
        activeId={activeId}
        onSelect={handleSelect}
        onNew={handleNew}
        onCalendar={() => {
          if (activeId && activeId !== 'new') relockEntry(activeId);
          setShowCalendar(true);
          setActiveId(null);
        }}
      />
      <div className="main-content">
        {showCalendar ? (
          <CalendarView onSelectEntry={handleSelect} onClose={() => setShowCalendar(false)} />
        ) : activeId ? (
          <EntryPage
            key={activeId}
            entryId={activeId}
            onDelete={handleDelete}
            onClose={() => {
              if (activeId && activeId !== 'new') relockEntry(activeId);
              setActiveId(null);
            }}
            onCreated={(newId) => {
              setShowCalendar(false);
              setActiveId(newId);
            }}
          />
        ) : (
          <EmptyState onNew={handleNew} />
        )}
      </div>
    </div>
  );
}
