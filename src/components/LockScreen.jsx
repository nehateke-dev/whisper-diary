import { useState } from 'react';
import { Lock, Eye, EyeOff, KeyRound } from 'lucide-react';
import { useDiary } from '../hooks/useDiary';

export default function LockScreen() {
  const { setupMaster, unlockMaster, loading, error, setError, hasMaster } = useDiary();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);

  const isSetup = !hasMaster;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!password.trim()) return;
    if (isSetup) {
      if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
      if (password !== confirm) { setError('Passwords do not match.'); return; }
      await setupMaster(password);
    } else {
      await unlockMaster(password);
    }
  }

  return (
    <div className="lock-screen">
      <div className="lock-card">
        <div className="lock-icon-wrap">
          <div className="lock-icon-circle">
            <Lock size={28} />
          </div>
        </div>

        <h1 className="lock-title"><span>W</span>hispers Within</h1>
        <p className="lock-sub">
          {isSetup ? 'create your vault' : 'enter your master password'}
        </p>

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div className="field-label">Master Password</div>
            <div style={{ position: 'relative' }}>
              <input
                className="field-input"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={isSetup ? 'Choose a strong password...' : 'Your secret key...'}
                autoFocus
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                className="btn-icon"
                onClick={() => setShow(v => !v)}
                style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)' }}
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {isSetup && (
            <div>
              <div className="field-label">Confirm Password</div>
              <input
                className="field-input"
                type={show ? 'text' : 'password'}
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                placeholder="Repeat your password..."
              />
            </div>
          )}

          <button
            className="btn-primary"
            type="submit"
            disabled={loading}
            style={{ marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <KeyRound size={15} />
            {loading ? 'Working...' : isSetup ? 'Create Vault' : 'Unlock Vault'}
          </button>
        </form>

        {isSetup && (
          <p style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text3)', marginTop: 20, lineHeight: 1.6 }}>
            Your diary is encrypted with AES-256. If you forget your master password, your entries cannot be recovered.
          </p>
        )}
      </div>
    </div>
  );
}
