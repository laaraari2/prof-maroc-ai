
import React, { useState, useRef } from 'react';
import { GroqService } from '../services/groqService';
import { Language } from '../types';

interface DualScannerProps {
  lang?: Language;
}

const DualScanner: React.FC<DualScannerProps> = ({ lang = 'ar' }) => {
  const isRTL = lang === 'ar';
  const [arImage, setArImage] = useState<string | null>(null);
  const [frImage, setFrImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const arInputRef = useRef<HTMLInputElement>(null);
  const frInputRef = useRef<HTMLInputElement>(null);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>, type: 'AR' | 'FR') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'AR') setArImage(reader.result as string);
        else setFrImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startScan = async () => {
    if (!arImage || !frImage) return;
    setIsScanning(true);
    setResult(null);
    setError(null);
    setIsSaved(false);
    try {
      const res = await GroqService.analyzeDualImages(arImage, frImage);
      if (!res || res === 'Error') {
        setError(
          isRTL
            ? 'تعذر تحليل الصورتين حالياً. تأكد من إعداد مفتاح Groq API على الخادم.'
            : "Impossible d'analyser les deux documents pour le moment."
        );
      } else {
        setResult(res);
      }
    } catch (err: any) {
      setError(err?.message || (isRTL ? 'حدث خطأ أثناء التحليل.' : "Erreur lors de l'analyse."));
    } finally {
      setIsScanning(false);
    }
  };

  const handleSave = () => {
    if (!result) return;
    GroqService.saveToLibrary({
      type: 'SUMMARY',
      title: isRTL ? 'تقرير مقارنة وثيقتين (عربي / فرنسي)' : 'Comparaison bilingue (AR / FR)',
      level: isRTL ? 'متعدد المستويات' : 'Multi-niveaux',
      subject: isRTL ? 'تحليل ثنائي اللغة' : 'Analyse bilingue',
      content: result,
    });
    setIsSaved(true);
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`h-full p-8 overflow-y-auto bg-slate-950 custom-scrollbar ${isRTL ? 'text-right' : 'text-left'}`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-6xl mx-auto space-y-10 pb-20">
        <header className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className={`text-center ${isRTL ? 'md:text-right' : 'md:text-left'}`}>
            <h2 className="text-4xl font-black text-white">
              {isRTL ? 'الماسح البيداغوجي المزدوج 📱' : 'Scanner Pédagogique Double 📱'}
            </h2>
            <p className="text-slate-500 mt-2 font-bold">
              {isRTL
                ? 'ارفع وثيقتين بالعربية والفرنسية لاستخراج المقابلات والمصطلحات وأوجه التشابه.'
                : 'Importez deux documents (Arabe et Français) pour extraire les correspondances et termes clés.'}
            </p>
          </div>
          <div className="hidden md:flex gap-2">
            <span className="px-4 py-2 bg-indigo-500/10 text-indigo-400 rounded-full text-[10px] font-black border border-indigo-500/20">
              GROQ VISION
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Arabic Slot */}
          <div
            className="glass-panel p-6 rounded-[40px] border-slate-800 border-dashed border-2 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden group cursor-pointer"
            onClick={() => arInputRef.current?.click()}
          >
            <input type="file" ref={arInputRef} hidden accept="image/*" onChange={(e) => handleImage(e, 'AR')} />
            {arImage ? (
              <div className="absolute inset-0 w-full h-full">
                <img src={arImage} className="w-full h-full object-cover" />
                {isScanning && <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500 shadow-[0_0_15px_rgba(79,70,229,1)] animate-[scan_2s_infinite]"></div>}
              </div>
            ) : (
              <div className="text-center space-y-4">
                <i className="fa-solid fa-cloud-arrow-up text-4xl text-slate-600"></i>
                <p className="text-white font-black">{isRTL ? 'ارفع الوثيقة بالعربية' : 'Document en Arabe'}</p>
              </div>
            )}
            <div className="absolute top-4 right-4 bg-slate-950/80 px-3 py-1 rounded-full text-[10px] font-black text-slate-400 border border-slate-800">ARABIC DOC</div>
          </div>

          {/* French Slot */}
          <div
            className="glass-panel p-6 rounded-[40px] border-slate-800 border-dashed border-2 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden group cursor-pointer"
            onClick={() => frInputRef.current?.click()}
          >
            <input type="file" ref={frInputRef} hidden accept="image/*" onChange={(e) => handleImage(e, 'FR')} />
            {frImage ? (
              <div className="absolute inset-0 w-full h-full">
                <img src={frImage} className="w-full h-full object-cover" />
                {isScanning && <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,1)] animate-[scan_2s_infinite]"></div>}
              </div>
            ) : (
              <div className="text-center space-y-4">
                <i className="fa-solid fa-cloud-arrow-up text-4xl text-slate-600"></i>
                <p className="text-white font-black">{isRTL ? 'ارفع الوثيقة بالفرنسية' : 'Document en Français'}</p>
              </div>
            )}
            <div className="absolute top-4 right-4 bg-slate-950/80 px-3 py-1 rounded-full text-[10px] font-black text-slate-400 border border-slate-800">FRENCH DOC</div>
          </div>
        </div>

        <button
          onClick={startScan}
          disabled={!arImage || !frImage || isScanning}
          className="w-full py-5 bg-indigo-600 text-white rounded-[30px] font-black text-lg shadow-2xl hover:bg-indigo-500 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {isScanning ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-bolt"></i>}
          {isRTL ? 'تحليل ومقارنة الوثيقتين' : 'Analyser et comparer les documents'}
        </button>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-bold">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-8 animate-in slide-in-from-bottom-6">
            <div className="glass-panel p-10 rounded-[40px] border-indigo-500/30 bg-indigo-500/5">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6 border-b border-slate-800 pb-4">
                <h3 className="text-xl font-black text-white flex items-center gap-3">
                  <i className="fa-solid fa-file-lines text-indigo-400"></i>
                  {isRTL ? 'تقرير التحليل المزدوج' : "Rapport d'analyse bilingue"}
                </h3>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleCopy}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
                  >
                    {copied ? (isRTL ? 'تم النسخ ✓' : 'Copié ✓') : (isRTL ? 'نسخ' : 'Copier')}
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isSaved}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold transition-colors"
                  >
                    {isSaved ? (isRTL ? 'محفوظ في المكتبة ✓' : 'Enregistré ✓') : (isRTL ? 'حفظ في المكتبة' : 'Enregistrer')}
                  </button>
                </div>
              </div>
              <div className="prose prose-invert max-w-none text-slate-300 leading-loose whitespace-pre-wrap font-bold">
                {result}
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
};

export default DualScanner;
