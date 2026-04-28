import { createContext, useContext, useState, useCallback } from 'react';
import { encrypt, decrypt, hashPassword, verifyPassword } from '../utils/crypto';
import { getVault, saveVault, getMasterHash, saveMasterHash, hasMaster } from '../utils/storage';

const DiaryContext = createContext(null);

export function DiaryProvider({ children }) {
  const [unlocked, setUnlocked] = useState(false);
  const [masterPassword, setMasterPassword] = useState('');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const setupMaster = useCallback(async (password) => {
    setLoading(true);
    setError('');
    try {
      const hash = await hashPassword(password);
      saveMasterHash(hash);
      setMasterPassword(password);
      setUnlocked(true);
      setEntries([]);
    } catch (e) {
      setError('Failed to setup vault.');
    }
    setLoading(false);
  }, []);

  const unlockMaster = useCallback(async (password) => {
    setLoading(true);
    setError('');
    try {
      const hash = getMasterHash();
      const valid = await verifyPassword(password, hash);
      if (!valid) {
        setError('Wrong password. Try again.');
        setLoading(false);
        return false;
      }
      const vault = getVault();
      const loadedEntries = [];
      for (const id of Object.keys(vault)) {
        const entry = vault[id];
        loadedEntries.push({
          id,
          title: entry.title,
          mood: entry.mood,
          tags: entry.tags || [],
          createdAt: entry.createdAt,
          updatedAt: entry.updatedAt,
          hasEntryPassword: entry.hasEntryPassword || false,
          encryptedContent: entry.encryptedContent,
          encryptedContentMaster: entry.encryptedContentMaster,
          locked: entry.hasEntryPassword,
          content: null,
        });
      }
      loadedEntries.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      setEntries(loadedEntries);
      setMasterPassword(password);
      setUnlocked(true);
      setLoading(false);
      return true;
    } catch (e) {
      setError('Failed to unlock vault.');
      setLoading(false);
      return false;
    }
  }, []);

  const lockApp = useCallback(() => {
    setUnlocked(false);
    setMasterPassword('');
    setEntries([]);
  }, []);

  const createEntry = useCallback(async ({ title, content, mood, tags, entryPassword }) => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const encryptedContentMaster = await encrypt(content, masterPassword);
    let encryptedContent = null;
    if (entryPassword) {
      encryptedContent = await encrypt(content, entryPassword);
    }
    const vault = getVault();
    vault[id] = {
      title,
      mood,
      tags,
      createdAt: now,
      updatedAt: now,
      hasEntryPassword: !!entryPassword,
      encryptedContent,
      encryptedContentMaster,
    };
    saveVault(vault);
    const newEntry = {
      id, title, mood, tags, createdAt: now, updatedAt: now,
      hasEntryPassword: !!entryPassword,
      encryptedContent, encryptedContentMaster,
      locked: false,
      content,
    };
    setEntries(prev => [newEntry, ...prev]);
    return id;
  }, [masterPassword]);

  const updateEntry = useCallback(async (id, { title, content, mood, tags, entryPassword }) => {
    const now = new Date().toISOString();
    const encryptedContentMaster = await encrypt(content, masterPassword);
    const vault = getVault();
    if (vault[id]) {
      const prev = vault[id];
      const shouldKeepEntryPassword = entryPassword === undefined;
      let nextHasEntryPassword = !!prev.hasEntryPassword;
      let nextEncryptedContent = prev.encryptedContent ?? null;

      if (!shouldKeepEntryPassword) {
        if (entryPassword) {
          nextEncryptedContent = await encrypt(content, entryPassword);
          nextHasEntryPassword = true;
        } else {
          nextEncryptedContent = null;
          nextHasEntryPassword = false;
        }
      }

      vault[id] = {
        ...prev,
        title, mood, tags,
        updatedAt: now,
        hasEntryPassword: nextHasEntryPassword,
        encryptedContent: nextEncryptedContent,
        encryptedContentMaster,
      };
      saveVault(vault);
    }
    setEntries(prev => prev.map(e => e.id === id
      ? (() => {
          const shouldKeepEntryPassword = entryPassword === undefined;
          const nextHasEntryPassword = shouldKeepEntryPassword ? e.hasEntryPassword : !!entryPassword;
          const nextEncryptedContent = shouldKeepEntryPassword ? e.encryptedContent : (entryPassword ? vault[id]?.encryptedContent : null);
          return { ...e, title, mood, tags, updatedAt: now, hasEntryPassword: nextHasEntryPassword, encryptedContent: nextEncryptedContent, encryptedContentMaster, content, locked: false };
        })()
      : e
    ));
  }, [masterPassword]);

  const deleteEntry = useCallback((id) => {
    const vault = getVault();
    delete vault[id];
    saveVault(vault);
    setEntries(prev => prev.filter(e => e.id !== id));
  }, []);

  const relockEntry = useCallback((id) => {
    if (!id) return;
    setEntries(prev => prev.map(e => {
      if (e.id !== id) return e;
      if (!e.hasEntryPassword) return e;
      return { ...e, locked: true, content: null };
    }));
  }, []);

  const unlockEntry = useCallback(async (id, entryPassword) => {
    const entry = entries.find(e => e.id === id);
    if (!entry) return false;
    const content = await decrypt(entry.encryptedContent, entryPassword);
    if (content === null) return false;
    setEntries(prev => prev.map(e => e.id === id ? { ...e, locked: false, content } : e));
    return true;
  }, [entries]);

  const openEntry = useCallback(async (id) => {
    const entry = entries.find(e => e.id === id);
    if (!entry) return;
    if (!entry.hasEntryPassword) {
      const content = await decrypt(entry.encryptedContentMaster, masterPassword);
      setEntries(prev => prev.map(e => e.id === id ? { ...e, content, locked: false } : e));
    }
  }, [entries, masterPassword]);

  return (
    <DiaryContext.Provider value={{
      unlocked, loading, error, entries, masterPassword,
      hasMaster: hasMaster(),
      setupMaster, unlockMaster, lockApp,
      createEntry, updateEntry, deleteEntry,
      unlockEntry, openEntry,
      relockEntry,
      setError,
    }}>
      {children}
    </DiaryContext.Provider>
  );
}

export function useDiary() {
  return useContext(DiaryContext);
}
