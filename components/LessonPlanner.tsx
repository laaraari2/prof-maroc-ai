import React, { useState, useRef, useEffect, useMemo } from 'react';
import { GroqService, audioUtils } from '../services/groqService';
import { Language } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Sparkles,
  Save,
  Loader2,
  CheckCircle2,
  ChevronDown,
  BookText,
  Mic,
  Printer,
  Copy,
  FileCheck,
  Film,
  FileText,
} from 'lucide-react';
import {
  CURRICULUM_SECTIONS,
  CURRENT_ACADEMIC_YEAR,
  getSubjectsForLevel,
  getLessonGroups,
} from '../data/moroccanCurriculum';
import { getTeacherProfile } from '../services/teacherProfile';
import { exportLessonPlanToWord } from '../services/wordExport';

interface LessonPlannerProps {
  lang: Language;
  initialData?: { level: string; subject: string; lesson: string } | null;
  onStartVideoLesson?: (level: string, subject: string, lesson: string, isBiof?: boolean) => void;
  onStartSummary?: (level: string, subject: string, lesson: string) => void;
}

const ALL_LEVELS = CURRICULUM_SECTIONS.flatMap((s) => s.levels);

const LessonPlanner: React.FC<LessonPlannerProps> = ({
  lang,
  initialData,
  onStartVideoLesson,
  onStartSummary,
}) => {
  const isRTL = lang === 'ar';
  const [level, setLevel] = useState('الثالثة إعدادي');
  const [subject, setSubject] = useState('علوم الحياة والأرض');
  const [isBiof, setIsBiof] = useState(false);
  const [topic, setTopic] = useState('الهضم والامتصاص المعوي');
  const [customTopicMode, setCustomTopicMode] = useState(false);

  const initialProfile = useMemo(() => getTeacherProfile(), []);
  const [teacherName, setTeacherName] = useState(initialProfile.teacherName);
  const [schoolName, setSchoolName] = useState(initialProfile.schoolName);
  const [academicYear, setAcademicYear] = useState(CURRENT_ACADEMIC_YEAR);
  const [duration, setDuration] = useState('55 دقيقة');
  const [unit, setUnit] = useState('الدورة الأولى');

  const [plan, setPlan] = useState<any | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const availableSubjects = useMemo(() => getSubjectsForLevel(level), [level]);
  const lessonGroups = useMemo(
    () => getLessonGroups(level, subject, isBiof),
    [level, subject, isBiof]
  );
  const flatLessons = useMemo(() => lessonGroups.flatMap((g) => g.lessons), [lessonGroups]);

  useEffect(() => {
    if (initialData) {
      setLevel(initialData.level);
      setSubject(initialData.subject);
      setTopic(initialData.lesson);
      setCustomTopicMode(false);
    }
  }, [initialData]);

  // Keep subject & topic synced when level or subject changes manually
  const handleLevelChange = (newLevel: string) => {
    setLevel(newLevel);
    const subs = getSubjectsForLevel(newLevel);
    const nextSubject = subs.find((s) => s.name === subject)?.name || subs[0]?.name || subject;
    setSubject(nextSubject);
    const groups = getLessonGroups(newLevel, nextSubject, isBiof);
    if (groups[0]?.lessons[0]) {
      setTopic(groups[0].lessons[0]);
      setUnit(groups[0].semester);
    }
  };

  const handleSubjectChange = (newSubject: string) => {
    setSubject(newSubject);
    const subMeta = availableSubjects.find((s) => s.name === newSubject);
    const nextBiof = Boolean(subMeta?.defaultBiof) || (subMeta?.canBeBiof ? isBiof : false);
    setIsBiof(nextBiof);
    const groups = getLessonGroups(level, newSubject, nextBiof);
    if (groups[0]?.lessons[0]) {
      setTopic(groups[0].lessons[0]);
      setUnit(groups[0].semester);
    }
  };

  const handleBiofToggle = (val: boolean) => {
    setIsBiof(val);
    const groups = getLessonGroups(level, subject, val);
    if (groups[0]?.lessons[0]) {
      setTopic(groups[0].lessons[0]);
    }
  };

  const generatePlan = async () => {
    if (!topic) return;
    setIsGenerating(true);
    setGenError(null);
    setIsSaved(false);
    const result = await GroqService.generateLessonPlan(level, subject, topic, isBiof);
    if (!result) {
      setGenError(
        isRTL
          ? 'تعذر توليد الجذاذة حالياً (قد يكون حد الطلبات المؤقت 429 قد امتلأ). انتظر بضع ثوانٍ وأعد المحاولة.'
          : 'Impossible de générer la fiche (limite temporaire atteinte). Réessayez dans quelques secondes.'
      );
    } else {
      setPlan(result);
    }
    setIsGenerating(false);
  };

  const playLessonAudio = async () => {
    if (!plan || isSpeaking) return;
    setIsSpeaking(true);
    const summary = `درس اليوم حول ${plan.title}. الأهداف الأساسية هي: ${plan.objectives?.join(', ')}. سنبدأ بـ ${plan.steps?.[0]?.activity}`;
    const base64 = await GroqService.generateSpeech(summary);
    if (base64) {
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = audioCtxRef.current;
      const buffer = await audioUtils.decodeAudioData(audioUtils.decode(base64), ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => setIsSpeaking(false);
      source.start();
    } else {
      audioUtils.speakWithBrowserTTS(summary, {
        isFrench: isBiof,
        onEnd: () => setIsSpeaking(false),
      });
    }
  };

  const handleSave = () => {
    if (plan) {
      GroqService.saveToLibrary({
        type: 'PLAN',
        title: `جذاذة ذهبية: ${plan.title || topic}`,
        level,
        subject,
        content: plan,
        timestamp: Date.now(),
      });
      setIsSaved(true);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    if (!plan) return;
    const textContent = `
========================================
جذاذة تربوية: ${plan.title}
الأستاذ: ${teacherName} | المؤسسة: ${schoolName}
المادة: ${subject} | المستوى: ${level}
المجال/الوحدة: ${unit} | الغلاف الزمني: ${duration} | السنة: ${academicYear}
========================================

[ الأهداف البيداغوجية ]:
${plan.objectives?.map((o: string, i: number) => `${i + 1}. ${o}`).join('\n')}

[ الديداكتيك والوسائل ]:
${plan.materials?.map((m: string) => `- ${m}`).join('\n')}

[ سير الدرس والتنشيط ]:
${plan.steps?.map((s: any) => `* ${s.phase} (${s.duration}):\n  ${s.activity}`).join('\n\n')}
========================================
Prof Maroc AI (${academicYear}) - جذاذة معتمدة وفق المناهج الوطنية
`;
    navigator.clipboard.writeText(textContent);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 3000);
  };

  return (
    <div className={`h-full overflow-y-auto p-6 md:p-8 bg-[#0b0f17] custom-scrollbar ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="surface-panel p-6 md:p-8 rounded-2xl no-print space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-5 border-b border-slate-800/80">
            <div className="space-y-1.5">
              <p className="text-amber-400 text-xs font-semibold tabular-nums">
                {isRTL ? `المنهاج الوطني المغربي · ${CURRENT_ACADEMIC_YEAR}` : `Programme National Marocain · ${CURRENT_ACADEMIC_YEAR}`}
              </p>
              <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white flex items-center gap-2.5">
                <BookText size={24} className="text-amber-400 shrink-0" />
                <span>{isRTL ? 'مولد الجذاذات البيداغوجية' : 'Générateur de Fiches Pédagogiques'}</span>
              </h2>
              <p className="text-slate-400 text-sm">
                {isRTL
                  ? 'اختر المستوى والمادة لتظهر لك جميع الدروس المتاحة فوراً بدون انتظار.'
                  : 'Choisissez le niveau et la matière : toutes les leçons officielles apparaissent instantanément.'}
              </p>
            </div>

            <div className="flex bg-[#161e2e] border border-slate-700/70 p-1 rounded-xl shrink-0">
              <button
                onClick={() => handleBiofToggle(false)}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${!isBiof ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'}`}
              >
                عربي
              </button>
              <button
                onClick={() => handleBiofToggle(true)}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${isBiof ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'}`}
              >
                BIOF
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">
                {isRTL ? 'المستوى الدراسي' : 'Niveau Scolaire'}
              </label>
              <div className="relative">
                <select
                  value={level}
                  onChange={(e) => handleLevelChange(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-3 text-white text-sm font-semibold appearance-none outline-none focus:border-amber-500 transition-colors"
                >
                  {ALL_LEVELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
                <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">
                {isRTL ? 'المادة الدراسية' : 'Matière'}
              </label>
              <div className="relative">
                <select
                  value={subject}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-3 text-white text-sm font-semibold appearance-none outline-none focus:border-amber-500 transition-colors"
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

          {/* Instant Lessons Selector from Data */}
          <div className="mt-6 space-y-3 relative z-10">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-amber-400/80 pr-2">
                {isRTL ? `الدروس المتاحة (${flatLessons.length})` : `Leçons disponibles (${flatLessons.length})`}
              </label>
              <button
                onClick={() => setCustomTopicMode((m) => !m)}
                className="text-xs font-black text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                {customTopicMode
                  ? isRTL ? '← الرجوع لقائمة الدروس' : '← Liste officielle'
                  : isRTL ? '+ كتابة عنوان درس مخصص' : '+ Titre personnalisé'}
              </button>
            </div>

            {customTopicMode ? (
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={isRTL ? 'أدخل عنوان الدرس المخصص...' : 'Titre personnalisé...'}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold focus:border-amber-500 transition-all"
              />
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <select
                    value={topic}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTopic(val);
                      const grp = lessonGroups.find((g) => g.lessons.includes(val));
                      if (grp) setUnit(isBiof ? grp.semesterFr : grp.semester);
                    }}
                    className="w-full bg-slate-900 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold appearance-none focus:border-amber-500 transition-all"
                  >
                    {lessonGroups.map((group) => (
                      <optgroup
                        key={group.semester}
                        label={isBiof ? group.semesterFr : group.semester}
                      >
                        {group.lessons.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
                </div>

                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto custom-scrollbar">
                  {flatLessons.map((l, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setTopic(l);
                        const grp = lessonGroups.find((g) => g.lessons.includes(l));
                        if (grp) setUnit(isBiof ? grp.semesterFr : grp.semester);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        topic === l
                          ? 'bg-amber-500 border-amber-400 text-slate-950 font-black'
                          : 'bg-slate-900/80 border-white/10 text-slate-300 hover:border-amber-500/40'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Teacher Metadata Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/5 relative z-10">
            <div className="space-y-1">
              <label className="text-[11px] font-black text-slate-400">{isRTL ? 'اسم الأستاذ' : 'Professeur'}</label>
              <input
                type="text"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-bold focus:border-amber-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-black text-slate-400">{isRTL ? 'المؤسسة' : 'Établissement'}</label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-bold focus:border-amber-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-black text-slate-400">{isRTL ? 'الدورة / الوحدة' : 'Semestre / Unité'}</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-bold focus:border-amber-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-black text-slate-400">{isRTL ? 'الغلاف الزمني' : 'Durée'}</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-bold focus:border-amber-500"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
            <div className="flex flex-wrap gap-2">
              {onStartVideoLesson && (
                <button
                  onClick={() => onStartVideoLesson(level, subject, topic, isBiof)}
                  disabled={!topic}
                  className="py-2.5 px-4 bg-[#161e2e] hover:bg-slate-800 text-slate-200 border border-slate-700/70 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Film size={15} className="text-indigo-400" />
                  <span>{isRTL ? 'فيديو تفاعلي' : 'Vidéo'}</span>
                </button>
              )}
              {onStartSummary && (
                <button
                  onClick={() => onStartSummary(level, subject, topic)}
                  disabled={!topic}
                  className="py-2.5 px-4 bg-[#161e2e] hover:bg-slate-800 text-slate-200 border border-slate-700/70 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <FileText size={15} className="text-emerald-400" />
                  <span>{isRTL ? 'ملخص الدرس' : 'Résumé'}</span>
                </button>
              )}
            </div>

            <button
              onClick={generatePlan}
              disabled={isGenerating || !topic}
              className="py-2.5 px-6 bg-amber-500 hover:bg-amber-400 rounded-xl font-bold text-slate-950 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm whitespace-nowrap"
            >
              {isGenerating ? <Loader2 className="animate-spin" size={17} /> : <Sparkles size={17} />}
              <span>{isRTL ? 'توليد الجذاذة التربوية' : 'Générer la fiche pédagogique'}</span>
            </button>
          </div>
        </header>

        <AnimatePresence>
          {genError && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold">
              {genError}
            </div>
          )}

          {plan && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 pb-16"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center no-print gap-4">
                <h3 className="font-display text-xl font-bold text-white flex items-center gap-2.5">
                  <FileCheck className="text-amber-400" size={20} />
                  <span>{isRTL ? 'الجذاذة التربوية الرسمية' : 'Fiche Pédagogique Officielle'}</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={playLessonAudio}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                      isSpeaking
                        ? 'bg-rose-600 text-white'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    }`}
                  >
                    {isSpeaking ? <Loader2 className="animate-spin" size={14} /> : <Mic size={14} />}
                    <span>{isSpeaking ? (isRTL ? 'جاري القراءة...' : 'Lecture...') : isRTL ? 'تلاوة صوتية' : 'Écouter'}</span>
                  </button>

                  <button
                    onClick={handleCopy}
                    className="px-4 py-2 bg-[#161e2e] hover:bg-slate-800 text-white border border-slate-700/70 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {isCopied ? <CheckCircle2 size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span>{isCopied ? (isRTL ? 'تم النسخ' : 'Copié') : isRTL ? 'نسخ' : 'Copier'}</span>
                  </button>

                  <button
                    onClick={handlePrint}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Printer size={14} />
                    <span>{isRTL ? 'طباعة / PDF' : 'Imprimer / PDF'}</span>
                  </button>

                  <button
                    onClick={() =>
                      exportLessonPlanToWord(
                        plan,
                        { level, subject, teacherName, schoolName, academicYear, duration, unit },
                        isRTL
                      )
                    }
                    className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <FileText size={14} />
                    <span>{isRTL ? 'تصدير Word' : 'Word (.doc)'}</span>
                  </button>

                  <button
                    onClick={handleSave}
                    disabled={isSaved}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                      isSaved ? 'bg-emerald-600/80 text-white' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    }`}
                  >
                    {isSaved ? <CheckCircle2 size={14} /> : <Save size={14} />}
                    <span>{isSaved ? (isRTL ? 'محفوظ بالمكتبة' : 'Enregistré') : isRTL ? 'حفظ' : 'Sauvegarder'}</span>
                  </button>
                </div>
              </div>

              <div className="bg-white text-black p-8 md:p-12 rounded-[32px] shadow-2xl print-paper max-w-[210mm] mx-auto border-t-[10px] border-amber-500 relative overflow-hidden print:overflow-visible font-arabic">
                <div className="border-[3px] border-black p-6 mb-8 relative z-10">
                  <div className="flex justify-between items-center text-center">
                    <div className={`space-y-1 w-1/3 text-[11px] font-bold ${isRTL ? 'text-right' : 'text-left'}`}>
                      <p className="font-black text-xs">{isRTL ? 'المملكة المغربية' : 'ROYAUME DU MAROC'}</p>
                      <p>{isRTL ? 'وزارة التربية الوطنية والتعليم الأولي والرياضة' : "Ministère de l'Éducation Nationale"}</p>
                      <p className="text-[10px] text-slate-600">{isRTL ? `المؤسسة: ${schoolName}` : `Établissement: ${schoolName}`}</p>
                    </div>
                    <div className="w-1/3 flex flex-col items-center">
                      <h1 className="text-2xl md:text-3xl font-black border-b-4 border-black pb-2 mb-2 text-black">
                        {isRTL ? 'جذاذة تربوية رسمية' : 'FICHE PÉDAGOGIQUE'}
                      </h1>
                      <div className="bg-amber-400 px-5 py-1 rounded-full text-xs font-black text-black">
                        {isRTL ? `السنة الدراسية: ${academicYear}` : `Année: ${academicYear}`}
                      </div>
                    </div>
                    <div className={`text-xs w-1/3 font-bold space-y-1 ${isRTL ? 'text-left' : 'text-right'}`}>
                      <p>{isRTL ? 'الأستاذ:' : 'Professeur:'} <span className="font-black">{teacherName}</span></p>
                      <p>{isRTL ? 'المادة:' : 'Matière:'} <span className="font-black">{subject}</span></p>
                      <p>{isRTL ? 'المستوى:' : 'Niveau:'} <span className="font-black">{level}</span></p>
                      <p>{isRTL ? 'الغلاف الزمني:' : 'Durée:'} <span className="font-black">{duration}</span></p>
                    </div>
                  </div>
                </div>

                <div className="text-center mb-8 bg-slate-100 p-4 rounded-2xl border-2 border-black">
                  <h2 className="text-xl md:text-2xl font-black text-black">
                    {isRTL ? `عنوان الدرس: ${plan.title}` : `Titre: ${plan.title}`}
                  </h2>
                  <p className="text-xs font-bold text-slate-700 mt-1">
                    {isRTL ? `الوحدة / المجال: ${unit}` : `Unité: ${unit}`}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="p-5 border-2 border-black rounded-2xl bg-slate-50">
                    <h4 className="font-black text-base mb-3 border-b-2 border-black pb-1 flex items-center gap-2">
                      <CheckCircle2 size={18} className="text-amber-600" />
                      {isRTL ? 'الأهداف التعلمية المستهدفة:' : "Objectifs d'apprentissage:"}
                    </h4>
                    <ul className="list-disc pr-6 text-xs space-y-1.5 font-bold">
                      {plan.objectives?.map((obj: any, i: number) => <li key={i}>{obj}</li>)}
                    </ul>
                  </div>
                  <div className="p-5 border-2 border-black rounded-2xl bg-slate-50">
                    <h4 className="font-black text-base mb-3 border-b-2 border-black pb-1 flex items-center gap-2">
                      <BookOpen size={18} className="text-amber-600" />
                      {isRTL ? 'الوسائل والوسائط الديداكتيكية:' : 'Supports et matériels:'}
                    </h4>
                    <ul className="list-disc pr-6 text-xs space-y-1.5 font-bold">
                      {plan.materials?.map((mat: any, i: number) => <li key={i}>{mat}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="overflow-hidden print:overflow-visible rounded-2xl print:rounded-none border-2 border-black mb-8">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-200 border-b-2 border-black font-black text-center">
                      <tr>
                        <th className="p-3 border-l-2 border-black w-1/4">{isRTL ? 'مراحل الدرس' : 'Phases'}</th>
                        <th className="p-3 border-l-2 border-black">{isRTL ? 'الأنشطة التعليمية التعلمية (الديداكتيك)' : "Activités d'enseignement"}</th>
                        <th className="p-3 w-20">{isRTL ? 'المدة' : 'Durée'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-black">
                      {plan.steps?.map((step: any, i: number) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                          <td className="p-4 font-black border-l-2 border-black bg-slate-100/80">{step.phase}</td>
                          <td className="p-4 border-l-2 border-black font-medium leading-relaxed">{step.activity}</td>
                          <td className="p-4 text-center font-black">{step.duration}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-4 border-t-2 border-black flex justify-between items-center text-[10px] font-black text-slate-600">
                  <p>{isRTL ? `توقيع الأستاذ: ${teacherName}` : `Signature: ${teacherName}`}</p>
                  <p>{isRTL ? 'مصادقة السيد المفتش التربوي / الإدارة' : "Approbation de l'Inspection"}</p>
                  <p>Prof Maroc AI {CURRENT_ACADEMIC_YEAR}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default LessonPlanner;
