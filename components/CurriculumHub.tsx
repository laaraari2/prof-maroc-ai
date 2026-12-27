import React, { useState, useMemo } from 'react';
import { Language, AppTab } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  BookOpen,
  GraduationCap,
  Baby,
  FilePlus,
  FileText,
  Zap,
  ClipboardList,
  Library,
  Film,
} from 'lucide-react';
import {
  CURRICULUM_SECTIONS,
  CURRENT_ACADEMIC_YEAR,
  getSubjectsForLevel,
  getLessonGroups,
  getTotalCurriculumLessonsCount,
  CycleId,
} from '../data/moroccanCurriculum';

interface CurriculumHubProps {
  lang: Language;
  onAction: (tab: AppTab, data: any) => void;
  onStartVideoLesson?: (level: string, subject: string, lesson: string, isBiof?: boolean) => void;
}

const SECTION_ICONS: Record<CycleId, any> = {
  primary: Baby,
  middle: BookOpen,
  secondary: GraduationCap,
};

const CurriculumHub: React.FC<CurriculumHubProps> = ({ lang, onAction, onStartVideoLesson }) => {
  const isRTL = lang === 'ar';
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState<CycleId>('middle');
  const [selectedLevel, setSelectedLevel] = useState<string>('الثالثة إعدادي');
  const [isBiof, setIsBiof] = useState<boolean>(false);

  const currentSection = useMemo(
    () => CURRICULUM_SECTIONS.find((s) => s.id === selectedSectionId) || CURRICULUM_SECTIONS[1],
    [selectedSectionId]
  );

  const totalLessons = useMemo(() => getTotalCurriculumLessonsCount(), []);

  const filteredContent = useMemo(() => {
    const subjects = getSubjectsForLevel(selectedLevel);
    return subjects
      .map((sub) => {
        const groups = getLessonGroups(selectedLevel, sub.name, isBiof || Boolean(sub.defaultBiof));
        const allLessons = groups.flatMap((g) => g.lessons);
        const matchingLessons = !searchTerm
          ? allLessons
          : allLessons.filter(
              (l) =>
                l.toLowerCase().includes(searchTerm.toLowerCase()) ||
                sub.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        return {
          ...sub,
          groups,
          lessons: matchingLessons,
        };
      })
      .filter((sub) => sub.lessons.length > 0);
  }, [selectedLevel, searchTerm, isBiof]);

  return (
    <div className={`h-full bg-[#0b0f17] flex flex-col overflow-hidden ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <header className="px-6 md:px-10 py-6 md:py-8 border-b border-slate-800/80 bg-[#0e131d]/70">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-indigo-400 text-xs font-semibold tabular-nums">
                <Library size={14} />
                <span>{isRTL ? `المنهاج الوطني ${CURRENT_ACADEMIC_YEAR}` : `Curriculum National ${CURRENT_ACADEMIC_YEAR}`}</span>
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white leading-tight">
                {isRTL ? 'موسوعة المنهاج الوطني' : 'Encyclopédie du Curriculum'}
              </h2>
              <p className="text-slate-400 text-sm">
                {isRTL
                  ? `جميع الدروس (${totalLessons}+) مخزنة محلياً للوصول الفوري: فيديو تفاعلي، ملخص، جذاذة، وفرض.`
                  : `${totalLessons}+ leçons stockées localement pour un accès instantané : vidéo, résumé, fiche et examen.`}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <div className="flex bg-[#161e2e] border border-slate-700/70 p-1 rounded-xl shrink-0">
                <button
                  onClick={() => setIsBiof(false)}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${!isBiof ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  عربي
                </button>
                <button
                  onClick={() => setIsBiof(true)}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${isBiof ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  BIOF
                </button>
              </div>
              <div className="relative w-full sm:w-80">
                <input
                  type="text"
                  placeholder={isRTL ? 'ابحث عن درس (مثال: سورة الحشر، طاليس)...' : 'Rechercher une leçon...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-[#111723] border border-slate-700/70 rounded-xl py-2.5 pr-10 pl-4 text-white text-sm font-medium outline-none focus:border-indigo-500 transition-colors"
                />
                <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {CURRICULUM_SECTIONS.map((s) => {
              const IconComp = SECTION_ICONS[s.id];
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    setSelectedSectionId(s.id);
                    setSelectedLevel(s.levels[0]);
                  }}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-bold text-xs transition-colors border whitespace-nowrap ${
                    selectedSectionId === s.id
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-[#111723] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <IconComp size={16} />
                  <span>{isRTL ? s.name : s.nameFr}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <nav className="bg-[#0e131d]/40 border-b border-slate-800/80 py-3 px-6 md:px-10 overflow-x-auto no-scrollbar">
        <div className="max-w-6xl mx-auto flex gap-2">
          {currentSection.levels.map((l) => (
            <button
              key={l}
              onClick={() => setSelectedLevel(l)}
              className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors border ${
                selectedLevel === l
                  ? 'bg-indigo-600/15 text-indigo-300 border-indigo-500/40'
                  : 'text-slate-400 border-transparent hover:bg-white/[0.04] hover:text-slate-200'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar pb-24">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredContent.map((sub, idx) => (
              <motion.div
                key={`${selectedSectionId}-${selectedLevel}-${sub.name}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, delay: idx * 0.02 }}
                className="surface-panel p-6 rounded-2xl hover:border-slate-700 transition-colors"
              >
                <div className="flex justify-between items-center mb-5 pb-4 border-b border-slate-800/80">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${sub.color} text-white flex items-center justify-center text-base`}>
                      <i className={`fa-solid ${sub.icon}`}></i>
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-white">{isRTL ? sub.name : sub.nameFr}</h3>
                      <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                        {selectedLevel} · {sub.lessons.length} {isRTL ? 'درس' : 'leçons'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => onAction(AppTab.EXAM_GEN, { level: selectedLevel, subject: sub.name, isBiof: isBiof || Boolean(sub.defaultBiof) })}
                    className="px-3.5 py-2 rounded-lg bg-[#161e2e] border border-slate-700/70 text-slate-200 flex items-center gap-1.5 hover:bg-indigo-600 hover:border-indigo-500 hover:text-white transition-colors text-xs font-semibold whitespace-nowrap"
                    title={isRTL ? 'إنشاء فرض' : 'Créer un examen'}
                  >
                    <FilePlus size={14} />
                    <span>{isRTL ? 'فرض' : 'Examen'}</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {sub.lessons.map((lesson, lIdx) => {
                    const biofActive = isBiof || Boolean(sub.defaultBiof);
                    return (
                      <div
                        key={lIdx}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-[#0b0f17]/70 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-colors gap-3"
                      >
                        <span className="font-semibold text-slate-200 text-xs md:text-sm leading-relaxed flex-1">
                          {lesson}
                        </span>
                        <div className="flex flex-wrap gap-1.5 shrink-0">
                          {onStartVideoLesson && (
                            <button
                              onClick={() => onStartVideoLesson(selectedLevel, sub.name, lesson, biofActive)}
                              className="px-2.5 py-1.5 bg-indigo-600/20 text-indigo-300 rounded-lg text-[11px] font-bold hover:bg-indigo-600 hover:text-white transition-colors flex items-center gap-1 whitespace-nowrap"
                            >
                              <Film size={12} /> {isRTL ? 'فيديو' : 'Vidéo'}
                            </button>
                          )}
                          <button
                            onClick={() => onAction(AppTab.SUMMARY_GEN, { level: selectedLevel, subject: sub.name, lesson, isBiof: biofActive })}
                            className="px-2.5 py-1.5 bg-emerald-600/15 text-emerald-400 rounded-lg text-[11px] font-bold hover:bg-emerald-600 hover:text-white transition-colors flex items-center gap-1 whitespace-nowrap"
                          >
                            <FileText size={12} /> {isRTL ? 'تلخيص' : 'Résumé'}
                          </button>
                          <button
                            onClick={() => onAction(AppTab.LESSON_PLANNER, { level: selectedLevel, subject: sub.name, lesson })}
                            className="px-2.5 py-1.5 bg-amber-500/15 text-amber-400 rounded-lg text-[11px] font-bold hover:bg-amber-500 hover:text-slate-950 transition-colors flex items-center gap-1 whitespace-nowrap"
                          >
                            <ClipboardList size={12} /> {isRTL ? 'جذاذة' : 'Fiche'}
                          </button>
                          <button
                            onClick={() => onAction(AppTab.QUIZ, { level: selectedLevel, subject: sub.name, lesson })}
                            className="px-2.5 py-1.5 bg-slate-800 text-slate-200 rounded-lg text-[11px] font-bold hover:bg-slate-700 transition-colors flex items-center gap-1 whitespace-nowrap"
                          >
                            <Zap size={12} /> {isRTL ? 'كويز' : 'Quiz'}
                          </button>
                          <button
                            onClick={() => onAction(AppTab.EXAM_GEN, { level: selectedLevel, subject: sub.name, lesson, isBiof: biofActive })}
                            className="px-2.5 py-1.5 bg-indigo-500/15 text-indigo-300 rounded-lg text-[11px] font-bold hover:bg-indigo-600 hover:text-white transition-colors flex items-center gap-1 whitespace-nowrap"
                          >
                            <FilePlus size={12} /> {isRTL ? 'تمارين' : 'Exercices'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredContent.length === 0 && (
            <div className="col-span-full py-20 text-center space-y-4 border border-dashed border-slate-800 rounded-2xl">
              <BookOpen size={64} className="mx-auto text-slate-700" />
              <p className="text-xl font-black text-slate-400">
                {isRTL ? 'لا توجد نتائج مطابقة لبحثك في هذا المستوى.' : 'Aucun résultat trouvé.'}
              </p>
            </div>
          )}
        </div>
      </main>

      <footer className="p-4 bg-indigo-600/5 border-t border-white/5 text-center backdrop-blur-md">
        <p className="text-xs font-black text-slate-400">
          {isRTL
            ? `إجمالي الدروس المتوفرة فورياً في قاعدة البيانات: ${totalLessons} درس رسمي | الموسم الدراسي ${CURRENT_ACADEMIC_YEAR}`
            : `Total des leçons disponibles instantanément : ${totalLessons} | Année scolaire ${CURRENT_ACADEMIC_YEAR}`}
        </p>
      </footer>
    </div>
  );
};

export default CurriculumHub;
