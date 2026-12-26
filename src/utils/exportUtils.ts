import type { ExamData, SlideItem } from '../types/curriculum';

export const DRIVE_FOLDER_NAME = 'KHTNVinh262026';
export const DRIVE_FOLDER_URL = 'https://drive.google.com/drive/search?q=KHTNVinh262026';

export function stripHtml(html: string): string {
  return html
    .replace(/<sub>(.*?)<\/sub>/gi, '$1')
    .replace(/<sup>(.*?)<\/sup>/gi, '^$1')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&rarr;/g, '→')
    .replace(/&uarr;/g, '↑')
    .replace(/&darr;/g, '↓')
    .replace(/&#8652;/g, '⇌')
    .replace(/&rightleftharpoons;/g, '⇌')
    .replace(/&minus;/g, '−')
    .replace(/&ndash;/g, '–')
    .replace(/&times;/g, '×')
    .replace(/&Delta;/g, 'Δ')
    .replace(/&deg;/g, '°')
    .replace(/&ge;/g, '≥')
    .replace(/&le;/g, '≤')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&approx;/g, '≈')
    .replace(/&rArr;/g, '⇒')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .trim();
}

export function formatFilenameSlug(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 64);
}

/**
 * Generates a real downloadable Word document (.doc / Word HTML-XML with Decree 30/2020/ND-CP margins)
 * that opens cleanly in Microsoft Word and Google Docs preserving tables, Times New Roman, and sub/sup formulas.
 */
export function downloadWordDocument(title: string, innerHtml: string, orientation: 'portrait' | 'landscape' = 'portrait') {
  const pageSize = orientation === 'landscape' ? '297mm 210mm' : '210mm 297mm';
  const margins =
    orientation === 'landscape'
      ? '15mm 15mm 15mm 15mm'
      : '20mm 18mm 20mm 30mm'; // Decree 30/2020/ND-CP standard margins

  const docHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<!--[if gte mso 9]>
<xml>
  <w:WordDocument>
    <w:View>Print</w:View>
    <w:Zoom>100</w:Zoom>
    <w:DoNotOptimizeForBrowser/>
  </w:WordDocument>
</xml>
<![endif]-->
<style>
  @page Section1 {
    size: ${pageSize};
    margin: ${margins};
    mso-header-margin: 12mm;
    mso-footer-margin: 12mm;
  }
  div.Section1 { page: Section1; }
  body {
    font-family: "Times New Roman", Times, serif;
    font-size: 13pt;
    line-height: 1.38;
    color: #000000;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    margin: 8pt 0;
  }
  table.no-border td, table.no-border th {
    border: none !important;
    padding: 2pt 4pt;
  }
  th, td {
    border: 0.75pt solid #000000;
    padding: 4pt 6pt;
    vertical-align: top;
    font-size: 12pt;
  }
  h1, h2, h3, h4 {
    margin: 6pt 0 4pt 0;
    font-family: "Times New Roman", Times, serif;
  }
  p { margin: 3pt 0; }
  sub { font-size: 9pt; vertical-align: sub; }
  sup { font-size: 9pt; vertical-align: super; }
  .page-break { page-break-before: always; }
</style>
</head>
<body>
<div class="Section1">
${innerHtml}
</div>
</body>
</html>`;

  const blob = new Blob(['\ufeff', docHtml], {
    type: 'application/msword;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${formatFilenameSlug(title)}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates Word-compatible slides outline file (.doc landscape) containing all 26+ slides + speaker notes.
 */
export function downloadSlidesAsWord(lessonTitle: string, grade: number, slides: SlideItem[]) {
  const html = slides
    .map(
      (s, idx) => `
    <div class="${idx > 0 ? 'page-break' : ''}" style="border: 1pt solid #0369a1; padding: 14pt; margin-bottom: 10pt;">
      <p style="font-size: 10pt; color: #0369a1; font-weight: bold; margin-bottom: 4pt;">
        SLIDE ${s.index}/${slides.length} — ${s.stage.toUpperCase()} | KHTN ${grade} (KNTT) – THCS TRƯỜNG VINH 1
      </p>
      <h2 style="font-size: 20pt; color: #0f172a; margin-top: 2pt;">${s.title}</h2>
      ${s.subtitle ? `<p style="font-size: 13pt; color: #334155; font-style: italic;">${s.subtitle}</p>` : ''}
      ${s.formulaHtml ? `<p style="font-size: 15pt; background: #f1f5f9; border: 0.75pt solid #cbd5e1; padding: 8pt; text-align: center; font-weight: bold;">${s.formulaHtml}</p>` : ''}
      <ul>
        ${s.bullets.map((b) => `<li style="font-size: 13pt; margin-bottom: 4pt;">${b}</li>`).join('')}
      </ul>
      ${
        s.comparison
          ? `<table>
              <thead>
                <tr style="background: #e0f2fe;">
                  <th>Tiêu chí</th>
                  <th>${s.comparison.colAHeader}</th>
                  <th>${s.comparison.colBHeader}</th>
                </tr>
              </thead>
              <tbody>
                ${s.comparison.rows
                  .map(
                    (r) => `<tr><td><b>${r.criterion}</b></td><td>${r.colA}</td><td>${r.colB}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>`
          : ''
      }
      <p style="font-size: 11pt; color: #475569; margin-top: 10pt; border-top: 0.5pt solid #cbd5e1; padding-top: 6pt;">
        <b>Hình minh họa gợi ý:</b> ${s.visualCaption}<br/>
        <b>Ghi chú giáo viên (Speaker Notes):</b> ${s.speakerNotes}
      </p>
    </div>`
    )
    .join('\n');

  downloadWordDocument(`BaiGiang_KHTN${grade}_${lessonTitle}`, html, 'landscape');
}

