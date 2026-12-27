
import React, { useState, useRef, useMemo } from 'react';
import { GroqService } from '../services/groqService';
import { Language } from '../types';
import { CURRICULUM_SECTIONS, getSubjectsForLevel } from '../data/moroccanCurriculum';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Brain, 
  Sparkles, 
  FileCheck, 
  GraduationCap, 
  Loader2, 
  RefreshCw,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Printer,
  Copy,
  Save
} from 'lucide-react';

interface CorrectionModuleProps {
  lang: Language;
}

const ALL_LEVELS = CURRICULUM_SECTIONS.flatMap((s) => s.levels);

const CorrectionModule: React.FC<CorrectionModuleProps> = ({ lang }) => {
  const isRTL = lang === 'ar';
  const [level, setLevel] = useState('الثالثة إعدادي');
  const [subject, setSubject] = useState('الرياضيات');
  const [examContext, setExamContext] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);
  const [savedReport, setSavedReport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const availableSubjects = useMemo(() => getSubjectsForLevel(level), [level]);

  const handleLevelChange = (newLevel: string) => {
    setLevel(newLevel);
    const subs = getSubjectsForLevel(newLevel);
    if (subs.length > 0 && !subs.includes(subject)) {
      setSubject(subs[0]);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const startAnalysis = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    setError(null);
    setSavedReport(false);
    try {
      const fullContext = [
        isRTL ? `المستوى: ${level}، المادة: ${subject}` : `Niveau : ${level}, Matière : ${subject}`,
        examContext.trim()
          ? (isRTL ? `سياق الفرض / سلم التنقيط: ${examContext.trim()}` : `Contexte / Barème : ${examContext.trim()}`)
          : '',
      ]
        .filter(Boolean)
        .join(' — ');
      const response = await GroqService.analyzeAnswerSheet(image, fullContext);
      if (!response || response === 'Error') {
        setError(
          isRTL
            ? 'تعذر تحليل الورقة حالياً. تأكد من إعداد مفتاح Groq API على الخادم.'
            : "Impossible d'analyser la copie pour le moment. Vérifiez la clé Groq API."
        );
      } else {
        setResult(response);
      }
    } catch (e: any) {
      setError(e?.message || (isRTL ? 'حدث خطأ أثناء التصحيح.' : 'Erreur lors de la correction.'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveToLibrary = () => {
    if (!result) return;
    GroqService.saveToLibrary({
      type: 'EXAM',
      title: isRTL ? `تقرير تصحيح - ${subject}` : `Correction - ${subject}`,
      level,
      subject,
      content: result,
    });
    setSavedReport(true);
  };

  return (
    <div className={`h-full flex flex-col p-6 md:p-10 overflow-y-auto custom-scrollbar bg-slate-950 pb-32 ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto w-full space-y-12">
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 border-b border-white/5 pb-10 no-print"
        >
          <div className="space-y-4">
             <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-600/40 rotate-3 group hover:rotate-0 transition-transform">
                   <FileCheck size={32} className="text-white" />
                </div>
                <div>
                   <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter leading-tight">
                     {isRTL ? 'المصحح البيداغوجي الفائق' : 'Correcteur Pédagogique IA'} <span className="text-indigo-500">✨</span>
                   </h2>
                   <p className="text-slate-500 font-bold text-base md:text-lg">
                     {isRTL
                       ? 'تصحيح ذكي، تنقيط دقيق، وملاحظات تشجع التلاميذ على التميز والنمو.'
                       : 'Correction intelligente, notation précise et remarques pédagogiques constructives.'}
                   </p>
                </div>
             </div>
          </div>
          <div className="flex gap-4">
             <div className="px-6 py-4 bg-emerald-500/10 rounded-[24px] border border-emerald-500/20 text-emerald-500 font-black text-sm flex items-center gap-3 shadow-xl">
                <Sparkles size={18} /> {isRTL ? 'مدعوم بـ Groq Vision' : 'Propulsé par Groq Vision'}
             </div>
          </div>
        </motion.header>

        {/* Context & Rubric Configuration */}
        <div className="glass-panel p-6 rounded-3xl border-white/5 grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400">{isRTL ? 'المستوى الدراسي' : 'Niveau scolaire'}</label>
            <select
              value={level}
              onChange={(e) => handleLevelChange(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {ALL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400">{isRTL ? 'المادة' : 'Matière'}</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {availableSubjects.map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400">
              {isRTL ? 'سياق الفرض / سلم التنقيط (اختياري)' : 'Contexte / Barème (optionnel)'}
            </label>
            <input
              type="text"
              value={examContext}
              onChange={(e) => setExamContext(e.target.value)}
              placeholder={isRTL ? 'مثال: فرض محروس 1 - الدورة الأولى (على 20)' : 'Ex: Contrôle 1 - Semestre 1 (sur 20)'}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-bold no-print">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Upload Section */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8 no-print"
          >
            <div 
              className="glass-panel p-8 rounded-[60px] border-white/5 flex flex-col items-center justify-center min-h-[550px] border-dashed border-4 hover:border-indigo-500/50 transition-all cursor-pointer group relative overflow-hidden shadow-2xl backdrop-blur-xl" 
              onClick={() => fileInputRef.current?.click()}
            >
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
              
              <AnimatePresence mode="wait">
                {image ? (
                  <motion.div 
                    key="preview"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="absolute inset-0 w-full h-full rounded-[56px] overflow-hidden shadow-2xl"
                  >
                    <img src={image} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-indigo-950/60 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-white text-indigo-950 px-8 py-4 rounded-2xl font-black shadow-2xl flex items-center gap-3">
                        <ImageIcon size={20} />
                        {isRTL ? 'تغيير الصورة' : "Changer l'image"}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center space-y-8"
                  >
                    <div className="w-32 h-32 bg-slate-900 rounded-[40px] flex items-center justify-center mx-auto ring-[12px] ring-slate-900/50 group-hover:scale-110 transition-transform shadow-2xl">
                        <Camera size={48} className="text-slate-500" />
                    </div>
                    <div className="space-y-3">
                      <p className="text-white text-2xl md:text-3xl font-black">
                        {isRTL ? 'اضغط للتصوير أو الرفع' : 'Cliquez pour importer une copie'}
                      </p>
                      <p className="text-slate-500 font-bold text-base md:text-lg">
                        {isRTL ? 'صور ورقة الإجابة بوضوح لنتائج دقيقة واحترافية' : 'Photo nette de la copie pour une correction précise'}
                      </p>
                    </div>
                    <div className="flex gap-3 justify-center">
                       <span className="px-5 py-2 bg-slate-800 rounded-full text-[11px] text-slate-500 font-black uppercase tracking-widest">PNG</span>
                       <span className="px-5 py-2 bg-slate-800 rounded-full text-[11px] text-slate-500 font-black uppercase tracking-widest">JPG</span>
                       <span className="px-5 py-2 bg-slate-800 rounded-full text-[11px] text-slate-500 font-black uppercase tracking-widest">PDF</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <AnimatePresence>
              {image && !isAnalyzing && !result && (
                <motion.button 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={startAnalysis}
                  className="w-full py-7 bg-indigo-600 text-white rounded-[32px] font-black text-2xl shadow-2xl shadow-indigo-600/40 hover:bg-indigo-500 transition-all flex items-center justify-center gap-4"
                >
                  {isRTL ? 'بدء التصحيح البيداغوجي' : 'Lancer la correction'} <Brain size={32} />
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Result Section */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-panel p-12 rounded-[60px] border-white/5 flex flex-col relative overflow-hidden bg-slate-900/20 shadow-2xl backdrop-blur-3xl print-paper"
          >
            <div className="absolute top-0 right-0 p-8 no-print">
               <span className={`text-[11px] font-black px-6 py-2.5 rounded-2xl border uppercase tracking-[0.2em] flex items-center gap-3 ${isAnalyzing ? 'bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse' : result ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-slate-800 text-slate-500 border-white/5'}`}>
                 {isAnalyzing ? <Loader2 className="animate-spin" size={16} /> : result ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                 {isAnalyzing
                   ? (isRTL ? 'جاري قراءة خط اليد...' : 'Lecture de la copie...')
                   : result
                     ? (isRTL ? 'تقرير التصحيح النهائي' : 'Rapport de correction')
                     : (isRTL ? 'بانتظار ورقة الإجابة' : 'En attente de la copie')}
               </span>
            </div>

            <div className="mt-16 print:mt-0 flex-1">
              <AnimatePresence mode="wait">
                {isAnalyzing ? (
                  <motion.div 
                    key="analyzing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col items-center justify-center space-y-10"
                  >
                     <div className="w-32 h-32 relative">
                       <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                       <div className="absolute inset-0 border-t-4 border-indigo-500 rounded-full animate-spin"></div>
                       <GraduationCap size={48} className="text-indigo-500 absolute inset-0 m-auto animate-pulse" />
                     </div>
                     <div className="text-center space-y-4">
                       <p className="text-white font-black text-3xl">
                         {isRTL ? 'تحليل معمق للورقة...' : 'Analyse approfondie...'}
                       </p>
                       <p className="text-slate-500 italic text-lg font-medium">
                         {isRTL ? 'نقوم بمطابقة الإجابات مع المعايير البيداغوجية المغربية الرسمية' : 'Vérification des réponses selon le programme marocain'}
                       </p>
                     </div>
                  </motion.div>
                ) : result ? (
                  <motion.div 
                    key="result"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-10"
                  >
                    <div className="print-only border-b-2 border-black pb-3 mb-4">
                      <h2 className="text-xl font-extrabold">{isRTL ? 'تقرير التصحيح البيداغوجي' : 'Rapport de Correction Pédagogique'}</h2>
                    </div>
                    <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed font-bold text-lg whitespace-pre-wrap markdown-content-display">
                      {result}
                    </div>
                    <div className="flex flex-col md:flex-row gap-4 pt-10 border-t border-white/5 no-print">
                       <motion.button 
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => window.print()}
                        className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-sm hover:bg-emerald-500 transition-all flex items-center justify-center gap-3 shadow-xl"
                       >
                         <Printer size={20} /> {isRTL ? 'طباعة التقرير / PDF' : 'Imprimer / PDF'}
                       </motion.button>
                       <motion.button 
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleSaveToLibrary}
                        disabled={savedReport}
                        className="flex-1 py-4 bg-amber-500/15 text-amber-300 border border-amber-500/30 rounded-2xl font-black text-sm hover:bg-amber-500 hover:text-slate-950 disabled:opacity-60 transition-all flex items-center justify-center gap-3 shadow-xl"
                       >
                         <Save size={20} /> {savedReport ? (isRTL ? 'تم الحفظ' : 'Enregistré') : (isRTL ? 'حفظ في المكتبة' : 'Enregistrer')}
                       </motion.button>
                       <motion.button 
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          navigator.clipboard.writeText(result);
                          setCopiedReport(true);
                          setTimeout(() => setCopiedReport(false), 2000);
                        }}
                        className="flex-1 py-4 bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 rounded-2xl font-black text-sm hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center gap-3 shadow-xl"
                       >
                         <Copy size={20} /> {copiedReport ? (isRTL ? 'تم النسخ' : 'Copié') : (isRTL ? 'نسخ التقرير' : 'Copier le rapport')}
                       </motion.button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-full flex flex-col items-center justify-center opacity-20 text-slate-500 space-y-8"
                  >
                     <FileCheck size={120} strokeWidth={1} />
                     <p className="text-2xl font-black tracking-tighter">
                       {isRTL ? 'تقرير الأداء البيداغوجي سيظهر هنا' : 'Le rapport de correction apparaîtra ici'}
                     </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {result && (
                <motion.button 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  onClick={() => {setImage(null); setResult(null);}}
                  className="mt-10 w-full py-5 bg-slate-800/50 text-slate-400 rounded-[24px] font-black hover:bg-slate-700 hover:text-white transition-all text-sm flex items-center justify-center gap-3 border border-white/5 shadow-xl no-print"
                >
                  <RefreshCw size={18} /> {isRTL ? 'تصحيح ورقة تلميذ آخر' : "Corriger une autre copie"}
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default CorrectionModule;

