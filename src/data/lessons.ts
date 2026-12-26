import type { GradeLevel, LessonData } from '../types/curriculum';
import { LESSONS_6_7 } from './lessons67';
import { LESSONS_8_9 } from './lessons89';

export const ALL_LESSONS: LessonData[] = [...LESSONS_6_7, ...LESSONS_8_9];

export const GRADES: { grade: GradeLevel; label: string; focus: string }[] = [
  { grade: 6, label: 'Lớp 6', focus: 'Chất quanh ta & Hỗn hợp' },
  { grade: 7, label: 'Lớp 7', focus: 'Nguyên tử, BTH & Liên kết' },
  { grade: 8, label: 'Lớp 8', focus: 'Phản ứng, Acid – Base – Muối' },
  { grade: 9, label: 'Lớp 9', focus: 'Kim loại & Hóa hữu cơ' },
];

export function getLessonsByGrade(grade: GradeLevel): LessonData[] {
  return ALL_LESSONS.filter((l) => l.grade === grade);
}

export function getLessonById(id: string): LessonData {
  return ALL_LESSONS.find((l) => l.id === id) ?? ALL_LESSONS[0];
}
