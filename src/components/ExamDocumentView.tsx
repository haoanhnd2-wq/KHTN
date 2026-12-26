import React, { useRef, useState } from 'react';
import { FileDown, Printer, Copy, FileSpreadsheet } from 'lucide-react';
import type { ExamData } from '../types/curriculum';
import {
  copyRichHtmlForGoogleWorkspace,
  downloadGoogleFormsCsv,
  downloadWordDocument,
  triggerPrint,
} from '../utils/exportUtils';

interface ExamDocumentViewProps {
  exam: ExamData;
  onNotify: (msg: string) => void;
}

type DocSection = 'all' | 'matrix' | 'paper' | 'rubric';

export const ExamDocumentView: React.FC<ExamDocumentViewProps> = ({ exam, onNotify }) => {
  const [section, setSection] = useState<DocSection>('all');
  const paperRef = useRef<HTMLDivElement | null>(null);

  const handleExportWord = () => {
    if (!paperRef.current) return;
    downloadWordDocument(
      `DeKiemTra_${exam.type}phut_KHTN${exam.grade}_${exam.lessonTitle}`,
      paperRef.current.innerHTML,
      'portrait'
    );
    onNotify('Đã tải file Word chuẩn Nghị định 30/2020/NĐ-CP (.doc)!');
  };

  const handleCopyDocs = async () => {
    if (!paperRef.current) return;
    const ok = await copyRichHtmlForGoogleWorkspace(
      paperRef.current.innerHTML,
      paperRef.current.innerText
    );
    onNotify(ok ? 'Đã sao chép đề & đáp án — dán vào Google Docs để giữ nguyên bảng biểu!' : 'Không thể sao chép tự động.');
  };

  const handleCsvForms = () => {
    downloadGoogleFormsCsv(exam);
    onNotify('Đã xuất file CSV Quiz chuẩn UTF-8 cho Google Forms!');
  };

  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div className="space-y-5">
      {/* Control & Export Strip */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(
            [
              ['all', 'Xem toàn bộ'],
              ['matrix', 'Ma trận & Đặc tả'],
              ['paper', 'Đề kiểm tra'],
              ['rubric', 'Đáp án & HDC'],
            ] as [DocSection, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                section === id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCsvForms}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>CSV Google Forms</span>
          </button>
          <button
            type="button"
            onClick={handleCopyDocs}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5 text-sky-700" />
            <span>Sao chép Google Docs</span>
          </button>
          <button
            type="button"
            onClick={handleExportWord}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <FileDown className="h-3.5 w-3.5 text-blue-700" />
            <span>Xuất Word (.doc)</span>
          </button>
          <button
            type="button"
            onClick={() => triggerPrint('portrait')}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>In / PDF A4</span>
          </button>
        </div>
      </div>

      {/* Authentic Decree 30/2020/ND-CP A4 Document Sheet */}
      <div className="mx-auto max-w-[860px] rounded-xl border border-slate-300 bg-white p-8 shadow-sm md:p-12 doc-paper">
        <div ref={paperRef} className="doc-times text-[13pt] text-black">
          {/* ====== SECTION 1: MATRIX & SPECIFICATION ====== */}
          {(section === 'all' || section === 'matrix') && (
            <section>
              {/* Administrative Header per Decree 30/2020 */}
              <table className="no-border mb-4" style={{ width: '100%', border: 'none' }}>
                <tbody>
                  <tr>
                    <td style={{ border: 'none', width: '46%', textAlign: 'center', verticalAlign: 'top', padding: 0 }}>
                      <p style={{ margin: 0, fontSize: '12pt' }}>{exam.provinceHeader}</p>
                      <p style={{ margin: 0, fontSize: '12pt' }}>{exam.departmentName}</p>
                      <p style={{ margin: 0, fontSize: '12pt', fontWeight: 'bold' }}>{exam.schoolName}</p>
                      <div style={{ width: '42%', height: '1px', background: '#000', margin: '3px auto 0' }} />
                    </td>
                    <td style={{ border: 'none', width: '54%', textAlign: 'center', verticalAlign: 'top', padding: 0 }}>
                      <p style={{ margin: 0, fontSize: '12pt', fontWeight: 'bold' }}>
                        CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                      </p>
                      <p style={{ margin: 0, fontSize: '12.5pt', fontWeight: 'bold' }}>
                        Độc lập - Tự do - Hạnh phúc
                      </p>
                      <div style={{ width: '48%', height: '1px', background: '#000', margin: '3px auto 0' }} />
                    </td>
                  </tr>
                </tbody>
              </table>

              <div style={{ textAlign: 'center', margin: '12px 0' }}>
                <h2 style={{ fontSize: '14pt', fontWeight: 'bold', margin: '0 0 2px' }}>
                  MA TRẬN VÀ BẢNG ĐẶC TẢ {exam.title}
                </h2>
                <p style={{ fontSize: '12.5pt', margin: 0, fontStyle: 'italic' }}>
                  {exam.subtitle} · Năm học {exam.academicYear} (Theo Thông tư 22/2021/TT-BGDĐT)
                </p>
              </div>

              <h3 style={{ fontSize: '12.5pt', fontWeight: 'bold', marginTop: '10px', marginBottom: '4px' }}>
                1. Khung ma trận đề kiểm tra ({exam.durationMinutes} phút – Thang điểm 10,0)
              </h3>
              <table style={{ fontSize: '11.5pt', marginBottom: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9' }}>
                    <th rowSpan={2} style={{ textAlign: 'center' }}>Chủ đề / Nội dung</th>
                    <th colSpan={3} style={{ textAlign: 'center' }}>Nhận biết (NB)</th>
                    <th colSpan={3} style={{ textAlign: 'center' }}>Thông hiểu (TH)</th>
                    <th colSpan={2} style={{ textAlign: 'center' }}>Vận dụng (VD)</th>
                    <th rowSpan={2} style={{ textAlign: 'center' }}>VDC<br />(TL)</th>
                    <th rowSpan={2} style={{ textAlign: 'center' }}>Tổng<br />điểm</th>
                    <th rowSpan={2} style={{ textAlign: 'center' }}>Tỉ lệ<br />(%)</th>
                  </tr>
                  <tr style={{ backgroundColor: '#f1f5f9', fontSize: '10.5pt' }}>
                    <th style={{ textAlign: 'center' }}>TNKQ</th>
                    <th style={{ textAlign: 'center' }}>Đ/S</th>
                    <th style={{ textAlign: 'center' }}>TL</th>
                    <th style={{ textAlign: 'center' }}>TNKQ</th>
                    <th style={{ textAlign: 'center' }}>Đ/S</th>
                    <th style={{ textAlign: 'center' }}>TL</th>
                    <th style={{ textAlign: 'center' }}>TNKQ</th>
                    <th style={{ textAlign: 'center' }}>TL</th>
                  </tr>
                </thead>
                <tbody>
                  {exam.matrix.map((row, i) => (
                    <tr key={i}>
                      <td>
                        <b>{row.topic}</b>
                        <br />
                        <span style={{ fontSize: '10.5pt' }}>{row.unit}</span>
                      </td>
                      <td style={{ textAlign: 'center' }}>{row.nbMcq || '–'}</td>
                      <td style={{ textAlign: 'center' }}>{row.nbTf || '–'}</td>
                      <td style={{ textAlign: 'center' }}>{row.nbEssay || '–'}</td>
                      <td style={{ textAlign: 'center' }}>{row.thMcq || '–'}</td>
                      <td style={{ textAlign: 'center' }}>{row.thTf || '–'}</td>
                      <td style={{ textAlign: 'center' }}>{row.thEssay || '–'}</td>
                      <td style={{ textAlign: 'center' }}>{row.vdMcq || '–'}</td>
                      <td style={{ textAlign: 'center' }}>{row.vdEssay || '–'}</td>
                      <td style={{ textAlign: 'center' }}>{row.vdcEssay || '–'}</td>
                      <td style={{ textAlign: 'center', fontWeight: 'bold' }}>
                        {row.totalPoints.toFixed(1).replace('.', ',')}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{row.percent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <h3 style={{ fontSize: '12.5pt', fontWeight: 'bold', marginTop: '10px', marginBottom: '4px' }}>
                2. Bảng đặc tả mức độ đánh giá
              </h3>
              <table style={{ fontSize: '11.5pt', marginBottom: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9' }}>
                    <th style={{ width: '20%', textAlign: 'center' }}>Đơn vị kiến thức</th>
                    <th style={{ width: '18%', textAlign: 'center' }}>Mức độ</th>
                    <th style={{ width: '42%', textAlign: 'center' }}>Yêu cầu cần đạt</th>
                    <th style={{ width: '20%', textAlign: 'center' }}>Câu hỏi tương ứng</th>
                  </tr>
                </thead>
                <tbody>
                  {exam.specification.map((sp, i) => (
                    <tr key={i}>
                      <td>{sp.topic}</td>
                      <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{sp.level}</td>
                      <td>{sp.standard}</td>
                      <td style={{ textAlign: 'center' }}>{sp.questionRef}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* ====== SECTION 2: EXAM PAPER ====== */}
          {(section === 'all' || section === 'paper') && (
            <section className={section === 'all' ? 'print-page-break' : ''} style={{ marginTop: section === 'all' ? '28px' : 0 }}>
              <table className="no-border" style={{ width: '100%', border: 'none', marginBottom: '8px' }}>
                <tbody>
                  <tr>
                    <td style={{ border: 'none', width: '44%', textAlign: 'center', verticalAlign: 'top', padding: 0 }}>
                      <p style={{ margin: 0, fontSize: '11.5pt' }}>{exam.departmentName}</p>
                      <p style={{ margin: 0, fontSize: '12pt', fontWeight: 'bold' }}>{exam.schoolName}</p>
                      <div style={{ width: '40%', height: '1px', background: '#000', margin: '3px auto 4px' }} />
                      <p style={{ margin: 0, fontSize: '11pt', fontWeight: 'bold' }}>MÃ ĐỀ: {exam.examCode}</p>
                    </td>
                    <td style={{ border: 'none', width: '56%', textAlign: 'center', verticalAlign: 'top', padding: 0 }}>
                      <p style={{ margin: 0, fontSize: '12.5pt', fontWeight: 'bold' }}>{exam.title}</p>
                      <p style={{ margin: 0, fontSize: '12pt', fontWeight: 'bold' }}>NĂM HỌC {exam.academicYear}</p>
                      <p style={{ margin: 0, fontSize: '12pt' }}>{exam.subtitle}</p>
                      <p style={{ margin: 0, fontSize: '11.5pt', fontStyle: 'italic' }}>
                        Thời gian làm bài: {exam.durationMinutes} phút (không kể thời gian phát đề)
                      </p>
                    </td>
                  </tr>
                </tbody>
              </table>

              <p style={{ borderTop: '1px dashed #64748b', borderBottom: '1px solid #000', padding: '5px 0', margin: '8px 0 12px', fontSize: '12pt' }}>
                Họ và tên học sinh: .......................................................... Lớp: ............ SBD: ............... Điểm: ..........
              </p>

              {/* Part I: MCQ */}
              <h3 style={{ fontSize: '12.5pt', fontWeight: 'bold', margin: '8px 0 6px' }}>
                PHẦN I. TRẮC NGHIỆM KHÁCH QUAN NHIỀU LỰA CHỌN ({(exam.partIMcq.length * exam.partIMcqPointsEach).toFixed(1).replace('.', ',')} điểm)
              </h3>
              <p style={{ fontSize: '12pt', fontStyle: 'italic', marginBottom: '6px' }}>
                Khoanh tròn vào chữ cái đứng trước câu trả lời đúng nhất (mỗi câu đúng được {exam.partIMcqPointsEach.toFixed(1).replace('.', ',')} điểm).
              </p>
              <div style={{ fontSize: '12.5pt' }}>
                {exam.partIMcq.map((q, idx) => (
                  <div key={idx} style={{ marginBottom: '8px' }}>
                    <p style={{ margin: '0 0 3px' }}>
                      <b>Câu {idx + 1}:</b> <span dangerouslySetInnerHTML={{ __html: q.stemHtml }} />
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 16px', paddingLeft: '14px' }}>
                      {q.options.map((opt, oi) => (
                        <div key={oi}>
                          <b>{letters[oi]}.</b> {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Part II: True/False & Short Answer (45-min only) */}
              {exam.partIITrueFalse && (
                <>
                  <h3 style={{ fontSize: '12.5pt', fontWeight: 'bold', margin: '12px 0 4px' }}>
                    PHẦN II. TRẮC NGHIỆM ĐÚNG / SAI VÀ TRẢ LỜI NGẮN (2,0 điểm)
                  </h3>
                  <p style={{ margin: '4px 0' }}>
                    <b>Câu {exam.partIMcq.length + 1} (1,0 điểm):</b>{' '}
                    <span dangerouslySetInnerHTML={{ __html: exam.partIITrueFalse.stemHtml }} />
                  </p>
                  <table style={{ fontSize: '12pt', marginBottom: '8px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8fafc' }}>
                        <th style={{ width: '8%', textAlign: 'center' }}>Ý</th>
                        <th style={{ width: '72%' }}>Nội dung phát biểu</th>
                        <th style={{ width: '10%', textAlign: 'center' }}>Đúng</th>
                        <th style={{ width: '10%', textAlign: 'center' }}>Sai</th>
                      </tr>
                    </thead>
                    <tbody>
                      {exam.partIITrueFalse.statements.map((st) => (
                        <tr key={st.label}>
                          <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{st.label})</td>
                          <td dangerouslySetInnerHTML={{ __html: st.textHtml }} />
                          <td style={{ textAlign: 'center' }}>☐</td>
                          <td style={{ textAlign: 'center' }}>☐</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {exam.partIIShort && (
                    <div style={{ marginTop: '6px' }}>
                      {exam.partIIShort.map((sa, idx) => (
                        <p key={idx} style={{ margin: '4px 0' }}>
                          <b>Câu {exam.partIMcq.length + 2 + idx} (0,5 điểm – Trả lời ngắn):</b>{' '}
                          <span dangerouslySetInnerHTML={{ __html: sa.stemHtml }} />{' '}
                          <span>Trả lời: ..................... {sa.unit ?? ''}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Part III: Essays */}
              <h3 style={{ fontSize: '12.5pt', fontWeight: 'bold', margin: '12px 0 4px' }}>
                {exam.type === '15' ? 'PHẦN II' : 'PHẦN III'}. TỰ LUẬN (
                {exam.partIIIEssays.reduce((a, b) => a + b.points, 0).toFixed(1).replace('.', ',')} điểm)
              </h3>
              {exam.partIIIEssays.map((e, idx) => {
                const qNum =
                  exam.type === '15'
                    ? exam.partIMcq.length + 1 + idx
                    : exam.partIMcq.length + 2 + (exam.partIIShort?.length ?? 0) + idx;
                return (
                  <p key={idx} style={{ margin: '6px 0' }}>
                    <b>
                      Câu {qNum} ({e.points.toFixed(1).replace('.', ',')} điểm):
                    </b>{' '}
                    <span dangerouslySetInnerHTML={{ __html: e.promptHtml }} />
                  </p>
                );
              })}

              <p style={{ textAlign: 'center', fontWeight: 'bold', marginTop: '14px', fontSize: '12pt' }}>
                — HẾT —
              </p>
              <p style={{ textAlign: 'center', fontSize: '11pt', fontStyle: 'italic' }}>
                (Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.)
              </p>
            </section>
          )}

          {/* ====== SECTION 3: ANSWER KEY & GRADING RUBRIC ====== */}
          {(section === 'all' || section === 'rubric') && (
            <section className={section === 'all' ? 'print-page-break' : ''} style={{ marginTop: section === 'all' ? '28px' : 0 }}>
              <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                <h2 style={{ fontSize: '13.5pt', fontWeight: 'bold', margin: 0 }}>
                  ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM — MÃ ĐỀ {exam.examCode}
                </h2>
                <p style={{ fontSize: '12pt', fontStyle: 'italic', margin: 0 }}>
                  {exam.schoolName} · {exam.subtitle}
                </p>
              </div>

              <h3 style={{ fontSize: '12pt', fontWeight: 'bold', margin: '8px 0 4px' }}>
                I. Đáp án trắc nghiệm nhiều lựa chọn
              </h3>
              <table style={{ fontSize: '12pt', textAlign: 'center', marginBottom: '10px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9' }}>
                    <th>Câu</th>
                    {exam.partIMcq.map((_, i) => (
                      <th key={i}>{i + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><b>Đáp án</b></td>
                    {exam.partIMcq.map((q, i) => (
                      <td key={i} style={{ fontWeight: 'bold' }}>
                        {letters[q.correctIndex]}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>

              {exam.partIITrueFalse && (
                <>
                  <h3 style={{ fontSize: '12pt', fontWeight: 'bold', margin: '8px 0 4px' }}>
                    II. Đáp án Đúng / Sai & Trả lời ngắn
                  </h3>
                  <table style={{ fontSize: '11.5pt', marginBottom: '8px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f1f5f9' }}>
                        <th style={{ width: '10%', textAlign: 'center' }}>Ý</th>
                        <th style={{ width: '15%', textAlign: 'center' }}>Đáp án</th>
                        <th>Giải thích chi tiết</th>
                        <th style={{ width: '12%', textAlign: 'center' }}>Điểm</th>
                      </tr>
                    </thead>
                    <tbody>
                      {exam.partIITrueFalse.statements.map((st) => (
                        <tr key={st.label}>
                          <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{st.label})</td>
                          <td style={{ textAlign: 'center', fontWeight: 'bold' }}>
                            {st.isTrue ? 'Đúng' : 'Sai'}
                          </td>
                          <td>{st.explanation}</td>
                          <td style={{ textAlign: 'center' }}>0,25</td>
                        </tr>
                      ))}
                      {exam.partIIShort?.map((sa, i) => (
                        <tr key={`sa-${i}`}>
                          <td style={{ textAlign: 'center', fontWeight: 'bold' }}>
                            Câu {exam.partIMcq.length + 2 + i}
                          </td>
                          <td style={{ textAlign: 'center', fontWeight: 'bold' }}>
                            {sa.answer} {sa.unit ?? ''}
                          </td>
                          <td dangerouslySetInnerHTML={{ __html: sa.solutionHtml }} />
                          <td style={{ textAlign: 'center' }}>0,50</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              <h3 style={{ fontSize: '12pt', fontWeight: 'bold', margin: '8px 0 4px' }}>
                {exam.type === '15' ? 'II' : 'III'}. Hướng dẫn chấm chi tiết phần Tự luận
              </h3>
              <table style={{ fontSize: '11.5pt', marginBottom: '14px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9' }}>
                    <th style={{ width: '12%', textAlign: 'center' }}>Câu</th>
                    <th>Nội dung cần đạt / Các bước giải</th>
                    <th style={{ width: '12%', textAlign: 'center' }}>Điểm</th>
                  </tr>
                </thead>
                <tbody>
                  {exam.partIIIEssays.map((e, eIdx) =>
                    e.rubricSteps.map((st, sIdx) => (
                      <tr key={`${eIdx}-${sIdx}`}>
                        {sIdx === 0 && (
                          <td
                            rowSpan={e.rubricSteps.length}
                            style={{ textAlign: 'center', fontWeight: 'bold' }}
                          >
                            Câu {exam.type === '15'
                              ? exam.partIMcq.length + 1 + eIdx
                              : exam.partIMcq.length + 2 + (exam.partIIShort?.length ?? 0) + eIdx}
                            <br />
                            <span style={{ fontWeight: 'normal', fontSize: '10.5pt' }}>
                              ({e.points.toFixed(1).replace('.', ',')}đ)
                            </span>
                          </td>
                        )}
                        <td dangerouslySetInnerHTML={{ __html: st.criterionHtml }} />
                        <td style={{ textAlign: 'center', fontWeight: 'bold' }}>
                          {st.score.toFixed(2).replace('.', ',')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              {/* Administrative Signature Block */}
              <table className="no-border" style={{ width: '100%', border: 'none', marginTop: '18px' }}>
                <tbody>
                  <tr>
                    <td style={{ border: 'none', width: '50%', textAlign: 'center', padding: 0 }}>
                      <p style={{ margin: 0, fontWeight: 'bold', fontSize: '12pt' }}>DUYỆT CỦA TỔ CHUYÊN MÔN</p>
                      <p style={{ margin: '2px 0 44px', fontSize: '11pt', fontStyle: 'italic' }}>(Ký và ghi rõ họ tên)</p>
                      <p style={{ margin: 0, fontSize: '12pt' }}>..........................................</p>
                    </td>
                    <td style={{ border: 'none', width: '50%', textAlign: 'center', padding: 0 }}>
                      <p style={{ margin: 0, fontSize: '11.5pt', fontStyle: 'italic' }}>
                        Nghệ An, ngày ... tháng ... năm 2026
                      </p>
                      <p style={{ margin: '2px 0', fontWeight: 'bold', fontSize: '12pt' }}>GIÁO VIÊN RA ĐỀ</p>
                      <p style={{ margin: '2px 0 44px', fontSize: '11pt', fontStyle: 'italic' }}>(Ký và ghi rõ họ tên)</p>
                      <p style={{ margin: 0, fontSize: '12pt' }}>Tổ KHTN – THCS Trường Vinh 1</p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
