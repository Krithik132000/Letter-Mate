export const HISTORY_KEY = 'studentLetterGenerator.letterHistory';
export const USAGE_KEY = 'studentLetterGenerator.formatUsage';
const read = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(key)); return value && typeof value === 'object' ? value : fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
export const loadHistory = () => { const value = read(HISTORY_KEY, []); return Array.isArray(value) ? value : []; };
export const saveHistory = history => write(HISTORY_KEY, history.slice(0, 100));
export const loadUsage = () => read(USAGE_KEY, {});
export const saveUsage = usage => write(USAGE_KEY, usage);
export const makeHistoryEntry = ({ format, formData, letter }) => ({ id: crypto.randomUUID(), formatId: format.id, formatName: format.name, generatedAt: new Date().toISOString(), updatedAt: new Date().toISOString(), title: String(letter.subject || format.name).trim().slice(0, 100), formData, letter });
