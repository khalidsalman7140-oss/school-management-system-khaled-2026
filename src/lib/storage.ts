// Legacy localStorage storage - kept for backward compatibility
// Main data now stored in Supabase via src/lib/db.ts

import { DEFAULT_GRADES, DEFAULT_SECTIONS, DEFAULT_SUBJECTS } from '@/constants';
import type { Grade, Section, Subject } from '@/types';

const KEYS = {
  grades: 'ikhlas_grades',
  sections: 'ikhlas_sections',
  subjects: 'ikhlas_subjects',
};

function getItem<T>(key: string): T[] {
  try { const d = localStorage.getItem(key); return d ? JSON.parse(d) : []; } catch { return []; }
}
function setItem<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export function initializeDefaults() {
  if (!localStorage.getItem(KEYS.grades)) setItem(KEYS.grades, DEFAULT_GRADES);
  if (!localStorage.getItem(KEYS.sections)) setItem(KEYS.sections, DEFAULT_SECTIONS);
  if (!localStorage.getItem(KEYS.subjects)) setItem(KEYS.subjects, DEFAULT_SUBJECTS);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Legacy local functions kept for compatibility
export const getGrades = (): Grade[] => getItem<Grade>(KEYS.grades);
export const getSections = (): Section[] => getItem<Section>(KEYS.sections);
export const getSubjects = (): Subject[] => getItem<Subject>(KEYS.subjects);
export const saveGrade = (g: Grade) => { const arr = getGrades(); arr.push(g); setItem(KEYS.grades, arr); };
export const saveSection = (s: Section) => { const arr = getSections(); arr.push(s); setItem(KEYS.sections, arr); };
export const saveSubject = (s: Subject) => { const arr = getSubjects(); arr.push(s); setItem(KEYS.subjects, arr); };
export const deleteGrade = (id: string) => setItem(KEYS.grades, getGrades().filter(g => g.id !== id));
export const deleteSection = (id: string) => setItem(KEYS.sections, getSections().filter(s => s.id !== id));
export const deleteSubject = (id: string) => setItem(KEYS.subjects, getSubjects().filter(s => s.id !== id));

// Stub functions for compatibility
export const getStudents = () => [];
export const getFees = () => [];
export const getMarks = () => [];
export const getAttendance = () => [];
export const getBooks = () => [];
export const getStats = () => ({ totalStudents: 0, maleStudents: 0, femaleStudents: 0, totalFees: 0, totalBooks: 0, presentToday: 0, totalInvoices: 0 });

export const setAuth = (user: { email: string; name: string; role: string }) => {
  localStorage.setItem('ikhlas_auth_legacy', JSON.stringify(user));
};
export const getAuth = () => null; // Now handled by Supabase auth
export const clearAuth = () => localStorage.removeItem('ikhlas_auth_legacy');
