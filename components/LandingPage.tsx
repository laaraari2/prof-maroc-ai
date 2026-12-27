import React, { useMemo } from 'react';
import { Language, AppTab } from '../types';
import {
  CURRENT_ACADEMIC_YEAR,
  getTotalCurriculumLessonsCount,
} from '../data/moroccanCurriculum';
import {
  BookOpen,
  ClipboardList,
  FileSignature,
  Film,
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  Zap,
  Play,
} from 'lucide-react';
import { BUILT_IN_QUIZ_PRESETS } from '../data/builtInQuizzes';

interface LandingPageProps {
  onGetStarted: (tab?: AppTab) => void;
  lang: Language;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, lang }) => {
  const isRTL = lang === 'ar';
  const totalLessons = useMemo(() => getTotalCurriculumLessonsCount(), []);

  const copy = isRTL
    ? {
        kicker: `المنهاج الوطني المغربي · ${CURRENT_ACADEMIC_YEAR}`,
        heroTitle: 'بيئة عمل متكاملة للأستاذ المغربي لإعداد الدروس والجذاذات والفروض',
        heroSub:
          'جميع دروس الابتدائي والإعدادي والتأهيلي مدمجة محلياً للوصول الفوري دون بحث. حوّل أي درس إلى عرض تفاعلي كالفيديو، ملخص منظم، جذاذة رسمية، أو فرض جاهز للطباعة.',
        primaryCta: 'استعراض دروس المنهاج',
        secondaryCta: 'إعداد جذاذة جديدة',
        metrics: [
          { value: `${totalLessons}+`, label: 'درس مدمج محلياً' },
          { value: '3', label: 'أسلاك تعليمية كاملة' },
          { value: 'AR / BIOF', label: 'مسلك عربي ودولي' },
          { value: 'LaTeX', label: 'معادلات دقيقة للطباعة' },
        ],
        sectionTitle: 'أدوات عملية مرتبطة مباشرة بمقررات المنهاج',
        sectionSub: 'انتقل من اختيار الدرس إلى وثيقة بيداغوجية مكتملة في خطوة واحدة.',
        features: [
          {
            id: AppTab.LESSONS,
            icon: Film,
            title: 'دروس تفاعلية كالفيديو وملخصات مركزة',
            desc: 'شغّل أي درس على شكل مشاهد تعليمية متسلسلة بالصوت والصيغ العلمية ومحطات الفهم التفاعلية.',
            action: 'افتح مكتبة الدروس',
          },
          {
            id: AppTab.LESSON_PLANNER,
            icon: ClipboardList,
            title: 'جذاذات تربوية مطابقة للتوجيهات الرسمية',
            desc: 'توليد جذاذات كاملة بالأهداف والوسائل وسير الدرس المراحل والمدد الزمنية مع تصدير PDF.',
            action: 'أنشئ جذاذة الآن',
          },
          {
            id: AppTab.EXAM_GEN,
            icon: FileSignature,
            title: 'فروض محروسة وامتحانات موحدة',
            desc: 'بناء فروض متدرجة الصعوبة مع سلم التنقيط وعناصر الإجابة بدقة المعادلات الرياضية والفيزيائية.',
            action: 'صمم فرضاً جديداً',
          },
        ],
        pillarsTitle: 'مصممة لمتطلبات القسم والامتحانات في المغرب',
        pillars: [
          'دروس الأسدس الأول والثاني منظمة حسب المستوى والشعبة دون انتظار البحث.',
          'دعم كامل للمسلك الدولي (BIOF) بالمصطلحات العلمية الفرنسية المعتمدة.',
          'تنسيق طباعي احترافي (A4) للفروض والجذاذات مع حفظ تلقائي في المكتبة.',
          'اختبارات تفاعلية وتصحيح بصري لأوراق التلاميذ لتسريع التقويم التكويني.',
        ],
        footerRights: `© ${CURRENT_ACADEMIC_YEAR} منصة أستاذ المغرب — جميع الحقوق محفوظة`,
        footerAuthor: 'تصميم وتطوير: مصطفى لعرعري',
      }
    : {
        kicker: `Programme National Marocain · ${CURRENT_ACADEMIC_YEAR}`,
        heroTitle: 'L’espace de travail complet pour préparer cours, fiches et évaluations',
        heroSub:
          'Toutes les leçons du primaire, collège et lycée sont intégrées localement pour un accès instantané. Transformez chaque cours en vidéo interactive, résumé structuré, fiche pédagogique ou examen imprimable.',
        primaryCta: 'Explorer les leçons',
        secondaryCta: 'Créer une fiche',
        metrics: [
          { value: `${totalLessons}+`, label: 'Leçons intégrées' },
          { value: '3', label: 'Cycles complets' },
          { value: 'AR / BIOF', label: 'Parcours Arabe & BIOF' },
          { value: 'LaTeX', label: 'Équations prêtes à imprimer' },
        ],
        sectionTitle: 'Des outils connectés directement au programme officiel',
        sectionSub: 'Passez du choix de la leçon au document pédagogique final en une étape.',
        features: [
          {
            id: AppTab.LESSONS,
            icon: Film,
            title: 'Leçons vidéo interactives & résumés',
            desc: 'Diffusez chaque leçon sous forme de scènes animées avec narration vocale, formules et quiz intégré.',
            action: 'Ouvrir les leçons',
          },
          {
            id: AppTab.LESSON_PLANNER,
            icon: ClipboardList,
            title: 'Fiches pédagogiques officielles',
            desc: 'Générez des fiches complètes avec objectifs, supports, déroulement chronologique et export PDF.',
            action: 'Créer une fiche',
          },
          {
            id: AppTab.EXAM_GEN,
            icon: FileSignature,
            title: 'Contrôles continus et examens',
            desc: 'Construisez des sujets progressifs avec barème sur 20 et corrigé détaillé en LaTeX.',
            action: 'Créer un examen',
          },
        ],
        pillarsTitle: 'Conçue pour les exigences de la classe au Maroc',
        pillars: [
          'Leçons des semestres 1 et 2 classées par niveau et filière sans recherche préalable.',
          'Support complet du parcours international (BIOF) avec terminologie scientifique.',
          'Mise en page A4 prête pour l’impression des examens et fiches pédagogiques.',
          'Quiz interactifs et correction assistée pour accélérer l’évaluation formative.',
        ],
        footerRights: `© ${CURRENT_ACADEMIC_YEAR} Prof Maroc — Tous droits réservés`,
        footerAuthor: 'Conception et développement : Mustapha Laaraari',
      };

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <div
      className={`h-full overflow-y-auto custom-scrollbar bg-[#0b0f17] ${
        isRTL ? 'text-right' : 'text-left'
      }`}
    >
      {/* Hero Section */}
      <section className="editorial-grid-bg border-b border-slate-800/80 px-6 md:px-12 py-16 md:py-24">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="space-y-5 max-w-3xl">
            <p className="text-xs font-semibold text-indigo-400 tracking-wide">
              {copy.kicker}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-white leading-[1.2] tracking-tight">
              {copy.heroTitle}
            </h1>
            <p className="text-base md:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {copy.heroSub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onGetStarted(AppTab.LESSONS)}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <BookOpen size={17} />
              <span>{copy.primaryCta}</span>
            </button>
            <button
              onClick={() => onGetStarted(AppTab.QUIZ)}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 shadow-lg shadow-emerald-600/20"
            >
              <Zap size={17} />
              <span>{isRTL ? 'الاختبارات التفاعلية (الكويز)' : 'Quiz interactifs'}</span>
            </button>
            <button
              onClick={() => onGetStarted(AppTab.LESSON_PLANNER)}
              className="px-5 py-3 bg-[#111723] hover:bg-[#161e2e] text-slate-200 border border-slate-700/80 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>{copy.secondaryCta}</span>
              <ArrowIcon size={16} />
            </button>
          </div>

          {/* 4-column Key Metrics Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-slate-800/80">
            {copy.metrics.map((m, idx) => (
              <div
                key={idx}
                className="surface-panel rounded-xl px-5 py-4 space-y-1"
              >
                <div className="font-display text-2xl font-extrabold text-white tabular-nums">
                  {m.value}
                </div>
                <div className="text-xs font-medium text-slate-400">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ready-to-Use Interactive Quizzes Quick Access */}
      <section className="px-6 md:px-12 pt-12 pb-2">
        <div className="max-w-5xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-display text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
                <Zap size={20} className="text-emerald-400" />
                <span>{isRTL ? 'الكويزات التفاعلية الجاهزة' : 'Quiz interactifs prêts à lancer'}</span>
              </h2>
              <p className="text-xs md:text-sm text-slate-400">
                {isRTL
                  ? 'اضغط على أي كويز لفتحه مباشرة مع الأجوبة والشرح والطباعة.'
                  : 'Cliquez sur un quiz pour l’ouvrir directement avec corrigé et impression.'}
              </p>
            </div>
            <button
              onClick={() => onGetStarted(AppTab.QUIZ)}
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5"
            >
              <span>{isRTL ? 'فتح صفحة الكويز' : 'Ouvrir les quiz'}</span>
              <ArrowIcon size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BUILT_IN_QUIZ_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => onGetStarted(AppTab.QUIZ)}
                className={`surface-panel hover:border-emerald-500/50 rounded-2xl p-5 transition-colors flex flex-col justify-between gap-4 border border-emerald-500/20 ${
                  isRTL ? 'text-right' : 'text-left'
                }`}
              >
                <div className="space-y-2">
                  <span className="inline-block text-[11px] font-bold text-emerald-400">
                    {preset.subject} · {preset.questions.length} {isRTL ? 'سؤالاً' : 'questions'}
                  </span>
                  <h3 className="text-sm font-extrabold text-white leading-snug">
                    {isRTL ? preset.titleAr : preset.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <Play size={14} />
                  <span>{isRTL ? 'بدء الكويز' : 'Lancer le quiz'}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Core Workflows Grid */}
      <section className="px-6 md:px-12 py-16">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white">
              {copy.sectionTitle}
            </h2>
            <p className="text-sm md:text-base text-slate-400">
              {copy.sectionSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {copy.features.map((feat) => (
              <button
                key={feat.id}
                onClick={() => onGetStarted(feat.id)}
                className={`surface-panel hover:border-indigo-500/40 rounded-2xl p-6 transition-colors flex flex-col justify-between gap-6 ${
                  isRTL ? 'text-right' : 'text-left'
                }`}
              >
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/15 border border-indigo-500/25 flex items-center justify-center text-indigo-400">
                    <feat.icon size={20} />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white leading-snug">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-400">
                  <span>{feat.action}</span>
                  <ArrowIcon size={14} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Pillars */}
      <section className="px-6 md:px-12 py-14 border-t border-slate-800/80 bg-[#0e131d]/60">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
              <GraduationCap size={20} />
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white">
              {copy.pillarsTitle}
            </h2>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {copy.pillars.map((item, i) => (
              <div
                key={i}
                className="surface-panel rounded-xl p-4 flex items-start gap-3"
              >
                <Check size={16} className="text-emerald-400 shrink-0 mt-1" />
                <p className="text-sm text-slate-300 leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="px-6 md:px-12 py-8 border-t border-slate-800/80">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>{copy.footerRights}</span>
          <span>{copy.footerAuthor}</span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
