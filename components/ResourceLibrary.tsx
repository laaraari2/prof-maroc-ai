
import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { GroqService } from '../services/groqService';
import { Language } from '../types';
import { QRCodeSVG } from 'qrcode.react';

interface ResourceLibraryProps {
  lang: Language;
}

const katexPlugins: any[] = [[rehypeKatex, { output: 'html', strict: false }]];

const ResourceLibrary: React.FC<ResourceLibraryProps> = ({ lang }) => {
  const isRTL = lang === 'ar';
  const [filter, setFilter] = useState<'ALL' | 'EXAMS' | 'PLANS' | 'SUMMARIES'>('ALL');
  const [resources, setResources] = useState<any[]>([]);
  const [selectedQR, setSelectedQR] = useState<any>(null);
  const [printPreviewItem, setPrintPreviewItem] = useState<any>(null);

  useEffect(() => {
    loadResources();
    GroqService.syncLibraryFromServer().then((items) => setResources(items));
  }, []);

  const loadResources = () => {
    const saved = GroqService.getLibraryItems();
    setResources(saved);
  };

  const handleDelete = (id: string) => {
    const updated = GroqService.removeLibraryItem(id);
    setResources(updated);
  };

  const filtered = resources.filter(
    (r) =>
      filter === 'ALL' ||
      (filter === 'EXAMS' && r.type === 'EXAM') ||
      (filter === 'PLANS' && r.type === 'PLAN') ||
      (filter === 'SUMMARIES' && r.type === 'SUMMARY')
  );

  const handlePrintItem = (item: any) => {
    setPrintPreviewItem(item);
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
      }, 150);
    });
  };

  return (
    <div
      className={`h-full p-8 overflow-y-auto bg-slate-950 custom-scrollbar ${isRTL ? 'text-right' : 'text-left'}`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-6xl mx-auto space-y-10">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 no-print">
          <div className="space-y-2">
            <h2 className="text-4xl font-black text-white">
              {isRTL ? 'المكتبة الرقمية' : 'Bibliothèque Numérique'}
            </h2>
            <p className="text-slate-400 font-bold">
              {isRTL
                ? 'أرشيفك البيداغوجي، متاح للمعاينة والطباعة والمشاركة عبر الأكواد السريعة.'
                : 'Vos documents enregistrés, prêts à imprimer ou partager par QR code.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 bg-slate-900/50 p-1.5 rounded-2xl border border-slate-800">
            {[
              { id: 'ALL', label: isRTL ? 'الكل' : 'Tous' },
              { id: 'PLANS', label: isRTL ? 'الجذاذات' : 'Fiches' },
              { id: 'EXAMS', label: isRTL ? 'الفروض' : 'Contrôles' },
              { id: 'SUMMARIES', label: isRTL ? 'الملخصات' : 'Résumés' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id as any)}
                className={`px-5 py-2 rounded-xl text-xs font-black transition-all ${filter === f.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in no-print">
          {filtered.map((res) => (
            <div key={res.id} className="glass-panel p-6 rounded-[35px] border-slate-800 hover:border-indigo-500/50 transition-all group relative overflow-hidden flex flex-col h-full">
              <div className="flex justify-between items-start mb-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${res.type === 'PLAN' ? 'bg-indigo-600/10 text-indigo-400' : res.type === 'SUMMARY' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-600/10 text-emerald-400'}`}>
                  <i className={`fa-solid ${res.type === 'PLAN' ? 'fa-book-open-reader' : res.type === 'SUMMARY' ? 'fa-file-lines' : 'fa-file-signature'} text-2xl`}></i>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePrintItem(res)}
                    className="w-10 h-10 bg-emerald-600/15 hover:bg-emerald-600 text-emerald-400 hover:text-white rounded-xl flex items-center justify-center transition-colors"
                    title={isRTL ? 'معاينة وطباعة' : 'Aperçu et impression'}
                  >
                    <i className="fa-solid fa-print"></i>
                  </button>
                  <button
                    onClick={() => setSelectedQR(res)}
                    className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                    title="QR Code"
                  >
                    <i className="fa-solid fa-qrcode"></i>
                  </button>
                  <button
                    onClick={() => handleDelete(res.id)}
                    className="w-10 h-10 bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white rounded-xl flex items-center justify-center transition-colors"
                    title={isRTL ? 'حذف' : 'Supprimer'}
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              </div>

              <h3 className="text-xl font-black text-white mb-4">{res.title}</h3>

              <div className="mt-auto pt-6 border-t border-slate-800/50 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-full text-[10px] text-slate-400 font-black">{res.level}</span>
                  <span className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-full text-[10px] text-slate-400 font-black">{res.subject}</span>
                </div>
                <button
                  onClick={() => setPrintPreviewItem(res)}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300"
                >
                  {isRTL ? 'معاينة للطباعة' : 'Aperçu'}
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full glass-panel p-12 rounded-[35px] border-slate-800 text-center space-y-3">
              <i className="fa-solid fa-folder-open text-4xl text-slate-600"></i>
              <p className="text-white font-bold text-lg">
                {isRTL ? 'لا توجد وثائق محفوظة في هذا القسم بعد' : 'Aucun document enregistré dans cette catégorie'}
              </p>
              <p className="text-slate-400 text-sm">
                {isRTL
                  ? 'احفظ الجذاذات أو الفروض أو الملخصات أثناء عملك وستظهر هنا.'
                  : 'Enregistrez vos fiches, examens ou résumés pour les retrouver ici.'}
              </p>
            </div>
          )}
        </div>

        {selectedQR && (
          <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-6 no-print">
            <div className="glass-panel p-10 rounded-[45px] border-indigo-500/30 text-center space-y-8 animate-in zoom-in-95">
              <h3 className="text-2xl font-black text-white">كود المشاركة السريع</h3>
              <div className="bg-white p-6 rounded-[30px] inline-block shadow-2xl">
                <QRCodeSVG value={`https://prof-maroc.ai/share/${selectedQR.id}`} size={200} includeMargin />
              </div>
              <div className="space-y-2">
                <p className="text-slate-400 font-bold">{selectedQR.title}</p>
                <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">امسح الكود لمعاينة المورد</p>
              </div>
              <button onClick={() => setSelectedQR(null)} className="w-full py-4 bg-slate-800 text-white rounded-2xl font-black">إغلاق</button>
            </div>
          </div>
        )}

        {printPreviewItem && (
          <div className="fixed inset-0 z-[110] bg-slate-950/90 backdrop-blur-xl flex items-start justify-center p-4 md:p-8 overflow-y-auto print:static print:bg-white print:p-0 print:overflow-visible">
            <div className="w-full max-w-[210mm] space-y-4">
              <div className="flex items-center justify-between bg-[#111723] border border-slate-700/70 p-4 rounded-2xl no-print">
                <p className="font-bold text-white text-sm truncate">{printPreviewItem.title}</p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2"
                  >
                    <i className="fa-solid fa-print"></i>
                    <span>{isRTL ? 'طباعة الآن' : 'Imprimer'}</span>
                  </button>
                  <button
                    onClick={() => setPrintPreviewItem(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold"
                  >
                    {isRTL ? 'إغلاق' : 'Fermer'}
                  </button>
                </div>
              </div>

              <div className="bg-white text-black p-8 md:p-10 rounded-xl shadow-2xl print-paper space-y-5">
                <div className="border-b-2 border-black pb-3 flex justify-between items-start gap-4">
                  <div>
                    <h1 className="text-xl font-extrabold">{printPreviewItem.title}</h1>
                    <p className="text-xs font-bold text-slate-700 mt-1">
                      {printPreviewItem.level} · {printPreviewItem.subject}
                    </p>
                  </div>
                  <span className="text-xs font-bold">Prof Maroc AI</span>
                </div>

                {printPreviewItem.type === 'EXAM' && printPreviewItem.content?.questions ? (
                  <div className="space-y-6">
                    {printPreviewItem.content.questions.map((q: any, idx: number) => (
                      <section key={idx} className="print-section space-y-2 border-b border-slate-300 pb-4">
                        <div className="flex justify-between font-extrabold text-sm">
                          <span>{`Exercice ${idx + 1}`}</span>
                          <span>{q.points} pts</span>
                        </div>
                        <div className="text-sm leading-relaxed">
                          <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                            {String(q.text || '')}
                          </ReactMarkdown>
                        </div>
                      </section>
                    ))}
                  </div>
                ) : printPreviewItem.type === 'PLAN' && printPreviewItem.content?.steps ? (
                  <div className="space-y-4 text-sm">
                    {printPreviewItem.content.objectives && (
                      <div>
                        <h4 className="font-extrabold mb-1">الأهداف التعلمية:</h4>
                        <ul className="list-disc ps-5 space-y-1">
                          {printPreviewItem.content.objectives.map((o: string, i: number) => <li key={i}>{o}</li>)}
                        </ul>
                      </div>
                    )}
                    <div className="space-y-2">
                      {printPreviewItem.content.steps.map((s: any, i: number) => (
                        <div key={i} className="border border-black p-3 print-section">
                          <p className="font-extrabold">{s.phase} ({s.duration})</p>
                          <p className="mt-1">{s.activity}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-sm leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={katexPlugins}>
                      {typeof printPreviewItem.content === 'string'
                        ? printPreviewItem.content
                        : `${printPreviewItem.title}\n\n${printPreviewItem.level} — ${printPreviewItem.subject}`}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResourceLibrary;
