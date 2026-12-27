import React, { useMemo } from 'react';
import { Language, AppTab } from '../types';
import { GroqService } from '../services/groqService';
import {
  CURRENT_ACADEMIC_YEAR,
  getTotalCurriculumLessonsCount,
} from '../data/moroccanCurriculum';
import {
  FilePlus,
  FileText,
  Zap,
  ClipboardList,
  BookOpen,
  GraduationCap,
  Archive,
  ArrowLeft,
  ArrowRight,
  Clock,
} from 'lucide-react';

interface DashboardProps {
  lang: Language;
  onNavigate?: (tab: AppTab) => void;
}

const TeacherDashboard: React.FC<DashboardProps> = ({ lang, onNavigate }) => {
  const isRTL = lang === 'ar';
  const libraryItems = useMemo(() => GroqService.getLibraryItems(), []);
  const totalLessons = useMemo(() => getTotalCurriculumLessonsCount(), []);

  const labels = isRTL
    ? {
        kicker: `الموسم الدراسي ${CURRENT_ACADEMIC_YEAR}`,
        welcome: 'مرحباً بك في مساحة الأستاذ',
        sub: 'وصول مباشر إلى دروس المنهاج المغربي، الجذاذات، الملخصات والفروض.',
        quickTitle: 'إجراءات سريعة',
        quick_lessons: 'تصفح الدروس والفيديو',
        quick_plan: 'جذاذة بيداغوجية',
        quick_summary: 'ملخص درس',
        quick_exam: 'توليد فرض',
        quick_quiz: 'كويز تفاعلي',
        stat_lessons: 'الدروس المتاحة محلياً',
        stat_lessons_sub: 'موزعة على الأسلاك الثلاثة',
        stat_saved: 'وثائق مكتبتك',
        stat_saved_sub: 'جذاذات، فروض وملخصات محفوظة',
        stat_year: 'المرجع المعتمد',
        stat_year_sub: 'مسلك عام ودولي BIOF',
        recent: 'أحدث الوثائق المحفوظة',
        emptyRecent: 'لم تحفظ أي وثيقة بعد. يمكنك حفظ الجذاذات والفروض والملخصات أثناء العمل.',
        openLibrary: 'فتح المكتبة',
        readyTitle: 'تحضير سريع لحصة اليوم',
        readySub: 'اختر درساً من المنهاج لتوليد عرضه التفاعلي أو جذاذته التربوية في لحظات.',
        startBtn: 'بدء التحضير',
      }
    : {
        kicker: `Année scolaire ${CURRENT_ACADEMIC_YEAR}`,
        welcome: 'Espace Enseignant',
        sub: 'Accès direct aux leçons du programme marocain, fiches pédagogiques, résumés et examens.',
        quickTitle: 'Actions rapides',
        quick_lessons: 'Leçons & Vidéos',
        quick_plan: 'Fiche pédagogique',
        quick_summary: 'Résumé de cours',
        quick_exam: 'Nouvel examen',
        quick_quiz: 'Quiz interactif',
        stat_lessons: 'Leçons intégrées',
        stat_lessons_sub: 'Réparties sur les 3 cycles',
        stat_saved: 'Documents enregistrés',
        stat_saved_sub: 'Fiches, examens et résumés',
        stat_year: 'Programme actif',
        stat_year_sub: 'Parcours général & BIOF',
        recent: 'Documents récents',
        emptyRecent: 'Aucun document enregistré pour le moment.',
        openLibrary: 'Ouvrir la bibliothèque',
        readyTitle: 'Préparation rapide du cours',
        readySub: 'Sélectionnez une leçon officielle pour lancer la vidéo interactive ou sa fiche.',
        startBtn: 'Commencer',
      };

  const quickActions = [
    { id: AppTab.LESSONS, label: labels.quick_lessons, icon: BookOpen, accent: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/25' },
    { id: AppTab.LESSON_PLANNER, label: labels.quick_plan, icon: ClipboardList, accent: 'text-amber-400 bg-amber-500/15 border-amber-500/25' },
    { id: AppTab.SUMMARY_GEN, label: labels.quick_summary, icon: FileText, accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/25' },
    { id: AppTab.EXAM_GEN, label: labels.quick_exam, icon: FilePlus, accent: 'text-sky-400 bg-sky-500/15 border-sky-500/25' },
    { id: AppTab.QUIZ, label: labels.quick_quiz, icon: Zap, accent: 'text-violet-400 bg-violet-500/15 border-violet-500/25' },
  ];

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <div
      className={`p-6 md:p-8 space-y-8 custom-scrollbar overflow-y-auto h-full bg-[#0b0f17] ${
        isRTL ? 'text-right' : 'text-left'
      }`}
    >
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-800/80">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-indigo-400 tabular-nums">{labels.kicker}</p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white">
              {labels.welcome}
            </h1>
            <p className="text-sm text-slate-400">{labels.sub}</p>
          </div>
          <button
            onClick={() => onNavigate?.(AppTab.LESSONS)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <BookOpen size={15} />
            <span>{labels.startBtn}</span>
          </button>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="surface-panel rounded-2xl p-6 flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-400">{labels.stat_lessons}</p>
              <p className="font-display text-3xl font-extrabold text-white tabular-nums">
                {totalLessons}
              </p>
              <p className="text-xs text-slate-500">{labels.stat_lessons_sub}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
              <BookOpen size={19} />
            </div>
          </div>

          <div className="surface-panel rounded-2xl p-6 flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-400">{labels.stat_saved}</p>
              <p className="font-display text-3xl font-extrabold text-white tabular-nums">
                {libraryItems.length}
              </p>
              <p className="text-xs text-slate-500">{labels.stat_saved_sub}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
              <Archive size={19} />
            </div>
          </div>

          <div className="surface-panel rounded-2xl p-6 flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-400">{labels.stat_year}</p>
              <p className="font-display text-2xl font-extrabold text-white tabular-nums">
                {CURRENT_ACADEMIC_YEAR}
              </p>
              <p className="text-xs text-slate-500">{labels.stat_year_sub}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <GraduationCap size={19} />
            </div>
          </div>
        </div>

        {/* Quick Actions Strip */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-slate-400">{labels.quickTitle}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {quickActions.map((action) => (
              <button
                key={action.id}
                onClick={() => onNavigate?.(action.id)}
                className="surface-panel hover:border-indigo-500/40 rounded-xl p-4 transition-colors flex items-center gap-3 text-start"
              >
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${action.accent}`}
                >
                  <action.icon size={17} />
                </div>
                <span className="text-xs font-bold text-slate-200 leading-snug">
                  {action.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Documents + Quick Start */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 surface-panel rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">{labels.recent}</h3>
              <button
                onClick={() => onNavigate?.(AppTab.LIBRARY)}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>{labels.openLibrary}</span>
                <ArrowIcon size={13} />
              </button>
            </div>

            {libraryItems.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm text-slate-400">{labels.emptyRecent}</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/70">
                {libraryItems.slice(0, 5).map((item: any, idx: number) => (
                  <button
                    key={item.id || idx}
                    onClick={() => onNavigate?.(AppTab.LIBRARY)}
                    className="w-full px-6 py-3.5 hover:bg-white/[0.02] transition-colors flex items-center justify-between gap-4 text-start"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-100 truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 truncate">
                        {item.level} · {item.subject}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 tabular-nums shrink-0">
                      <Clock size={12} />
                      <span>{item.date || ''}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 surface-panel rounded-2xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/15 border border-indigo-500/25 flex items-center justify-center text-indigo-400">
                <BookOpen size={20} />
              </div>
              <h3 className="font-display text-lg font-bold text-white leading-snug">
                {labels.readyTitle}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">{labels.readySub}</p>
            </div>
            <button
              onClick={() => onNavigate?.(AppTab.LESSONS)}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
            >
              <span>{labels.startBtn}</span>
              <ArrowIcon size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
