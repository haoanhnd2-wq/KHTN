import type { LessonData, SlideItem, SlideVisualType } from '../types/curriculum';

function mapLabVisual(sceneType: LessonData['lab']['sceneType']): SlideVisualType {
  switch (sceneType) {
    case 'states':
      return 'phase_states';
    case 'atom':
      return 'atom_bohr';
    case 'periodic':
      return 'periodic_grid';
    case 'bond':
    case 'molecule':
      return 'bond_diagram';
    case 'mixture':
      return 'separation_apparatus';
    case 'exothermic':
    case 'combustion':
      return 'energy_profile';
    case 'titration_ph':
      return 'titration_setup';
    case 'precipitate':
      return 'precipitate_beaker';
    case 'metal_acid':
    case 'reaction_gas':
      return 'gas_evolution';
    case 'organic_chain':
      return 'organic_structure';
    case 'polymer':
      return 'polymer_chain';
    default:
      return 'concept_map';
  }
}

/**
 * Generates 26 pedagogically structured slides (Khởi động -> Hình thành kiến thức -> Luyện tập -> Vận dụng -> Củng cố & Dặn dò)
 * aligned with CV 5512 / CTGDPT 2018 & KNTT textbooks.
 */
export function generateSlidesForLesson(lesson: LessonData): SlideItem[] {
  const labVisual = mapLabVisual(lesson.lab.sceneType);
  const c0 = lesson.keyConcepts[0];
  const c1 = lesson.keyConcepts[1] ?? lesson.keyConcepts[0];
  const c2 = lesson.keyConcepts[2] ?? lesson.keyConcepts[0];
  const f0 = lesson.formulas[0];
  const f1 = lesson.formulas[1] ?? lesson.formulas[0];

  const slides: SlideItem[] = [
    // ===== KHỞI ĐỘNG (3 slides) =====
    {
      index: 1,
      stage: 'Khởi động',
      title: lesson.title,
      subtitle: `Khoa học tự nhiên ${lesson.grade} · Bộ sách Kết nối tri thức với cuộc sống · ${lesson.lessonNumber}`,
      bullets: [
        `Chuyên đề: ${lesson.chapter}`,
        `Thời lượng dự kiến: ${lesson.periods} tiết học · Học kì ${lesson.semester}`,
        'Đơn vị: Tổ KHTN – Trường THCS Trường Vinh 1, Nghệ An',
      ],
      visualType: 'hero',
      visualCaption: `Minh họa trực quan chủ đề ${lesson.shortTitle}`,
      speakerNotes: `Chào đón học sinh vào bài học "${lesson.title}". Giới thiệu nhanh mạch kiến thức trọng tâm và kết nối với nguồn học liệu Drive KHTNVinh262026.`,
    },
    {
      index: 2,
      stage: 'Khởi động',
      title: 'Yêu cầu cần đạt của bài học',
      subtitle: 'Chuẩn năng lực môn Khoa học tự nhiên – Chương trình GDPT 2018',
      bullets: lesson.objectives,
      visualType: 'objectives',
      visualCaption: 'Bản đồ mục tiêu năng lực nhận thức, tìm hiểu tự nhiên và vận dụng',
      speakerNotes: 'Giáo viên cho 1 học sinh đọc to mục tiêu, nhấn mạnh kỹ năng quan sát thí nghiệm 3D và giải thích hiện tượng thực tế.',
    },
    {
      index: 3,
      stage: 'Khởi động',
      title: 'Tình huống mở đầu: Khám phá thực tiễn',
      subtitle: 'Thảo luận cặp đôi trong 2 phút (Think – Pair – Share)',
      bullets: [
        lesson.warmupQuestion,
        'Hãy đưa ra giả thuyết ban đầu dựa trên quan sát đời sống hằng ngày.',
        'So sánh ý kiến với bạn bên cạnh trước khi cùng khám phá kiến thức mới.',
      ],
      visualType: 'context',
      visualCaption: 'Câu hỏi gợi mở kích thích tư duy khoa học',
      speakerNotes: 'Thu thập nhanh 2–3 giả thuyết của học sinh lên bảng, không kết luận đúng/sai ngay mà giữ lại để học sinh tự đối chiếu sau phần hình thành kiến thức.',
    },

    // ===== HÌNH THÀNH KIẾN THỨC MỚI (11 slides) =====
    {
      index: 4,
      stage: 'Hình thành kiến thức',
      title: `I. ${c0.title}`,
      subtitle: 'Kiến thức cốt lõi trọng tâm',
      bullets: [c0.summaryHtml, c0.detailHtml],
      visualType: labVisual,
      visualCaption: `Sơ đồ khoa học minh họa: ${c0.title}`,
      speakerNotes: 'Phân tích từng từ khóa in đậm. Yêu cầu học sinh ghi vở ý ngắn gọn và gạch chân bản chất hóa học.',
    },
    {
      index: 5,
      stage: 'Hình thành kiến thức',
      title: `Phân tích sâu: ${c0.title}`,
      subtitle: 'Hiểu rõ bản chất vi mô và dấu hiệu nhận biết',
      bullets: [
        'Bản chất bên trong quyết định tính chất quan sát được bên ngoài.',
        `Ghi nhớ công thức / biểu thức liên quan: ${f0.label}.`,
        'Liên hệ trực tiếp với hiện tượng sẽ thực hành trong Phòng thí nghiệm ảo 3D.',
      ],
      formulaHtml: f0.equationHtml,
      visualType: 'concept_map',
      visualCaption: 'Sơ đồ liên kết khái niệm từ vi mô đến vĩ mô',
      speakerNotes: 'Giải thích rõ ý nghĩa từng ký hiệu hóa học, chỉ số dưới/trên và trạng thái (s), (l), (g), (aq).',
    },
    {
      index: 6,
      stage: 'Hình thành kiến thức',
      title: `II. ${c1.title}`,
      subtitle: 'Mở rộng và phân tích quy luật',
      bullets: [c1.summaryHtml, c1.detailHtml],
      visualType: lesson.grade === 7 ? 'periodic_grid' : lesson.grade === 8 ? 'ph_scale' : 'concept_map',
      visualCaption: `Biểu diễn trực quan: ${c1.title}`,
      speakerNotes: 'Sử dụng kỹ thuật vấn đáp gợi mở giúp học sinh tự rút ra nhận xét từ sơ đồ thay vì đọc chép thụ động.',
    },
    {
      index: 7,
      stage: 'Hình thành kiến thức',
      title: `III. ${c2.title}`,
      subtitle: 'Hệ thống hóa đặc điểm nhận diện',
      bullets: [c2.summaryHtml, c2.detailHtml],
      visualType: labVisual,
      visualCaption: `Cơ chế trực quan cho ${c2.title}`,
      speakerNotes: 'Cho học sinh lấy thêm 2 ví dụ thực tế quen thuộc ở gia đình hoặc vùng đất Nghệ An.',
    },
    {
      index: 8,
      stage: 'Hình thành kiến thức',
      title: 'Bảng so sánh & Phân biệt trọng tâm',
      subtitle: 'Tránh nhầm lẫn giữa hai khái niệm gần nhau',
      bullets: lesson.comparisonRows.map(
        (r) => `<b>${r.criterion}:</b> ${r.colAHeader} (${r.colA}) — ${r.colBHeader} (${r.colB})`
      ),
      comparison: {
        colAHeader: lesson.comparisonRows[0]?.colAHeader ?? 'Nhóm A',
        colBHeader: lesson.comparisonRows[0]?.colBHeader ?? 'Nhóm B',
        rows: lesson.comparisonRows.map((r) => ({
          criterion: r.criterion,
          colA: r.colA,
          colB: r.colB,
        })),
      },
      visualType: 'comparison_table',
      visualCaption: 'Bảng đối chiếu tiêu chí khoa học',
      speakerNotes: 'Tổ chức cho 2 nhóm học sinh thi điền nhanh bảng so sánh trên bảng phụ trong 3 phút.',
    },
    {
      index: 9,
      stage: 'Hình thành kiến thức',
      title: 'Phương trình & Biểu thức hóa học chuẩn',
      subtitle: 'Tuân thủ ký hiệu và trạng thái chất theo chuẩn KNTT',
      bullets: lesson.formulas.map((f) => `<b>${f.label}:</b> ${f.note}`),
      formulaHtml: lesson.formulas.map((f) => f.equationHtml).join('  &nbsp;|&nbsp;  '),
      visualType: 'equation_board',
      visualCaption: 'Bảng công thức, phương trình và trạng thái (s), (l), (g), (aq)',
      speakerNotes: 'Kiểm tra cân bằng số nguyên tử từng nguyên tố ở hai vế và giải thích điều kiện phản ứng trên mũi tên.',
    },
    {
      index: 10,
      stage: 'Hình thành kiến thức',
      title: 'Thí nghiệm ảo 3D: Thiết kế & Dự đoán',
      subtitle: lesson.lab.title,
      bullets: [
        lesson.lab.description,
        `Điều kiện khảo sát: ${lesson.lab.tempLabel} & ${lesson.lab.concLabel}.`,
        'Yêu cầu học sinh ghi dự đoán hiện tượng vào phiếu học tập trước khi chạy mô phỏng.',
      ],
      visualType: labVisual,
      visualCaption: `Sơ đồ thí nghiệm: ${lesson.lab.title}`,
      speakerNotes: 'Chuyển sang tab "Phòng thí nghiệm ảo 3D" để chiếu trực tiếp mô hình WebGL xoay 360° cho cả lớp quan sát.',
    },
    {
      index: 11,
      stage: 'Hình thành kiến thức',
      title: 'Quan sát hiện tượng thí nghiệm',
      subtitle: 'Ghi chép trung thực dữ liệu định tính và định lượng',
      bullets: [
        lesson.lab.observation,
        'Thử nghiệm thay đổi nhiệt độ và nồng độ để so sánh tốc độ/mức độ phản ứng.',
        'Đánh dấu những thay đổi rõ rệt: màu sắc, bọt khí, kết tủa, nhiệt độ.',
      ],
      formulaHtml: lesson.lab.equationHtml,
      visualType: labVisual,
      visualCaption: 'Ghi nhận biến đổi quan sát được qua cảm quan khoa học',
      speakerNotes: 'Hỏi học sinh: "Khi tăng thanh trượt nồng độ/nhiệt độ, hiện tượng thay đổi như thế nào?"',
    },
    {
      index: 12,
      stage: 'Hình thành kiến thức',
      title: 'Giải thích cơ chế khoa học',
      subtitle: 'Kết nối hiện tượng thực nghiệm với bản chất lý thuyết',
      bullets: [
        lesson.lab.explanation,
        `Đối chiếu kết quả với giả thuyết đầu giờ: "${lesson.warmupQuestion}"`,
      ],
      visualType: lesson.lab.isExothermic ? 'energy_profile' : labVisual,
      visualCaption: 'Biểu đồ giải thích cơ chế và năng lượng phản ứng',
      speakerNotes: 'Chốt lại bản chất hóa học một cách súc tích, chuẩn xác để cả lớp ghi nhớ sâu.',
    },
    {
      index: 13,
      stage: 'Hình thành kiến thức',
      title: 'An toàn phòng thí nghiệm & Lưu ý thực hành',
      subtitle: 'Tuân thủ nghiêm ngặt quy tắc an toàn hóa học THCS',
      bullets: lesson.safetyNotes,
      visualType: 'safety_rules',
      visualCaption: 'Biểu tượng cảnh báo và quy tắc thao tác an toàn',
      speakerNotes: 'Nhắc nhở quy trình xử lí tình huống khẩn cấp và thu gom hóa chất thải đúng nơi quy định.',
    },
    {
      index: 14,
      stage: 'Hình thành kiến thức',
      title: 'Những sai lầm thường gặp cần tránh',
      subtitle: 'Phân tích lỗi phổ biến trong bài kiểm tra đánh giá',
      bullets: [
        ...lesson.commonMistakes,
        'Luôn kiểm tra đơn vị đo lường (gam, mol, lít, amu, °C) và trạng thái chất trước khi kết luận.',
      ],
      visualType: 'comparison_table',
      visualCaption: 'Rà soát nhận thức đúng – sai trước khi luyện tập',
      speakerNotes: 'Cho học sinh đánh dấu cảnh báo vào vở để tránh mất điểm oan trong bài kiểm tra 15p và 45p.',
    },

    // ===== LUYỆN TẬP (6 slides) =====
    {
      index: 15,
      stage: 'Luyện tập',
      title: 'Luyện tập 1: Câu hỏi trắc nghiệm nhanh',
      subtitle: `Mức độ: ${lesson.mcqs[0].level} – ${lesson.shortTitle}`,
      bullets: [lesson.mcqs[0].stemHtml],
      quizPreview: lesson.mcqs[0],
      visualType: 'quiz_card',
      visualCaption: 'Thử thách phản xạ nhanh 30 giây',
      speakerNotes: `Đáp án đúng: ${['A', 'B', 'C', 'D'][lesson.mcqs[0].correctIndex]}. Giải thích: ${lesson.mcqs[0].explanation}`,
    },
    {
      index: 16,
      stage: 'Luyện tập',
      title: 'Luyện tập 2: Phân tích bản chất',
      subtitle: `Mức độ: ${lesson.mcqs[1].level} – Củng cố khái niệm`,
      bullets: [lesson.mcqs[1].stemHtml],
      quizPreview: lesson.mcqs[1],
      visualType: 'quiz_card',
      visualCaption: 'Thảo luận nhóm chọn phương án đúng nhất',
      speakerNotes: `Đáp án đúng: ${['A', 'B', 'C', 'D'][lesson.mcqs[1].correctIndex]}. Giải thích: ${lesson.mcqs[1].explanation}`,
    },
    {
      index: 17,
      stage: 'Luyện tập',
      title: 'Luyện tập 3: Vận dụng nhanh',
      subtitle: `Mức độ: ${lesson.mcqs[2].level} – Gắn với thực tiễn`,
      bullets: [lesson.mcqs[2].stemHtml],
      quizPreview: lesson.mcqs[2],
      visualType: 'quiz_card',
      visualCaption: 'Áp dụng kiến thức giải quyết tình huống cụ thể',
      speakerNotes: `Đáp án đúng: ${['A', 'B', 'C', 'D'][lesson.mcqs[2].correctIndex]}. Giải thích: ${lesson.mcqs[2].explanation}`,
    },
    {
      index: 18,
      stage: 'Luyện tập',
      title: 'Luyện tập 4: Đánh giá Đúng / Sai',
      subtitle: 'Cấu trúc mới theo định hướng Thông tư 22/2021',
      bullets: [
        lesson.trueFalse.stemHtml,
        ...lesson.trueFalse.statements.map((st) => `<b>(${st.label})</b> ${st.textHtml}`),
      ],
      visualType: 'quiz_card',
      visualCaption: 'Học sinh giơ thẻ Xanh (Đúng) / Đỏ (Sai)',
      speakerNotes: lesson.trueFalse.statements
        .map((st) => `(${st.label}) ${st.isTrue ? 'Đúng' : 'Sai'}: ${st.explanation}`)
        .join(' | '),
    },
    {
      index: 19,
      stage: 'Luyện tập',
      title: 'Luyện tập 5: Hướng dẫn giải bài tập tự luận',
      subtitle: `Mức độ: ${lesson.essays[0].level} (${lesson.essays[0].points.toFixed(1).replace('.', ',')} điểm)`,
      bullets: [
        lesson.essays[0].promptHtml,
        ...lesson.essays[0].rubricSteps.map(
          (rs, i) => `<b>Bước ${i + 1} (${rs.score.toFixed(2).replace('.', ',')}đ):</b> ${rs.criterionHtml}`
        ),
      ],
      formulaHtml: f1.equationHtml,
      visualType: 'equation_board',
      visualCaption: 'Hướng dẫn trình bày chặt chẽ theo từng bước chấm',
      speakerNotes: 'Gọi 1 học sinh lên bảng trình bày, sau đó cả lớp nhận xét và tự chấm theo thang điểm chi tiết.',
    },
    {
      index: 20,
      stage: 'Luyện tập',
      title: 'Sơ đồ tư duy hệ thống hóa bài học',
      subtitle: 'Ghi nhớ nhanh toàn bộ kiến thức trong 1 trang nhìn',
      bullets: [
        `Trung tâm: ${lesson.shortTitle}`,
        ...lesson.keyConcepts.map((c) => `Nhánh chính: ${c.title}`),
        `Nhánh ứng dụng: ${lesson.applications[0]?.title ?? 'Thực tiễn đời sống'}`,
      ],
      visualType: 'mindmap',
      visualCaption: 'Bản đồ tư duy (Mind Map) tổng kết chương/bài',
      speakerNotes: 'Khuyến khích học sinh tự vẽ lại sơ đồ tư duy bằng bút màu vào vở ôn tập tại nhà.',
    },

    // ===== VẬN DỤNG & LIÊN HỆ THỰC TIỄN (4 slides) =====
    {
      index: 21,
      stage: 'Vận dụng',
      title: 'Ứng dụng trong đời sống & sản xuất',
      subtitle: 'Kết nối tri thức với cuộc sống thực tiễn',
      bullets: lesson.applications.map((a) => `<b>${a.title}:</b> ${a.detail}`),
      visualType: 'application_grid',
      visualCaption: 'Bức tranh ứng dụng khoa học tại địa phương và thế giới',
      speakerNotes: 'Liên hệ sâu hơn với thực tiễn sản xuất, môi trường và đời sống tại Nghệ An.',
    },
    {
      index: 22,
      stage: 'Vận dụng',
      title: 'Hoạt động trải nghiệm / Dự án STEM',
      subtitle: lesson.stemActivity.title,
      bullets: [
        `<b>Mục tiêu:</b> ${lesson.stemActivity.goal}`,
        ...lesson.stemActivity.steps.map((step, i) => `<b>Bước ${i + 1}:</b> ${step}`),
      ],
      visualType: 'stem_project',
      visualCaption: 'Quy trình thiết kế kỹ thuật và thử nghiệm STEM',
      speakerNotes: 'Giao nhiệm vụ thực hiện theo nhóm 4–6 học sinh trong 1 tuần, báo cáo sản phẩm ở tiết sau.',
    },
    {
      index: 23,
      stage: 'Vận dụng',
      title: 'Thử thách mở rộng (Bồi dưỡng HSG)',
      subtitle: 'Phát triển tư duy phân tích và tổng hợp nâng cao',
      bullets: [
        lesson.mcqs[lesson.mcqs.length - 1].stemHtml,
        'Gợi ý tư duy: Lập mối quan hệ giữa dữ kiện bài toán, bảo toàn khối lượng/nguyên tố và phương trình phản ứng.',
      ],
      quizPreview: lesson.mcqs[lesson.mcqs.length - 1],
      visualType: 'metal_series',
      visualCaption: 'Câu hỏi phân hóa mức độ Vận dụng cao (VDC)',
      speakerNotes: `Phân tích kỹ cách tư duy nhanh cho học sinh khá giỏi. Đáp án: ${['A', 'B', 'C', 'D'][lesson.mcqs[lesson.mcqs.length - 1].correctIndex]} — ${lesson.mcqs[lesson.mcqs.length - 1].explanation}`,
    },
    {
      index: 24,
      stage: 'Vận dụng',
      title: 'Bài tập trả lời ngắn (Rèn kỹ năng tính toán)',
      subtitle: 'Kiểm tra độ chính xác số liệu và đơn vị',
      bullets: lesson.shortAnswers.map(
        (sa, i) => `<b>Câu ${i + 1}:</b> ${sa.stemHtml}`
      ),
      visualType: 'equation_board',
      visualCaption: 'Học sinh giải nhanh vào bảng con',
      speakerNotes: lesson.shortAnswers
        .map((sa, i) => `Câu ${i + 1}: ${sa.answer}${sa.unit ? ' ' + sa.unit : ''} (${sa.solutionHtml})`)
        .join(' | '),
    },

    // ===== CỦNG CỐ & DẶN DÒ (2 slides) =====
    {
      index: 25,
      stage: 'Củng cố & Dặn dò',
      title: 'Bảng kiểm tự đánh giá năng lực học sinh',
      subtitle: 'Mức độ hoàn thành sau tiết học (Tốt / Đạt / Cần cố gắng)',
      bullets: [
        `☐ Nắm vững khái niệm cốt lõi về ${lesson.shortTitle}.`,
        '☐ Viết đúng công thức, ký hiệu, phương trình và giải thích hiện tượng Lab 3D.',
        '☐ Giải quyết được câu hỏi trắc nghiệm và tình huống vận dụng thực tiễn.',
        '☐ Hoàn thành tốt nhiệm vụ hợp tác nhóm và quy tắc an toàn thí nghiệm.',
      ],
      visualType: 'checklist',
      visualCaption: 'Đánh giá quá trình theo Thông tư 22/2021/TT-BGDĐT',
      speakerNotes: 'Giáo viên cho học sinh tự đánh giá nhanh bằng cách đánh dấu vào phiếu học tập cuối giờ.',
    },
    {
      index: 26,
      stage: 'Củng cố & Dặn dò',
      title: 'Hướng dẫn học tập ở nhà & Học liệu Drive',
      subtitle: 'Kho tài liệu số: KHTNVinh262026 – Trường THCS Trường Vinh 1',
      bullets: [
        'Hoàn thiện sơ đồ tư duy bài học và làm các bài tập tương ứng trong SBT KHTN (KNTT).',
        'Thực hành lại mô phỏng Phòng thí nghiệm ảo 3D và trả lời câu hỏi kiểm tra nhanh.',
        'Truy cập kho Google Drive KHTNVinh262026 để xem thêm video thí nghiệm và đề ôn luyện.',
        'Chuẩn bị bài học tiếp theo: đọc trước phần Mở đầu và liệt kê câu hỏi thắc mắc.',
      ],
      visualType: 'hero',
      visualCaption: 'Kết thúc bài giảng – Chúc các em học tốt môn KHTN!',
      speakerNotes: 'Dặn dò rõ hạn nộp bài Google Forms (nếu giao qua file CSV Quiz). Chúc các em một ngày học tập vui vẻ và sáng tạo.',
    },
  ];

  return slides;
}
