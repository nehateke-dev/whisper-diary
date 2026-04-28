import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Save, Trash2, Lock, Eye, EyeOff, X, Plus, Tag } from 'lucide-react';
import { useDiary } from '../hooks/useDiary';
import RichEditor from './RichEditor';
import EntryUnlockModal from './EntryUnlockModal';

const MOODS = ['happy','sad','anxious','angry','peaceful','excited','confused','neutral'];

export default function EntryPage({ entryId, onDelete, onClose, onCreated }) {
  const { entries, createEntry, updateEntry, deleteEntry, openEntry } = useDiary();
  const isNew = entryId === 'new';
  const entry = isNew ? null : entries.find(e => e.id === entryId);

  const [title, setTitle] = useState(entry?.title || '');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState(entry?.mood || '');
  const [tags, setTags] = useState(entry?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [entryPassword, setEntryPassword] = useState('');
  const [confirmEntryPass, setConfirmEntryPass] = useState('');
  const [showPassSection, setShowPassSection] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showUnlock, setShowUnlock] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isNew && entry && !entry.locked && entry.content === null) {
      openEntry(entry.id);
    }
  }, [entryId]);

  useEffect(() => {
    if (!isNew && entry) {
      setTitle(entry.title || '');
      setMood(entry.mood || '');
      setTags(entry.tags || []);
      if (entry.content !== null) setContent(entry.content);
    }
  }, [entry?.id, entry?.locked]);

  if (!isNew && !entry) return null;

  const isLocked = !isNew && entry?.hasEntryPassword && entry?.locked;

  async function handleSave() {
    setError('');
    if (!title.trim()) { setError('Please add a title.'); return; }
    if (showPassSection && entryPassword && entryPassword !== confirmEntryPass) {
      setError('Entry passwords do not match.'); return;
    }
    if (showPassSection && entryPassword && entryPassword.length < 4) {
      setError('Entry password must be at least 4 characters.'); return;
    }
    setSaving(true);
    try {
      if (isNew) {
        const pass = showPassSection && entryPassword ? entryPassword : null;
        const newId = await createEntry({ title, content: content || '<p></p>', mood, tags, entryPassword: pass });
        // Switch from the temporary "new" editor to the real saved entry,
        // otherwise repeated saves create duplicates.
        onCreated?.(newId);
      } else {
        const pass = showPassSection && entryPassword ? entryPassword : undefined;
        await updateEntry(entryId, { title, content: content || entry.content || '<p></p>', mood, tags, entryPassword: pass });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch(e) {
      setError('Failed to save.');
    }
    setSaving(false);
  }

  function handleAddTag(e) {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const t = tagInput.trim().replace(/[^a-zA-Z0-9_-]/g, '');
      if (t && !tags.includes(t)) setTags(prev => [...prev, t]);
      setTagInput('');
    }
  }

  function removeTag(t) {
    setTags(prev => prev.filter(x => x !== t));
  }

  async function handleDelete() {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    deleteEntry(entryId);
    onDelete();
  }

  if (isLocked && !showUnlock) {
    return (
      <div className="entry-page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <h2 style={{ fontSize: 28, fontWeight: 300, fontStyle: 'italic', color: 'var(--text2)' }}>Locked entry</h2>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="entry-locked-wrap">
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--bg4)', border: '1px solid var(--border2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
            <Lock size={32} />
          </div>
          <p style={{ fontSize: 20, fontStyle: 'italic', color: 'var(--text2)' }}>This entry is password protected</p>
          <p style={{ fontSize: 13, fontFamily: 'var(--font-mono)', color: 'var(--text3)' }}>{format(new Date(entry.updatedAt), 'MMMM d, yyyy')}</p>
          <button className="btn-primary" onClick={() => setShowUnlock(true)} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <Eye size={15} /> Unlock Entry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="entry-page fade-in">
      {showUnlock && <EntryUnlockModal entryId={entryId} onClose={() => setShowUnlock(false)} />}

      <div className="entry-page-header">
        <input
          className="entry-title-input"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Untitled entry..."
        />
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          {!isNew && (
            <button
              className={`btn-icon ${confirmDelete ? 'btn-danger' : ''}`}
              onClick={handleDelete}
              title={confirmDelete ? 'Click again to confirm' : 'Delete'}
              style={confirmDelete ? { color: 'var(--red)' } : {}}
            >
              <Trash2 size={16} />
            </button>
          )}
          <button
            className="btn-primary"
            onClick={handleSave}
            disabled={saving}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px', fontSize: 13 }}
          >
            <Save size={14} />
            {saving ? 'Saving...' : saved ? 'Saved!' : 'Save'}
          </button>
        </div>
      </div>

      {error && <div className="error-msg" style={{ marginBottom: 16 }}>{error}</div>}

      {!isNew && (
        <p style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text3)', marginBottom: 20 }}>
          {format(new Date(entry.updatedAt), 'EEEE, MMMM d, yyyy · HH:mm')}
          {entry.hasEntryPassword && <span style={{ marginLeft: 8, color: 'var(--accent)' }}>· entry-locked</span>}
        </p>
      )}

      {/* Mood selector */}
      <div style={{ marginBottom: 20 }}>
        <div className="field-label">Mood</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {MOODS.map(m => (
            <span
              key={m}
              className={`mood-badge mood-${m}`}
              onClick={() => setMood(prev => prev === m ? '' : m)}
              style={{ cursor: 'pointer', padding: '4px 12px', border: `1px solid`, borderRadius: 99, fontSize: 12, opacity: mood === m ? 1 : 0.4, transition: 'opacity 0.15s', fontFamily: 'var(--font-mono)' }}
            >
              {m}
            </span>
          ))}
        </div>
      </div>

      {/* Tags */}
      <div style={{ marginBottom: 20 }}>
        <div className="field-label">Tags</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          {tags.map(t => (
            <span key={t} className="tag-pill active" onClick={() => removeTag(t)}>
              #{t} <X size={10} />
            </span>
          ))}
          <input
            style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '3px 10px', color: 'var(--text)', fontSize: 12, fontFamily: 'var(--font-mono)', width: 120 }}
            placeholder="add tag..."
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={handleAddTag}
          />
        </div>
      </div>

      {/* Rich editor */}
      <div style={{ marginBottom: 20 }}>
        <RichEditor
          key={entryId + (entry?.content ? 'loaded' : 'empty')}
          content={isNew ? '' : (entry?.content || '')}
          onChange={setContent}
        />
      </div>

      {/* Entry password section */}
      <div style={{ marginBottom: 24 }}>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => setShowPassSection(v => !v)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontFamily: 'var(--font-mono)' }}
        >
          <Lock size={13} />
          {entry?.hasEntryPassword ? 'Change entry password' : 'Add entry password'}
        </button>

        {showPassSection && (
          <div style={{ marginTop: 12, padding: 16, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text3)' }}>
              This adds a second lock — only you can open this entry even within the vault.
            </p>
            <div style={{ position: 'relative' }}>
              <div className="field-label">Entry Password</div>
              <input
                className="field-input"
                type={showPass ? 'text' : 'password'}
                value={entryPassword}
                onChange={e => setEntryPassword(e.target.value)}
                placeholder="Entry-specific password..."
                style={{ paddingRight: 40 }}
              />
              <button type="button" className="btn-icon" onClick={() => setShowPass(v => !v)}
                style={{ position: 'absolute', right: 8, bottom: 8 }}>
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <div>
              <div className="field-label">Confirm Entry Password</div>
              <input
                className="field-input"
                type={showPass ? 'text' : 'password'}
                value={confirmEntryPass}
                onChange={e => setConfirmEntryPass(e.target.value)}
                placeholder="Repeat..."
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
