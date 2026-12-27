import React, { useState, useRef, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { GroqService, audioUtils } from '../services/groqService';
import { ExamContent, Language } from '../types';
import {
  CURRICULUM_SECTIONS,
  CURRENT_ACADEMIC_YEAR,
  CycleId,
  findCycleForLevel,
  getSubjectsForLevel,
  getLessonGroups,
  getFlatLessons,
} from '../data/moroccanCurriculum';
import {
  BUILT_IN_EXAM_PRESETS,
  BuiltInExamPreset,
  findBuiltInExamMatch,
  getCustomExamPresets,
  saveCustomExamPreset,
  deleteCustomExamPreset,
} from '../data/builtInExams';
import { getTeacherProfile } from '../services/teacherProfile';
import { exportExamToWord } from '../services/wordExport';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ExamGeneratorProps {
  lang: Language;
  initialData?: { level: string; subject: string; lesson?: string; isBiof?: boolean } | null;
}

const katexPlugins: any[] = [[rehypeKatex, { output: 'html', strict: false }]];

function formatExamMarkdown(raw: string, stripLeadingExercise = false): string {
  if (!raw) return '';
  let text = raw
    // Convert HTML break tags into real Markdown paragraph breaks
    .replace(/<br\s*\/?>/gi, '\n\n')
    .replace(/<\/p>\s*<p>/gi, '\n\n')
    .replace(/<\/?(p|div|span)[^>]*>/gi, '')
    // Normalize LaTeX delimiters \(...\) and \[...\] to $...$ and $$...$$
    .replace(/\\\(([\s\S]*?)\\\)/g, (_, inner) => `$${inner.trim()}$`)
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, inner) => `\n\n$$\n${inner.trim()}\n$$\n\n`);

  if (stripLeadingExercise) {
    // Strip leading "Exercice 1 : Title (5 points)" whether followed by newline or inline text
    const headerMatch = text.match(
      /^\s*\*{0,2}\s*(?:Exercice|التمرين)\s*(?:\d+|الأول|الثاني|الثالث|الرابع|الخامس)?\s*[:\-–.]?\s*([^\n(]*?(?:\(\s*\d+(?:[.,]\d+)?\s*(?:points?|pts?|نقطة|نقط|ن)\s*\))?)\s*\*{0,2}(?:\s*\n+|\s+)/i
    );
    if (headerMatch) {
      const titleCandidate = (headerMatch[1] || '')
        .replace(/\(\s*\d+(?:[.,]\d+)?\s*(?:points?|pts?|نقطة|نقط|ن)\s*\)/gi, '')
        .replace(/^\*+|\*+$/g, '')
        .trim();
      const remainder = text.slice(headerMatch[0].length).trimStart();
      if (titleCandidate && titleCandidate.length <= 75 && remainder.length > 0) {
        text = `**${titleCandidate}**\n\n${remainder}`;
      } else if (remainder.length > 0) {
        text = remainder;
      }
    }
  }

  return text.replace(/\n{3,}/g, '\n\n').trim();
}

function formatPointsLabel(points: string | number, isBiof: boolean): string {
  const raw = String(points ?? '').trim();
  const numMatch = raw.match(/\d+(?:[.,]\d+)?/);
  const val = numMatch ? numMatch[0] : raw;
  if (!val) return '';
  return isBiof ? `${val} pts` : `${val} ن`;
}

