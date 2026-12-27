import { ExamContent } from '../types';

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTextToHtml(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n\n+/g, '</p><p>')
    .replace(/\n/g, '<br/>');
}

function triggerWordDownload(filename: string, bodyHtml: string, isRTL: boolean) {
  const safeName = filename.replace(/[\\/:*?"<>|]/g, '_') || 'document';
  const dir = isRTL ? 'rtl' : 'ltr';
  const align = isRTL ? 'right' : 'left';
  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40"
      dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(safeName)}</title>
  <style>
    body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 11pt; line-height: 1.5; direction: ${dir}; text-align: ${align}; color: #111; }
    h1 { font-size: 16pt; margin: 0 0 6pt 0; }
    h2 { font-size: 13pt; margin: 12pt 0 6pt 0; border-bottom: 1px solid #333; padding-bottom: 2pt; }
    p { margin: 4pt 0; }
    table { width: 100%; border-collapse: collapse; margin: 10pt 0; }
    th, td { border: 1px solid #333; padding: 6pt 8pt; text-align: ${align}; vertical-align: top; }
    th { background-color: #f1f5f9; font-weight: bold; }
    .header-box { border: 1.5px solid #111; padding: 10pt; margin-bottom: 12pt; }
    .exercise { margin-bottom: 12pt; padding-bottom: 8pt; border-bottom: 1px dashed #ccc; }
    .exercise-head { font-weight: bold; margin-bottom: 4pt; }
    .correction { background: #f8fafc; border: 1px solid #cbd5e1; padding: 6pt 8pt; margin-top: 6pt; }
  </style>
</head>
<body>
  ${bodyHtml}
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeName}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportExamToWord(exam: ExamContent, includeCorrection: boolean, isBiof: boolean) {
  const isRTL = !isBiof;
  const headerHtml = `
    <div class="header-box">
      <table>
        <tr>
          <td><strong>${isRTL ? 'المؤسسة:' : 'Établissement :'}</strong> ${escapeHtml(exam.schoolName || (isRTL ? 'مؤسسة تعليمية' : 'Établissement scolaire'))}</td>
          <td><strong>${isRTL ? 'المادة:' : 'Matière :'}</strong> ${escapeHtml(exam.subject)}</td>
        </tr>
        <tr>
          <td><strong>${isRTL ? 'المستوى:' : 'Niveau :'}</strong> ${escapeHtml(exam.level)}</td>
          <td><strong>${isRTL ? 'المدة:' : 'Durée :'}</strong> ${escapeHtml(exam.duration)}</td>
        </tr>
      </table>
      <h1>${escapeHtml(exam.title)}</h1>
      ${exam.instructions ? `<p><em>${formatTextToHtml(exam.instructions)}</em></p>` : ''}
    </div>
  `;

  const questionsHtml = (exam.questions || [])
    .map((q, idx) => {
      const label = isRTL ? `التمرين ${idx + 1} (${q.points} ن)` : `Exercice ${idx + 1} (${q.points} pts)`;
      const correctionHtml =
        includeCorrection && q.correction
          ? `<div class="correction"><strong>${isRTL ? 'التصحيح:' : 'Correction :'}</strong><p>${formatTextToHtml(q.correction)}</p></div>`
          : '';
      return `
        <div class="exercise">
          <div class="exercise-head">${escapeHtml(label)}</div>
          <p>${formatTextToHtml(q.text)}</p>
          ${correctionHtml}
        </div>
      `;
    })
    .join('');

  triggerWordDownload(exam.title || 'exam', headerHtml + questionsHtml, isRTL);
}

export function exportLessonPlanToWord(
  plan: {
    title?: string;
    objectives?: string[];
    materials?: string[];
    steps?: Array<{ phase: string; activity: string; duration: string }>;
  },
  meta: {
    level: string;
    subject: string;
    teacherName: string;
    schoolName: string;
    academicYear: string;
    duration: string;
    unit: string;
  },
  isRTL: boolean
) {
  const headerHtml = `
    <div class="header-box">
      <h1>${escapeHtml(plan.title || (isRTL ? 'جذاذة بيداغوجية' : 'Fiche Pédagogique'))}</h1>
      <table>
        <tr>
          <td><strong>${isRTL ? 'الأستاذ(ة):' : 'Enseignant(e) :'}</strong> ${escapeHtml(meta.teacherName)}</td>
          <td><strong>${isRTL ? 'المؤسسة:' : 'Établissement :'}</strong> ${escapeHtml(meta.schoolName)}</td>
        </tr>
        <tr>
          <td><strong>${isRTL ? 'المستوى:' : 'Niveau :'}</strong> ${escapeHtml(meta.level)}</td>
          <td><strong>${isRTL ? 'المادة:' : 'Matière :'}</strong> ${escapeHtml(meta.subject)}</td>
        </tr>
        <tr>
          <td><strong>${isRTL ? 'الدورة / الوحدة:' : 'Semestre / Unité :'}</strong> ${escapeHtml(meta.unit)}</td>
          <td><strong>${isRTL ? 'المدة:' : 'Durée :'}</strong> ${escapeHtml(meta.duration)} · ${escapeHtml(meta.academicYear)}</td>
        </tr>
      </table>
    </div>
  `;

  const objectivesHtml = plan.objectives?.length
    ? `<h2>${isRTL ? 'الأهداف التعلمية' : 'Objectifs pédagogiques'}</h2><ul>${plan.objectives
        .map((o) => `<li>${escapeHtml(o)}</li>`)
        .join('')}</ul>`
    : '';

  const materialsHtml = plan.materials?.length
    ? `<h2>${isRTL ? 'الوسائل الديداكتيكية' : 'Supports didactiques'}</h2><ul>${plan.materials
        .map((m) => `<li>${escapeHtml(m)}</li>`)
        .join('')}</ul>`
    : '';

  const stepsHtml = plan.steps?.length
    ? `<h2>${isRTL ? 'سير الدرس ومراحل الإنجاز' : 'Déroulement de la séance'}</h2>
       <table>
         <thead>
           <tr>
             <th>${isRTL ? 'المرحلة' : 'Phase'}</th>
             <th>${isRTL ? 'الأنشطة التعليمية التعلمية' : 'Activités'}</th>
             <th>${isRTL ? 'المدة' : 'Durée'}</th>
           </tr>
         </thead>
         <tbody>
           ${plan.steps
             .map(
               (s) =>
                 `<tr><td><strong>${escapeHtml(s.phase)}</strong></td><td>${formatTextToHtml(s.activity)}</td><td>${escapeHtml(s.duration)}</td></tr>`
             )
             .join('')}
         </tbody>
       </table>`
    : '';

  triggerWordDownload(
    plan.title || (isRTL ? 'جذاذة_بيداغوجية' : 'fiche_pedagogique'),
    headerHtml + objectivesHtml + materialsHtml + stepsHtml,
    isRTL
  );
}