/**
 * Generates a UTF-8 BOM CSV file structured for quick import into Google Forms / Sheets Quiz addons.
 */
export function downloadGoogleFormsCsv(exam: ExamData) {
  const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;

  const headers = [
    'STT',
    'Mức độ (TT 22)',
    'Loại câu hỏi',
    'Nội dung câu hỏi',
    'Đáp án A',
    'Đáp án B',
    'Đáp án C',
    'Đáp án D',
    'Đáp án đúng',
    'Điểm',
    'Giải thích / Hướng dẫn chấm',
  ];

  const rows: string[][] = [];
  const letters = ['A', 'B', 'C', 'D'];

  exam.partIMcq.forEach((q, idx) => {
    rows.push([
      String(idx + 1),
      q.level,
      'Trắc nghiệm 1 lựa chọn',
      stripHtml(q.stemHtml),
      stripHtml(q.options[0]),
      stripHtml(q.options[1]),
      stripHtml(q.options[2]),
      stripHtml(q.options[3]),
      letters[q.correctIndex],
      exam.partIMcqPointsEach.toFixed(2).replace('.', ','),
      stripHtml(q.explanation),
    ]);
  });

  if (exam.partIITrueFalse) {
    exam.partIITrueFalse.statements.forEach((st) => {
      rows.push([
        `ĐS-${st.label}`,
        st.level,
        'Đúng / Sai',
        `${stripHtml(exam.partIITrueFalse!.stemHtml)} (${st.label}) ${stripHtml(st.textHtml)}`,
        'Đúng',
        'Sai',
        '',
        '',
        st.isTrue ? 'Đúng' : 'Sai',
        '0,25',
        stripHtml(st.explanation),
      ]);
    });
  }

  if (exam.partIIShort) {
    exam.partIIShort.forEach((sa, idx) => {
      rows.push([
        `TLN-${idx + 1}`,
        sa.level,
        'Trả lời ngắn',
        stripHtml(sa.stemHtml),
        '',
        '',
        '',
        '',
        `${sa.answer}${sa.unit ? ' ' + sa.unit : ''}`,
        '0,50',
        stripHtml(sa.solutionHtml),
      ]);
    });
  }

  const csvContent =
    '\ufeff' +
    [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `GoogleForms_Quiz_KHTN${exam.grade}_${formatFilenameSlug(exam.lessonTitle)}_${exam.type}phut.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Copies rich HTML + plain text to clipboard so pasting into Google Docs / Google Slides preserves layout.
 */
export async function copyRichHtmlForGoogleWorkspace(html: string, plainText: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
      const htmlBlob = new Blob([html], { type: 'text/html' });
      const textBlob = new Blob([plainText], { type: 'text/plain' });
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': htmlBlob,
          'text/plain': textBlob,
        }),
      ]);
      return true;
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(plainText);
      return true;
    }
  } catch {
    // Fallback below
  }

  const ta = document.createElement('textarea');
  ta.value = plainText;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(ta);
  return ok;
}

export function triggerPrint(orientation: 'portrait' | 'landscape') {
  if (orientation === 'landscape') {
    document.body.classList.add('print-slides-landscape');
  } else {
    document.body.classList.remove('print-slides-landscape');
  }
  window.print();
  setTimeout(() => {
    document.body.classList.remove('print-slides-landscape');
  }, 500);
}