const ExamGenerator: React.FC<ExamGeneratorProps> = ({ lang, initialData }) => {
  const isAppRTL = lang === 'ar';

  const [step, setStep] = useState<'SECTION' | 'LEVEL' | 'SUBJECT' | 'TOPICS' | 'SEARCH_RESULTS' | 'CUSTOM_EDITOR' | 'EXAM'>('SECTION');
  const [selectedSection, setSelectedSection] = useState<CycleId | ''>('');
  const [level, setLevel] = useState('');
  const [subject, setSubject] = useState('');
  const [isInternational, setIsInternational] = useState(true);
  const [presetTrackFilter, setPresetTrackFilter] = useState<'BIOF' | 'ALL'>('BIOF');
  const [customPresets, setCustomPresets] = useState<BuiltInExamPreset[]>(() => getCustomExamPresets());
  const [isStandardized, setIsStandardized] = useState(false);
  const [semester, setSemester] = useState('الدورة الأولى');
  const [examNumber, setExamNumber] = useState('1');
  const [schoolName, setSchoolName] = useState(() => getTeacherProfile().schoolName || '');
  const [schoolLogo, setSchoolLogo] = useState<string | null>(null);
  const [topics, setTopics] = useState<string[]>([]);
  const [topicInput, setTopicInput] = useState('');

  // Custom Exam Editor state
  const [draftId, setDraftId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftLevel, setDraftLevel] = useState('الجذع المشترك');
  const [draftSubject, setDraftSubject] = useState('الفيزياء والكيمياء');
  const [draftIsBiof, setDraftIsBiof] = useState(true);
  const [draftSemester, setDraftSemester] = useState('الدورة الأولى');
  const [draftExamNumber, setDraftExamNumber] = useState('2');
  const [draftDuration, setDraftDuration] = useState('2 heures');
  const [draftTopicsText, setDraftTopicsText] = useState('');
  const [draftQuestions, setDraftQuestions] = useState<Array<{ text: string; points: string; correction: string }>>([]);
  const [draftError, setDraftError] = useState<string | null>(null);

  const [isSearchingExams, setIsSearchingExams] = useState(false);
  const [searchResults, setSearchResults] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [examData, setExamData] = useState<ExamContent | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'PAPER' | 'CORRECTION'>('PAPER');
  const [printBundle, setPrintBundle] = useState<'ACTIVE' | 'BOTH'>('ACTIVE');
  const [revealedExercises, setRevealedExercises] = useState<Record<number, boolean>>({});

  const [audioPlayingIndex, setAudioPlayingIndex] = useState<number | null>(null);
  const [isGeneratingStepByStep, setIsGeneratingStepByStep] = useState<number | null>(null);
  const [stepByStepData, setStepByStepData] = useState<Record<number, string[]>>({});
  const [currentVisibleStep, setCurrentVisibleStep] = useState<Record<number, number>>({});

  const audioCtxRef = useRef<AudioContext | null>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialData && initialData.level && initialData.subject) {
      const cycle = findCycleForLevel(initialData.level);
      const subjectsForLvl = getSubjectsForLevel(initialData.level);
      const matchedSub = subjectsForLvl.find((s) => s.name === initialData.subject);
      const biofDefault = Boolean(initialData.isBiof || matchedSub?.defaultBiof);

      setSelectedSection(cycle);
      setLevel(initialData.level);
      setSubject(initialData.subject);
      setIsInternational(biofDefault);
      setTopics(initialData.lesson ? [initialData.lesson] : []);
      setExamData(null);
      setGenError(null);
      setStep('TOPICS');
    }
  }, [initialData]);

  const currentCycleObj = useMemo(
    () => CURRICULUM_SECTIONS.find((s) => s.id === selectedSection) || null,
    [selectedSection]
  );

  const availableSubjects = useMemo(
    () => (level ? getSubjectsForLevel(level) : []),
    [level]
  );

  const lessonGroups = useMemo(
    () => (level && subject ? getLessonGroups(level, subject, isInternational) : []),
    [level, subject, isInternational]
  );

  const totalSubjectLessons = useMemo(
    () => lessonGroups.reduce((sum, g) => sum + g.lessons.length, 0),
    [lessonGroups]
  );

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSchoolLogo(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const playExplanationAudio = async (index: number, text: string) => {
    if (audioPlayingIndex !== null) return;
    setAudioPlayingIndex(index);
    try {
      const cleanText = text.replace(/[*#$|]/g, '');
      const base64 = await GroqService.generateSpeech(cleanText);
      if (base64) {
        if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        const ctx = audioCtxRef.current;
        const buffer = await audioUtils.decodeAudioData(audioUtils.decode(base64), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => setAudioPlayingIndex(null);
        source.start();
      } else {
        audioUtils.speakWithBrowserTTS(cleanText, {
          isFrench: isInternational,
          onEnd: () => setAudioPlayingIndex(null),
        });
      }
    } catch (e) {
      console.error(e);
      setAudioPlayingIndex(null);
    }
  };

  const buildLocalStepByStep = (correctionText: string): string[] => {
    const cleaned = correctionText
      .split('\n---')[0]
      .trim();
    const numberedParts = cleaned
      .split(/(?=(?:^|\n)\s*\d+\.\s+)/)
      .map((s) => s.replace(/^\s*\d+\.\s*/, '').trim())
      .filter((s) => s.length > 3);
    if (numberedParts.length >= 2) return numberedParts;
    const bulletParts = cleaned
      .split(/\n+/)
      .map((s) => s.replace(/^\s*[-•*]\s*/, '').trim())
      .filter((s) => s.length > 4);
    return bulletParts.length > 0 ? bulletParts : [cleaned];
  };

  const handleGenerateStepByStep = async (index: number, correctionText: string) => {
    if (isGeneratingStepByStep !== null) return;
    setIsGeneratingStepByStep(index);
    const localSteps = buildLocalStepByStep(correctionText);
    try {
      const prompt = `Break down the following pedagogical solution into clear, numbered steps (1, 2, 3...) for a student to understand gradually. Use simple language. Language: ${isInternational ? 'French' : 'Arabic'}. Solution: ${correctionText}`;
      const response = await GroqService.generateText(prompt);
      const text = response?.text || '';
      const aiSteps = text
        .split(/(?:^|\n)\s*\d+\.\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 5);
      const finalSteps = aiSteps.length >= 2 ? aiSteps : localSteps;
      setStepByStepData((prev) => ({ ...prev, [index]: finalSteps }));
      setCurrentVisibleStep((prev) => ({ ...prev, [index]: 0 }));
    } catch {
      setStepByStepData((prev) => ({ ...prev, [index]: localSteps }));
      setCurrentVisibleStep((prev) => ({ ...prev, [index]: 0 }));
    } finally {
      setIsGeneratingStepByStep(null);
    }
  };

  const handleDownloadPDF = async () => {
    if (!paperRef.current) return;
    setIsDownloading(true);
    try {
      const canvas = await html2canvas(paperRef.current, {
        scale: 2.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: paperRef.current.scrollWidth,
        windowHeight: paperRef.current.scrollHeight,
      });
      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = pdfWidth / imgWidth;
      const totalPdfHeight = imgHeight * ratio;

      if (totalPdfHeight <= pdfHeight) {
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, totalPdfHeight, undefined, 'FAST');
      } else {
        let heightLeft = totalPdfHeight;
        let position = 0;
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, totalPdfHeight, undefined, 'FAST');
        heightLeft -= pdfHeight;
        while (heightLeft > 1) {
          position -= pdfHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, totalPdfHeight, undefined, 'FAST');
          heightLeft -= pdfHeight;
        }
      }
      const modeTag = viewMode === 'CORRECTION' ? '_Corrige' : '';
      pdf.save(`ProfMaroc_Exam_${subject}_${level}${modeTag}.pdf`);
    } catch (e) {
      console.error('PDF Export Error', e);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSearchExams = async () => {
    setIsSearchingExams(true);
    setFetchError(null);
    try {
      const result = await GroqService.fetchLocalExams(level, subject, isInternational);
      if (result) {
        setSearchResults(result);
        setStep('SEARCH_RESULTS');
      } else {
        setFetchError(isAppRTL ? 'تعذر جلب نماذج الامتحانات المحلية حالياً.' : 'Impossible de charger les modèles.');
      }
    } catch {
      setFetchError(isAppRTL ? 'حدث خطأ أثناء جلب الامتحانات.' : 'Erreur lors du chargement.');
    } finally {
      setIsSearchingExams(false);
    }
  };

  const allAvailablePresets = useMemo(
    () => [...customPresets, ...BUILT_IN_EXAM_PRESETS],
    [customPresets]
  );

  const openNewExamEditor = (prefillFromCurrent = false) => {
    setDraftError(null);
    if (prefillFromCurrent && examData) {
      setDraftId(null);
      setDraftTitle(examData.title || `${subject} - ${level}`);
      setDraftLevel(level || 'الجذع المشترك');
      setDraftSubject(subject || 'الفيزياء والكيمياء');
      setDraftIsBiof(isInternational);
      setDraftSemester(semester || 'الدورة الأولى');
      setDraftExamNumber(examData.examNumber || examNumber || '1');
      setDraftDuration(examData.duration || (isInternational ? '2 heures' : 'ساعتان'));
      setDraftTopicsText(topics.join('، '));
      setDraftQuestions(
        examData.questions.map((q) => ({
          text: q.text,
          points: String(q.points ?? '5'),
          correction: q.correction || '',
        }))
      );
    } else {
      const biofMode = presetTrackFilter === 'BIOF';
      setDraftId(null);
      setDraftLevel('الجذع المشترك');
      setDraftSubject('الفيزياء والكيمياء');
      setDraftIsBiof(biofMode);
      setDraftSemester('الدورة الأولى');
      setDraftExamNumber('2');
      setDraftDuration(biofMode ? '2 heures' : 'ساعتان');
      setDraftTitle(
        biofMode
          ? 'Contrôle Continu N°2 — Physique-Chimie (TC BIOF)'
          : 'الفرض المحروس رقم 2 — الفيزياء والكيمياء (جذع مشترك)'
      );
      setDraftTopicsText(biofMode ? 'Le mouvement, Modèle de l’atome' : 'الحركة، نموذج الذرة');
      setDraftQuestions([
        {
          points: '10',
          text: biofMode
            ? '**Exercice d’application**\n\n1. Énoncer la question 1... *(5 pts)*\n\n2. Calculer... *(5 pts)*'
            : '**تمرين تطبيقي**\n\n1. السؤال الأول... *(5 ن)*\n\n2. احسب... *(5 ن)*',
          correction: biofMode ? '1. Réponse détaillée...\n\n2. Application numérique...' : '1. الجواب المفصل...\n\n2. التطبيق العددي...',
        },
        {
          points: '10',
          text: biofMode
            ? '**Problème de synthèse**\n\n1. Analyser les données... *(5 pts)*\n\n2. En déduire... *(5 pts)*'
            : '**وضعية تقويمية**\n\n1. حلل المعطيات... *(5 ن)*\n\n2. استنتج... *(5 ن)*',
          correction: biofMode ? '1. Analyse...\n\n2. Conclusion...' : '1. التحليل...\n\n2. الاستنتاج...',
        },
      ]);
    }
    setStep('CUSTOM_EDITOR');
  };

  const openEditPresetEditor = (preset: BuiltInExamPreset) => {
    setDraftError(null);
    setDraftId(preset.id);
    setDraftTitle(preset.exam.title || (preset.isInternational ? preset.titleFr : preset.titleAr));
    setDraftLevel(preset.level);
    setDraftSubject(preset.subject);
    setDraftIsBiof(preset.isInternational);
    setDraftSemester(preset.semester);
    setDraftExamNumber(preset.examNumber);
    setDraftDuration(preset.exam.duration || (preset.isInternational ? '2 heures' : 'ساعتان'));
    setDraftTopicsText(preset.topics.join('، '));
    setDraftQuestions(
      preset.exam.questions.map((q) => ({
        text: q.text,
        points: String(q.points ?? ''),
        correction: q.correction || '',
      }))
    );
    setStep('CUSTOM_EDITOR');
  };

  const handleDeleteCustomExam = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = deleteCustomExamPreset(id);
    setCustomPresets(updated);
  };

  const handleSaveCustomExam = (openImmediately: boolean) => {
    const validQuestions = draftQuestions
      .map((q) => ({
        text: q.text.trim(),
        points: q.points.trim() || '5',
        correction: q.correction.trim() || (draftIsBiof ? 'Corrigé à compléter.' : 'التصحيح.'),
      }))
      .filter((q) => q.text.length > 0);

    if (!draftTitle.trim() || validQuestions.length === 0) {
      setDraftError(
        isAppRTL
          ? 'يرجى إدخال عنوان الفرض ونص تمرين واحد على الأقل.'
          : 'Veuillez saisir un titre et au moins un exercice.'
      );
      return;
    }

    const totalPts = validQuestions.reduce((sum, q) => sum + (parseFloat(q.points.replace(',', '.')) || 0), 0);
    const parsedTopics = draftTopicsText
      .split(/[،,;]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    const subMeta = getSubjectsForLevel(draftLevel).find((s) => s.name === draftSubject);
    const subLabel = draftIsBiof ? subMeta?.nameFr || draftSubject : draftSubject;
    const preset: BuiltInExamPreset = {
      id: draftId || `custom-exam-${Date.now()}`,
      badge: `${draftLevel} · ${subLabel} (${draftIsBiof ? 'BIOF' : 'عربي'})`,
      titleAr: draftTitle.trim(),
      titleFr: draftTitle.trim(),
      subtitleAr: `${validQuestions.length} تمارين · المجموع ${totalPts} نقطة · ${draftSemester} (فرض ${draftExamNumber})`,
      subtitleFr: `${validQuestions.length} exercices · Total ${totalPts} pts · ${draftIsBiof ? (draftSemester === 'الدورة الأولى' ? 'Semestre 1' : 'Semestre 2') : draftSemester} (N°${draftExamNumber})`,
      level: draftLevel,
      subject: draftSubject,
      isInternational: draftIsBiof,
      semester: draftSemester,
      examNumber: draftExamNumber,
      topics: parsedTopics.length > 0 ? parsedTopics : [draftTitle.trim()],
      isCustom: true,
      exam: {
        title: draftTitle.trim(),
        level: draftLevel,
        subject: draftSubject,
        semester: draftIsBiof ? (draftSemester === 'الدورة الأولى' ? 'Semestre 1' : 'Semestre 2') : draftSemester,
        duration: draftDuration.trim() || (draftIsBiof ? '2 heures' : 'ساعتان'),
        examNumber: draftExamNumber,
        questions: validQuestions,
      },
    };

    const updated = saveCustomExamPreset(preset);
    setCustomPresets(updated);
    setPresetTrackFilter(draftIsBiof ? 'BIOF' : 'ALL');

    if (openImmediately) {
      launchPresetExam(preset);
    } else {
      setStep('SECTION');
    }
  };

  const triggerPrint = (mode: 'ACTIVE' | 'BOTH' = 'ACTIVE') => {
    setPrintBundle(mode);
    const cleanup = () => {
      setPrintBundle('ACTIVE');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
        setTimeout(() => setPrintBundle('ACTIVE'), 1500);
      }, 120);
    });
  };

  const launchPresetExam = (
    preset: BuiltInExamPreset,
    autoPrintMode?: 'ACTIVE' | 'BOTH',
    initialViewMode: 'PAPER' | 'CORRECTION' = 'PAPER'
  ) => {
    const cycle = findCycleForLevel(preset.level);
    setSelectedSection(cycle);
    setLevel(preset.level);
    setSubject(preset.subject);
    setIsInternational(preset.isInternational);
    setIsStandardized(Boolean(preset.isStandardized));
    setSemester(preset.semester);
    setExamNumber(preset.examNumber);
    setTopics(preset.topics);
    setGenError(null);
    setIsSaved(false);
    setViewMode(initialViewMode);
    setRevealedExercises({});
    setStepByStepData({});
    setExamData({
      ...preset.exam,
      schoolName: schoolName || undefined,
      schoolLogo: schoolLogo || undefined,
    });
    setStep('EXAM');
    if (autoPrintMode) {
      triggerPrint(autoPrintMode);
    }
  };

  const matchingPreset = useMemo(
    () => (level && subject ? findBuiltInExamMatch(level, subject, topics, isInternational) : null),
    [level, subject, topics, isInternational, customPresets]
  );

  const handleGenerate = async () => {
    if (topics.length === 0 || isGenerating) return;
    setIsGenerating(true);
    setGenError(null);
    setIsSaved(false);
    setViewMode('PAPER');
    setStepByStepData({});
    setStep('EXAM');
    try {
      const subjectFull = isInternational ? `${subject} (BIOF)` : subject;
      const response = await GroqService.generateExam(
        level,
        subjectFull,
        topics.join('، '),
        semester,
        examNumber,
        isStandardized,
        isInternational
      );
      if (response && response.exam) {
        setExamData({
          ...response.exam,
          examNumber,
          semester,
          schoolName,
          schoolLogo: schoolLogo || undefined,
        });
      } else if (matchingPreset) {
        setExamData({
          ...matchingPreset.exam,
          examNumber,
          semester,
          schoolName: schoolName || undefined,
          schoolLogo: schoolLogo || undefined,
        });
      } else {
        setGenError(
          response?.error ||
            (isAppRTL
              ? 'تعذر توليد الفرض في الوقت الحالي. يرجى التحقق من الاتصال وإعادة المحاولة.'
              : 'Échec de génération du contrôle. Veuillez réessayer.')
        );
      }
    } catch (e: any) {
      setGenError(e?.message || (isAppRTL ? 'حدث خطأ تقني غير متوقع.' : 'Erreur technique IA.'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToLibrary = () => {
    if (!examData || isSaved) return;
    GroqService.saveToLibrary({
      type: 'EXAM',
      title: examData.title || `${subject} - ${level}`,
      subject,
      level,
      content: examData,
    });
    setIsSaved(true);
  };

  const resetSelection = () => {
    setStep('SECTION');
    setSelectedSection('');
    setLevel('');
    setSubject('');
    setTopics([]);
    setFetchError(null);
    setGenError(null);
    setExamData(null);
    setIsStandardized(false);
    setIsSaved(false);
    setStepByStepData({});
  };

  const toggleTopic = (t: string) => {
    setTopics((prev) => (prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]));
  };

  const addCustomTopic = () => {
    const val = topicInput.trim();
    if (val && !topics.includes(val)) {
      setTopics((prev) => [...prev, val]);
      setTopicInput('');
    }
  };

  const selectSemesterLessons = () => {
    const matchingGroup = lessonGroups.find(
      (g) => g.semester === semester || (semester === 'الدورة الأولى' ? g.semesterFr === 'Semestre 1' : g.semesterFr === 'Semestre 2')
    );
    const list = matchingGroup ? matchingGroup.lessons : getFlatLessons(level, subject, isInternational);
    if (list.length > 0) {
      setTopics((prev) => Array.from(new Set([...prev, ...list])));
    }
  };

  const renderSelection = () => {
    switch (step) {
      case 'SECTION': {
        const visiblePresets =
          presetTrackFilter === 'BIOF'
            ? allAvailablePresets.filter((p) => p.isInternational)
            : allAvailablePresets;

        return (
          <div className="space-y-8">
            {/* Instant Ready-to-Print Official Moroccan Exams */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base md:text-lg font-extrabold text-white flex items-center gap-2">
                    <i className="fa-solid fa-bolt text-emerald-400"></i>
                    <span>
                      {presetTrackFilter === 'BIOF'
                        ? 'Contrôles Continus BIOF prêts à imprimer (20/20)'
                        : isAppRTL
                          ? 'فروض محروسة جاهزة في المستوى · طباعة فورية (20/20)'
                          : 'Contrôles prêts à imprimer (Programme Marocain · 20/20)'}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {presetTrackFilter === 'BIOF'
                      ? 'Sujets officiels en français (Tronc Commun & Collège BIOF) + vos contrôles ajoutés'
                      : isAppRTL
                        ? 'نماذج رسمية محررة بدقة وفق المنهاج المغربي مع إمكانية إضافة فروضك الخاصة'
                        : 'Sujets complets avec barème officiel et ajout de contrôles personnalisés'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openNewExamEditor(false)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors flex items-center gap-2 shadow-lg shadow-indigo-600/20"
                  >
                    <i className="fa-solid fa-plus"></i>
                    <span>{isAppRTL ? 'إضافة فرض جديد' : 'Ajouter un contrôle'}</span>
                  </button>
                  <div className="flex bg-[#161e2e] border border-slate-700/70 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setPresetTrackFilter('BIOF');
                        setIsInternational(true);
                      }}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        presetTrackFilter === 'BIOF'
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      BIOF
                    </button>
                    <button
                      type="button"
                      onClick={() => setPresetTrackFilter('ALL')}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        presetTrackFilter === 'ALL'
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {isAppRTL ? 'الكل (عربي + BIOF)' : 'Tous'}
                    </button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visiblePresets.map((preset) => (
                  <div
                    key={preset.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => launchPresetExam(preset)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        launchPresetExam(preset);
                      }
                    }}
                    className={`surface-panel p-5 rounded-2xl border cursor-pointer text-start transition-all group flex flex-col justify-between gap-3 ${
                      preset.isCustom
                        ? 'border-indigo-500/35 hover:border-indigo-400/70 bg-gradient-to-br from-indigo-950/35 via-[#0f172a] to-[#0b0f17]'
                        : 'border-emerald-500/25 hover:border-emerald-400/60 bg-gradient-to-br from-emerald-950/30 via-[#0f172a] to-[#0b0f17]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-block text-[11px] font-bold ${preset.isCustom ? 'text-indigo-300' : 'text-emerald-300'}`}>
                          {preset.badge}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              launchPresetExam(preset, undefined, 'CORRECTION');
                            }}
                            className="px-2.5 h-7 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 flex items-center justify-center gap-1 text-[11px] font-bold transition-colors"
                            title={isAppRTL ? 'عرض الأجوبة مع الشرح' : 'Voir réponses et corrigé'}
                          >
                            <i className="fa-solid fa-check-double"></i>
                            <span>{isAppRTL ? 'الأجوبة' : 'Corrigé'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              launchPresetExam(preset, 'BOTH');
                            }}
                            className="w-7 h-7 rounded-lg bg-[#161e2e] hover:bg-emerald-600 text-slate-300 hover:text-white flex items-center justify-center text-xs transition-colors"
                            title={isAppRTL ? 'طباعة مباشرة (الفرض + التصحيح)' : 'Imprimer (Sujet + Corrigé)'}
                          >
                            <i className="fa-solid fa-print"></i>
                          </button>
                          {preset.isCustom && (
                            <>
                              <span className="text-[10px] font-bold text-indigo-300 bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 rounded-md">
                                {isAppRTL ? 'مضاف' : 'Perso'}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditPresetEditor(preset);
                                }}
                                className="w-7 h-7 rounded-lg bg-[#161e2e] hover:bg-indigo-600 text-slate-300 hover:text-white flex items-center justify-center text-xs transition-colors"
                                title={isAppRTL ? 'تعديل' : 'Modifier'}
                              >
                                <i className="fa-solid fa-pen"></i>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleDeleteCustomExam(e, preset.id)}
                                className="w-7 h-7 rounded-lg bg-[#161e2e] hover:bg-rose-600 text-slate-300 hover:text-white flex items-center justify-center text-xs transition-colors"
                                title={isAppRTL ? 'حذف' : 'Supprimer'}
                              >
                                <i className="fa-solid fa-trash"></i>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <h4 className="font-display font-bold text-white text-sm md:text-base group-hover:text-emerald-300 transition-colors">
                        {preset.isInternational || !isAppRTL ? preset.titleFr : preset.titleAr}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {preset.isInternational || !isAppRTL ? preset.subtitleFr : preset.subtitleAr}
                      </p>
                    </div>
                    <div className={`flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs font-bold ${preset.isCustom ? 'text-indigo-400' : 'text-emerald-400'}`}>
                      <span>
                        {preset.isInternational
                          ? 'Ouvrir sujet + corrigé (BIOF)'
                          : isAppRTL
                            ? 'معاينة وطباعة الفرض والتصحيح فوراً'
                            : 'Ouvrir sujet + corrigé'}
                      </span>
                      <i className={`fa-solid ${isAppRTL ? 'fa-arrow-left' : 'fa-arrow-right'}`}></i>
                    </div>
                  </div>
                ))}

                {/* Dedicated Add Another Exam Card */}
                <button
                  type="button"
                  onClick={() => openNewExamEditor(false)}
                  className="p-5 rounded-2xl border-2 border-dashed border-slate-700/80 hover:border-indigo-500/70 bg-[#0b0f17]/60 hover:bg-indigo-950/20 transition-all flex flex-col items-center justify-center text-center gap-2.5 min-h-[140px] group"
                >
                  <div className="w-11 h-11 rounded-xl bg-indigo-600/20 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center text-lg transition-colors">
                    <i className="fa-solid fa-plus"></i>
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-display font-bold text-white text-sm">
                      {isAppRTL ? 'إضافة فرض آخر للقائمة' : 'Ajouter un autre contrôle'}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {isAppRTL ? 'أضف التمارين والنقط وعناصر الإجابة واحفظها للطباعة في أي وقت' : 'Créez et enregistrez vos propres contrôles BIOF ou Arabe'}
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-sm font-bold text-slate-400">
                {isAppRTL ? 'أو أنشئ فرضاً مخصصاً حسب السلك والمستوى والدروس:' : 'Ou créer un contrôle personnalisé par cycle :'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {CURRICULUM_SECTIONS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedSection(s.id);
                      setStep('LEVEL');
                    }}
                    className="group surface-panel p-8 rounded-2xl hover:border-indigo-500/40 transition-colors cursor-pointer text-center space-y-5"
                  >
                    <div className={`w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white text-2xl`}>
                      <i className={`fa-solid ${s.icon}`}></i>
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-display text-lg font-extrabold text-white">{isAppRTL ? s.name : s.nameFr}</h3>
                      <p className="text-xs text-slate-400 tabular-nums">{s.levels.length} {isAppRTL ? 'مستويات' : 'niveaux'}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      }

      case 'LEVEL':
        return (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-400">{currentCycleObj?.name}</p>
              <button onClick={() => setStep('SECTION')} className="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                {isAppRTL ? 'تغيير السلك' : 'Changer de cycle'}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {currentCycleObj?.levels.map((l) => (
                <button
                  key={l}
                  onClick={() => {
                    setLevel(l);
                    setStep('SUBJECT');
                  }}
                  className="surface-panel p-6 rounded-2xl hover:border-indigo-500/40 cursor-pointer group flex items-center justify-between transition-colors"
                >
                  <span className="font-display font-bold text-white text-base">{l}</span>
                  <i className={`fa-solid ${isAppRTL ? 'fa-chevron-left' : 'fa-chevron-right'} text-slate-500 group-hover:text-indigo-400 text-xs`}></i>
                </button>
              ))}
            </div>
          </div>
        );

      case 'SUBJECT':
        return (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-400">{level}</p>
              <button onClick={() => setStep('LEVEL')} className="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                {isAppRTL ? 'تغيير المستوى' : 'Changer de niveau'}
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {availableSubjects.map((sub) => (
                <button
                  key={sub.name}
                  onClick={() => {
                    setSubject(sub.name);
                    setIsInternational(
                      Boolean(sub.defaultBiof || (sub.canBeBiof && presetTrackFilter === 'BIOF'))
                    );
                    setTopics([]);
                    setGenError(null);
                    setStep('TOPICS');
                  }}
                  className="surface-panel p-6 rounded-2xl hover:border-indigo-500/40 cursor-pointer text-center space-y-3 group transition-colors"
                >
                  <div className={`w-12 h-12 mx-auto rounded-xl ${sub.color} flex items-center justify-center text-white text-xl`}>
                    <i className={`fa-solid ${sub.icon}`}></i>
                  </div>
                  <span className="block font-display font-bold text-white text-sm">{isAppRTL ? sub.name : sub.nameFr}</span>
                </button>
              ))}
            </div>
          </div>
        );

      case 'TOPICS':
        return (
          <div className="max-w-4xl mx-auto surface-panel p-6 md:p-8 rounded-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
              <div>
                <h3 className="font-display text-xl font-extrabold text-white">
                  {isInternational ? `Contrôle Continu (BIOF) — ${subject}` : `إعداد فرض مادة ${subject}`}
                </h3>
                <p className="text-slate-400 text-xs font-medium mt-1">
                  {level} · {isAppRTL ? `المنهاج الوطني ${CURRENT_ACADEMIC_YEAR}` : `Programme ${CURRENT_ACADEMIC_YEAR}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setStep('SUBJECT')}
                  className="px-3.5 py-2 bg-[#161e2e] hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700/70"
                >
                  {isAppRTL ? 'تغيير المادة' : 'Changer matière'}
                </button>
              </div>
            </div>

            {level === 'الثالثة إعدادي' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setIsStandardized(!isStandardized)}
                  className={`p-5 rounded-xl border transition-colors text-right flex items-center justify-between ${
                    isStandardized
                      ? 'bg-amber-500/10 border-amber-500/50 text-amber-300'
                      : 'bg-[#0b0f17]/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-base ${isStandardized ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                      <i className="fa-solid fa-award"></i>
                    </div>
                    <div>
                      <p className="font-bold text-sm">{isAppRTL ? 'الامتحان المحلي الموحد' : 'Examen Local Normalisé'}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{isAppRTL ? 'مراعاة الأطر المرجعية الرسمية' : 'Conforme au cadre référentiel'}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-bold ${isStandardized ? 'text-amber-400' : 'text-slate-500'}`}>
                    {isStandardized ? 'مفعل' : 'تفعيل'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSearchExams}
                  disabled={isSearchingExams}
                  className="p-5 rounded-xl border bg-[#0b0f17]/70 border-slate-800 hover:border-indigo-500/50 text-slate-200 transition-colors flex items-center justify-center gap-3"
                >
                  {isSearchingExams ? <i className="fa-solid fa-spinner fa-spin text-indigo-400"></i> : <i className="fa-solid fa-file-lines text-indigo-400"></i>}
                  <div className="text-right">
                    <p className="font-bold text-sm">{isAppRTL ? 'استعراض هيكل الامتحانات الموحدة' : 'Modèles d’examens locaux'}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{isAppRTL ? 'توزيع النقط حسب الإطار المرجعي' : 'Répartition officielle des points'}</p>
                  </div>
                </button>
              </div>
            )}

            {fetchError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold">
                {fetchError}
              </div>
            )}

            {/* Metadata Controls: School Name, Logo, Language, Semester, Exam N */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400">{isAppRTL ? 'اسم المؤسسة (اختياري)' : 'Établissement'}</label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder={isAppRTL ? 'مثال: إعدادية ابن رشد' : 'Ex: Collège Ibn Rochd'}
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-3.5 py-2.5 text-white text-xs outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400">{isAppRTL ? 'الدورة الدراسية' : 'Semestre'}</label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-3.5 py-2.5 text-white text-xs font-semibold outline-none focus:border-indigo-500"
                >
                  <option value="الدورة الأولى">الدورة الأولى (S1)</option>
                  <option value="الدورة الثانية">الدورة الثانية (S2)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400">{isAppRTL ? 'رقم الفرض' : 'Numéro'}</label>
                <select
                  value={examNumber}
                  onChange={(e) => setExamNumber(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-3.5 py-2.5 text-white text-xs font-semibold outline-none focus:border-indigo-500"
                >
                  <option value="1">رقم 1</option>
                  <option value="2">رقم 2</option>
                  <option value="3">رقم 3</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400">{isAppRTL ? 'لغة الفرض' : 'Langue'}</label>
                <div className="flex bg-[#0b0f17] border border-slate-700/70 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setIsInternational(false)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${!isInternational ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    عربي
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsInternational(true)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${isInternational ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    BIOF
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-400">{isAppRTL ? 'شعار المؤسسة (اختياري)' : 'Logo de l’établissement'}</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="w-full text-xs text-slate-400 file:ml-4 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#161e2e] file:text-slate-200 hover:file:bg-slate-800 cursor-pointer"
              />
            </div>

            {/* Curriculum Lessons Picker */}
            <div className="space-y-4 pt-2 border-t border-slate-800/80">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="font-display text-sm font-bold text-white">
                    {isAppRTL ? `اختر الدروس المشمولة في الفرض (${totalSubjectLessons} درس متاح)` : `Sélectionnez les leçons (${totalSubjectLessons} disponibles)`}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isAppRTL ? 'اضغط على الدروس لاختيارها أو أضف عنواناً مخصصاً.' : 'Cliquez sur les leçons à inclure ou ajoutez un titre personnalisé.'}
                  </p>
                </div>
                {totalSubjectLessons > 0 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={selectSemesterLessons}
                      className="px-3 py-1.5 bg-indigo-600/15 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 rounded-lg text-xs font-semibold transition-colors"
                    >
                      {isAppRTL ? `تحديد دروس ${semester}` : `Sélectionner ${semester}`}
                    </button>
                    {topics.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setTopics([])}
                        className="px-3 py-1.5 bg-[#161e2e] hover:bg-slate-800 text-slate-300 border border-slate-700/70 rounded-lg text-xs font-semibold transition-colors"
                      >
                        {isAppRTL ? 'مسح الكل' : 'Effacer'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {lessonGroups.length > 0 ? (
                <div className="space-y-4 max-h-64 overflow-y-auto custom-scrollbar p-4 bg-[#0b0f17]/70 rounded-xl border border-slate-800/80">
                  {lessonGroups.map((group, gIdx) => (
                    <div key={gIdx} className="space-y-2.5">
                      <p className="text-xs font-bold text-indigo-400">
                        {isInternational ? group.semesterFr : group.semester}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {group.lessons.map((lessonTitle, lIdx) => {
                          const selected = topics.includes(lessonTitle);
                          return (
                            <button
                              key={lIdx}
                              type="button"
                              onClick={() => toggleTopic(lessonTitle)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors text-start ${
                                selected
                                  ? 'bg-indigo-600 text-white border-indigo-500'
                                  : 'bg-[#111723] text-slate-300 border-slate-800 hover:border-indigo-500/40 hover:text-white'
                              }`}
                            >
                              {lessonTitle} {selected ? '✓' : '+'}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#0b0f17]/70 border border-slate-800 text-xs text-slate-400">
                  {isAppRTL ? 'لا توجد دروس مسجلة لهذا الاختيار؛ يمكنك كتابة الدروس أدناه مباشرة.' : 'Saisissez vos leçons manuellement ci-dessous.'}
                </div>
              )}

              {/* Custom Topic Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomTopic())}
                  placeholder={isAppRTL ? 'أو أضف عنوان درس يدوياً ثم اضغط إضافة...' : 'Ou saisir un titre de leçon...'}
                  className="flex-1 bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-3 text-white text-sm font-medium outline-none focus:border-indigo-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={addCustomTopic}
                  className="px-4 bg-[#161e2e] hover:bg-indigo-600 border border-slate-700/70 rounded-xl text-white text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <i className="fa-solid fa-plus"></i>
                  <span>{isAppRTL ? 'إضافة' : 'Ajouter'}</span>
                </button>
              </div>

              {/* Selected Topics Summary */}
              {topics.length > 0 ? (
                <div className="flex flex-wrap gap-2 p-3.5 bg-[#0b0f17] rounded-xl border border-indigo-500/30">
                  {topics.map((t, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-600/20 border border-indigo-500/40 text-indigo-200 rounded-lg text-xs font-semibold"
                    >
                      <span>{t}</span>
                      <button
                        type="button"
                        onClick={() => toggleTopic(t)}
                        className="text-slate-300 hover:text-rose-400 font-bold"
                        aria-label="Remove topic"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs font-semibold text-amber-400/90">
                  {isAppRTL ? 'يرجى اختيار درس واحد على الأقل لتفعيل زر التوليد.' : 'Veuillez sélectionner au moins une leçon pour activer la génération.'}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {matchingPreset && (
                <button
                  type="button"
                  onClick={() => launchPresetExam(matchingPreset)}
                  className="sm:w-auto px-5 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 shrink-0"
                >
                  <i className="fa-solid fa-bolt"></i>
                  <span>{isAppRTL ? 'فتح نموذج جاهز فوراً' : 'Modèle prêt instantané'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleGenerate}
                disabled={topics.length === 0 || isGenerating}
                className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-indigo-600 text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2.5"
              >
                <i className="fa-solid fa-wand-magic-sparkles"></i>
                <span>{isAppRTL ? `توليد الفرض الأكاديمي (${topics.length} درس)` : `Générer le contrôle (${topics.length})`}</span>
              </button>
            </div>
          </div>
        );

      case 'CUSTOM_EDITOR': {
        const allLevels = CURRICULUM_SECTIONS.flatMap((c) => c.levels);
        const editorSubjects = getSubjectsForLevel(draftLevel);
        const totalPoints = draftQuestions.reduce(
          (sum, q) => sum + (parseFloat(String(q.points).replace(',', '.')) || 0),
          0
        );

        return (
          <div className="max-w-4xl mx-auto surface-panel p-6 md:p-8 rounded-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
              <div>
                <h3 className="font-display text-xl font-extrabold text-white flex items-center gap-2">
                  <i className="fa-solid fa-file-circle-plus text-indigo-400"></i>
                  <span>
                    {draftId
                      ? isAppRTL ? 'تعديل الفرض المحفوظ' : 'Modifier le contrôle'
                      : isAppRTL ? 'إضافة فرض جديد للقائمة' : 'Ajouter un nouveau contrôle'}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {isAppRTL
                    ? 'يدعم صيغة Markdown ومعادلات LaTeX مثل $v_m = \\frac{d}{\\Delta t}$'
                    : 'Prend en charge Markdown et les formules LaTeX ($...$)'}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <span
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold tabular-nums border ${
                    Math.abs(totalPoints - 20) < 0.01
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  }`}
                >
                  {isAppRTL ? `المجموع: ${totalPoints} / 20` : `Total : ${totalPoints} / 20 pts`}
                </span>
                <button
                  type="button"
                  onClick={() => setStep('SECTION')}
                  className="px-3.5 py-2 bg-[#161e2e] hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700/70"
                >
                  {isAppRTL ? 'رجوع' : 'Retour'}
                </button>
              </div>
            </div>

            {draftError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold">
                {draftError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400">
                  {isAppRTL ? 'عنوان الفرض' : 'Titre du contrôle'}
                </label>
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Ex: Contrôle Continu N°2 — Physique-Chimie (TC BIOF)"
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-2.5 text-white text-sm font-semibold outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400">
                  {isAppRTL ? 'المستوى الدراسي' : 'Niveau'}
                </label>
                <select
                  value={draftLevel}
                  onChange={(e) => {
                    const nextLvl = e.target.value;
                    setDraftLevel(nextLvl);
                    const subs = getSubjectsForLevel(nextLvl);
                    if (subs.length > 0 && !subs.some((s) => s.name === draftSubject)) {
                      setDraftSubject(subs[0].name);
                    }
                  }}
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-3.5 py-2.5 text-white text-xs font-semibold outline-none focus:border-indigo-500"
                >
                  {allLevels.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400">
                  {isAppRTL ? 'المادة' : 'Matière'}
                </label>
                <select
                  value={draftSubject}
                  onChange={(e) => setDraftSubject(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-3.5 py-2.5 text-white text-xs font-semibold outline-none focus:border-indigo-500"
                >
                  {editorSubjects.map((sub) => (
                    <option key={sub.name} value={sub.name}>
                      {draftIsBiof ? sub.nameFr : sub.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400">
                  {isAppRTL ? 'المسار / اللغة' : 'Langue'}
                </label>
                <div className="flex bg-[#0b0f17] border border-slate-700/70 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setDraftIsBiof(false)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${!draftIsBiof ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                  >
                    عربي
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftIsBiof(true)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${draftIsBiof ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}
                  >
                    BIOF
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400">
                  {isAppRTL ? 'الدورة' : 'Semestre'}
                </label>
                <select
                  value={draftSemester}
                  onChange={(e) => setDraftSemester(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-3 py-2.5 text-white text-xs font-semibold outline-none focus:border-indigo-500"
                >
                  <option value="الدورة الأولى">{draftIsBiof ? 'Semestre 1' : 'الدورة الأولى'}</option>
                  <option value="الدورة الثانية">{draftIsBiof ? 'Semestre 2' : 'الدورة الثانية'}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400">
                  {isAppRTL ? 'رقم الفرض' : 'Numéro'}
                </label>
                <select
                  value={draftExamNumber}
                  onChange={(e) => setDraftExamNumber(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-3 py-2.5 text-white text-xs font-semibold outline-none focus:border-indigo-500"
                >
                  <option value="1">N° 1</option>
                  <option value="2">N° 2</option>
                  <option value="3">N° 3</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400">
                  {isAppRTL ? 'المدة الزمنية' : 'Durée'}
                </label>
                <input
                  type="text"
                  value={draftDuration}
                  onChange={(e) => setDraftDuration(e.target.value)}
                  placeholder="2 heures"
                  className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-3 py-2.5 text-white text-xs font-semibold outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-400">
                {isAppRTL ? 'الدروس المستهدفة (اختياري، مفصولة بفاصلة)' : 'Leçons couvertes (optionnel)'}
              </label>
              <input
                type="text"
                value={draftTopicsText}
                onChange={(e) => setDraftTopicsText(e.target.value)}
                placeholder="Ex: Le mouvement, Principe d'inertie"
                className="w-full bg-[#0b0f17] border border-slate-700/70 rounded-xl px-4 py-2.5 text-white text-xs outline-none focus:border-indigo-500"
              />
            </div>

            {/* Exercises Builder */}
            <div className="space-y-4 pt-2 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-sm font-bold text-white">
                  {isAppRTL ? `التمارين (${draftQuestions.length})` : `Exercices (${draftQuestions.length})`}
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setDraftQuestions((prev) => [
                      ...prev,
                      {
                        points: '5',
                        text: draftIsBiof
                          ? '**Nouvel exercice**\n\n1. Question... *(2,5 pts)*\n\n2. Question... *(2,5 pts)*'
                          : '**تمرين جديد**\n\n1. السؤال الأول... *(2.5 ن)*\n\n2. السؤال الثاني... *(2.5 ن)*',
                        correction: draftIsBiof ? '1. Réponse...\n\n2. Réponse...' : '1. الإجابة...\n\n2. الإجابة...',
                      },
                    ])
                  }
                  className="px-3.5 py-2 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/40 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <i className="fa-solid fa-plus"></i>
                  <span>{isAppRTL ? 'إضافة تمرين' : 'Ajouter un exercice'}</span>
                </button>
              </div>

              <div className="space-y-4">
                {draftQuestions.map((q, qIdx) => (
                  <div
                    key={qIdx}
                    className="p-4 rounded-2xl bg-[#0b0f17]/80 border border-slate-800 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-extrabold text-indigo-400">
                        {draftIsBiof ? `Exercice ${qIdx + 1}` : `التمرين ${qIdx + 1}`}
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="text-[11px] text-slate-400 font-semibold">
                          {isAppRTL ? 'النقطة:' : 'Barème:'}
                        </label>
                        <input
                          type="text"
                          value={q.points}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftQuestions((prev) =>
                              prev.map((item, i) => (i === qIdx ? { ...item, points: val } : item))
                            );
                          }}
                          className="w-16 bg-[#161e2e] border border-slate-700 rounded-lg px-2 py-1 text-center text-white text-xs font-bold outline-none focus:border-indigo-500"
                        />
                        {draftQuestions.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraftQuestions((prev) => prev.filter((_, i) => i !== qIdx))
                            }
                            className="w-7 h-7 rounded-lg bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white flex items-center justify-center text-xs transition-colors"
                            title={isAppRTL ? 'حذف التمرين' : 'Supprimer'}
                          >
                            <i className="fa-solid fa-trash"></i>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-slate-400">
                          {isAppRTL ? 'نص التمرين والأسئلة' : "Énoncé de l'exercice"}
                        </label>
                        <textarea
                          rows={5}
                          dir={draftIsBiof ? 'ltr' : 'rtl'}
                          value={q.text}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftQuestions((prev) =>
                              prev.map((item, i) => (i === qIdx ? { ...item, text: val } : item))
                            );
                          }}
                          className="w-full bg-[#111723] border border-slate-700/70 rounded-xl p-3 text-slate-100 text-xs leading-relaxed outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-emerald-400">
                          {isAppRTL ? 'عناصر الإجابة والتصحيح' : 'Éléments de réponse (Corrigé)'}
                        </label>
                        <textarea
                          rows={5}
                          dir={draftIsBiof ? 'ltr' : 'rtl'}
                          value={q.correction}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftQuestions((prev) =>
                              prev.map((item, i) => (i === qIdx ? { ...item, correction: val } : item))
                            );
                          }}
                          className="w-full bg-[#111723] border border-slate-700/70 rounded-xl p-3 text-slate-100 text-xs leading-relaxed outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleSaveCustomExam(true)}
                className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-check"></i>
                <span>{isAppRTL ? 'حفظ الفرض ومعاينته للطباعة' : 'Enregistrer et ouvrir le sujet'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSaveCustomExam(false)}
                className="sm:w-auto px-6 py-3.5 bg-[#161e2e] hover:bg-slate-800 border border-slate-700/70 text-slate-200 rounded-xl font-bold text-sm transition-colors"
              >
                {isAppRTL ? 'حفظ في القائمة فقط' : 'Enregistrer dans la liste'}
              </button>
            </div>
          </div>
        );
      }

      case 'SEARCH_RESULTS':
        return (
          <div className="max-w-4xl mx-auto surface-panel p-6 md:p-8 rounded-2xl space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800/80">
              <h3 className="font-display text-xl font-extrabold text-white">
                {isAppRTL ? 'هيكلة الامتحانات المحلية الموحدة' : 'Modèles d’examens locaux'}
              </h3>
              <button onClick={() => setStep('TOPICS')} className="px-4 py-2 bg-[#161e2e] hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700/70">
                {isAppRTL ? 'رجوع' : 'Retour'}
              </button>
            </div>
            <div className="prose prose-invert max-w-none text-slate-200 leading-relaxed bg-[#0b0f17] p-6 rounded-xl border border-slate-800 overflow-y-auto max-h-[500px] custom-scrollbar">
              <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                {formatExamMarkdown(searchResults || 'جاري جلب النتائج...')}
              </ReactMarkdown>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`h-full flex flex-col overflow-y-auto bg-[#0b0f17] ${isAppRTL ? 'text-right' : 'text-left'} custom-scrollbar`} dir={isAppRTL ? 'rtl' : 'ltr'}>
      <div className="p-6 md:p-8 max-w-6xl mx-auto w-full pb-24">
        {step !== 'EXAM' ? (
          <div className="space-y-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-800/80">
              <div>
                <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white">
                  {isAppRTL ? 'صانع الفروض والامتحانات' : "Générateur d'Examens & Contrôles"}
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                  {isAppRTL ? 'نماذج أكاديمية دقيقة جاهزة للطباعة وفق الأطر المرجعية مع سلم التنقيط والتصحيح' : 'Contrôles conformes aux cadres référentiels avec barème et corrigé'}
                </p>
              </div>
              {step !== 'SECTION' && (
                <button
                  onClick={resetSelection}
                  className="px-4 py-2 bg-[#161e2e] hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700/70 whitespace-nowrap"
                >
                  {isAppRTL ? 'إعادة الضبط' : 'Réinitialiser'}
                </button>
              )}
            </header>
            <div>{renderSelection()}</div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Controls */}
            <div className="w-full lg:w-72 space-y-4 no-print shrink-0">
              <div className="surface-panel p-5 rounded-2xl space-y-3.5 sticky top-6">
                <h4 className="font-display font-bold text-white text-xs border-b border-slate-800 pb-3 flex items-center justify-between">
                  <span>{isAppRTL ? 'أدوات العرض والطباعة' : 'Outils d’impression'}</span>
                  <i className="fa-solid fa-print text-indigo-400"></i>
                </h4>
                <div className="flex bg-[#0b0f17] p-1 rounded-xl border border-slate-800">
                  <button
                    onClick={() => setViewMode('PAPER')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${viewMode === 'PAPER' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {isAppRTL ? 'الفرض' : 'Énoncé'}
                  </button>
                  <button
                    onClick={() => setViewMode('CORRECTION')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${viewMode === 'CORRECTION' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {isAppRTL ? 'عناصر الإجابة' : 'Corrigé'}
                  </button>
                </div>

                {examData && (
                  <>
                    <button
                      onClick={() => openNewExamEditor(true)}
                      className="w-full py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 border bg-indigo-600/15 hover:bg-indigo-600 border-indigo-500/35 text-indigo-300 hover:text-white"
                    >
                      <i className="fa-solid fa-pen-to-square"></i>
                      <span>{isAppRTL ? 'تعديل أو حفظ في بنك الفروض' : 'Modifier / Ajouter à la liste'}</span>
                    </button>

                    <button
                      onClick={handleSaveToLibrary}
                      disabled={isSaved}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 border ${
                        isSaved
                          ? 'bg-emerald-600/15 border-emerald-500/30 text-emerald-300'
                          : 'bg-[#161e2e] hover:bg-slate-800 border-slate-700/70 text-slate-200'
                      }`}
                    >
                      <i className={`fa-solid ${isSaved ? 'fa-check' : 'fa-bookmark'}`}></i>
                      <span>{isSaved ? (isAppRTL ? 'تم الحفظ في المكتبة' : 'Enregistré') : (isAppRTL ? 'حفظ في المكتبة' : 'Sauvegarder')}</span>
                    </button>

                    <button
                      onClick={handleDownloadPDF}
                      disabled={isDownloading}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      {isDownloading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-file-pdf"></i>}
                      <span>{isAppRTL ? 'تحميل PDF للطباعة' : 'Télécharger PDF'}</span>
                    </button>

                    <button
                      onClick={() => exportExamToWord(examData, viewMode === 'CORRECTION', isInternational)}
                      className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <i className="fa-solid fa-file-word"></i>
                      <span>{isAppRTL ? 'تحميل Word (.doc)' : 'Exporter en Word (.doc)'}</span>
                    </button>

                    <button
                      onClick={() => triggerPrint('BOTH')}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <i className="fa-solid fa-print"></i>
                      <span>{isAppRTL ? 'طباعة الفرض + التصحيح معاً' : 'Imprimer Sujet + Corrigé'}</span>
                    </button>

                    <button
                      onClick={() => triggerPrint('ACTIVE')}
                      className="w-full py-2.5 bg-[#161e2e] hover:bg-slate-800 text-slate-200 border border-slate-700/70 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <i className="fa-solid fa-print"></i>
                      <span>
                        {viewMode === 'PAPER'
                          ? isAppRTL
                            ? 'طباعة ورقة الفرض فقط'
                            : 'Imprimer l’énoncé seul'
                          : isAppRTL
                            ? 'طباعة عناصر الإجابة'
                            : 'Imprimer le corrigé'}
                      </span>
                    </button>
                  </>
                )}

                <button
                  onClick={() => setStep('TOPICS')}
                  className="w-full py-2.5 bg-[#0b0f17] hover:bg-slate-900 border border-slate-800 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
                >
                  {isAppRTL ? 'تعديل الدروس والإعدادات' : 'Modifier les leçons'}
                </button>
                <button
                  onClick={() => setStep('SECTION')}
                  className="w-full py-2 bg-[#0b0f17] hover:bg-slate-900 border border-slate-800 text-slate-400 rounded-xl text-xs font-semibold transition-colors"
                >
                  {isAppRTL ? 'العودة لقائمة الفروض' : 'Liste des contrôles'}
                </button>
              </div>
            </div>

            {/* Main Paper / Loading / Error View */}
            <div className="flex-1 flex flex-col items-center">
              {isGenerating ? (
                <div className="w-full max-w-2xl surface-panel rounded-2xl p-12 flex flex-col items-center justify-center space-y-5 text-center my-8">
                  <div className="w-12 h-12 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
                  <div className="space-y-1.5">
                    <p className="font-display font-bold text-white text-lg">
                      {isAppRTL ? 'جاري إعداد الفرض وعناصر الإجابة...' : 'Génération du contrôle en cours...'}
                    </p>
                    <p className="text-slate-400 text-xs">
                      {isAppRTL ? `${subject} · ${level} · يستغرق هذا عادةً 10 إلى 25 ثانية` : `${subject} · ${level}`}
                    </p>
                  </div>
                </div>
              ) : genError ? (
                <div className="w-full max-w-xl surface-panel rounded-2xl p-8 border-rose-500/30 space-y-5 text-center my-8">
                  <div className="w-12 h-12 mx-auto rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center text-xl">
                    <i className="fa-solid fa-triangle-exclamation"></i>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-white text-lg">
                      {isAppRTL ? 'تعذر توليد الفرض' : 'Échec de génération'}
                    </h3>
                    <p className="text-sm text-rose-300 leading-relaxed">{genError}</p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <button
                      onClick={handleGenerate}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors"
                    >
                      <i className="fa-solid fa-rotate-right"></i>
                      <span>{isAppRTL ? 'إعادة المحاولة' : 'Réessayer'}</span>
                    </button>
                    <button
                      onClick={() => setStep('TOPICS')}
                      className="px-5 py-2.5 bg-[#161e2e] hover:bg-slate-800 text-slate-200 border border-slate-700/70 rounded-xl text-xs font-semibold transition-colors"
                    >
                      {isAppRTL ? 'العودة لاختيار الدروس' : 'Retour'}
                    </button>
                  </div>
                </div>
              ) : examData ? (
                <div className="w-full max-w-[210mm] space-y-4">
                  {/* Prominent Top Bar to Toggle Answers + Explanations */}
                  <div className="no-print surface-panel p-3 rounded-2xl border border-slate-700/70 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setViewMode('PAPER')}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-colors flex items-center gap-2 ${
                          viewMode === 'PAPER'
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                            : 'bg-[#0b0f17] text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <i className="fa-solid fa-file-lines"></i>
                        <span>{isAppRTL ? 'ورقة الفرض' : 'Énoncé'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('CORRECTION')}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-colors flex items-center gap-2 ${
                          viewMode === 'CORRECTION'
                            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                            : 'bg-emerald-600/15 text-emerald-300 border border-emerald-500/35 hover:bg-emerald-600 hover:text-white'
                        }`}
                      >
                        <i className="fa-solid fa-check-double"></i>
                        <span>{isAppRTL ? 'الأجوبة مع الشرح المفصل' : 'Réponses & Explications'}</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerPrint('BOTH')}
                      className="px-4 py-2 rounded-xl bg-[#161e2e] hover:bg-slate-800 text-slate-200 border border-slate-700/70 text-xs font-bold flex items-center gap-2 transition-colors"
                    >
                      <i className="fa-solid fa-print text-emerald-400"></i>
                      <span>{isAppRTL ? 'طباعة الفرض + التصحيح' : 'Imprimer Sujet + Corrigé'}</span>
                    </button>
                  </div>

                <div
                  ref={paperRef}
                  className="bg-white text-black p-[14mm] md:p-[18mm] shadow-2xl print-paper w-full max-w-[210mm] relative flex flex-col border border-slate-300"
                  dir={isInternational ? 'ltr' : 'rtl'}
                  style={{
                    fontFamily: isInternational
                      ? "'Times New Roman', Georgia, serif"
                      : "'IBM Plex Sans Arabic', 'Cairo', 'Times New Roman', serif",
                    height: 'auto',
                    minHeight: '297mm',
                    overflow: 'visible',
                  }}
                >
                  {/* Official Paper Header */}
                  <div className="border-2 border-black mb-4">
                    <div className="grid grid-cols-3 gap-3 p-3.5 items-center border-b border-black">
                      <div className={`text-[10.5px] font-bold leading-snug ${isInternational ? 'text-left' : 'text-right'}`}>
                        {isInternational ? (
                          <>
                            <p className="uppercase tracking-tight">Royaume du Maroc</p>
                            <p className="text-slate-700 font-semibold">Ministère de l'Éducation Nationale</p>
                            <p className="mt-1.5 text-[11.5px] font-extrabold text-black">{examData.schoolName || 'Établissement Scolaire'}</p>
                          </>
                        ) : (
                          <>
                            <p>المملكة المغربية</p>
                            <p className="text-slate-700 font-semibold">وزارة التربية الوطنية والتعليم الأولي والرياضة</p>
                            <p className="mt-1.5 text-[11.5px] font-extrabold text-black">{examData.schoolName || 'مؤسسة تعليمية'}</p>
                          </>
                        )}
                      </div>

                      <div className="flex flex-col items-center justify-center text-center px-2">
                        {examData.schoolLogo && <img src={examData.schoolLogo} alt="Logo" className="h-12 mb-1.5 object-contain" />}
                        <h1 className="text-[14px] font-extrabold uppercase tracking-tight border-b-2 border-black pb-0.5">
                          {isStandardized
                            ? isInternational
                              ? 'Examen Local Normalisé'
                              : 'الامتحان المحلي الموحد'
                            : viewMode === 'PAPER'
                            ? isInternational
                              ? `Contrôle Continu N°${examData.examNumber}`
                              : `الفرض المحروس رقم ${examData.examNumber}`
                            : isInternational
                            ? `Corrigé du Contrôle N°${examData.examNumber}`
                            : `عناصر الإجابة للفرض ${examData.examNumber}`}
                        </h1>
                        <p className="text-[10.5px] font-bold mt-1 text-slate-800">
                          {examData.semester} · {CURRENT_ACADEMIC_YEAR}
                        </p>
                        {examData.title && (
                          <p className="text-[9.5px] font-semibold mt-0.5 text-slate-600 leading-tight">
                            {examData.title}
                          </p>
                        )}
                      </div>

                      <div className={`text-[10.5px] space-y-1 ${isInternational ? 'text-left' : 'text-right'}`}>
                        <p className="border-b border-slate-400 pb-0.5 flex justify-between gap-2">
                          <span className="text-slate-600 font-semibold">{isInternational ? 'Matière :' : 'المادة :'}</span>
                          <span className="font-bold">{subject}</span>
                        </p>
                        <p className="border-b border-slate-400 pb-0.5 flex justify-between gap-2">
                          <span className="text-slate-600 font-semibold">{isInternational ? 'Niveau :' : 'المستوى :'}</span>
                          <span className="font-bold">{examData.level}</span>
                        </p>
                        <p className="flex justify-between gap-2">
                          <span className="text-slate-600 font-semibold">{isInternational ? 'Durée :' : 'المدة :'}</span>
                          <span className="font-bold">{examData.duration}</span>
                        </p>
                      </div>
                    </div>

                    {/* Student Name / Class / Score Bar */}
                    {viewMode === 'PAPER' && (
                      <div className="grid grid-cols-12 text-[11px] font-bold bg-slate-50">
                        <div className={`col-span-6 px-3 py-2 ${isInternational ? 'border-r' : 'border-l'} border-black flex items-center gap-2`}>
                          <span>{isInternational ? 'Nom & Prénom :' : 'الاسم الكامل :'}</span>
                          <span className="flex-1 border-b border-dotted border-slate-500 h-3.5"></span>
                        </div>
                        <div className={`col-span-3 px-3 py-2 ${isInternational ? 'border-r' : 'border-l'} border-black flex items-center gap-2`}>
                          <span>{isInternational ? 'Classe :' : 'القسم :'}</span>
                          <span className="flex-1 border-b border-dotted border-slate-500 h-3.5"></span>
                        </div>
                        <div className="col-span-3 px-3 py-2 flex items-center justify-between gap-2">
                          <span>{isInternational ? 'Note :' : 'النقطة :'}</span>
                          <span className="font-extrabold tracking-wide">…… / 20</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Exam Consignes / Instructions */}
                  {viewMode === 'PAPER' && examData.instructions && (
                    <div className="mb-5 px-3.5 py-2.5 border border-slate-400 bg-slate-50/80 text-[12px] leading-relaxed text-slate-900 markdown-exam">
                      <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                        {`**${isInternational ? 'Consignes :' : 'توجيهات :'}** ${formatExamMarkdown(examData.instructions)}`}
                      </ReactMarkdown>
                    </div>
                  )}

                  {/* Exercises Section */}
                  <div className="space-y-8 flex-1 pb-8 overflow-visible">
                    {examData.questions.map((q, i) => (
                      <section key={i} className="relative print-section">
                        <div className="flex items-center justify-between gap-3 mb-3.5 border-b-[1.5px] border-black pb-1.5">
                          <div className="flex items-center gap-2.5">
                            <span className="bg-black text-white px-3 py-0.5 text-xs font-extrabold tracking-wide">
                              {isInternational ? `Exercice ${i + 1}` : `التمرين ${i + 1}`}
                            </span>
                          </div>
                          <span className="border border-black bg-slate-100 px-2.5 py-0.5 text-xs font-extrabold tabular-nums">
                            {formatPointsLabel(q.points, isInternational)}
                          </span>
                        </div>

                        <div className="text-[14.5px] leading-[1.8] text-start px-1 markdown-exam mb-4">
                          <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                            {formatExamMarkdown(q.text, true)}
                          </ReactMarkdown>
                        </div>

                        {viewMode === 'PAPER' && (
                          <div className="no-print mb-3 flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedExercises((prev) => ({ ...prev, [i]: !prev[i] }))
                              }
                              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-emerald-600/40 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 flex items-center gap-1.5 transition-colors"
                            >
                              <i className={`fa-solid ${revealedExercises[i] ? 'fa-eye-slash' : 'fa-lightbulb'}`}></i>
                              <span>
                                {revealedExercises[i]
                                  ? isAppRTL
                                    ? 'إخفاء الجواب والشرح'
                                    : 'Masquer la réponse'
                                  : isAppRTL
                                    ? 'عرض الجواب مع الشرح'
                                    : 'Voir réponse & explication'}
                              </span>
                            </button>
                          </div>
                        )}

                        {(viewMode === 'CORRECTION' || revealedExercises[i]) && (
                          <div className={`mt-4 mb-6 p-4 border border-emerald-700/40 bg-emerald-50/75 rounded-lg no-print-bg ${viewMode === 'PAPER' ? 'no-print' : ''}`}>
                            <div className="flex items-center justify-between gap-2 mb-3 border-b border-emerald-200 pb-2">
                              <div className="flex items-center gap-2">
                                <i className="fa-solid fa-check-double text-emerald-700 text-xs"></i>
                                <p className="font-extrabold text-emerald-900 text-xs">
                                  {isInternational ? 'Éléments de réponse & Explications' : 'عناصر الإجابة والشرح المفصل'}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 no-print">
                                <button
                                  onClick={() => playExplanationAudio(i, q.correction)}
                                  className="w-7 h-7 rounded-md bg-emerald-700 text-white flex items-center justify-center hover:bg-emerald-600 transition-colors text-xs"
                                  title={isInternational ? 'Écouter la correction' : 'استماع للحل'}
                                >
                                  <i className={`fa-solid ${audioPlayingIndex === i ? 'fa-spinner fa-spin' : 'fa-volume-high'}`}></i>
                                </button>

                                {!stepByStepData[i] && (
                                  <button
                                    className="px-2.5 py-1 bg-amber-500 text-slate-950 rounded-md text-[11px] font-bold hover:bg-amber-400 flex items-center gap-1.5"
                                    onClick={() => handleGenerateStepByStep(i, q.correction)}
                                    disabled={isGeneratingStepByStep !== null}
                                  >
                                    <i className={`fa-solid ${isGeneratingStepByStep === i ? 'fa-circle-notch fa-spin' : 'fa-list-ol'}`}></i>
                                    <span>{isInternational ? 'Pas à Pas' : 'شرح تدريجي'}</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            {stepByStepData[i] && (
                              <div className="mb-4 p-3.5 bg-amber-100/60 border border-amber-300 rounded-lg no-print space-y-2.5">
                                <div className="flex items-center justify-between border-b border-amber-200 pb-1.5">
                                  <h5 className="font-bold text-amber-900 text-xs">
                                    {isInternational ? 'Guide de compréhension graduelle' : 'دليل الفهم التدريجي'}
                                  </h5>
                                  {(currentVisibleStep[i] || 0) < stepByStepData[i].length - 1 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setCurrentVisibleStep((prev) => ({
                                          ...prev,
                                          [i]: stepByStepData[i].length - 1,
                                        }))
                                      }
                                      className="text-[11px] font-bold text-amber-800 hover:text-amber-950 underline"
                                    >
                                      {isInternational ? 'Tout afficher' : 'عرض كل الخطوات'}
                                    </button>
                                  )}
                                </div>
                                <div className="space-y-2">
                                  {stepByStepData[i].slice(0, (currentVisibleStep[i] || 0) + 1).map((stepText, sIdx) => (
                                    <div key={sIdx} className="flex gap-2.5">
                                      <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px] font-black shrink-0">{sIdx + 1}</span>
                                      <div className="text-[13.5px] text-amber-950 font-medium markdown-exam">
                                        <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                                          {formatExamMarkdown(stepText)}
                                        </ReactMarkdown>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                                {(currentVisibleStep[i] || 0) < stepByStepData[i].length - 1 && (
                                  <button
                                    onClick={() => setCurrentVisibleStep((prev) => ({ ...prev, [i]: (prev[i] || 0) + 1 }))}
                                    className="w-full py-1.5 bg-amber-600 text-white rounded-md text-xs font-bold hover:bg-amber-500"
                                  >
                                    {isInternational ? 'Étape Suivante' : 'الخطوة التالية'}
                                  </button>
                                )}
                              </div>
                            )}

                            <div className="text-[14px] leading-[1.75] text-slate-900 font-medium markdown-exam">
                              <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                                {formatExamMarkdown(q.correction)}
                              </ReactMarkdown>
                            </div>
                          </div>
                        )}
                      </section>
                    ))}
                  </div>

                  <div className="mt-auto pt-4 border-t border-black flex justify-between items-center text-[9.5px] font-bold text-slate-600">
                    <p>{isInternational ? 'Bon courage' : 'بالتوفيق للجميع'}</p>
                    <p>Prof Maroc AI · {CURRENT_ACADEMIC_YEAR}</p>
                  </div>

                  {/* Separate Printable Correction Sheet when printing Sujet + Corrigé */}
                  {printBundle === 'BOTH' && (
                    <div className="print-only print-page-break pt-2 space-y-6">
                      <div className="border-b-2 border-black pb-3 text-center space-y-1">
                        <h2 className="text-[16px] font-extrabold uppercase tracking-tight">
                          {isInternational ? `CORRIGÉ DU DEVOIR N°${examData.examNumber || '1'}` : `عناصر الإجابة للفرض رقم ${examData.examNumber || '1'}`}
                        </h2>
                        <p className="text-[11px] font-bold text-slate-700">
                          {examData.level} · {subject} {examData.title ? `— ${examData.title}` : ''}
                        </p>
                      </div>

                      <div className="space-y-6">
                        {examData.questions.map((q, i) => (
                          <section key={`corr-${i}`} className="print-section space-y-2">
                            <div className="flex items-center justify-between border-b border-black pb-1">
                              <span className="font-extrabold text-[13px]">
                                {isInternational ? `Exercice ${i + 1}` : `التمرين ${i + 1}`}
                              </span>
                              <span className="font-extrabold text-[11px]">
                                {formatPointsLabel(q.points, isInternational)}
                              </span>
                            </div>
                            <div className="text-[13.5px] leading-[1.7] markdown-exam">
                              <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                                {formatExamMarkdown(q.correction)}
                              </ReactMarkdown>
                            </div>
                          </section>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>

      <style>{`
        .markdown-exam, .markdown-exam * {
          color: #0f172a !important;
        }
        .markdown-exam p {
          margin-bottom: 0.6rem;
        }
        .markdown-exam p:last-child {
          margin-bottom: 0;
        }
        .markdown-exam strong {
          font-weight: 800;
          color: #000 !important;
        }
        .markdown-exam ul {
          list-style-type: disc;
          padding-inline-start: 1.4rem;
          margin: 0.5rem 0 0.75rem;
        }
        .markdown-exam ol {
          list-style-type: decimal;
          padding-inline-start: 1.4rem;
          margin: 0.5rem 0 0.75rem;
        }
        .markdown-exam li {
          margin-bottom: 0.4rem;
        }
        .markdown-exam .katex-display {
          margin: 0.75rem 0;
          overflow-x: auto;
        }
        .markdown-exam table {
          width: 100%;
          border-collapse: collapse;
          margin: 1rem 0;
          font-size: 13px;
          border: 1.5px solid black;
          background-color: white !important;
        }
        .markdown-exam th, .markdown-exam td {
          border: 1px solid black;
          padding: 6px 10px;
          text-align: center;
          vertical-align: middle;
          background-color: transparent !important;
        }
        .markdown-exam th {
          background-color: #f1f5f9 !important;
          font-weight: 800;
          border-bottom: 1.5px solid black;
        }
        .markdown-exam tr:nth-child(even) {
          background-color: #f8fafc !important;
        }
        @media print {
          .no-print { display: none !important; }
          .no-print-bg { background: transparent !important; border: 1px solid #94a3b8 !important; box-shadow: none !important; }
          .markdown-exam table, .markdown-exam th, .markdown-exam td { border-color: black !important; }
          .print-paper { padding: 10mm !important; border: none !important; }
        }
      `}</style>
    </div>
  );
};

export default ExamGenerator;
