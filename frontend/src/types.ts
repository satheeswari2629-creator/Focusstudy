export interface AppItem {
  id: string;
  name: string;
  icon: string;
}

export interface StudySchedule {
  id: number;
  subject: string;
  start: string;
  end: string;
  focus: number;
  shortBreak: number;
  longBreak: number;
  allowed: string[];
}

export type SessionPhase = 'focus' | 'short_break' | 'long_break';

export interface ActiveSession {
  id?: number;
  schedule: StudySchedule;
  phase: SessionPhase;
  secondsLeft: number;
}

export type ViewName = 'dashboard' | 'schedules' | 'allowlist' | 'session';

export type PeriodDays = 7 | 14 | 28;

export interface FeedbackInfo {
  icon: string;
  title: string;
  body: string;
}

export interface AppState {
  loggedIn: boolean;
  email: string;
  streak: number;
  bestStreak: number;
  freezes: number;
  completedToday: boolean;
  periodDays: PeriodDays;
  defaultAllowed: string[];
  schedules: StudySchedule[];
}
