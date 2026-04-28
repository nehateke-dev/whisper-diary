const VAULT_KEY = 'whisper_vault';
const MASTER_KEY = 'whisper_master';

export function getVault() {
  try {
    return JSON.parse(localStorage.getItem(VAULT_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveVault(vault) {
  localStorage.setItem(VAULT_KEY, JSON.stringify(vault));
}

export function getMasterHash() {
  return localStorage.getItem(MASTER_KEY);
}

export function saveMasterHash(hash) {
  localStorage.setItem(MASTER_KEY, hash);
}

export function hasMaster() {
  return !!localStorage.getItem(MASTER_KEY);
}

export function clearAll() {
  localStorage.removeItem(VAULT_KEY);
  localStorage.removeItem(MASTER_KEY);
}
