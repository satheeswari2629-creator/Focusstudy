import type { AppItem, AppState } from '../types';

export const APPS: AppItem[] = [
  { id: 'calc', name: 'Calculator', icon: '🧮' },
  { id: 'notes', name: 'Notes / Docs', icon: '📝' },
  { id: 'pdf', name: 'PDF Reader', icon: '📄' },
  { id: 'anki', name: 'Anki Flashcards', icon: '🗂️' },
  { id: 'insta', name: 'Instagram', icon: '📸' },
  { id: 'yt', name: 'YouTube', icon: '▶️' },
  { id: 'tiktok', name: 'TikTok', icon: '🎵' },
  { id: 'discord', name: 'Discord', icon: '💬' },
  { id: 'reddit', name: 'Reddit', icon: '👽' },
];

export const DEFAULT_STATE: AppState = {
  loggedIn: false,
  email: 'alex.student@uni.edu',
  streak: 6,
  bestStreak: 9,
  freezes: 1,
  completedToday: false,
  periodDays: 7,
  defaultAllowed: ['calc', 'notes', 'pdf', 'anki'],
  schedules: [
    {
      id: 1,
      subject: 'Physics — Past Papers',
      start: '09:00',
      end: '10:50',
      focus: 50,
      shortBreak: 10,
      longBreak: 15,
      allowed: ['calc', 'pdf', 'notes'],
    },
    {
      id: 2,
      subject: 'Calculus II — Problem Set',
      start: '14:00',
      end: '15:30',
      focus: 25,
      shortBreak: 5,
      longBreak: 15,
      allowed: ['calc', 'notes'],
    },
    {
      id: 3,
      subject: 'Biology — Anki Review',
      start: '18:00',
      end: '19:00',
      focus: 50,
      shortBreak: 10,
      longBreak: 15,
      allowed: ['anki', 'notes'],
    },
  ],
};
