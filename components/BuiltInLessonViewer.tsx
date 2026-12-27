import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import {
  ArrowRight,
  ArrowLeft,
  Printer,
  BookOpen,
  PenTool,
  Eye,
  EyeOff,
  CheckCircle2,
  Lightbulb,
} from 'lucide-react';
import { BuiltInLessonPack } from '../data/builtInLessons';
import { Language } from '../types';

interface BuiltInLessonViewerProps {
  pack: BuiltInLessonPack;
  lang: Language;
  onClose: () => void;
}

const katexPlugins: any[] = [[rehypeKatex, { output: 'html', strict: false }]];

const DroiteCoordinateDiagram: React.FC = () => {
  // Coordinate system mapping: x in [-4, 4], y in [-3, 3.5]
  const width = 460;
  const height = 270;
  const originX = 230;
  const originY = 148;
  const unit = 38;

  const px = (x: number) => originX + x * unit;
  const py = (y: number) => originY - y * unit;

  return (
    <div className="bg-white rounded-2xl border border-slate-300 p-4 text-black print-section">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs font-bold text-slate-700">
        <span>Illustration : Repère orthonormé (O, i⃗, j⃗) — pente et vecteur directeur</span>
        <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded border border-slate-300">
          (D) : y = ½x + 1 &nbsp;|&nbsp; (D&apos;) : y = ½x − 1
        </span>
      </div>
      <div className="flex justify-center overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-[460px] h-auto"
          role="img"
          aria-label="Représentation graphique de deux droites parallèles dans un repère orthonormé"
        >
          <defs>
            <marker id="axisArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a" />
            </marker>
            <marker id="vecArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
            </marker>
          </defs>

          {/* Grid lines */}
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((x) => (
            <line
              key={`gx-${x}`}
              x1={px(x)}
              y1={py(-3)}
              x2={px(x)}
              y2={py(3)}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          ))}
          {[-3, -2, -1, 0, 1, 2, 3].map((y) => (
            <line
              key={`gy-${y}`}
              x1={px(-4.5)}
              y1={py(y)}
              x2={px(4.5)}
              y2={py(y)}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          ))}

          {/* Axes */}
          <line
            x1={px(-4.6)}
            y1={py(0)}
            x2={px(4.7)}
            y2={py(0)}
            stroke="#0f172a"
            strokeWidth="1.8"
            markerEnd="url(#axisArrow)"
          />
          <line
            x1={px(0)}
            y1={py(-3.1)}
            x2={px(0)}
            y2={py(3.2)}
            stroke="#0f172a"
            strokeWidth="1.8"
            markerEnd="url(#axisArrow)"
          />

          {/* Unit vectors i and j */}
          <line x1={px(0)} y1={py(0)} x2={px(1)} y2={py(0)} stroke="#4f46e5" strokeWidth="2.4" />
          <line x1={px(0)} y1={py(0)} x2={px(0)} y2={py(1)} stroke="#4f46e5" strokeWidth="2.4" />
          <text x={px(0.45)} y={py(-0.38)} fontSize="11" fontWeight="bold" fill="#4f46e5">i⃗</text>
          <text x={px(-0.38)} y={py(0.55)} fontSize="11" fontWeight="bold" fill="#4f46e5">j⃗</text>
          <text x={px(-0.36)} y={py(-0.36)} fontSize="11" fontWeight="bold" fill="#0f172a">O</text>
          <text x={px(4.55)} y={py(-0.35)} fontSize="11" fontWeight="bold" fill="#0f172a">x</text>
          <text x={px(0.2)} y={py(3.05)} fontSize="11" fontWeight="bold" fill="#0f172a">y</text>

          {/* Line (D): y = 0.5x + 1 */}
          <line x1={px(-4.4)} y1={py(-1.2)} x2={px(4.4)} y2={py(3.2)} stroke="#2563eb" strokeWidth="2.4" />
          <text x={px(3.15)} y={py(2.85)} fontSize="12" fontWeight="bold" fill="#1d4ed8">(D)</text>

          {/* Parallel Line (D'): y = 0.5x - 1 */}
          <line
            x1={px(-4.4)}
            y1={py(-3.2)}
            x2={px(4.4)}
            y2={py(1.2)}
            stroke="#d97706"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <text x={px(2.9)} y={py(0.15)} fontSize="12" fontWeight="bold" fill="#b45309">(D&apos;) ∥ (D)</text>

          {/* Slope triangle between P(0,1) and B(2,2) */}
          <line x1={px(0)} y1={py(1)} x2={px(2)} y2={py(1)} stroke="#059669" strokeWidth="1.6" strokeDasharray="4 3" />
          <line x1={px(2)} y1={py(1)} x2={px(2)} y2={py(2)} stroke="#059669" strokeWidth="1.6" strokeDasharray="4 3" />
          <line x1={px(0)} y1={py(1)} x2={px(1.9)} y2={py(1.95)} stroke="#059669" strokeWidth="2.4" markerEnd="url(#vecArrow)" />
          <text x={px(0.7)} y={py(0.66)} fontSize="10.5" fontWeight="bold" fill="#047857">Δx = 2</text>
          <text x={px(2.12)} y={py(1.42)} fontSize="10.5" fontWeight="bold" fill="#047857">Δy = 1</text>
          <text x={px(0.42)} y={py(1.88)} fontSize="11" fontWeight="bold" fill="#047857">u⃗(2 ; 1)</text>

          {/* Key Points */}
          <circle cx={px(-2)} cy={py(0)} r="4" fill="#dc2626" />
          <text x={px(-2.75)} y={py(0.28)} fontSize="10.5" fontWeight="bold" fill="#991b1b">A(-2;0)</text>

          <circle cx={px(0)} cy={py(1)} r="4" fill="#dc2626" />
          <text x={px(-1.32)} y={py(1.22)} fontSize="10.5" fontWeight="bold" fill="#991b1b">P(0;1)</text>

          <circle cx={px(2)} cy={py(2)} r="4" fill="#dc2626" />
          <text x={px(1.55)} y={py(2.3)} fontSize="10.5" fontWeight="bold" fill="#991b1b">B(2;2)</text>
        </svg>
      </div>
      <p className="text-[11px] text-slate-600 mt-1 text-center">
        Pente de (D) : <strong>m = Δy / Δx = 1/2</strong> — Ordonnée à l&apos;origine : <strong>p = 1</strong> — Équation cartésienne : <strong>x − 2y + 2 = 0</strong>.
      </p>
    </div>
  );
};

