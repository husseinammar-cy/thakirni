import type { Timestamp } from 'firebase/firestore';

export type Role = 'student' | 'admin';
export type Status = 'pending' | 'active' | 'suspended';
export type ThemePref = 'auto' | 'light' | 'dark';

export interface UserSettings {
  theme: ThemePref;
  studyDays: number[]; // 0=Sunday … 6=Saturday (JS getDay)
  lectureReminderMin: number; // 0 = off
  defaultReminders: { project: number[]; exam: number[] };
  notifications: boolean;
}

export interface UserDoc {
  name: string;
  email: string;
  role: Role;
  status: Status;
  createdAt: Timestamp | null;
  lastActiveAt: Timestamp | null;
  onboarded?: boolean;
  settings: UserSettings;
  stats: { projectsCount: number; examsCount: number; tasksCount: number };
  fcmTokens: string[];
}

export interface Subject { id: string; name: string; doctor: string; color: number }
export type LectureKind = 'theory' | 'lab';
export interface Lecture { id: string; subjectId: string; day: number; start: string; end: string; room: string; doctor: string; kind: LectureKind }

export type ProjectType = 'project' | 'report' | 'homework';
export type ProjectStatus = 'todo' | 'doing' | 'done' | 'submitted';
export interface Subtask { id: string; text: string; done: boolean }
export interface Teammate { name: string; phone?: string }
export interface Project {
  id: string; subjectId: string; title: string; type: ProjectType; dueAt: Timestamp;
  status: ProjectStatus; notes: string; subtasks: Subtask[]; teammates: Teammate[]; reminders: number[];
}

export type ExamType = 'daily' | 'monthly' | 'final' | 'practical';
export interface Exam { id: string; subjectId: string; type: ExamType; at: Timestamp; room: string; notes: string; grade?: string; reminders: number[] }

export interface Task { id: string; title: string; weekKey: string; subjectId?: string | null; dueAt?: Timestamp | null; done: boolean; reminder?: number | null; createdAt?: Timestamp }

export interface Announcement { id: string; title: string; body: string; priority: 'normal' | 'important'; createdAt: Timestamp | null; createdBy: string }

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'auto',
  studyDays: [6, 0, 1, 2, 3, 4],
  lectureReminderMin: 15,
  defaultReminders: { project: [1440, 60], exam: [10080, 1440, 120] },
  notifications: false,
};
