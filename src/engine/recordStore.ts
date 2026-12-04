import type { AlchemyRecord } from '../types';

const STORAGE_KEY = 'liandan_xiuxian_records_v1';
const MAX_RECORDS = 50;

export function loadRecords(): AlchemyRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECORDS) : [];
  } catch {
    return [];
  }
}

export function appendRecord(record: AlchemyRecord): AlchemyRecord[] {
  const existing = loadRecords();
  // 防重复追加同一炉
  const dedup = existing.filter((r) => r.id !== record.id);
  const next = [record, ...dedup].slice(0, MAX_RECORDS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 忽略隐私模式写入错误
  }
  return next;
}

export function clearRecords(): AlchemyRecord[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return [];
}