const BuiltInLessonViewer: React.FC<BuiltInLessonViewerProps> = ({ pack, lang, onClose }) => {
  const isRTL = lang === 'ar';
  const [activeTab, setActiveTab] = useState<'ALL' | 'COURSE' | 'EXERCISES'>('ALL');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const allRevealed = pack.exercises.every((ex) => Boolean(revealedIds[ex.id]));

  const toggleExercise = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAllSolutions = () => {
    if (allRevealed) {
      setRevealedIds({});
    } else {
      const next: Record<string, boolean> = {};
      pack.exercises.forEach((ex) => {
        next[ex.id] = true;
      });
      setRevealedIds(next);
    }
  };

  const handlePrint = () => {
    const prev = { ...revealedIds };
    const allOpen: Record<string, boolean> = {};
    pack.exercises.forEach((ex) => {
      allOpen[ex.id] = true;
    });
    setRevealedIds(allOpen);
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
        setTimeout(() => setRevealedIds(prev), 1200);
      }, 120);
    });
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Toolbar */}
      <div className="no-print surface-panel p-4 rounded-2xl border border-indigo-500/30 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl bg-[#161e2e] hover:bg-slate-800 border border-slate-700/70 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            {isRTL ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}
            <span>{isRTL ? 'رجوع' : 'Retour'}</span>
          </button>
          <div>
            <p className="text-[11px] font-bold text-emerald-400">{pack.badge} · {pack.semester}</p>
            <h3 className="font-display font-extrabold text-white text-base md:text-lg">
              {pack.titleFr} — <span className="text-indigo-300">{pack.titleAr}</span>
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-[#0b0f17] border border-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${activeTab === 'ALL' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              {isRTL ? 'الدرس + التمارين' : 'Tout'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('COURSE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${activeTab === 'COURSE' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              {isRTL ? 'الشرح فقط' : 'Cours'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('EXERCISES')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${activeTab === 'EXERCISES' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              {isRTL ? 'التمارين' : 'Exercices'}
            </button>
          </div>

          <button
            type="button"
            onClick={toggleAllSolutions}
            className="px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/35 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            {allRevealed ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>{allRevealed ? (isRTL ? 'إخفاء الحلول' : 'Masquer corrigés') : (isRTL ? 'عرض جميع الحلول' : 'Tous les corrigés')}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Printer size={14} />
            <span>{isRTL ? 'طباعة الدرس + التمارين' : 'Imprimer'}</span>
          </button>
        </div>
      </div>

      {/* Printable Document Area */}
      <div className="print-paper bg-white text-black rounded-2xl p-6 md:p-10 shadow-2xl border border-slate-300 space-y-8" dir="ltr">
        {/* Official Header */}
        <div className="border-2 border-black p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-700">
              {pack.badge} · Programme Marocain ({pack.semester})
            </p>
            <h1 className="text-2xl font-black text-black mt-0.5">
              Cours & Exercices : {pack.titleFr}
            </h1>
            <p className="text-sm font-bold text-slate-700 mt-0.5" dir="rtl">
              {pack.titleAr} — شرح مبسط مع تمارين متدرجة محلولة
            </p>
          </div>
          <div className="text-[11px] font-bold text-right shrink-0 border-l-0 sm:border-l border-slate-300 sm:pl-4 space-y-0.5">
            <p>{pack.sections.length} axes essentiels</p>
            <p>{pack.exercises.length} exercices corrigés</p>
            <p className="text-slate-600">Prof Maroc AI</p>
          </div>
        </div>

        {/* Course Explanation Sections */}
        {(activeTab === 'ALL' || activeTab === 'COURSE') && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 border-b-2 border-black pb-2">
              <BookOpen size={18} className="text-indigo-700" />
              <h2 className="text-lg font-black uppercase tracking-tight">
                I. Résumé complet du cours (شرح الدرس)
              </h2>
            </div>

            {pack.sections.map((section) => (
              <section key={section.id} className="print-section border border-slate-300 rounded-xl p-5 space-y-3 bg-slate-50/50">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 pb-2">
                  <h3 className="text-base font-extrabold text-black flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-black text-white flex items-center justify-center text-xs font-black shrink-0">
                      {section.number}
                    </span>
                    <span>{section.titleFr}</span>
                  </h3>
                  <span className="text-xs font-bold text-slate-700" dir="rtl">
                    {section.titleAr}
                  </span>
                </div>

                <div className="text-[14px] leading-[1.8] text-slate-900 lesson-markdown">
                  <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                    {section.contentFr}
                  </ReactMarkdown>
                </div>

                {section.formulaBox && (
                  <div className="bg-indigo-50 border border-indigo-300 rounded-lg px-4 py-2 text-center text-sm font-bold text-slate-950 overflow-x-auto">
                    <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                      {section.formulaBox}
                    </ReactMarkdown>
                  </div>
                )}

                <div
                  dir="rtl"
                  className="bg-amber-50 border border-amber-300 rounded-lg px-4 py-2.5 text-[13px] font-semibold text-amber-950 flex items-start gap-2"
                >
                  <Lightbulb size={16} className="text-amber-600 shrink-0 mt-0.5" />
                  <span>{section.noteAr}</span>
                </div>
              </section>
            ))}

            {/* Visual Cartesian Diagram for La droite dans le plan */}
            {pack.id === 'tc-math-la-droite-dans-le-plan' && <DroiteCoordinateDiagram />}
          </div>
        )}

        {/* Exercises Section */}
        {(activeTab === 'ALL' || activeTab === 'EXERCISES') && (
          <div className={`space-y-5 ${activeTab === 'ALL' ? 'print-page-break pt-2' : ''}`}>
            <div className="flex items-center justify-between gap-2 border-b-2 border-black pb-2">
              <div className="flex items-center gap-2">
                <PenTool size={18} className="text-emerald-700" />
                <h2 className="text-lg font-black uppercase tracking-tight">
                  II. Série d&apos;exercices corrigés (التمارين مع الحل والشرح)
                </h2>
              </div>
              <button
                type="button"
                onClick={toggleAllSolutions}
                className="no-print text-xs font-bold text-emerald-700 hover:text-emerald-900 underline"
              >
                {allRevealed ? 'Masquer tout' : 'Afficher tous les corrigés'}
              </button>
            </div>

            {pack.exercises.map((ex, idx) => {
              const isOpen = Boolean(revealedIds[ex.id]);
              return (
                <section key={ex.id} className="print-section border border-slate-300 rounded-xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="bg-black text-white px-2.5 py-0.5 text-xs font-extrabold rounded">
                        Exercice {idx + 1}
                      </span>
                      <span className="font-extrabold text-sm text-black">{ex.titleFr}</span>
                    </div>
                    <span className="text-[11px] font-bold bg-slate-100 border border-slate-300 px-2.5 py-0.5 rounded">
                      {ex.level}
                    </span>
                  </div>

                  <div className="text-[14px] leading-[1.75] text-slate-900 lesson-markdown">
                    <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                      {ex.statementFr}
                    </ReactMarkdown>
                  </div>

                  <div className="no-print flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => toggleExercise(ex.id)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold border border-emerald-600/40 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 flex items-center gap-1.5 transition-colors"
                    >
                      <CheckCircle2 size={14} />
                      <span>
                        {isOpen
                          ? isRTL
                            ? 'إخفاء الحل والشرح'
                            : 'Masquer la solution'
                          : isRTL
                            ? 'عرض الحل مع الشرح'
                            : 'Voir la solution & explication'}
                      </span>
                    </button>
                  </div>

                  {isOpen && (
                    <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-300 space-y-3">
                      <p className="text-xs font-extrabold text-emerald-900 border-b border-emerald-200 pb-1.5">
                        Corrigé détaillé :
                      </p>
                      <div className="text-[13.5px] leading-[1.75] text-slate-900 lesson-markdown">
                        <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                          {ex.solutionFr}
                        </ReactMarkdown>
                      </div>
                      <div
                        dir="rtl"
                        className="bg-white/90 border border-emerald-300 rounded-lg px-3.5 py-2 text-[12.5px] font-semibold text-emerald-950"
                      >
                        <strong className="ml-1">شرح بالدارجة/العربية:</strong>
                        {ex.explanationAr}
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        <div className="pt-4 border-t border-black flex justify-between items-center text-[10px] font-bold text-slate-600">
          <span>{pack.badge} — {pack.titleFr}</span>
          <span>Prof Maroc AI</span>
        </div>
      </div>

      <style>{`
        .lesson-markdown p { margin-bottom: 0.45rem; }
        .lesson-markdown p:last-child { margin-bottom: 0; }
        .lesson-markdown ul { list-style-type: disc; padding-left: 1.4rem; margin: 0.4rem 0; }
        .lesson-markdown ol { list-style-type: decimal; padding-left: 1.4rem; margin: 0.4rem 0; }
        .lesson-markdown li { margin-bottom: 0.3rem; }
        .lesson-markdown strong { font-weight: 800; color: #000; }
        .lesson-markdown .katex-display { margin: 0.6rem 0; overflow-x: auto; }
        .lesson-markdown table { width: 100%; border-collapse: collapse; margin: 0.7rem 0; font-size: 13px; border: 1.5px solid #0f172a; background: #fff; }
        .lesson-markdown th, .lesson-markdown td { border: 1px solid #0f172a; padding: 6px 10px; text-align: left; }
        .lesson-markdown th { background: #f1f5f9; font-weight: 800; }
      `}</style>
    </div>
  );
};

export default BuiltInLessonViewer;
