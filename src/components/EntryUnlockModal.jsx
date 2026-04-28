import { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { useDiary } from '../hooks/useDiary';

export default function EntryUnlockModal({ entryId, onClose }) {
  const { unlockEntry } = useDiary();
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleUnlock(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const ok = await unlockEntry(entryId, password);
    if (!ok) {
      setError('Wrong password.');
    } else {
      onClose();
    }
    setLoading(false);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <Lock size={18} style={{ color: 'var(--accent)' }} />
          <h2 className="modal-title">Entry locked</h2>
        </div>
        <p className="modal-sub">This entry has its own password. Enter it to read.</p>

        {error && <div className="error-msg" style={{ marginBottom: 12 }}>{error}</div>}

        <form onSubmit={handleUnlock} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ position: 'relative' }}>
            <input
              className="field-input"
              type={show ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Entry password..."
              autoFocus
              style={{ paddingRight: 40 }}
            />
            <button
              type="button"
              className="btn-icon"
              onClick={() => setShow(v => !v)}
              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)' }}
            >
              {show ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? '...' : 'Unlock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
