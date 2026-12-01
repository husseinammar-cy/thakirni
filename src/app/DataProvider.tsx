import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useCollection, type CollState } from '@/hooks/useCollection';
import type { Exam, Lecture, Project, Subject, Task } from '@/lib/types';

interface Data {
  subjects: CollState<Subject>; lectures: CollState<Lecture>; projects: CollState<Project>; exams: CollState<Exam>; tasks: CollState<Task>;
  subjectById: Map<string, Subject>;
}
const Ctx = createContext<Data | null>(null);
export const useData = () => useContext(Ctx)!;

/** اشتراك واحد حي لكل مجموعة (البيانات صغيرة لكل طالب) تتشاركه كل الشاشات والتذكيرات. */
export function DataProvider({ children }: { children: ReactNode }) {
  const subjects = useCollection<Subject>('subjects');
  const lectures = useCollection<Lecture>('lectures');
  const projects = useCollection<Project>('projects');
  const exams = useCollection<Exam>('exams');
  const tasks = useCollection<Task>('tasks');
  const subjectById = useMemo(() => new Map(subjects.data.map((s) => [s.id, s])), [subjects.data]);
  return <Ctx.Provider value={{ subjects, lectures, projects, exams, tasks, subjectById }}>{children}</Ctx.Provider>;
}
