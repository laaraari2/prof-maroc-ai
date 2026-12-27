
import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { GroqService, audioUtils } from '../services/groqService';
import { Language, QuizContent } from '../types';
import { CURRICULUM_SECTIONS, getSubjectsForLevel, getFlatLessons } from '../data/moroccanCurriculum';
import { BUILT_IN_QUIZ_PRESETS, BuiltInQuizPreset, findBuiltInQuiz } from '../data/builtInQuizzes';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Volume2, 
  VolumeX, 
  Plus, 
  XCircle, 
  Search, 
  Globe, 
  Trophy, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  XCircle as XCircleIcon, 
  Loader2, 
  Play, 
  Headphones, 
  Clapperboard, 
  Sparkles,
  GraduationCap,
  BookOpen,
  ListChecks,
  Printer,
  Image as ImageIcon,
  X
} from 'lucide-react';

interface QuizModuleProps {
  lang: Language;
  initialData?: { level: string; subject: string; lesson: string } | null;
}

const katexPlugins: any[] = [[rehypeKatex, { output: 'html', strict: false }]];

const QuizModule: React.FC<QuizModuleProps> = ({ lang, initialData }) => {
  const isRTL = lang === 'ar';
  
  const [step, setStep] = useState<'FORM' | 'PLAY'>('FORM');
  const [level, setLevel] = useState('الجذع المشترك');
  const [subject, setSubject] = useState('الفيزياء والكيمياء');
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['Modèle de l’atome', 'Le mouvement']);
  const [topicInput, setTopicInput] = useState('');
  const [numQuestions, setNumQuestions] = useState(12);
  const [isInternational, setIsInternational] = useState(true);
  const [bilingualExplanation, setBilingualExplanation] = useState(true);
  const [quiz, setQuiz] = useState<QuizContent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Audio Settings
  const [autoPlayAudio, setAutoPlayAudio] = useState(true);
  const [isReadingQuestion, setIsReadingQuestion] = useState(false);
  const [isReadingExplanation, setIsReadingExplanation] = useState(false);

  // Curriculum fetching states
  const [isFetchingCurriculum, setIsFetchingCurriculum] = useState(false);
  const [suggestedLessons, setSuggestedLessons] = useState<string[]>([]);

  // Game state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [activeSchemaImage, setActiveSchemaImage] = useState<string | null>(null);
  const [showSchemaPreview, setShowSchemaPreview] = useState(false);

  // Audio state refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Video Explanation state
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState('');

  useEffect(() => {
    if (initialData) {
      setLevel(initialData.level);
      setSubject(initialData.subject);
      if (initialData.lesson && !selectedTopics.includes(initialData.lesson)) {
        setSelectedTopics([initialData.lesson]);
      }
    }
  }, [initialData]);

  // Auto-play question audio when moving to a new question
  useEffect(() => {
    if (step === 'PLAY' && !gameFinished && autoPlayAudio && quiz && !showExplanation) {
      const timer = setTimeout(() => {
        playQuestionAudio();
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [currentQuestionIndex, step, gameFinished, showExplanation]);

  const stopAllAudio = () => {
    if (currentSourceRef.current) {
      try { currentSourceRef.current.stop(); } catch(e) {}
      currentSourceRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsReadingQuestion(false);
    setIsReadingExplanation(false);
  };

  const playText = async (text: string, onStart: () => void, onEnd: () => void) => {
    stopAllAudio();
    onStart();
    try {
      const base64 = await GroqService.generateSpeech(text);
      if (base64) {
        if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        const ctx = audioCtxRef.current;
        const buffer = await audioUtils.decodeAudioData(audioUtils.decode(base64), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = onEnd;
        source.start();
        currentSourceRef.current = source;
      } else {
        audioUtils.speakWithBrowserTTS(text, { onEnd });
      }
    } catch (e) {
      console.error(e);
      onEnd();
    }
  };

  const playQuestionAudio = () => {
    if (!quiz) return;
    const q = quiz.questions[currentQuestionIndex];
    const textToRead = isInternational 
      ? `Question: ${q.question}. Options are: ${q.options.join(', ')}`
      : `السؤال: ${q.question}. الخيارات هي: ${q.options.join(', ')}`;
    playText(textToRead, () => setIsReadingQuestion(true), () => setIsReadingQuestion(false));
  };

  const playExplanationAudio = () => {
    if (!quiz) return;
    const q = quiz.questions[currentQuestionIndex];
    const textToRead = isInternational 
      ? `Explanation: ${q.explanation}`
      : `الشرح: ${q.explanation}`;
    playText(textToRead, () => setIsReadingExplanation(true), () => setIsReadingExplanation(false));
  };

  const playFeedbackAudio = (isCorrect: boolean) => {
    const feedbackText = isCorrect 
      ? (isInternational ? "Correct answer! Well done." : "إجابة صحيحة! أحسنت العمل.")
      : (isInternational ? "Incorrect, but keep learning." : "إجابة خاطئة، لكن استمر في التعلم.");
    playText(feedbackText, () => {}, () => {});
  };

  const handleFetchCurriculum = () => {
    setError(null);
    const list = getFlatLessons(level, subject, isInternational);
    setSuggestedLessons(list);
    setIsFetchingCurriculum(false);
  };

  const toggleTopic = (topic: string) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter(t => t !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  const addManualTopic = () => {
    const val = topicInput.trim();
    if (val && !selectedTopics.includes(val)) {
      setSelectedTopics([...selectedTopics, val]);
      setTopicInput('');
    }
  };

  const handlePrintQuiz = () => {
    stopAllAudio();
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
      }, 120);
    });
  };

  const launchPresetQuiz = (preset: BuiltInQuizPreset, autoPrint = false, openAnswers = false) => {
    setLevel(preset.level);
    setSubject(preset.subject);
    setIsInternational(preset.isInternational);
    setSelectedTopics(preset.topics);
    setBilingualExplanation(preset.isInternational);
    setError(null);
    setActiveSchemaImage(preset.imageUrl || null);
    setShowSchemaPreview(false);
    setQuiz({
      title: preset.title,
      questions: preset.questions,
    });
    setStep('PLAY');
    resetGame();
    setShowAllAnswers(openAnswers);
    if (autoPrint) {
      handlePrintQuiz();
    }
  };

  const handleGenerate = async () => {
    if (selectedTopics.length === 0) return;
    setIsLoading(true);
    setError(null);
    try {
      const builtIn = findBuiltInQuiz(level, subject, selectedTopics, numQuestions);
      const matchingPreset = builtIn
        ? BUILT_IN_QUIZ_PRESETS.find((p) => p.title === builtIn.title)
        : undefined;
      if (builtIn && numQuestions <= builtIn.questions.length) {
        setActiveSchemaImage(matchingPreset?.imageUrl || null);
        setShowSchemaPreview(false);
        setQuiz(builtIn);
        setStep('PLAY');
        resetGame();
        return;
      }

      const data = await GroqService.generateQuiz(
        level,
        subject,
        selectedTopics,
        isInternational,
        numQuestions,
        bilingualExplanation
      );
      if (data && data.questions && data.questions.length > 0) {
        setActiveSchemaImage(null);
        setShowSchemaPreview(false);
        setQuiz(data);
        setStep('PLAY');
        resetGame();
      } else if (builtIn) {
        setActiveSchemaImage(matchingPreset?.imageUrl || null);
        setShowSchemaPreview(false);
        setQuiz(builtIn);
        setStep('PLAY');
        resetGame();
      } else {
        setError(isRTL ? "عذراً، المحرك مشغول حالياً. يرجى المحاولة بعد قليل." : "Le moteur est occupé. Veuillez réessayer dans quelques instants.");
      }
    } catch (e: any) {
      setError(isRTL ? "حدث خطأ في الاتصال. تأكد من جودة الإنترنت." : "Erreur de connexion. Vérifiez votre réseau.");
    } finally {
      setIsLoading(false);
    }
  };

  const resetGame = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setShowExplanation(false);
    setGameFinished(false);
    setShowAllAnswers(false);
    setVideoUrl(null);
    stopAllAudio();
  };

  const handleOptionClick = (index: number) => {
    if (selectedOption !== null) return;
    const isCorrect = index === quiz!.questions[currentQuestionIndex].correctIndex;
    setSelectedOption(index);
    if (isCorrect) setScore(prev => prev + 1);
    
    setShowExplanation(true);
    playFeedbackAudio(isCorrect);
  };

  const nextQuestion = () => {
    stopAllAudio();
    if (currentQuestionIndex < quiz!.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
      setVideoUrl(null);
    } else {
      setGameFinished(true);
    }
  };

  const handleGenerateVideoExplanation = async () => {
    if (!quiz || isGeneratingVideo) return;
    setIsGeneratingVideo(true);
    setVideoStatus(isRTL ? 'استخدم زر "درس تفاعلي (فيديو)" داخل صفحة دروس المنهاج لعرض فيديو تعليمي تفاعلي فوري.' : 'Utilisez "Leçon Vidéo Interactive" dans le module Leçons pour une vidéo instantanée.');
    setIsGeneratingVideo(false);
  };

  const getDir = () => {
    if (step === 'PLAY' && isInternational) return 'ltr';
    return isRTL ? 'rtl' : 'ltr';
  };

  return (
    <div className={`h-full overflow-y-auto p-6 md:p-8 bg-[#0b0f17] custom-scrollbar pb-24 ${isRTL ? 'text-right' : 'text-left'}`} dir={getDir()}>
      <div className="max-w-4xl mx-auto space-y-8">
        
        <AnimatePresence mode="wait">
          {step === 'FORM' ? (
            <motion.div 
              key="form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-800/80">
                <div className="space-y-1">
                  <p className="text-indigo-400 text-xs font-semibold flex items-center gap-1.5">
                    <Zap size={13} />
                    <span>{isRTL ? 'التقويم التكويني التفاعلي' : 'Évaluation interactive'}</span>
                  </p>
                  <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white">
                    {isRTL ? 'مولد الاختبارات التفاعلية' : 'Générateur de Quiz'}
                  </h2>
                  <p className="text-slate-400 text-sm">
                    {isRTL ? 'حوّل دروس المقرر إلى اختبار تفاعلي ناطق مع شرح فوري للإجابات.' : 'Transformez les leçons en quiz interactif avec explications immédiates.'}
                  </p>
                </div>
                <div className="surface-panel px-4 py-2.5 rounded-xl flex items-center gap-3 shrink-0">
                   <span className="text-xs font-semibold text-slate-300">{isRTL ? 'القراءة التلقائية' : 'Lecture auto'}</span>
                   <button 
                    onClick={() => setAutoPlayAudio(!autoPlayAudio)}
                    className={`w-11 h-6 rounded-full transition-colors relative ${autoPlayAudio ? 'bg-indigo-600' : 'bg-slate-700'}`}
                   >
                     <span 
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${autoPlayAudio ? 'translate-x-5' : 'translate-x-0'}`}
                     />
                   </button>
                </div>
              </header>

              {/* Instant Ready-to-Use Quizzes */}
              <div className="space-y-3">
                {BUILT_IN_QUIZ_PRESETS.map((preset) => (
                  <div
                    key={preset.id}
                    className="surface-panel p-5 rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/60 via-slate-900/90 to-slate-900/90 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      {preset.imageUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSchemaImage(preset.imageUrl || null);
                            setShowSchemaPreview(true);
                          }}
                          className="shrink-0 w-20 h-20 rounded-xl overflow-hidden border border-emerald-500/40 hover:border-emerald-400 transition-colors bg-slate-950"
                          title={isRTL ? 'معاينة الخطاطة الأصلية' : 'Aperçu du schéma'}
                        >
                          <img
                            src={preset.imageUrl}
                            alt={preset.title}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      )}
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                          <Sparkles size={14} className="shrink-0" />
                          <span>{isRTL ? preset.badge : 'Quiz prêt instantané · Explication FR + AR'}</span>
                        </div>
                        <h3 className="text-base md:text-lg font-extrabold text-white">
                          {isRTL ? preset.titleAr : preset.title}
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {isRTL ? preset.subtitleAr : preset.subtitleFr}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {preset.imageUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSchemaImage(preset.imageUrl || null);
                            setShowSchemaPreview(true);
                          }}
                          className="px-4 py-3 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/35 text-xs font-bold transition-colors flex items-center gap-2"
                        >
                          <ImageIcon size={15} />
                          <span>{isRTL ? 'عرض الخطاطة' : 'Voir schéma'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => launchPresetQuiz(preset, false, true)}
                        className="px-4 py-3 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/35 text-xs font-bold transition-colors flex items-center gap-2"
                        title={isRTL ? 'عرض جميع الأجوبة مع الشرح' : 'Voir toutes les réponses et explications'}
                      >
                        <ListChecks size={15} />
                        <span>{isRTL ? 'الأجوبة والشرح' : 'Réponses & Explications'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => launchPresetQuiz(preset, true)}
                        className="px-4 py-3 rounded-xl bg-[#161e2e] hover:bg-slate-800 text-slate-200 border border-slate-700/70 text-xs font-bold transition-colors flex items-center gap-2"
                        title={isRTL ? 'طباعة الكويز (QCM + التصحيح)' : 'Imprimer le Quiz (QCM + Corrigé)'}
                      >
                        <Printer size={15} />
                        <span>{isRTL ? 'طباعة' : 'Imprimer'}</span>
                      </button>
                      <button
                        onClick={() => launchPresetQuiz(preset)}
                        className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition-colors flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                      >
                        <Play size={15} />
                        <span>{isRTL ? 'بدء الكويز فوراً' : 'Lancer maintenant'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="surface-panel p-6 md:p-8 rounded-2xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex bg-[#161e2e] border border-slate-700/70 p-1 rounded-xl">
                    <button onClick={() => { setIsInternational(false); setSuggestedLessons(getFlatLessons(level, subject, false)); }} className={`px-5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${!isInternational ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}>مسار عادي</button>
                    <button onClick={() => { setIsInternational(true); setSuggestedLessons(getFlatLessons(level, subject, true)); }} className={`px-5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${isInternational ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}>BIOF</button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBilingualExplanation((b) => !b)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      bilingualExplanation
                        ? 'bg-emerald-600/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#161e2e] border-slate-700/70 text-slate-400'
                    }`}
                  >
                    {bilingualExplanation
                      ? (isRTL ? 'الشرح: بالفرنسية والعربية ✓' : 'Explication : FR + AR ✓')
                      : (isRTL ? 'الشرح: بلغة واحدة فقط' : 'Explication : langue du cours')}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400 flex items-center gap-2">
                      <GraduationCap size={14} className="text-indigo-400" /> المستوى الدراسي
                    </label>
                    <select
                      value={level}
                      onChange={(e) => {
                        const newLvl = e.target.value;
                        setLevel(newLvl);
                        const subs = getSubjectsForLevel(newLvl);
                        const nextSub = subs.find(s => s.name === subject)?.name || subs[0]?.name || subject;
                        setSubject(nextSub);
                        setSuggestedLessons(getFlatLessons(newLvl, nextSub, isInternational));
                      }}
                      className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-3 text-white text-sm font-semibold outline-none focus:border-indigo-500 transition-colors"
                    >
                      {CURRICULUM_SECTIONS.flatMap(s => s.levels).map(l => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400 flex items-center gap-2">
                      <BookOpen size={14} className="text-indigo-400" /> المادة
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => {
                        const newSub = e.target.value;
                        setSubject(newSub);
                        setSuggestedLessons(getFlatLessons(level, newSub, isInternational));
                      }}
                      className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-3 text-white text-sm font-semibold outline-none focus:border-indigo-500 transition-colors"
                    >
                      {getSubjectsForLevel(level).map(s => (
                        <option key={s.name} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400 flex items-center gap-2">
                      <ListChecks size={14} className="text-indigo-400" /> عناوين الدروس
                    </label>
                    <div className="flex gap-2.5">
                      <input 
                        type="text" 
                        placeholder={isInternational ? "Ex: Théorème de Thalès..." : "مثال: مبرهنة طاليس..."} 
                        value={topicInput} 
                        onChange={(e) => setTopicInput(e.target.value)} 
                        onKeyDown={(e) => e.key === 'Enter' && addManualTopic()}
                        className="flex-1 bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-3 text-white text-sm font-semibold outline-none focus:border-indigo-500 placeholder:text-slate-600" 
                      />
                      <button onClick={addManualTopic} className="px-4 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors flex items-center justify-center shrink-0">
                         <Plus size={20} />
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {selectedTopics.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-wrap gap-2 p-4 bg-[#0b0f17]/70 rounded-xl border border-slate-800"
                      >
                        {selectedTopics.map((t, idx) => (
                          <div 
                            key={idx} 
                            className="flex items-center gap-2 bg-indigo-600/15 text-indigo-300 border border-indigo-500/25 px-3 py-1.5 rounded-lg text-xs font-semibold"
                          >
                            <span>{t}</span>
                            <button onClick={() => toggleTopic(t)} className="text-rose-400 hover:text-rose-300 transition-colors">
                               <XCircle size={14} />
                            </button>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button onClick={handleFetchCurriculum} disabled={isFetchingCurriculum} className="w-full py-3 bg-[#161e2e] border border-slate-700/70 rounded-xl text-xs font-bold text-indigo-400 hover:border-indigo-500/50 transition-colors flex items-center justify-center gap-2">
                    {isFetchingCurriculum ? <Loader2 className="animate-spin" size={16} /> : <Globe size={16} />}
                    <span>عرض الدروس من المنهاج الرسمي</span>
                  </button>
                  
                  {suggestedLessons.length > 0 && (
                    <div className="flex flex-wrap gap-2 max-h-52 overflow-y-auto custom-scrollbar p-4 bg-[#0b0f17]/60 rounded-xl border border-slate-800">
                      {suggestedLessons.map((l, i) => (
                        <button 
                          key={i} 
                          onClick={() => toggleTopic(l)} 
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${selectedTopics.includes(l) ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-[#161e2e] border-slate-700/70 text-slate-300 hover:border-indigo-500/50 hover:text-white'}`}
                        >
                          {l} {selectedTopics.includes(l) ? '✓' : '+'}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-[#0b0f17]/60 p-5 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex justify-between items-center">
                     <label className="text-xs font-semibold text-slate-400">عدد الأسئلة</label>
                     <span className="bg-indigo-600 text-white px-3.5 py-1 rounded-lg font-bold text-sm tabular-nums">{numQuestions}</span>
                  </div>
                  <input 
                    type="range" min="5" max="30" step="1" 
                    value={numQuestions} onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>

                {error && (
                  <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold">
                    {error}
                  </div>
                )}

                <button 
                  onClick={handleGenerate} 
                  disabled={isLoading || selectedTopics.length === 0} 
                  className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
                  <span>توليد الاختبار التفاعلي</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="play"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-10"
            >
              <div className="no-print space-y-10">
              {showAllAnswers && quiz ? (
                <div className="space-y-6">
                  <div className="surface-panel p-6 rounded-2xl border border-emerald-500/30 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-emerald-400">
                        {isRTL ? 'جميع الأجوبة الصحيحة مع الشرح المفصل' : 'Toutes les réponses et explications détaillées'}
                      </p>
                      <h3 className="text-xl font-extrabold text-white mt-1">{quiz.title}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {activeSchemaImage && (
                        <button
                          type="button"
                          onClick={() => setShowSchemaPreview(true)}
                          className="px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/35 text-xs font-bold flex items-center gap-2 transition-colors"
                        >
                          <ImageIcon size={15} />
                          <span>{isRTL ? 'عرض الخطاطة' : 'Voir schéma'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handlePrintQuiz}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2"
                      >
                        <Printer size={15} />
                        <span>{isRTL ? 'طباعة الأسئلة والأجوبة' : 'Imprimer QCM + Corrigé'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAllAnswers(false)}
                        className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2"
                      >
                        <Play size={15} />
                        <span>{isRTL ? 'العودة للوضع التفاعلي' : 'Mode interactif'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {quiz.questions.map((q, qIdx) => (
                      <div key={`all-ans-${qIdx}`} className="surface-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                        <div className="flex items-start gap-3">
                          <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                            {qIdx + 1}
                          </span>
                          <div className="text-base font-bold text-white prose prose-invert max-w-none flex-1">
                            <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                              {q.question}
                            </ReactMarkdown>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-500/35 flex items-center gap-2.5 text-emerald-300 font-bold text-sm">
                          <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />
                          <span className="shrink-0">{String.fromCharCode(65 + q.correctIndex)})</span>
                          <div className="prose prose-invert max-w-none">
                            <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                              {q.options[q.correctIndex] || ''}
                            </ReactMarkdown>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          {(q.explanation || '')
                            .split(/\n\s*\n/)
                            .filter(Boolean)
                            .map((para, pIdx) => {
                              const isArabicPara = /[\u0600-\u06FF]/.test(para) && !para.trim().startsWith('FR');
                              return (
                                <div
                                  key={pIdx}
                                  dir={isArabicPara ? 'rtl' : 'ltr'}
                                  className={`p-3.5 rounded-xl border prose prose-invert max-w-none text-sm leading-relaxed ${
                                    isArabicPara
                                      ? 'bg-emerald-950/20 border-emerald-500/20 text-slate-100 text-right'
                                      : 'bg-indigo-950/20 border-indigo-500/20 text-slate-200 text-left'
                                  }`}
                                >
                                  <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                                    {para}
                                  </ReactMarkdown>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : !gameFinished ? (
                <div className="space-y-10">
                  <div className={`flex flex-col md:flex-row justify-between items-center bg-slate-900/50 backdrop-blur-xl p-8 rounded-[40px] border border-white/5 shadow-2xl gap-6 ${isInternational ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                     <div className={`flex items-center gap-6 ${isInternational ? 'text-left' : 'text-right'}`}>
                       <div className="w-16 h-16 bg-indigo-600/20 rounded-3xl flex items-center justify-center text-indigo-500 shadow-inner">
                          <Sparkles size={32} />
                       </div>
                       <div>
                         <p className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.3em] flex items-center gap-3">
                           {isInternational ? `Question ${currentQuestionIndex + 1} / ${quiz?.questions.length}` : `السؤال ${currentQuestionIndex + 1} من ${quiz?.questions.length}`}
                           <button onClick={playQuestionAudio} className={`w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center hover:bg-indigo-600 transition-all shadow-lg ${isReadingQuestion ? 'text-white animate-pulse' : 'text-slate-500'}`}>
                              {isReadingQuestion ? <Volume2 size={20} /> : <Play size={20} />}
                           </button>
                         </p>
                         <h3 className="text-2xl font-black text-white mt-1">{quiz?.title}</h3>
                       </div>
                     </div>
                     <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                       {activeSchemaImage && (
                         <button
                           type="button"
                           onClick={() => setShowSchemaPreview(true)}
                           className="px-4 py-3.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/35 text-xs font-extrabold flex items-center gap-2 transition-colors"
                         >
                           <ImageIcon size={16} />
                           <span>{isRTL ? 'عرض الخطاطة' : 'Voir schéma'}</span>
                         </button>
                       )}
                       <button
                         type="button"
                         onClick={() => setShowAllAnswers(true)}
                         className="px-4 py-3.5 rounded-2xl bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/35 text-xs font-extrabold flex items-center gap-2 transition-colors"
                       >
                         <ListChecks size={16} />
                         <span>{isRTL ? 'الأجوبة والشرح' : 'Toutes les réponses'}</span>
                       </button>
                       <button
                         type="button"
                         onClick={handlePrintQuiz}
                         className="px-4 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-2 transition-colors shadow-lg"
                       >
                         <Printer size={16} />
                         <span>{isRTL ? 'طباعة QCM' : 'Imprimer QCM'}</span>
                       </button>
                       <div className="bg-indigo-600 px-8 py-4 rounded-[24px] text-white font-black text-2xl shadow-2xl shadow-indigo-600/30 border border-white/10">
                         {score} <span className="text-sm opacity-60 uppercase tracking-widest">{isInternational ? 'Pts' : 'نقاط'}</span>
                       </div>
                     </div>
                  </div>

                  <div className="glass-panel p-12 md:p-16 rounded-[60px] border-white/5 shadow-2xl space-y-12 relative overflow-hidden backdrop-blur-2xl">
                    <div className="absolute top-0 left-0 w-full h-2 bg-slate-800/50">
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${((currentQuestionIndex) / (quiz?.questions.length || 1)) * 100}%` }}
                        className="h-full bg-gradient-to-r from-indigo-600 to-violet-500 shadow-[0_0_20px_rgba(79,70,229,0.5)]"
                       />
                    </div>

                    <div className={`text-2xl md:text-3xl font-black text-white leading-relaxed prose prose-invert max-w-none ${isInternational ? 'text-left' : 'text-center'}`}>
                      <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                        {quiz?.questions?.[currentQuestionIndex]?.question || ''}
                      </ReactMarkdown>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {(quiz?.questions?.[currentQuestionIndex]?.options || []).map((option, idx) => (
                        <motion.button
                          key={idx}
                          whileHover={{ scale: selectedOption === null ? 1.02 : 1 }}
                          whileTap={{ scale: selectedOption === null ? 0.98 : 1 }}
                          onClick={() => handleOptionClick(idx)}
                          disabled={selectedOption !== null}
                          className={`p-6 md:p-7 rounded-[28px] font-bold transition-all border-2 flex items-center justify-between gap-3 shadow-xl ${isInternational ? 'text-left' : 'text-right'} ${
                            selectedOption === null 
                              ? 'bg-slate-900/50 border-white/5 hover:border-indigo-500 hover:bg-indigo-500/10 text-slate-200' 
                              : idx === quiz?.questions?.[currentQuestionIndex]?.correctIndex
                                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-emerald-500/20'
                                : selectedOption === idx
                                  ? 'bg-rose-500/10 border-rose-500 text-rose-400 shadow-rose-500/20'
                                  : 'bg-slate-900/30 border-white/5 opacity-40'
                          }`}
                        >
                          <div className="text-base md:text-lg prose prose-invert max-w-none">
                            <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                              {option}
                            </ReactMarkdown>
                          </div>
                          {selectedOption !== null && idx === quiz?.questions?.[currentQuestionIndex]?.correctIndex && <CheckCircle2 className="text-emerald-500 shrink-0" size={26} />}
                          {selectedOption === idx && idx !== quiz?.questions?.[currentQuestionIndex]?.correctIndex && <XCircleIcon className="text-rose-500 shrink-0" size={26} />}
                        </motion.button>
                      ))}
                    </div>

                    <AnimatePresence>
                      {showExplanation && (
                        <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-8 md:p-10 bg-slate-950/60 border border-white/10 rounded-[36px] space-y-8 shadow-inner relative overflow-hidden"
                        >
                           <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 blur-[40px] rounded-full"></div>
                           
                           <div className="space-y-4 relative z-10">
                              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                 <p className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.2em]">
                                   {bilingualExplanation
                                     ? 'Explication pédagogique (FR / AR)'
                                     : isInternational
                                       ? 'Pedagogical Explanation'
                                       : 'التفسير البيداغوجي المفسر'}
                                 </p>
                                 <button 
                                   onClick={playExplanationAudio}
                                   className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-lg ${isReadingExplanation ? 'bg-indigo-600 text-white animate-bounce' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                                 >
                                   {isReadingExplanation ? <Volume2 size={24} /> : <Headphones size={24} />}
                                 </button>
                              </div>
                              <div className="space-y-3">
                                {(quiz?.questions?.[currentQuestionIndex]?.explanation || '')
                                  .split(/\n\s*\n/)
                                  .filter(Boolean)
                                  .map((para, pIdx) => {
                                    const isArabicPara = /[\u0600-\u06FF]/.test(para) && !para.trim().startsWith('FR');
                                    return (
                                      <div
                                        key={pIdx}
                                        dir={isArabicPara ? 'rtl' : 'ltr'}
                                        className={`p-4 rounded-2xl border prose prose-invert max-w-none text-base leading-relaxed font-medium ${
                                          isArabicPara
                                            ? 'bg-emerald-950/25 border-emerald-500/20 text-slate-100 text-right'
                                            : 'bg-indigo-950/25 border-indigo-500/20 text-slate-200 text-left'
                                        }`}
                                      >
                                        <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                                          {para}
                                        </ReactMarkdown>
                                      </div>
                                    );
                                  })}
                              </div>
                           </div>

                           <div className="flex flex-col md:flex-row gap-6 relative z-10">
                              {!videoUrl && !isGeneratingVideo ? (
                                 <motion.button 
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleGenerateVideoExplanation}
                                    className="flex-1 py-5 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-[28px] font-black text-sm hover:bg-amber-500 hover:text-slate-950 transition-all flex items-center justify-center gap-4 shadow-xl"
                                 >
                                   <Clapperboard size={20} /> {isInternational ? 'View Video Explanation' : 'مشاهدة شرح فيديو ذكي'}
                                 </motion.button>
                              ) : isGeneratingVideo ? (
                                 <div className="flex-1 p-6 border-2 border-dashed border-amber-500/20 rounded-[28px] text-center space-y-3 bg-amber-500/5">
                                    <Loader2 className="animate-spin text-amber-500 mx-auto" size={24} />
                                    <p className="text-[11px] text-amber-500 font-black uppercase tracking-widest">{videoStatus}</p>
                                 </div>
                              ) : videoUrl && (
                                 <motion.div 
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="flex-1 space-y-4"
                                 >
                                    <video src={videoUrl} controls className="w-full aspect-video rounded-[32px] border-4 border-white/5 shadow-2xl" />
                                 </motion.div>
                              )}
                              <motion.button 
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={nextQuestion} 
                                className="flex-1 py-5 bg-white text-slate-950 rounded-[28px] font-black text-xl shadow-2xl hover:bg-slate-100 transition-all flex items-center justify-center gap-4"
                              >
                                 {currentQuestionIndex === quiz!.questions.length - 1 ? (isInternational ? 'Finish Quiz' : 'إنهاء الكويز') : (isInternational ? 'Next Question' : 'السؤال التالي')}
                                 {isInternational ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}
                              </motion.button>
                           </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-panel p-20 rounded-[80px] border-white/5 text-center space-y-12 shadow-2xl relative overflow-hidden backdrop-blur-3xl"
                >
                   <div className="absolute inset-0 bg-indigo-600/5 opacity-20"></div>
                   <motion.div 
                    animate={{ rotate: [0, 10, -10, 0], y: [0, -20, 0] }}
                    transition={{ repeat: Infinity, duration: 4 }}
                    className="w-32 h-32 bg-amber-500 text-slate-950 rounded-[40px] flex items-center justify-center mx-auto text-6xl shadow-2xl shadow-amber-500/40 relative z-10"
                   >
                     <Trophy size={64} />
                   </motion.div>
                   <div className="space-y-4 relative z-10">
                     <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter">{isInternational ? 'Brilliant!' : 'أداء رائع!'}</h2>
                     <p className="text-slate-400 text-xl font-bold">{isInternational ? 'You mastered the curriculum.' : 'لقد أتقنت دروس المنهاج بجدارة واستحقاق.'}</p>
                   </div>
                   <div className="text-8xl md:text-9xl font-black text-white relative z-10 tracking-tighter">
                     {score} <span className="text-4xl text-slate-700">/ {quiz?.questions.length}</span>
                   </div>
                   <div className="flex flex-col md:flex-row gap-4 relative z-10">
                     <motion.button 
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setShowAllAnswers(true)}
                      className="flex-1 py-5 bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 rounded-[28px] font-black text-xl shadow-2xl hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center gap-3"
                     >
                       <ListChecks size={22} />
                       <span>{isRTL ? 'مراجعة الأجوبة والشرح' : 'Voir réponses & explications'}</span>
                     </motion.button>
                     <motion.button 
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handlePrintQuiz}
                      className="flex-1 py-5 bg-emerald-600 text-white rounded-[28px] font-black text-xl shadow-2xl hover:bg-emerald-500 transition-all flex items-center justify-center gap-3"
                     >
                       <Printer size={22} />
                       <span>{isRTL ? 'طباعة الاختبار والتصحيح' : 'Imprimer QCM + Corrigé'}</span>
                     </motion.button>
                     <motion.button 
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={resetGame} 
                      className="flex-1 py-5 bg-indigo-600 text-white rounded-[28px] font-black text-xl shadow-2xl shadow-indigo-600/40 hover:bg-indigo-500 transition-all"
                     >
                        {isInternational ? 'Retake Quiz' : 'إعادة التحدي'}
                     </motion.button>
                     <motion.button 
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setStep('FORM')} 
                      className="flex-1 py-5 bg-slate-800 text-slate-300 rounded-[28px] font-black text-xl border border-white/5 hover:bg-slate-700 hover:text-white transition-all shadow-xl"
                     >
                        {isInternational ? 'Choose New Topics' : 'تغيير الدروس'}
                     </motion.button>
                   </div>
                </motion.div>
              )}
              </div>

              {/* Clean Printable QCM Worksheet + Corrigé */}
              {quiz && (
                <div
                  className="print-only print-paper text-black bg-white space-y-6"
                  dir={isInternational ? 'ltr' : 'rtl'}
                >
                  <div className="border-2 border-black p-4 space-y-2">
                    <div className="flex items-center justify-between border-b border-black pb-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase">{isInternational ? 'Évaluation QCM' : 'اختبار تقويمي (QCM)'}</p>
                        <h1 className="text-[16px] font-extrabold">{quiz.title}</h1>
                      </div>
                      <div className="text-[11px] font-bold text-end">
                        <p>{level} · {subject}</p>
                        <p>{quiz.questions.length} {isInternational ? 'Questions' : 'أسئلة'}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-12 text-[11px] font-bold pt-1 gap-3">
                      <div className="col-span-6">{isInternational ? 'Nom & Prénom : ........................................' : 'الاسم الكامل : ........................................'}</div>
                      <div className="col-span-3">{isInternational ? 'Classe : ............' : 'القسم : ............'}</div>
                      <div className="col-span-3 text-end">{isInternational ? `Note : ...... / ${quiz.questions.length}` : `النقطة : ...... / ${quiz.questions.length}`}</div>
                    </div>
                  </div>

                  {activeSchemaImage && (
                    <div className="print-section flex justify-center border border-slate-400 p-2">
                      <img
                        src={activeSchemaImage}
                        alt={quiz.title}
                        className="max-h-60 w-auto object-contain"
                      />
                    </div>
                  )}

                  <div className="space-y-4">
                    {quiz.questions.map((q, qIdx) => (
                      <section key={`pq-${qIdx}`} className="print-section border-b border-slate-300 pb-3 space-y-2">
                        <div className="text-[13px] font-bold flex gap-2">
                          <span className="font-extrabold">{qIdx + 1}.</span>
                          <div className="flex-1">
                            <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                              {q.question}
                            </ReactMarkdown>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 ps-5 text-[12px]">
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className="flex items-start gap-2">
                              <span className="font-bold shrink-0">☐ {String.fromCharCode(65 + oIdx)})</span>
                              <div className="flex-1">
                                <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                                  {opt}
                                </ReactMarkdown>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>

                  <div className="print-page-break pt-2 space-y-4">
                    <div className="border-b-2 border-black pb-2 text-center">
                      <h2 className="text-[15px] font-extrabold uppercase">
                        {isInternational ? `Corrigé & Explications — ${quiz.title}` : `عناصر الإجابة والشرح — ${quiz.title}`}
                      </h2>
                    </div>
                    <div className="space-y-3">
                      {quiz.questions.map((q, qIdx) => (
                        <div key={`pc-${qIdx}`} className="print-section border-b border-slate-300 pb-2.5 text-[12px] space-y-1">
                          <p className="font-extrabold">
                            {isInternational ? `Question ${qIdx + 1}` : `السؤال ${qIdx + 1}`} — {isInternational ? 'Bonne réponse :' : 'الجواب الصحيح :'}{' '}
                            {String.fromCharCode(65 + q.correctIndex)}) {q.options[q.correctIndex]}
                          </p>
                          <div className="text-[11.5px] leading-relaxed">
                            <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                              {q.explanation}
                            </ReactMarkdown>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showSchemaPreview && activeSchemaImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSchemaPreview(false)}
            className="no-print fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full bg-[#0f1623] border border-slate-700 rounded-2xl p-4 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-white">
                  {isRTL ? 'الخطاطة المرجعية (Le sol)' : 'Schéma bilan de référence (Le sol)'}
                </h4>
                <button
                  type="button"
                  onClick={() => setShowSchemaPreview(false)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="max-h-[75vh] overflow-auto rounded-xl bg-black flex items-center justify-center">
                <img
                  src={activeSchemaImage}
                  alt="Schéma bilan le sol"
                  className="max-w-full max-h-[75vh] object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuizModule;

