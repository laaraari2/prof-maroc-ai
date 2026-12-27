import React, { useState } from 'react';
import { Language } from '../types';
import { TeacherProfile, saveTeacherProfile } from '../services/teacherProfile';
import { X, LogIn, UserPlus, Loader2, GraduationCap } from 'lucide-react';

interface AuthModalProps {
  lang: Language;
  onSuccess: (data: { token: string; user: { id: string; name: string; email: string; role: string }; profile: TeacherProfile }) => void;
  onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ lang, onSuccess, onClose }) => {
  const isRTL = lang === 'ar';
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login' ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.token) {
        setError(data?.error || (isRTL ? 'تعذر تسجيل الدخول.' : 'Échec de connexion.'));
        return;
      }
      localStorage.setItem('prof_maroc_token', data.token);
      localStorage.setItem('isLoggedIn', 'true');
      if (data.profile) {
        saveTeacherProfile(data.profile);
      }
      onSuccess(data);
      onClose();
    } catch {
      setError(isRTL ? 'خطأ في الاتصال بالخادم.' : 'Erreur de connexion au serveur.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="w-full max-w-md bg-[#0e131d] border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <GraduationCap size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                {mode === 'login'
                  ? isRTL ? 'دخول الأساتذة' : 'Connexion Enseignant'
                  : isRTL ? 'إنشاء حساب أستاذ' : 'Créer un compte'}
              </h3>
              <p className="text-xs text-slate-400">
                {isRTL ? 'احفظ وثائقك ومكتبتك بشكل دائم' : 'Sauvegardez vos ressources en ligne'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`py-2 rounded-lg text-xs font-bold transition-colors ${
              mode === 'login' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {isRTL ? 'تسجيل الدخول' : 'Connexion'}
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); }}
            className={`py-2 rounded-lg text-xs font-bold transition-colors ${
              mode === 'register' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {isRTL ? 'حساب جديد' : 'Inscription'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                {isRTL ? 'الاسم الكامل' : 'Nom complet'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isRTL ? 'ذ. مصطفى العرعاري' : 'Prof. El Alami'}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              {isRTL ? 'البريد الإلكتروني' : 'Email'}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="prof@taalim.ma"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              {isRTL ? 'كلمة المرور' : 'Mot de passe'}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {error && <p className="text-xs font-bold text-rose-400">{error}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : mode === 'login' ? (
              <LogIn size={16} />
            ) : (
              <UserPlus size={16} />
            )}
            <span>
              {mode === 'login'
                ? isRTL ? 'دخول' : 'Se connecter'
                : isRTL ? 'إنشاء الحساب' : 'Créer le compte'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;
