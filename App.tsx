import React, { useState, useEffect, Suspense, lazy } from 'react';
import Sidebar from './components/Sidebar';
import LandingPage from './components/LandingPage';
import TeacherProfileModal from './components/TeacherProfileModal';
import AuthModal from './components/AuthModal';
import { getTeacherProfile, TeacherProfile } from './services/teacherProfile';
import { AppTab, AIModel, Language } from './types';
import { CURRENT_ACADEMIC_YEAR } from './data/moroccanCurriculum';
import { motion } from 'motion/react';
import {
  User,
  LogOut,
  ShieldCheck,
  Globe,
  GraduationCap,
  Settings,
} from 'lucide-react';

const ChatInterface = lazy(() => import('./components/ChatInterface'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
const ExamGenerator = lazy(() => import('./components/ExamGenerator'));
const TeacherDashboard = lazy(() => import('./components/TeacherDashboard'));
const ModelHub = lazy(() => import('./components/ModelHub'));
const InvestorRoadmap = lazy(() => import('./components/InvestorRoadmap'));
const CorrectionModule = lazy(() => import('./components/CorrectionModule'));
const LessonPlanner = lazy(() => import('./components/LessonPlanner'));
const LessonsExplorer = lazy(() => import('./components/LessonsExplorer'));
const ParentConnect = lazy(() => import('./components/ParentConnect'));
const ResourceLibrary = lazy(() => import('./components/ResourceLibrary'));
const AppManual = lazy(() => import('./components/AppManual'));
const MarketingHub = lazy(() => import('./components/MarketingHub'));
const DualScanner = lazy(() => import('./components/DualScanner'));
const QuizModule = lazy(() => import('./components/QuizModule'));
const SummaryGenerator = lazy(() => import('./components/SummaryGenerator'));
const CurriculumHub = lazy(() => import('./components/CurriculumHub'));
const InteractiveLessonPlayer = lazy(() => import('./components/InteractiveLessonPlayer'));

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab | 'INVESTOR'>(AppTab.LANDING);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<string>('teacher');
  const [selectedModel, setSelectedModel] = useState<AIModel | undefined>();
  const [lang, setLang] = useState<Language>('ar');
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile>(() => getTeacherProfile());
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const [initialLesson, setInitialLesson] = useState<{ level: string; subject: string; lesson: string } | null>(null);
  const [initialSummary, setInitialSummary] = useState<{ level: string; subject: string; lesson: string; isBiof?: boolean } | null>(null);
  const [initialQuiz, setInitialQuiz] = useState<{ level: string; subject: string; lesson: string } | null>(null);
  const [initialExam, setInitialExam] = useState<{ level: string; subject: string; lesson?: string; isBiof?: boolean } | null>(null);
  const [videoLesson, setVideoLesson] = useState<{ level: string; subject: string; lesson: string; isBiof?: boolean } | null>(null);

  useEffect(() => {
    const savedLogin = localStorage.getItem('isLoggedIn');
    const token = localStorage.getItem('prof_maroc_token');
    if (savedLogin === 'true' || token) {
      setIsLoggedIn(true);
    }
    if (token) {
      fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.profile) {
            setTeacherProfile(data.profile);
          }
          if (data?.user?.role) {
            setUserRole(data.user.role);
          } else if (data === null) {
            localStorage.removeItem('prof_maroc_token');
          }
        })
        .catch(() => {});
    }
    const savedLang = localStorage.getItem('appLang') as Language;
    if (savedLang) setLang(savedLang);
  }, []);

  const toggleLang = () => {
    const newLang = lang === 'ar' ? 'fr' : 'ar';
    setLang(newLang);
    localStorage.setItem('appLang', newLang);
  };

  const handleLogin = () => {
    setShowAuthModal(true);
  };

  const handleAuthSuccess = (data: { user?: { role?: string }; profile: TeacherProfile }) => {
    setIsLoggedIn(true);
    if (data.user?.role) setUserRole(data.user.role);
    if (data.profile) setTeacherProfile(data.profile);
    setActiveTab(AppTab.DASHBOARD);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole('teacher');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('prof_maroc_token');
    setActiveTab(AppTab.LANDING);
  };

  const handleSelectLessonFromExplorer = (level: string, subject: string, lesson: string) => {
    setInitialLesson({ level, subject, lesson });
    setActiveTab(AppTab.LESSON_PLANNER);
  };

  const handleStartQuizFromExplorer = (level: string, subject: string, lesson: string) => {
    setInitialQuiz({ level, subject, lesson });
    setActiveTab(AppTab.QUIZ);
  };

  const handleStartVideoLesson = (level: string, subject: string, lesson: string, isBiof?: boolean) => {
    setVideoLesson({ level, subject, lesson, isBiof });
  };

  const handleStartExamFromExplorer = (level: string, subject: string, lesson: string, isBiof?: boolean) => {
    setInitialExam({ level, subject, lesson, isBiof });
    setActiveTab(AppTab.EXAM_GEN);
  };

  const handleCurriculumAction = (tab: AppTab, data: any) => {
    if (tab === AppTab.LESSON_PLANNER) setInitialLesson(data);
    if (tab === AppTab.SUMMARY_GEN) setInitialSummary(data);
    if (tab === AppTab.QUIZ) setInitialQuiz(data);
    if (tab === AppTab.EXAM_GEN) setInitialExam(data);
    setActiveTab(tab);
  };

  const getTabTitle = () => {
    if (activeTab === 'INVESTOR') return lang === 'ar' ? 'خطة الاستثمار' : "Plan d'Investissement";
    switch (activeTab) {
      case AppTab.LANDING: return lang === 'ar' ? 'الرئيسية' : 'Accueil';
      case AppTab.DASHBOARD: return lang === 'ar' ? 'لوحة قيادة المدرس' : 'Tableau de Bord Professeur';
      case AppTab.LESSONS: return lang === 'ar' ? 'دروس المنهاج التفاعلية' : 'Leçons Interactives';
      case AppTab.LESSON_PLANNER: return lang === 'ar' ? 'الجذاذات البيداغوجية' : 'Fiches Pédagogiques';
      case AppTab.EXAM_GEN: return lang === 'ar' ? 'توليد الفروض والامتحانات' : "Générateur d'Examens";
      case AppTab.SUMMARY_GEN: return lang === 'ar' ? 'ملخصات الدروس' : 'Résumés de Leçons';
      case AppTab.CURRICULUM_HUB: return lang === 'ar' ? 'موسوعة المناهج الوطنية' : 'Curriculum National';
      case AppTab.QUIZ: return lang === 'ar' ? 'الاختبارات التفاعلية' : 'Quiz & Évaluations';
      case AppTab.CORRECTION: return lang === 'ar' ? 'التصحيح البصري' : 'Correction Automatique';
      case AppTab.LIBRARY: return lang === 'ar' ? 'المكتبة والوثائق المحفوظة' : 'Bibliothèque Numérique';
      case AppTab.APP_MANUAL: return lang === 'ar' ? 'دليل الاستخدام' : "Guide d'Utilisation";
      case AppTab.MARKETING: return lang === 'ar' ? 'التسويق والشراكات' : 'Marketing & Partenariats';
      case AppTab.SCANNER: return lang === 'ar' ? 'الماسح الضوئي المزدوج' : 'Scanner Double';
      case AppTab.CHAT: return lang === 'ar' ? 'المساعد الذكي' : 'Assistant IA';
      case AppTab.MODEL_HUB: return lang === 'ar' ? 'مركز الخبرات التربوية' : 'Centre des Experts IA';
      case AppTab.PARENT_CONNECT: return lang === 'ar' ? 'تواصل الأولياء' : 'Suivi Parents';
      case AppTab.ADMIN: return lang === 'ar' ? 'لوحة الإدارة' : 'Administration';
      default: return lang === 'ar' ? 'أستاذ المغرب' : 'Prof Maroc';
    }
  };

  const renderContent = () => {
    const content = (() => {
      if (activeTab === 'INVESTOR') return <InvestorRoadmap />;
      switch (activeTab) {
        case AppTab.LANDING:
          return <LandingPage onGetStarted={(tab) => setActiveTab(tab || AppTab.LESSONS)} lang={lang} />;
        case AppTab.DASHBOARD:
          return <TeacherDashboard lang={lang} onNavigate={(tab) => setActiveTab(tab)} />;
        case AppTab.MARKETING:
          return <MarketingHub lang={lang} />;
        case AppTab.SCANNER:
          return <DualScanner lang={lang} />;
        case AppTab.MODEL_HUB:
          return (
            <ModelHub
              onSelectModel={(m) => {
                setSelectedModel(m);
                setActiveTab(AppTab.CHAT);
              }}
              activeModelId={selectedModel?.id}
              lang={lang}
            />
          );
        case AppTab.EXAM_GEN:
          return <ExamGenerator lang={lang} initialData={initialExam} />;
        case AppTab.SUMMARY_GEN:
          return (
            <SummaryGenerator
              lang={lang}
              initialData={initialSummary}
              onStartVideoLesson={handleStartVideoLesson}
            />
          );
        case AppTab.CURRICULUM_HUB:
          return (
            <CurriculumHub
              lang={lang}
              onAction={handleCurriculumAction}
              onStartVideoLesson={handleStartVideoLesson}
            />
          );
        case AppTab.QUIZ:
          return <QuizModule lang={lang} initialData={initialQuiz} />;
        case AppTab.CORRECTION:
          return <CorrectionModule lang={lang} />;
        case AppTab.LESSONS:
          return (
            <LessonsExplorer
              lang={lang}
              onSelectLesson={handleSelectLessonFromExplorer}
              onStartQuiz={handleStartQuizFromExplorer}
              onStartVideoLesson={handleStartVideoLesson}
              onStartExam={handleStartExamFromExplorer}
            />
          );
        case AppTab.LESSON_PLANNER:
          return (
            <LessonPlanner
              lang={lang}
              initialData={initialLesson}
              onStartVideoLesson={handleStartVideoLesson}
              onStartSummary={(level, subject, lesson) => {
                setInitialSummary({ level, subject, lesson });
                setActiveTab(AppTab.SUMMARY_GEN);
              }}
            />
          );
        case AppTab.PARENT_CONNECT:
          return <ParentConnect lang={lang} />;
        case AppTab.LIBRARY:
          return <ResourceLibrary lang={lang} />;
        case AppTab.APP_MANUAL:
          return <AppManual lang={lang} />;
        case AppTab.CHAT:
          return <ChatInterface activeModel={selectedModel} lang={lang} />;
        case AppTab.ADMIN:
          return <AdminDashboard lang={lang} />;
        default:
          return <LandingPage onGetStarted={(tab) => setActiveTab(tab || AppTab.LESSONS)} lang={lang} />;
      }
    })();

    return (
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="h-full w-full"
      >
        {content}
      </motion.div>
    );
  };

  return (
    <div
      className={`flex h-screen w-screen overflow-hidden print:block print:h-auto print:w-full print:overflow-visible bg-[#0b0f17] print:bg-white text-slate-100 print:text-black ${lang === 'ar' ? 'font-arabic' : ''}`}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isLoggedIn={isLoggedIn} userRole={userRole} lang={lang} />
      <main className="flex-1 flex flex-col relative bg-[#0b0f17] print:bg-white overflow-hidden print:overflow-visible print:block">
        <header className="h-16 border-b border-slate-800/80 flex items-center justify-between gap-6 px-6 md:px-8 bg-[#0e131d]/90 backdrop-blur-md z-40 no-print shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="font-display text-sm md:text-base font-bold text-white truncate">
              {getTabTitle()}
            </h2>
            <span className="hidden sm:inline text-slate-700" aria-hidden="true">·</span>
            <span className="hidden sm:inline text-xs font-medium text-slate-400 tabular-nums whitespace-nowrap shrink-0">
              {lang === 'ar'
                ? `المنهاج الوطني ${CURRENT_ACADEMIC_YEAR}`
                : `Curriculum ${CURRENT_ACADEMIC_YEAR}`}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={toggleLang}
              className="px-3.5 py-2 bg-[#161e2e] hover:bg-slate-800 border border-slate-700/70 rounded-lg text-xs font-semibold text-slate-200 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Globe size={14} className="text-indigo-400" />
              <span>{lang === 'ar' ? 'FR' : 'العربية'}</span>
            </button>

            {!isLoggedIn ? (
              <button
                onClick={handleLogin}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <User size={14} />
                <span>{lang === 'ar' ? 'دخول الأساتذة' : 'Espace Professeur'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setShowProfileModal(true)}
                  title={lang === 'ar' ? 'إعدادات ملف الأستاذ' : 'Profil enseignant'}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#161e2e] hover:bg-slate-800 border border-slate-700/70 text-xs font-semibold text-slate-200 whitespace-nowrap transition-colors"
                >
                  <ShieldCheck size={15} className="text-emerald-400 shrink-0" />
                  <span className="hidden md:inline">{teacherProfile.teacherName}</span>
                  <Settings size={13} className="text-slate-400 shrink-0" />
                </button>
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300">
                  <GraduationCap size={17} />
                </div>
                <button
                  onClick={handleLogout}
                  title={lang === 'ar' ? 'تسجيل الخروج' : 'Déconnexion'}
                  className="p-2 text-slate-400 hover:text-rose-400 bg-[#161e2e] hover:bg-slate-800 border border-slate-700/70 rounded-lg transition-colors shrink-0"
                >
                  <LogOut size={15} />
                </button>
              </div>
            )}
          </div>
        </header>
        <div className="flex-1 overflow-hidden print:overflow-visible relative">
          <Suspense
            fallback={
              <div className="h-full w-full flex items-center justify-center text-slate-400 text-sm font-semibold">
                {lang === 'ar' ? 'جاري التحميل...' : 'Chargement...'}
              </div>
            }
          >
            {renderContent()}
          </Suspense>
        </div>
      </main>

      {showProfileModal && (
        <TeacherProfileModal
          lang={lang}
          initialProfile={teacherProfile}
          onSave={(updated) => setTeacherProfile(updated)}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {showAuthModal && (
        <AuthModal
          lang={lang}
          onSuccess={handleAuthSuccess}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {videoLesson && (
        <Suspense fallback={null}>
          <InteractiveLessonPlayer
            level={videoLesson.level}
            subject={videoLesson.subject}
            lessonTitle={videoLesson.lesson}
            isInternational={videoLesson.isBiof}
            lang={lang}
            onClose={() => setVideoLesson(null)}
            onOpenSummary={() => {
              setInitialSummary({
                level: videoLesson.level,
                subject: videoLesson.subject,
                lesson: videoLesson.lesson,
                isBiof: videoLesson.isBiof,
              });
              setVideoLesson(null);
              setActiveTab(AppTab.SUMMARY_GEN);
            }}
            onOpenPlanner={() => {
              setInitialLesson({
                level: videoLesson.level,
                subject: videoLesson.subject,
                lesson: videoLesson.lesson,
              });
              setVideoLesson(null);
              setActiveTab(AppTab.LESSON_PLANNER);
            }}
          />
        </Suspense>
      )}
    </div>
  );
};

export default App;
