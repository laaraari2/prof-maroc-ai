import React, { useState } from 'react';
import { Language } from '../types';
import { TeacherProfile, saveTeacherProfile } from '../services/teacherProfile';
import { X, Save, GraduationCap } from 'lucide-react';

interface TeacherProfileModalProps {
  lang: Language;
  initialProfile: TeacherProfile;
  onSave: (profile: TeacherProfile) => void;
  onClose: () => void;
}

const TeacherProfileModal: React.FC<TeacherProfileModalProps> = ({
  lang,
  initialProfile,
  onSave,
  onClose,
}) => {
  const isRTL = lang === 'ar';
  const [form, setForm] = useState<TeacherProfile>(initialProfile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveTeacherProfile(form);
    onSave(saved);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="w-full max-w-lg bg-[#0e131d] border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <GraduationCap size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                {isRTL ? 'ملف الأستاذ والمؤسسة' : 'Profil Enseignant & Établissement'}
              </h3>
              <p className="text-xs text-slate-400">
                {isRTL
                  ? 'تُستعمل هذه المعلومات تلقائياً في ترويسة الفروض والجذاذات.'
                  : 'Ces informations pré-remplissent vos fiches et examens.'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              {isRTL ? 'اسم الأستاذ(ة)' : 'Nom de l’enseignant(e)'}
            </label>
            <input
              type="text"
              value={form.teacherName}
              onChange={(e) => setForm({ ...form, teacherName: e.target.value })}
              placeholder={isRTL ? 'مثال: ذ. مصطفى العرعاري' : 'Ex: Prof. El Alami'}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              {isRTL ? 'اسم المؤسسة التعليمية' : 'Établissement scolaire'}
            </label>
            <input
              type="text"
              value={form.schoolName}
              onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
              placeholder={isRTL ? 'مثال: إعدادية ابن خلدون' : 'Ex: Collège Ibn Khaldoun'}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                {isRTL ? 'الأكاديمية الجهوية (AREF)' : 'Académie Régionale (AREF)'}
              </label>
              <input
                type="text"
                value={form.academy}
                onChange={(e) => setForm({ ...form, academy: e.target.value })}
                placeholder={isRTL ? 'اختياري' : 'Optionnel'}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                {isRTL ? 'المديرية الإقليمية' : 'Direction Provinciale'}
              </label>
              <input
                type="text"
                value={form.directorate}
                onChange={(e) => setForm({ ...form, directorate: e.target.value })}
                placeholder={isRTL ? 'اختياري' : 'Optionnel'}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              {isRTL ? 'إلغاء' : 'Annuler'}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 transition-colors"
            >
              <Save size={14} />
              <span>{isRTL ? 'حفظ الإعدادات' : 'Enregistrer'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TeacherProfileModal;
