import type { AppState, PeriodDays, SessionPhase, StudySchedule } from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = (await res.json()) as { error?: string };
      if (errBody.error) message = errBody.error;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export interface StartSessionResponse {
  session: {
    id: number;
    schedule_id: number;
    subject: string;
    phase: SessionPhase;
    status: string;
    focus_minutes: number;
  };
  schedule: StudySchedule;
}

export interface CompleteSessionResponse {
  session: {
    id: number;
    status: string;
  };
  state: AppState;
}

export const api = {
  getState: () => request<AppState>('/api/state'),

  login: (email: string) =>
    request<AppState>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  logout: () =>
    request<AppState>('/api/auth/logout', {
      method: 'POST',
    }),

  resetState: () =>
    request<AppState>('/api/state/reset', {
      method: 'POST',
    }),

  updatePeriod: (periodDays: PeriodDays) =>
    request<AppState>('/api/state', {
      method: 'PATCH',
      body: JSON.stringify({ periodDays }),
    }),

  updateAllowlist: (defaultAllowed: string[]) =>
    request<{ defaultAllowed: string[] }>('/api/allowlist', {
      method: 'PUT',
      body: JSON.stringify({ defaultAllowed }),
    }),

  createSchedule: (data: {
    subject: string;
    start: string;
    end: string;
    focus: number;
    shortBreak: number;
    longBreak: number;
    allowed: string[];
  }) =>
    request<StudySchedule>('/api/schedules', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  startSession: (scheduleId: number, allowed: string[]) =>
    request<StartSessionResponse>('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({ scheduleId, allowed }),
    }),

  updateSessionPhase: (sessionId: number, phase: SessionPhase) =>
    request(`/api/sessions/${sessionId}/phase`, {
      method: 'PATCH',
      body: JSON.stringify({ phase }),
    }),

  completeSession: (sessionId: number) =>
    request<CompleteSessionResponse>(`/api/sessions/${sessionId}/complete`, {
      method: 'POST',
    }),

  abandonSession: (sessionId: number) =>
    request(`/api/sessions/${sessionId}/abandon`, {
      method: 'POST',
    }),
};
