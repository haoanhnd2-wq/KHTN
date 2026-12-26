import type { ExamData, LessonData, MatrixRow } from '../types/curriculum';

/**
 * Generates authentic Decree 30/2020/ND-CP & Circular 22/2021/TT-BGDDT exams (15-min and 45-min)
 * with complete Matrix, Specification Table, Exam Paper, Answer Key, and Detailed Rubric.
 */
export function generateExamForLesson(lesson: LessonData, type: '15' | '45'): ExamData {
  const is15 = type === '15';
  const examCode = is15 ? `15P-${lesson.grade}01` : `GK${lesson.semester}-${lesson.grade}02`;

  if (is15) {
    // 15-minute exam: 6 MCQ (6.0 pts, 1.0 pt each) + 1 Essay (4.0 pts scaled or 2.0/2.0) -> total 10.0
    const partIMcq = lesson.mcqs.slice(0, 6);
    const essayRaw = lesson.essays[0];
    const scaledFactor = 4.0 / essayRaw.points;
    const partIIIEssays = [
      {
        ...essayRaw,
        points: 4.0,
        rubricSteps: essayRaw.rubricSteps.map((s) => ({
          criterionHtml: s.criterionHtml,
          score: Math.round(s.score * scaledFactor * 4) / 4,
        })),
      },
    ];
    // Adjust final rubric step rounding to hit exact 4.0
    const sumSteps = partIIIEssays[0].rubricSteps.reduce((acc, s) => acc + s.score, 0);
    if (partIIIEssays[0].rubricSteps.length > 0 && Math.abs(sumSteps - 4.0) > 0.001) {
      partIIIEssays[0].rubricSteps[partIIIEssays[0].rubricSteps.length - 1].score += Number(
        (4.0 - sumSteps).toFixed(2)
      );
    }

    const matrix: MatrixRow[] = [
      {
        topic: lesson.chapter,
        unit: `${lesson.lessonNumber}: ${lesson.shortTitle}`,
        nbMcq: partIMcq.filter((q) => q.level === 'NB').length,
        nbTf: 0,
        nbEssay: 0,
        thMcq: partIMcq.filter((q) => q.level === 'TH').length,
        thTf: 0,
        thEssay: 0,
        vdMcq: partIMcq.filter((q) => q.level === 'VD' || q.level === 'VDC').length,
        vdEssay: essayRaw.level === 'VDC' ? 0 : 1,
        vdcEssay: essayRaw.level === 'VDC' ? 1 : 0,
        totalPoints: 10,
        percent: 100,
      },
    ];

    const specification = [
      {
        topic: lesson.shortTitle,
        level: 'Nhận biết (NB)',
        standard: lesson.objectives[0] ?? 'Nêu được kiến thức cơ bản của bài học.',
        questionRef: partIMcq
          .map((q, i) => (q.level === 'NB' ? `Câu ${i + 1}` : null))
          .filter(Boolean)
          .join(', ') || 'Câu 1',
      },
      {
        topic: lesson.shortTitle,
        level: 'Thông hiểu (TH)',
        standard: lesson.objectives[1] ?? 'Giải thích và phân biệt được các khái niệm trọng tâm.',
        questionRef: partIMcq
          .map((q, i) => (q.level === 'TH' ? `Câu ${i + 1}` : null))
          .filter(Boolean)
          .join(', ') || 'Câu 2, 3',
      },
      {
        topic: lesson.shortTitle,
        level: 'Vận dụng & VDC',
        standard: lesson.objectives[2] ?? 'Vận dụng giải bài toán và giải thích hiện tượng thực tiễn.',
        questionRef: `${
          partIMcq
            .map((q, i) => (q.level === 'VD' || q.level === 'VDC' ? `Câu ${i + 1}` : null))
            .filter(Boolean)
            .join(', ') || 'Câu 6'
        }; Tự luận Câu 7`,
      },
    ];

    return {
      type: '15',
      title: `ĐỀ KIỂM TRA THƯỜNG XUYÊN (15 PHÚT)`,
      subtitle: `Môn: Khoa học tự nhiên ${lesson.grade} (Phần Hóa học – KNTT)`,
      durationMinutes: 15,
      examCode,
      academicYear: '2025 – 2026',
      provinceHeader: 'UBND TỈNH NGHỆ AN',
      departmentName: 'PHÒNG GIÁO DỤC VÀ ĐÀO TẠO',
      schoolName: 'TRƯỜNG THCS TRƯỜNG VINH 1',
      grade: lesson.grade,
      lessonTitle: lesson.title,
      chapter: lesson.chapter,
      matrix,
      specification,
      partIMcq,
      partIMcqPointsEach: 1.0,
      partIIIEssays,
      totalPoints: 10.0,
    };
  }

  // 45-minute exam (Midterm / Final format per TT 22/2021):
  // Part I: 6 MCQ * 0.5 = 3.0 pts
  // Part II: True/False (4 statements * 0.25 = 1.0 pt) + Short Answer (2 items * 0.5 = 1.0 pt) = 2.0 pts
  // Part III: Essays scaled to 5.0 pts total
  const partIMcq = lesson.mcqs.slice(0, 6);
  const rawEssays = lesson.essays.length >= 2 ? lesson.essays : [...lesson.essays, {
    promptHtml: `Từ kết quả mô phỏng thí nghiệm <b>"${lesson.lab.title}"</b>: Hãy viết phương trình hóa học (hoặc biểu thức quá trình), mô tả ngắn gọn hiện tượng quan sát được và giải thích bản chất khoa học.`,
    promptPlain: `Từ thí nghiệm ${lesson.lab.title}, hãy viết phương trình, nêu hiện tượng và giải thích khoa học.`,
    points: 2.5,
    level: 'TH' as const,
    rubricSteps: [
      { criterionHtml: `Viết đúng phương trình / biểu thức: ${lesson.lab.equationHtml}.`, score: 0.75 },
      { criterionHtml: `Mô tả đúng hiện tượng: ${lesson.lab.observation}`, score: 0.75 },
      { criterionHtml: `Giải thích đúng bản chất khoa học: ${lesson.lab.explanation}`, score: 1.0 },
    ],
  }];

  const rawTotal = rawEssays.reduce((acc, e) => acc + e.points, 0);
  const scale = 5.0 / rawTotal;
  const partIIIEssays = rawEssays.map((e, idx) => {
    const targetPts =
      idx === rawEssays.length - 1
        ? Number(
            (
              5.0 -
              rawEssays
                .slice(0, -1)
                .reduce((acc, prev) => acc + Math.round(prev.points * scale * 4) / 4, 0)
            ).toFixed(2)
          )
        : Math.round(e.points * scale * 4) / 4;

    const stepScale = targetPts / e.points;
    const rubricSteps = e.rubricSteps.map((st) => ({
      criterionHtml: st.criterionHtml,
      score: Math.round(st.score * stepScale * 4) / 4,
    }));
    const sSum = rubricSteps.reduce((acc, st) => acc + st.score, 0);
    if (rubricSteps.length > 0 && Math.abs(sSum - targetPts) > 0.001) {
      rubricSteps[rubricSteps.length - 1].score = Number(
        (rubricSteps[rubricSteps.length - 1].score + (targetPts - sSum)).toFixed(2)
      );
    }

    return {
      ...e,
      points: targetPts,
      rubricSteps,
    };
  });

  const nbCount = partIMcq.filter((q) => q.level === 'NB').length;
  const thCount = partIMcq.filter((q) => q.level === 'TH').length;
  const vdCount = partIMcq.filter((q) => q.level === 'VD' || q.level === 'VDC').length;

  const matrix: MatrixRow[] = [
    {
      topic: lesson.chapter,
      unit: `Trắc nghiệm khách quan (Phần I & II)`,
      nbMcq: nbCount,
      nbTf: lesson.trueFalse.statements.filter((s) => s.level === 'NB').length,
      nbEssay: 0,
      thMcq: thCount,
      thTf: lesson.trueFalse.statements.filter((s) => s.level === 'TH').length,
      thEssay: 0,
      vdMcq: vdCount,
      vdEssay: 0,
      vdcEssay: 0,
      totalPoints: 5.0,
      percent: 50,
    },
    {
      topic: lesson.chapter,
      unit: `Tự luận & Thực nghiệm (Phần III)`,
      nbMcq: 0,
      nbTf: 0,
      nbEssay: 0,
      thMcq: 0,
      thTf: 0,
      thEssay: partIIIEssays.filter((e) => e.level === 'TH').length,
      vdMcq: 0,
      vdEssay: partIIIEssays.filter((e) => e.level === 'VD').length,
      vdcEssay: partIIIEssays.filter((e) => e.level === 'VDC').length,
      totalPoints: 5.0,
      percent: 50,
    },
  ];

  const specification = [
    {
      topic: lesson.shortTitle,
      level: 'Nhận biết (NB)',
      standard: lesson.objectives[0] ?? 'Nhận biết đúng khái niệm, tính chất và kí hiệu cơ bản.',
      questionRef: 'Phần I (câu NB), Phần II (Đ/S ý a)',
    },
    {
      topic: lesson.shortTitle,
      level: 'Thông hiểu (TH)',
      standard: lesson.objectives[1] ?? 'Phân biệt, giải thích được hiện tượng và cơ chế hóa học.',
      questionRef: 'Phần I (câu TH), Phần II (Đ/S, trả lời ngắn), Tự luận thí nghiệm',
    },
    {
      topic: lesson.shortTitle,
      level: 'Vận dụng (VD)',
      standard: lesson.objectives[2] ?? 'Vận dụng kiến thức giải bài toán định lượng và thực tiễn.',
      questionRef: 'Phần I (câu VD), Tự luận vận dụng',
    },
    {
      topic: lesson.shortTitle,
      level: 'Vận dụng cao (VDC)',
      standard: 'Phân tích tổng hợp nhiều dữ kiện, giải quyết vấn đề mở trong đời sống.',
      questionRef: 'Câu phân hóa cuối bài / Tự luận nâng cao',
    },
  ];

  return {
    type: '45',
    title: `ĐỀ KIỂM TRA ĐỊNH KÌ (${lesson.semester === 1 ? 'GIỮA KÌ I' : 'GIỮA KÌ II'} – 45 PHÚT)`,
    subtitle: `Môn: Khoa học tự nhiên ${lesson.grade} (Phần Hóa học – KNTT)`,
    durationMinutes: 45,
    examCode,
    academicYear: '2025 – 2026',
    provinceHeader: 'UBND TỈNH NGHỆ AN',
    departmentName: 'PHÒNG GIÁO DỤC VÀ ĐÀO TẠO',
    schoolName: 'TRƯỜNG THCS TRƯỜNG VINH 1',
    grade: lesson.grade,
    lessonTitle: lesson.title,
    chapter: lesson.chapter,
    matrix,
    specification,
    partIMcq,
    partIMcqPointsEach: 0.5,
    partIITrueFalse: lesson.trueFalse,
    partIIShort: lesson.shortAnswers.slice(0, 2),
    partIIIEssays,
    totalPoints: 10.0,
  };
}
