import type { LeaveRecord, LocalUser } from '../types';

const userKey = 'leaveit:user:v1';
const recordsKey = 'leaveit:records:v1';

export function getLocalUser(): LocalUser | null {
  try { return JSON.parse(localStorage.getItem(userKey) ?? 'null') as LocalUser | null; } catch { return null; }
}

export function setLocalUser(user: LocalUser | null) {
  if (user) localStorage.setItem(userKey, JSON.stringify(user));
  else localStorage.removeItem(userKey);
}

export function getLocalRecords(userId: string): LeaveRecord[] {
  try {
    const all = JSON.parse(localStorage.getItem(recordsKey) ?? '{}') as Record<string, LeaveRecord[]>;
    return all[userId] ?? [];
  } catch { return []; }
}

export function saveLocalRecord(userId: string, record: LeaveRecord) {
  const all = JSON.parse(localStorage.getItem(recordsKey) ?? '{}') as Record<string, LeaveRecord[]>;
  const records = all[userId] ?? [];
  all[userId] = [record, ...records.filter((item) => item.id !== record.id)];
  localStorage.setItem(recordsKey, JSON.stringify(all));
}

export function deleteLocalRecord(userId: string, id: string) {
  const all = JSON.parse(localStorage.getItem(recordsKey) ?? '{}') as Record<string, LeaveRecord[]>;
  all[userId] = (all[userId] ?? []).filter((item) => item.id !== id);
  localStorage.setItem(recordsKey, JSON.stringify(all));
}

export function clearLocalAccount(userId: string) {
  const all = JSON.parse(localStorage.getItem(recordsKey) ?? '{}') as Record<string, LeaveRecord[]>;
  delete all[userId];
  localStorage.setItem(recordsKey, JSON.stringify(all));
  setLocalUser(null);
}
