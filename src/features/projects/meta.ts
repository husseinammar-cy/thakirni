import type { ExamType, ProjectStatus, ProjectType } from '@/lib/types';
export const TYPE_LABEL: Record<ProjectType, string> = { project: 'مشروع', report: 'تقرير', homework: 'واجب' };
export const STATUS_LABEL: Record<ProjectStatus, string> = { todo: 'لم يبدأ', doing: 'قيد العمل', done: 'مكتمل', submitted: 'مُسلّم' };
export const EXAM_LABEL: Record<ExamType, string> = { daily: 'يومي', monthly: 'شهري', final: 'فاينل', practical: 'عملي' };

/** يجمع حقلي التاريخ والوقت الأصليين في تاريخ واحد */
export const combine = (date: string, time: string) => { const [y, m, d] = date.split('-').map(Number); const [h, mi] = time.split(':').map(Number); return new Date(y, m - 1, d, h, mi); };
