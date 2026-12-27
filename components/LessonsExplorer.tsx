import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { GroqService, audioUtils } from '../services/groqService';
import { Language } from '../types';
import {
  CURRICULUM_SECTIONS,
  CurriculumSection,
  CURRENT_ACADEMIC_YEAR,
  getSubjectsForLevel,
  getLessonGroups,
  LessonGroup,
} from '../data/moroccanCurriculum';
import {
  BUILT_IN_LESSON_PACKS,
  BuiltInLessonPack,
  findBuiltInLessonPack,
} from '../data/builtInLessons';
import BuiltInLessonViewer from './BuiltInLessonViewer';

interface LessonsExplorerProps {
  lang: Language;
  onSelectLesson: (level: string, subject: string, lesson: string) => void;
  onStartQuiz?: (level: string, subject: string, lesson: string) => void;
  onStartVideoLesson?: (level: string, subject: string, lesson: string, isBiof?: boolean) => void;
  onStartExam?: (level: string, subject: string, lesson: string, isBiof?: boolean) => void;
}

const FRENCH_SYSTEM_SUBJECTS = ['اللغة الفرنسية', 'اللغة الإنجليزية'];
const katexPlugins: any[] = [[rehypeKatex, { output: 'html', strict: false }]];

const LessonsExplorer: React.FC<LessonsExplorerProps> = ({
  lang,
  onSelectLesson,
  onStartQuiz,
  onStartVideoLesson,
  onStartExam,
}) => {
  const isRTL = lang === 'ar';
  const [currentStage, setCurrentStage] = useState<'SECTIONS' | 'LEVELS' | 'SUBJECTS' | 'LESSONS' | 'WHITEBOARD' | 'SUMMARY'>('SECTIONS');
  const [selectedSection, setSelectedSection] = useState<CurriculumSection | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedLessonTitle, setSelectedLessonTitle] = useState<string>('');
  const [isInternational, setIsInternational] = useState(false);
  const [lessonGroups, setLessonGroups] = useState<LessonGroup[]>([]);
  const [lessonFilter, setLessonFilter] = useState('');

  const [slides, setSlides] = useState<string[]>([]);
  const [summaryContent, setSummaryContent] = useState<string>('');
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isExplaining, setIsExplaining] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeBuiltInPack, setActiveBuiltInPack] = useState<BuiltInLessonPack | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    if (selectedLevel && selectedSubject) {
      const groups = getLessonGroups(selectedLevel, selectedSubject, isInternational);
      setLessonGroups(groups);
    }
  }, [selectedLevel, selectedSubject, isInternational]);

  useEffect(() => {
    if (currentStage === 'WHITEBOARD' && slides.length > 0 && !isExplaining) {
      const timer = setTimeout(() => {
        playSlideAudio();
      }, 1000);
      return () => {
        clearTimeout(timer);
        stopAudio();
      };
    }
  }, [currentSlideIndex, slides, currentStage]);

  const parseToSlides = (text: string): string[] => {
    const parts = text.split(/(?=#{1,3}\s|\n\d+\.\s|\n-\s)/g).filter((p) => p.trim().length > 15);
    return parts.length > 0 ? parts : [text];
  };

  const handleLevelClick = (level: string) => {
    setSelectedLevel(level);
    setCurrentStage('SUBJECTS');
  };

  const handleSubjectClick = (subName: string, defaultBiof?: boolean) => {
    setSelectedSubject(subName);
    const shouldBeBiof = Boolean(defaultBiof) || FRENCH_SYSTEM_SUBJECTS.includes(subName) || isInternational;
    setIsInternational(shouldBeBiof);
    setLessonFilter('');
    setLessonGroups(getLessonGroups(selectedLevel, subName, shouldBeBiof));
    setCurrentStage('LESSONS');
  };

  const handleOpenWhiteboard = async (lesson: string) => {
    setSelectedLessonTitle(lesson);
    const builtIn = findBuiltInLessonPack(selectedLevel, selectedSubject, lesson);
    if (builtIn) {
      stopAudio();
      setActiveBuiltInPack(builtIn);
      return;
    }

    setCurrentStage('WHITEBOARD');
    setCurrentSlideIndex(0);
    setSlides([]);
    stopAudio();

    const cachedLesson = GroqService.getCachedLesson(selectedLevel, selectedSubject, lesson);
    if (cachedLesson) {
      setSlides(parseToSlides(cachedLesson.content));
      setIsExplaining(false);
      return;
    }

    setIsExplaining(true);
    try {
      const biof = isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject);
      const res = await GroqService.generateLessonExplanation(selectedLevel, selectedSubject, lesson, biof);
      if (res) {
        setSlides(parseToSlides(res));
        GroqService.saveLessonToCache(selectedLevel, selectedSubject, lesson, res, null);
      }
    } finally {
      setIsExplaining(false);
    }
  };

  const handleOpenSummary = async (lesson: string) => {
    setSelectedLessonTitle(lesson);
    const builtIn = findBuiltInLessonPack(selectedLevel, selectedSubject, lesson);
    if (builtIn) {
      setSummaryContent(builtIn.summaryMarkdown);
      setIsExplaining(false);
      setCurrentStage('SUMMARY');
      return;
    }
    setCurrentStage('SUMMARY');
    setSummaryContent('');
    setIsExplaining(true);
    try {
      const biof = isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject);
      const res = await GroqService.generateLessonSummary(selectedLevel, selectedSubject, lesson, biof);
      if (res) setSummaryContent(res);
    } finally {
      setIsExplaining(false);
    }
  };

  const playSlideAudio = async () => {
    if (!slides[currentSlideIndex] || isSpeaking) return;
    setIsSpeaking(true);
    try {
      const cleanText = slides[currentSlideIndex]
        .replace(/[*#$|]/g, '')
        .replace(/\[.*?\]/g, '')
        .substring(0, 800);

      const base64 = await GroqService.generateSpeech(cleanText);
      if (base64) {
        if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        const ctx = audioCtxRef.current;
        const buffer = await audioUtils.decodeAudioData(audioUtils.decode(base64), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => setIsSpeaking(false);
        source.start();
        audioSourceRef.current = source;
      } else {
        audioUtils.speakWithBrowserTTS(cleanText, {
          onEnd: () => setIsSpeaking(false),
        });
      }
    } catch {
      setIsSpeaking(false);
    }
  };

  const stopAudio = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch {
        // ignore
      }
      audioSourceRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const nextSlide = () => {
    if (currentSlideIndex < slides.length - 1) {
      stopAudio();
      setCurrentSlideIndex((prev) => prev + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlideIndex > 0) {
      stopAudio();
      setCurrentSlideIndex((prev) => prev - 1);
    }
  };

  const goBackStage = () => {
    stopAudio();
    if (currentStage === 'WHITEBOARD' || currentStage === 'SUMMARY') {
      setCurrentStage('LESSONS');
    } else if (currentStage === 'LESSONS') {
      setCurrentStage('SUBJECTS');
    } else if (currentStage === 'SUBJECTS') {
      setCurrentStage('LEVELS');
    } else if (currentStage === 'LEVELS') {
      setCurrentStage('SECTIONS');
      setSelectedSection(null);
    }
  };

  const getWhiteboardDir = () => (isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'ltr' : 'rtl';
  const getTextAlignment = () => (isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'text-left' : 'text-right';
  const getSlideCounterLabel = () => (isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'Diapositive' : 'شريحة';

  const subjectsForCurrentLevel = selectedLevel
    ? getSubjectsForLevel(selectedLevel)
    : selectedSection
      ? getSubjectsForLevel(selectedSection.levels[0])
      : [];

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
    <div className="h-full bg-[#0b0f17] text-right overflow-hidden" dir={isRTL ? 'rtl' : 'ltr'}>
      {currentStage !== 'WHITEBOARD' && currentStage !== 'SUMMARY' && (
        <div className="h-full overflow-y-auto p-6 md:p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto space-y-8 pb-24">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-800/80">
              <div className={isRTL ? 'text-right' : 'text-left'}>
                <p className="text-xs font-semibold text-indigo-400 tabular-nums mb-1">
                  {isRTL ? `المنهاج الوطني ${CURRENT_ACADEMIC_YEAR}` : `Programme National ${CURRENT_ACADEMIC_YEAR}`}
                </p>
                <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white">
                  {isRTL ? 'دروس المنهاج التفاعلية' : 'Leçons & Vidéos Interactives'}
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                  {isRTL
                    ? 'اختر السلك والمستوى للوصول الفوري إلى الدروس: عرض تفاعلي كالفيديو، ملخص، جذاذة، وكويز.'
                    : 'Sélectionnez un cycle et un niveau : vidéo interactive, résumé, fiche et quiz.'}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div className="flex bg-[#161e2e] border border-slate-700/70 p-1 rounded-xl">
                  <button
                    onClick={() => setIsInternational(false)}
                    className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${!isInternational ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    عربي
                  </button>
                  <button
                    onClick={() => setIsInternational(true)}
                    className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${isInternational ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    BIOF
                  </button>
                </div>
                {currentStage !== 'SECTIONS' && (
                  <button
                    onClick={goBackStage}
                    className="px-4 py-2 bg-[#161e2e] hover:bg-slate-800 border border-slate-700/70 text-white rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    {isRTL ? 'رجوع' : 'Retour'}
                  </button>
                )}
              </div>
            </header>

            {currentStage === 'SECTIONS' && (
              <div className="space-y-8">
                {/* Instant Ready-to-Use Lesson Packs */}
                <div className="space-y-3">
                  {BUILT_IN_LESSON_PACKS.map((pack) => (
                    <div
                      key={pack.id}
                      className="surface-panel p-5 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/35 via-[#0f172a] to-[#0b0f17] flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      <div className={`space-y-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                        <span className="inline-block text-[11px] font-bold text-emerald-300">
                          {pack.badge} · {pack.semester} · {isRTL ? 'جاهز فوراً بدون انتظار' : 'Accès instantané'}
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
                        <i className="fa-solid fa-book-open"></i>
                        <span>{isRTL ? 'فتح الدرس والتمارين فوراً' : 'Ouvrir cours + exercices'}</span>
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {CURRICULUM_SECTIONS.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSelectedSection(s);
                        setCurrentStage('LEVELS');
                      }}
                      className="group surface-panel p-8 rounded-2xl hover:border-indigo-500/40 cursor-pointer text-center space-y-5 transition-colors"
                    >
                      <div className={`w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white text-2xl`}>
                        <i className={`fa-solid ${s.icon}`}></i>
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-white">{isRTL ? s.name : s.nameFr}</h3>
                        <p className="text-xs text-slate-400 font-medium mt-1.5 tabular-nums">
                          {s.levels.length} {isRTL ? 'مستويات دراسية' : 'niveaux'}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentStage === 'LEVELS' && selectedSection && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {selectedSection.levels.map((l) => (
                  <button
                    key={l}
                    onClick={() => handleLevelClick(l)}
                    className="surface-panel p-6 rounded-2xl hover:border-indigo-500/40 cursor-pointer group flex items-center justify-between transition-colors"
                  >
                    <span className="font-display font-bold text-white text-base">{l}</span>
                    <i className={`fa-solid ${isRTL ? 'fa-chevron-left' : 'fa-chevron-right'} text-slate-500 group-hover:text-indigo-400 text-xs`}></i>
                  </button>
                ))}
              </div>
            )}

            {currentStage === 'SUBJECTS' && selectedSection && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {subjectsForCurrentLevel.map((sub) => {
                  const lessonsCount = getLessonGroups(selectedLevel, sub.name, isInternational || Boolean(sub.defaultBiof)).reduce((acc, g) => acc + g.lessons.length, 0);
                  return (
                    <button
                      key={sub.name}
                      onClick={() => handleSubjectClick(sub.name, sub.defaultBiof)}
                      className="surface-panel p-6 rounded-2xl hover:border-indigo-500/40 cursor-pointer text-center space-y-3 group transition-colors"
                    >
                      <div className={`w-12 h-12 mx-auto rounded-xl ${sub.color} flex items-center justify-center text-white text-xl`}>
                        <i className={`fa-solid ${sub.icon}`}></i>
                      </div>
                      <div>
                        <span className="block font-display font-bold text-white text-sm">
                          {isRTL ? sub.name : sub.nameFr}
                        </span>
                        <span className="block text-xs text-emerald-400 font-medium mt-1 tabular-nums">
                          {lessonsCount} {isRTL ? 'درس متاح' : 'leçons'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {currentStage === 'LESSONS' && (
              <div className="space-y-8">
                <div className="surface-panel p-5 rounded-2xl flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 bg-indigo-600/15 text-indigo-400 rounded-xl flex items-center justify-center text-lg border border-indigo-500/25 shrink-0">
                      <i className="fa-solid fa-list-check"></i>
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-extrabold text-white">
                        {selectedSubject} · {selectedLevel}
                      </h3>
                      <p className="text-slate-400 text-xs mt-0.5">
                        {isInternational ? 'Parcours International (BIOF)' : `المنهاج الوطني ${CURRENT_ACADEMIC_YEAR}`}
                      </p>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={lessonFilter}
                    onChange={(e) => setLessonFilter(e.target.value)}
                    placeholder={isRTL ? 'تصفية الدروس...' : 'Filtrer les leçons...'}
                    className="w-full md:w-72 bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-2.5 text-sm text-white font-medium outline-none focus:border-indigo-500"
                  />
                </div>

                {lessonGroups.map((group, gIdx) => {
                  const visibleLessons = group.lessons.filter((l) =>
                    !lessonFilter.trim() || l.toLowerCase().includes(lessonFilter.toLowerCase())
                  );
                  if (visibleLessons.length === 0) return null;

                  return (
                    <div key={gIdx} className="space-y-4">
                      <div className="flex items-center gap-2.5 px-1">
                        <h4 className="font-display text-sm font-bold text-indigo-400">
                          {isInternational ? group.semesterFr : group.semester}
                        </h4>
                        <span className="text-xs text-slate-500 tabular-nums">
                          ({visibleLessons.length})
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {visibleLessons.map((lesson, i) => {
                          const isSaved = GroqService.isLessonSaved(selectedLevel, selectedSubject, lesson);
                          const biofActive = isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject);

                          return (
                            <div
                              key={i}
                              className="surface-panel p-5 rounded-2xl flex flex-col justify-between hover:border-slate-700 transition-colors h-full gap-5"
                            >
                              <div className="flex justify-between items-start gap-3">
                                <p className="font-bold leading-relaxed text-slate-100 text-sm flex-1">
                                  {lesson}
                                </p>
                                {isSaved && (
                                  <i className="fa-solid fa-circle-check text-emerald-500 text-sm shrink-0 mt-1" title="Saved"></i>
                                )}
                              </div>

                              <div className="space-y-2">
                                <button
                                  onClick={() =>
                                    onStartVideoLesson
                                      ? onStartVideoLesson(selectedLevel, selectedSubject, lesson, biofActive)
                                      : handleOpenWhiteboard(lesson)
                                  }
                                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
                                >
                                  <i className="fa-solid fa-clapperboard"></i>
                                  <span>{isRTL ? 'درس تفاعلي (فيديو)' : 'Leçon Vidéo Interactive'}</span>
                                </button>

                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    onClick={() => handleOpenSummary(lesson)}
                                    className="py-2 bg-emerald-600/15 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-semibold hover:bg-emerald-600 hover:text-white transition-colors flex items-center justify-center gap-1.5"
                                  >
                                    <i className="fa-solid fa-file-lines"></i>
                                    <span>{isRTL ? 'ملخص' : 'Résumé'}</span>
                                  </button>
                                  <button
                                    onClick={() => handleOpenWhiteboard(lesson)}
                                    className="py-2 bg-[#161e2e] text-slate-200 border border-slate-700/60 rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5"
                                  >
                                    <i className="fa-solid fa-person-chalkboard"></i>
                                    <span>{isRTL ? 'شرائح' : 'Slides'}</span>
                                  </button>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    onClick={() => onSelectLesson(selectedLevel, selectedSubject, lesson)}
                                    className="py-2 bg-amber-500/15 text-amber-400 border border-amber-500/20 rounded-lg text-xs font-semibold hover:bg-amber-500 hover:text-slate-950 transition-colors flex items-center justify-center gap-1.5"
                                  >
                                    <i className="fa-solid fa-file-invoice"></i>
                                    <span>{isRTL ? 'جذاذة' : 'Fiche'}</span>
                                  </button>
                                    <button
                                      onClick={() => onStartQuiz && onStartQuiz(selectedLevel, selectedSubject, lesson)}
                                      className="py-2 bg-[#161e2e] text-slate-200 border border-slate-700/60 rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5"
                                    >
                                      <i className="fa-solid fa-bolt"></i>
                                      <span>{isRTL ? 'كويز' : 'Quiz'}</span>
                                    </button>
                                  </div>

                                  {onStartExam && (
                                    <button
                                      onClick={() => onStartExam(selectedLevel, selectedSubject, lesson, isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject))}
                                      className="w-full py-2 bg-slate-800/80 hover:bg-indigo-600/20 text-indigo-300 border border-indigo-500/25 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                                    >
                                      <i className="fa-solid fa-file-pen"></i>
                                      <span>{isRTL ? 'تمارين وفرض لهذا الدرس' : 'Exercices & Contrôle'}</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {currentStage === 'WHITEBOARD' && (
        <div className="fixed inset-0 z-[200] bg-slate-950 flex flex-col animate-in fade-in duration-500" dir={getWhiteboardDir()}>
          <div className="h-16 bg-slate-900/95 border-b border-white/10 flex items-center justify-between px-8 backdrop-blur-2xl">
            <div className="flex items-center gap-6">
              <button onClick={goBackStage} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white hover:bg-rose-600 transition-all border border-white/5">
                <i className="fa-solid fa-xmark"></i>
              </button>
              <div className="hidden md:block">
                <h3 className={`text-white font-black text-xs ${getTextAlignment()}`}>{selectedLessonTitle}</h3>
                <div className={`flex items-center gap-2 mt-0.5 ${(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'flex-row' : 'flex-row-reverse'}`}>
                  <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">
                    {getSlideCounterLabel()} {currentSlideIndex + 1} / {slides.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-white/5">
                <button
                  onClick={playSlideAudio}
                  disabled={isSpeaking}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-white transition-all ${isSpeaking ? 'bg-slate-700 opacity-50' : 'bg-emerald-600 hover:bg-emerald-500 shadow-lg'}`}
                >
                  <i className="fa-solid fa-play text-[10px]"></i>
                </button>
                <button
                  onClick={stopAudio}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-white transition-all ${(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'ml-1' : 'mr-1'} ${!isSpeaking ? 'bg-slate-700 opacity-50' : 'bg-rose-600 hover:bg-rose-500 shadow-lg'}`}
                >
                  <i className="fa-solid fa-stop text-[10px]"></i>
                </button>
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-900/40 relative overflow-hidden">
            {isExplaining ? (
              <div className="flex flex-col items-center space-y-6">
                <div className="w-16 h-16 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
                <p className="text-white font-black text-lg">
                  {(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'Préparation en cours...' : 'جاري تحضير الشرائح...'}
                </p>
              </div>
            ) : slides.length > 0 ? (
              <div className="w-full max-w-5xl aspect-[16/9] bg-white rounded-[40px] shadow-[0_50px_100px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col md:flex-row border-[6px] border-white relative group">
                <div className={`w-full md:w-1/4 bg-slate-50 flex flex-col p-8 relative overflow-hidden ${(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'border-r' : 'border-l'} border-slate-100`}>
                  <div className="flex-1 rounded-[25px] bg-slate-200 border border-slate-200 flex items-center justify-center overflow-hidden">
                    <div className="flex flex-col items-center gap-4 text-slate-400">
                      <i className="fa-solid fa-chalkboard text-4xl"></i>
                    </div>
                  </div>
                  <div className={`mt-6 space-y-1 ${getTextAlignment()}`}>
                    <p className="text-[10px] font-black text-indigo-600 uppercase">PROF MAROC AI</p>
                    <p className="text-xs font-bold text-slate-500">{selectedSubject}</p>
                  </div>
                </div>

                <div className="flex-1 p-12 lg:p-16 flex flex-col justify-center relative bg-white overflow-y-auto custom-scrollbar-white" dir={getWhiteboardDir()}>
                  <div className={`prose prose-xl max-w-none text-slate-900 font-medium leading-relaxed whiteboard-content ${getTextAlignment()}`}>
                    <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                      {slides[currentSlideIndex]}
                    </ReactMarkdown>
                  </div>
                </div>

                <button
                  onClick={(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? prevSlide : nextSlide}
                  disabled={(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? currentSlideIndex === 0 : currentSlideIndex === slides.length - 1}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-slate-900/80 text-white opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center shadow-xl hover:scale-110 disabled:hidden"
                >
                  <i className={`fa-solid ${(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'fa-chevron-left' : 'fa-chevron-right'}`}></i>
                </button>
                <button
                  onClick={(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? nextSlide : prevSlide}
                  disabled={(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? currentSlideIndex === slides.length - 1 : currentSlideIndex === 0}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-slate-900/80 text-white opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center shadow-xl hover:scale-110 disabled:hidden"
                >
                  <i className={`fa-solid ${(isInternational || FRENCH_SYSTEM_SUBJECTS.includes(selectedSubject)) ? 'fa-chevron-right' : 'fa-chevron-left'}`}></i>
                </button>
              </div>
            ) : null}
          </div>

          <div className="h-2 bg-slate-900">
            <div
              className="h-full bg-indigo-600 transition-all duration-700"
              style={{ width: `${slides.length ? ((currentSlideIndex + 1) / slides.length) * 100 : 0}%` }}
            ></div>
          </div>
        </div>
      )}

      {currentStage === 'SUMMARY' && (
        <div className="fixed inset-0 z-[200] bg-slate-950 flex flex-col animate-in fade-in duration-500" dir={getWhiteboardDir()}>
          <div className="h-16 bg-slate-900/95 border-b border-white/10 flex items-center justify-between px-8 backdrop-blur-2xl">
            <div className="flex items-center gap-4">
              <button onClick={goBackStage} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white hover:bg-rose-600 transition-all border border-white/5">
                <i className="fa-solid fa-xmark"></i>
              </button>
              <div>
                <h3 className="text-white font-black text-sm">{selectedLessonTitle}</h3>
                <span className="text-[11px] text-emerald-400 font-bold">{selectedLevel} · {selectedSubject}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {onStartVideoLesson && (
                <button
                  onClick={() => onStartVideoLesson(selectedLevel, selectedSubject, selectedLessonTitle, isInternational)}
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-bold"
                >
                  {isRTL ? 'مشاهدة كفيديو تفاعلي' : 'Voir en vidéo'}
                </button>
              )}
              <button
                onClick={() => {
                  const blob = new Blob([summaryContent], { type: 'text/markdown' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `Resume_${selectedLessonTitle}.md`;
                  a.click();
                }}
                disabled={!summaryContent}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black shadow-lg disabled:opacity-40"
              >
                {isRTL ? 'تحميل الملخص' : 'Télécharger'}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 md:p-12 bg-slate-900/40 relative">
            <div className="max-w-4xl mx-auto glass-panel p-8 md:p-12 rounded-[40px] border-slate-800 bg-white/5 shadow-2xl">
              {isExplaining ? (
                <div className="flex flex-col items-center py-20">
                  <div className="w-12 h-12 border-4 border-emerald-500/10 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
                  <p className="text-white font-black">{isRTL ? 'جاري تلخيص الدرس بذكاء...' : 'Génération du résumé...'}</p>
                </div>
              ) : (
                <div className={`prose prose-invert max-w-none text-slate-200 leading-relaxed ${getTextAlignment()}`}>
                  <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                    {summaryContent}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LessonsExplorer;
