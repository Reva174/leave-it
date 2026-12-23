import { generateTemplate } from '../lib/generator';
import { clearLocalAccount, deleteLocalRecord, getLocalRecords, saveLocalRecord, setLocalUser } from '../lib/localStore';
import type { GeneratedMessage, GenerationInput, LeaveRecord, LocalUser } from '../types';

class ApiOffline extends Error {}
class ApiUnauthorized extends Error {}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  const baseUrl = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
  try {
    response = await fetch(`${baseUrl}/api${path}`, {
      ...init,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...init.headers }
    });
  } catch {
    throw new ApiOffline('API unavailable');
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) throw new ApiUnauthorized(body.message ?? 'Please log in again.');
    if (response.status >= 500) throw new ApiOffline(body.message ?? 'API unavailable');
    throw new Error(body.message ?? 'Request failed');
  }
  return body as T;
}

export async function currentUser(): Promise<LocalUser | null | undefined> {
  try {
    const data = await api<{ user: { id: string; name: string; email: string } }>('/auth/me');
    return { ...data.user, mode: 'remote' };
  } catch (error) {
    if (error instanceof ApiUnauthorized) return null;
    if (error instanceof ApiOffline) return undefined;
    throw error;
  }
}

export async function register(name: string, email: string, password: string): Promise<LocalUser> {
  try {
    const data = await api<{ user: { id: string; name: string; email: string } }>('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
    const user: LocalUser = { ...data.user, mode: 'remote' };
    setLocalUser(user);
    return user;
  } catch (error) {
    if (!(error instanceof ApiOffline)) throw error;
    const user: LocalUser = { id: `local-${crypto.randomUUID()}`, name, email, mode: 'local' };
    setLocalUser(user);
    return user;
  }
}

export async function login(email: string, password: string): Promise<LocalUser> {
  try {
    const data = await api<{ user: { id: string; name: string; email: string } }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    const user: LocalUser = { ...data.user, mode: 'remote' };
    setLocalUser(user);
    return user;
  } catch (error) {
    if (!(error instanceof ApiOffline)) throw error;
    const local = { id: `local-${btoa(email.toLowerCase()).replaceAll('=', '')}`, name: email.split('@')[0], email, mode: 'local' as const };
    setLocalUser(local);
    return local;
  }
}

export async function logout(user: LocalUser) {
  if (user.mode === 'remote') await api('/auth/logout', { method: 'POST' }).catch(() => undefined);
  setLocalUser(null);
}

export async function generate(input: GenerationInput, useAI: boolean, mode: LocalUser['mode']): Promise<GeneratedMessage> {
  if (mode === 'local') return { ...generateTemplate(input), localFallback: true };
  try {
    return await api<GeneratedMessage>('/leave/generate', { method: 'POST', body: JSON.stringify({ ...input, useAI }) });
  } catch (error) {
    if (!(error instanceof ApiOffline)) throw error;
    return { ...generateTemplate(input), localFallback: true };
  }
}

export async function listRecords(user: LocalUser): Promise<LeaveRecord[]> {
  if (user.mode === 'local') return getLocalRecords(user.id);
  const data = await api<{ leaveRequests: LeaveRecord[] }>('/leave');
  return data.leaveRequests;
}

export async function saveRecord(user: LocalUser, record: LeaveRecord): Promise<LeaveRecord> {
  if (user.mode === 'local') {
    saveLocalRecord(user.id, record);
    return record;
  }
  const data = await api<{ leaveRequest: LeaveRecord }>('/leave', { method: 'POST', body: JSON.stringify(record) });
  return data.leaveRequest;
}

export async function updateRecord(user: LocalUser, record: LeaveRecord): Promise<LeaveRecord> {
  if (user.mode === 'local') {
    saveLocalRecord(user.id, record);
    return record;
  }
  const data = await api<{ leaveRequest: LeaveRecord }>(`/leave/${record.id}`, { method: 'PATCH', body: JSON.stringify(record) });
  return data.leaveRequest;
}

export async function removeRecord(user: LocalUser, record: LeaveRecord) {
  if (user.mode === 'local') deleteLocalRecord(user.id, record.id);
  else await api(`/leave/${record.id}`, { method: 'DELETE' });
}

export async function sendFeedback(user: LocalUser, record: LeaveRecord): Promise<LeaveRecord> {
  if (!record.feedback) return record;
  if (user.mode === 'local') {
    saveLocalRecord(user.id, record);
    return record;
  }
  const data = await api<{ feedback: LeaveRecord['feedback'] }>('/feedback', { method: 'POST', body: JSON.stringify({ leaveRequestId: record.id, ...record.feedback }) });
  return { ...record, feedback: data.feedback };
}

export async function deleteFeedback(user: LocalUser, record: LeaveRecord): Promise<LeaveRecord> {
  if (user.mode === 'local') {
    const updated = { ...record, status: 'Sent' as const, feedback: undefined };
    saveLocalRecord(user.id, updated);
    return updated;
  }
  if (!record.feedback) return record;
  await api(`/feedback/${(record.feedback as LeaveRecord['feedback'] & { id?: string }).id}`, { method: 'DELETE' });
  return { ...record, status: 'Sent', feedback: undefined };
}

export async function deleteAccount(user: LocalUser) {
  if (user.mode === 'remote') await api('/auth/me', { method: 'DELETE' });
  clearLocalAccount(user.id);
}

export async function savePreferences(user: LocalUser, preferences: { preferredTone: string; preferredFormat: string; theme: string }) {
  if (user.mode === 'remote') return api('/preferences', { method: 'PATCH', body: JSON.stringify(preferences) });
  localStorage.setItem(`leaveit:preferences:${user.id}`, JSON.stringify(preferences));
  return preferences;
}

export async function getPreferences(user: LocalUser) {
  if (user.mode === 'remote') {
    const data = await api<{ preference: Partial<{ preferredTone: string; preferredFormat: string; theme: string }> | null }>('/preferences');
    return data.preference ?? {};
  }
  try { return JSON.parse(localStorage.getItem(`leaveit:preferences:${user.id}`) ?? '{}') as Partial<{ preferredTone: string; preferredFormat: string; theme: string }>; } catch { return {}; }
}
