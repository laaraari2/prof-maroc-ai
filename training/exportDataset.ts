import fs from 'node:fs/promises';
import path from 'node:path';
import { BUILT_IN_EXAM_PRESETS } from '../data/builtInExams';
import { BUILT_IN_LESSON_PACKS } from '../data/builtInLessons';
import { BUILT_IN_QUIZ_PRESETS } from '../data/builtInQuizzes';
import { CURRICULUM_SECTIONS, getSubjectsForLevel, getLessonGroups } from '../data/moroccanCurriculum';

interface ChatExample {
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
}

const SYSTEM_PROMPT =
  'أنت أستاذ مغربي خبير في المنهاج الوطني المغربي (مسلك عام ودولي BIOF). تجيب بدقة تربوية وبصيغة Markdown وLaTeX عند الحاجة.';

async function main() {
  const examples: ChatExample[] = [];

  // 1. Built-in Exams -> JSON Exam Generation examples
  for (const preset of BUILT_IN_EXAM_PRESETS) {
    const langInstruction = preset.isInternational ? 'en FRANÇAIS (BIOF)' : 'باللغة العربية';
    examples.push({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `أنشئ فرضاً محروساً (${preset.semester}) ${langInstruction} لمستوى "${preset.level}" مادة "${preset.subject}" حول: ${preset.topics.join('، ')}. أرجع النتيجة بصيغة JSON.`,
        },
        {
          role: 'assistant',
          content: JSON.stringify(preset.exam),
        },
      ],
    });
  }

  // 2. Built-in Lessons -> Summaries & Detailed Explanations
  for (const pack of BUILT_IN_LESSON_PACKS) {
    if (pack.summaryMarkdown) {
      examples.push({
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `أعطني ملخصاً بيداغوجياً مركزاً لدرس "${pack.titleFr}" (${pack.titleAr}) لمستوى "${pack.level}" في مادة "${pack.subject}".`,
          },
          {
            role: 'assistant',
            content: pack.summaryMarkdown,
          },
        ],
      });
    }

    if (pack.sections?.length) {
      const fullCourse = pack.sections
        .map(
          (s) =>
            `## ${s.number}. ${s.titleFr} (${s.titleAr})\n\n${s.contentFr}${
              s.formulaBox ? `\n\n$$\n${s.formulaBox}\n$$` : ''
            }\n\n> ${s.noteAr}`
        )
        .join('\n\n');

      examples.push({
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `اشرح درس "${pack.titleFr}" (${pack.titleAr}) للمستوى "${pack.level}" مادة "${pack.subject}" حسب المنهاج المغربي.`,
          },
          {
            role: 'assistant',
            content: fullCourse,
          },
        ],
      });
    }

    for (const ex of pack.exercises || []) {
      examples.push({
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `حل التمرين التالي (${pack.level} - ${pack.subject}):\n${ex.statementFr}`,
          },
          {
            role: 'assistant',
            content: `${ex.solutionFr}\n\n**توضيح بالعربية:** ${ex.explanationAr}`,
          },
        ],
      });
    }
  }

  // 3. Built-in Quizzes -> JSON Quiz Generation examples
  for (const quiz of BUILT_IN_QUIZ_PRESETS) {
    examples.push({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `أنشئ اختباراً تفاعلياً (QCM) من ${quiz.questions.length} أسئلة لمستوى "${quiz.level}" مادة "${quiz.subject}" حول: ${quiz.topics.join('، ')}.`,
        },
        {
          role: 'assistant',
          content: JSON.stringify({
            title: quiz.title,
            questions: quiz.questions,
          }),
        },
      ],
    });
  }

  // 4. Curriculum Structure QA examples
  for (const section of CURRICULUM_SECTIONS) {
    for (const level of section.levels) {
      const subjects = getSubjectsForLevel(level);
      const subjectNames = subjects.map((s: any) => (typeof s === 'string' ? s : s.name));
      examples.push({
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `ما هي المواد المقررة في المنهاج المغربي لمستوى "${level}"؟`,
          },
          {
            role: 'assistant',
            content: `المواد المقررة لمستوى ${level} (${section.name}) هي: ${subjectNames.join('، ')}.`,
          },
        ],
      });

      for (const subject of subjectNames.slice(0, 4)) {
        const groups = getLessonGroups(level, subject, false);
        if (groups.length > 0) {
          const text = groups
            .map((g) => `### ${g.semester}\n- ${g.lessons.join('\n- ')}`)
            .join('\n\n');
          examples.push({
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              {
                role: 'user',
                content: `ما هي دروس مادة "${subject}" لمستوى "${level}" في المنهاج المغربي؟`,
              },
              {
                role: 'assistant',
                content: text,
              },
            ],
          });
        }
      }
    }
  }

  const outPath = path.resolve(process.cwd(), 'training', 'prof_maroc_dataset.jsonl');
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  const jsonl = examples.map((ex) => JSON.stringify(ex)).join('\n') + '\n';
  await fs.writeFile(outPath, jsonl, 'utf8');
  console.log(`Exported ${examples.length} training examples to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
