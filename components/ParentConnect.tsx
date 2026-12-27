
import React, { useState } from 'react';
import { GroqService } from '../services/groqService';
import { Language } from '../types';

interface ParentConnectProps {
  lang: Language;
}

const ParentConnect: React.FC<ParentConnectProps> = ({ lang }) => {
  const isRTL = lang === 'ar';
  const [studentName, setStudentName] = useState('');
  const [subject, setSubject] = useState(isRTL ? 'الرياضيات' : 'Mathématiques');
  const [performance, setPerformance] = useState('');
  const [report, setReport] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!studentName || !performance) return;
    setIsLoading(true);
    setError(null);
    const res = await GroqService.generateParentReport(studentName, subject, performance);
    if (!res) {
      setError(isRTL ? 'تعذر توليد التقرير حالياً، يرجى التحقق من اتصال الخادم.' : 'Impossible de générer le rapport pour le moment.');
    } else {
      setReport(res);
    }
    setIsLoading(false);
  };

  const copyToClipboard = () => {
    if (report) {
      navigator.clipboard.writeText(report);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className={`h-full p-8 overflow-y-auto bg-slate-950 custom-scrollbar ${isRTL ? 'text-right' : 'text-left'}`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-2xl mx-auto space-y-10">
        <header className="text-center">
          <div className="w-20 h-20 bg-emerald-600/20 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/30">
            <i className="fa-brands fa-whatsapp text-4xl text-emerald-500"></i>
          </div>
          <h2 className="text-3xl font-black text-white">
            {isRTL ? 'تواصل ذكي مع الأولياء' : 'Suivi & Communication Parents'}
          </h2>
          <p className="text-slate-500 mt-2">
            {isRTL ? 'حوّل النتائج إلى تقارير مشجعة ومهنية للأسر.' : 'Transformez vos observations en messages professionnels prêts pour WhatsApp.'}
          </p>
        </header>

        <div className="glass-panel p-8 rounded-3xl border-slate-800 space-y-6">
          <div className="space-y-4">
            <input
              type="text"
              placeholder={isRTL ? 'اسم التلميذ(ة)' : "Nom de l'élève"}
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white"
            />
            <input
              type="text"
              placeholder={isRTL ? 'المادة' : 'Matière'}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white"
            />
            <textarea
              placeholder={
                isRTL
                  ? 'وصف للأداء (مثال: لديه صعوبة في النشر والتبسيط لكنه يشارك بفعالية)'
                  : "Observations (ex: participe bien en classe, mais doit renforcer le calcul littéral)"
              }
              value={performance}
              onChange={(e) => setPerformance(e.target.value)}
              className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white resize-none"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading || !studentName.trim() || !performance.trim()}
            className="w-full py-4 bg-emerald-600 rounded-2xl font-black hover:bg-emerald-500 disabled:opacity-50 transition-all text-white"
          >
            {isLoading ? <i className="fa-solid fa-spinner fa-spin mr-2"></i> : <i className="fa-solid fa-paper-plane mr-2"></i>}
            {isRTL ? 'توليد رسالة التقرير' : 'Générer le message'}
          </button>
          {error && <p className="text-xs font-bold text-rose-400">{error}</p>}
        </div>

        {report && (
          <div className="glass-panel p-8 rounded-3xl border-emerald-500/30 bg-emerald-500/5 space-y-6 animate-in zoom-in-95">
             <div className="prose prose-invert max-w-none text-slate-200 text-sm leading-loose whitespace-pre-wrap font-bold italic">
               {report}
             </div>
             <button onClick={copyToClipboard} className="w-full py-3 bg-white text-slate-950 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">
               {copied ? (isRTL ? 'تم النسخ لواتساب ✓' : 'Copié pour WhatsApp ✓') : (isRTL ? 'نسخ التقرير' : 'Copier le message')}
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParentConnect;
