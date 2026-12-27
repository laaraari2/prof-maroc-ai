import React, { useState, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { GroqService } from '../services/groqService';
import { Language } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileText,
  Download,
  Loader2,
  BookOpen,
  GraduationCap,
  PenTool,
  Wand2,
  ChevronDown,
  Printer,
  Copy,
  CheckCircle2,
  Save,
  Film,
} from 'lucide-react';
import {
  CURRICULUM_SECTIONS,
  CURRENT_ACADEMIC_YEAR,
  getSubjectsForLevel,
  getLessonGroups,
} from '../data/moroccanCurriculum';
import {
  BUILT_IN_LESSON_PACKS,
  BuiltInLessonPack,
  findBuiltInLessonPack,
} from '../data/builtInLessons';
import BuiltInLessonViewer from './BuiltInLessonViewer';

interface SummaryGeneratorProps {
  lang: Language;
  initialData?: { level: string; subject: string; lesson: string; isBiof?: boolean } | null;
  onStartVideoLesson?: (level: string, subject: string, lesson: string, isBiof?: boolean) => void;
}

const ALL_LEVELS = CURRICULUM_SECTIONS.flatMap((s) => s.levels);

const SummaryGenerator: React.FC<SummaryGeneratorProps> = ({
  lang,
  initialData,
  onStartVideoLesson,
}) => {
  const isRTL = lang === 'ar';
  const [level, setLevel] = useState('الثالثة إعدادي');
  const [subject, setSubject] = useState('الاجتماعيات');
  const [lessonTitle, setLessonTitle] = useState('التاريخ: الضغط الاستعماري على المغرب ومحاولات الإصلاح');
  const [customMode, setCustomMode] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isInternational, setIsInternational] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [activeBuiltInPack, setActiveBuiltInPack] = useState<BuiltInLessonPack | null>(null);

  const availableSubjects = useMemo(() => getSubjectsForLevel(level), [level]);
  const lessonGroups = useMemo(
    () => getLessonGroups(level, subject, isInternational),
    [level, subject, isInternational]
  );
  const flatLessons = useMemo(() => lessonGroups.flatMap((g) => g.lessons), [lessonGroups]);

  useEffect(() => {
    if (initialData) {
      setLevel(initialData.level);
      setSubject(initialData.subject);
      setLessonTitle(initialData.lesson);
      setIsInternational(Boolean(initialData.isBiof));
      setCustomMode(false);
    }
  }, [initialData]);

  const handleLevelChange = (newLevel: string) => {
    setLevel(newLevel);
    const subs = getSubjectsForLevel(newLevel);
    const nextSubject = subs.find((s) => s.name === subject)?.name || subs[0]?.name || subject;
    setSubject(nextSubject);
    const groups = getLessonGroups(newLevel, nextSubject, isInternational);
    if (groups[0]?.lessons[0]) {
      setLessonTitle(groups[0].lessons[0]);
    }
  };

  const handleSubjectChange = (newSubject: string) => {
    setSubject(newSubject);
    const subMeta = availableSubjects.find((s) => s.name === newSubject);
    const nextBiof = Boolean(subMeta?.defaultBiof) || (subMeta?.canBeBiof ? isInternational : false);
    setIsInternational(nextBiof);
    const groups = getLessonGroups(level, newSubject, nextBiof);
    if (groups[0]?.lessons[0]) {
      setLessonTitle(groups[0].lessons[0]);
    }
  };

  const handleGenerate = async () => {
    if (!lessonTitle) return;
    const builtIn = findBuiltInLessonPack(level, subject, lessonTitle);
    if (builtIn) {
      setSummary(builtIn.summaryMarkdown);
      setIsSaved(false);
      return;
    }
    setIsGenerating(true);
    setSummary(null);
    setIsSaved(false);
    try {
      const res = await GroqService.generateLessonSummary(level, subject, lessonTitle, isInternational);
      setSummary(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!summary) return;
    const blob = new Blob([summary], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Summary_${lessonTitle}.md`;
    a.click();
  };

  const handleCopy = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleSave = () => {
    if (!summary) return;
    GroqService.saveToLibrary({
      type: 'SUMMARY',
      title: `ملخص: ${lessonTitle}`,
      level,
      subject,
      content: summary,
      timestamp: Date.now(),
    });
    setIsSaved(true);
  };

  if (activeBuiltInPack) {
    return (
      <div className={`h-full overflow-y-auto p-6 md:p-8 bg-[#0b0f17] custom-scrollbar ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="max-w-5xl mx-auto">
          <BuiltInLessonViewer
            pack={activeBuiltInPack}
            lang={lang}
            onClose={() => setActiveBuiltInPack(null)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full overflow-y-auto p-6 md:p-8 bg-[#0b0f17] custom-scrollbar pb-24 ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="space-y-1.5 pb-6 border-b border-slate-800/80 no-print">
          <p className="text-emerald-400 text-xs font-semibold tabular-nums">
            {isRTL ? `ملخصات المنهاج الوطني ${CURRENT_ACADEMIC_YEAR}` : `Résumés Programme ${CURRENT_ACADEMIC_YEAR}`}
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white">
            {isRTL ? 'مولد ملخصات الدروس' : 'Générateur de Résumés'}
          </h2>
          <p className="text-slate-400 text-sm">
            {isRTL
              ? 'اختر الدرس مباشرة من القائمة الجاهزة لتوليد ملخص منظم جاهز للطباعة أو عرضه كفيديو تفاعلي.'
              : 'Sélectionnez une leçon officielle pour générer un résumé structuré ou la lancer en vidéo interactive.'}
          </p>
        </header>

        {/* Instant Ready-to-Use Lesson Packs */}
        <div className="space-y-3 no-print">
          {BUILT_IN_LESSON_PACKS.map((pack) => (
            <div
              key={pack.id}
              className="surface-panel p-5 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/35 via-[#0f172a] to-[#0b0f17] flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <span className="inline-block text-[11px] font-bold text-emerald-300">
                  {pack.badge} · {pack.semester} · {isRTL ? 'جاهز فوراً' : 'Instantané'}
                </span>
                <h3 className="font-display font-extrabold text-white text-base md:text-lg">
                  {pack.titleFr} — <span className="text-indigo-300">{pack.titleAr}</span>
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isRTL ? pack.subtitleAr : pack.subtitleFr}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBuiltInPack(pack)}
                className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition-colors flex items-center gap-2 shrink-0 shadow-lg shadow-emerald-600/20"
              >
                <BookOpen size={15} />
                <span>{isRTL ? 'فتح الدرس + التمارين فوراً' : 'Ouvrir cours + exercices'}</span>
              </button>
            </div>
          ))}
        </div>

        <div className="surface-panel p-6 md:p-8 rounded-2xl space-y-6 no-print">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 flex items-center gap-2">
                <GraduationCap size={14} className="text-emerald-400" />
                {isRTL ? 'المستوى الدراسي' : 'Niveau'}
              </label>
              <div className="relative">
                <select
                  value={level}
                  onChange={(e) => handleLevelChange(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-3 text-white text-sm font-semibold outline-none focus:border-emerald-500 transition-colors appearance-none"
                >
                  {ALL_LEVELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
                <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 flex items-center gap-2">
                <BookOpen size={14} className="text-emerald-400" />
                {isRTL ? 'المادة' : 'Matière'}
              </label>
              <div className="relative">
                <select
                  value={subject}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-3 text-white text-sm font-semibold outline-none focus:border-emerald-500 transition-colors appearance-none"
                >
                  {availableSubjects.map((s) => (
                    <option key={s.name} value={s.name}>
                      {isRTL ? s.name : s.nameFr}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-400 flex items-center gap-2 tabular-nums">
                <PenTool size={14} className="text-emerald-400" />
                {isRTL ? `اختر الدرس (${flatLessons.length} متاح)` : `Choisir la leçon (${flatLessons.length})`}
              </label>
              <button
                onClick={() => setCustomMode((m) => !m)}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
              >
                {customMode
                  ? isRTL ? '← القائمة الرسمية' : '← Liste officielle'
                  : isRTL ? '+ عنوان مخصص' : '+ Titre personnalisé'}
              </button>
            </div>

            {customMode ? (
              <input
                type="text"
                placeholder={isRTL ? 'اكتب عنوان الدرس...' : 'Titre de la leçon...'}
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-3 text-white text-sm font-semibold outline-none focus:border-emerald-500"
              />
            ) : (
              <div className="relative">
                <select
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-3 text-white text-sm font-semibold outline-none focus:border-emerald-500 transition-colors appearance-none"
                >
                  {lessonGroups.map((group) => (
                    <optgroup key={group.semester} label={isInternational ? group.semesterFr : group.semester}>
                      {group.lessons.map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3 pt-2 border-t border-slate-800/80">
            <div className="flex bg-[#161e2e] border border-slate-700/70 p-1 rounded-xl">
              <button
                onClick={() => {
                  setIsInternational(false);
                  const g = getLessonGroups(level, subject, false);
                  if (g[0]?.lessons[0]) setLessonTitle(g[0].lessons[0]);
                }}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${!isInternational ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                اللغة العربية
              </button>
              <button
                onClick={() => {
                  setIsInternational(true);
                  const g = getLessonGroups(level, subject, true);
                  if (g[0]?.lessons[0]) setLessonTitle(g[0].lessons[0]);
                }}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${isInternational ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                BIOF (FR)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {onStartVideoLesson && (
                <button
                  onClick={() => onStartVideoLesson(level, subject, lessonTitle, isInternational)}
                  disabled={!lessonTitle}
                  className="py-2.5 px-4 bg-[#161e2e] hover:bg-slate-800 text-slate-200 border border-slate-700/70 rounded-xl font-bold text-xs transition-colors flex items-center gap-2 whitespace-nowrap"
                >
                  <Film size={15} className="text-indigo-400" />
                  <span>{isRTL ? 'درس فيديو تفاعلي' : 'Vidéo interactive'}</span>
                </button>
              )}
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !lessonTitle}
                className="py-2.5 px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm transition-colors flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
              >
                {isGenerating ? <Loader2 className="animate-spin" size={17} /> : <Wand2 size={17} />}
                <span>{isRTL ? 'توليد الملخص' : 'Générer le résumé'}</span>
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {summary && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-emerald-600/15 border border-emerald-500/25 rounded-lg flex items-center justify-center text-emerald-400">
                    <FileText size={17} />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{lessonTitle}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleCopy}
                    className="px-3.5 py-2 bg-[#161e2e] hover:bg-slate-800 border border-slate-700/70 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {isCopied ? <CheckCircle2 size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    {isCopied ? (isRTL ? 'تم النسخ' : 'Copié') : isRTL ? 'نسخ' : 'Copier'}
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Printer size={14} />
                    {isRTL ? 'طباعة' : 'Imprimer'}
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isSaved}
                    className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60 whitespace-nowrap"
                  >
                    <Save size={14} />
                    {isSaved ? (isRTL ? 'محفوظ' : 'Enregistré') : isRTL ? 'حفظ' : 'Sauvegarder'}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Download size={14} />
                    MD
                  </button>
                </div>
              </div>

              <div className="surface-panel p-7 md:p-10 rounded-2xl print-paper">
                <div
                  className="print-only border-b-2 border-black pb-3 mb-5"
                  dir={isInternational ? 'ltr' : 'rtl'}
                >
                  <div className="flex justify-between items-center text-[11px] font-bold mb-1">
                    <span>{level} · {subject}</span>
                    <span>Prof Maroc AI · {CURRENT_ACADEMIC_YEAR}</span>
                  </div>
                  <h1 className="text-[18px] font-extrabold">{lessonTitle}</h1>
                </div>
                <div
                  className={`prose prose-invert print:prose-slate max-w-none text-slate-200 print:text-black leading-relaxed markdown-body ${
                    isInternational ? 'text-left' : 'text-right'
                  }`}
                  dir={isInternational ? 'ltr' : 'rtl'}
                >
                  <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]}>
                    {summary}
                  </ReactMarkdown>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SummaryGenerator;
