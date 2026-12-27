
import React, { useEffect, useState } from 'react';
import { Language } from '../types';

interface AdminDashboardProps {
  lang?: Language;
}

interface AdminStats {
  totalUsers: number;
  totalLibraryItems: number;
  recentUsers: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
  }>;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ lang = 'ar' }) => {
  const isRTL = lang === 'ar';
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalLibraryItems: 0,
    recentUsers: [],
  });
  const [healthStatus, setHealthStatus] = useState<'checking' | 'ok' | 'error'>('checking');

  useEffect(() => {
    fetch('/api/health')
      .then((r) => setHealthStatus(r.ok ? 'ok' : 'error'))
      .catch(() => setHealthStatus('error'));

    fetch('/api/admin/stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setStats(data);
      })
      .catch(() => {});
  }, []);

  return (
    <div className={`p-8 space-y-8 overflow-y-auto h-full custom-scrollbar ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-3xl font-bold text-white">
          {isRTL ? 'لوحة التحكم (المدير)' : 'Administration'}
        </h2>
        <div
          className={`px-4 py-2 rounded-lg border text-sm font-bold ${
            healthStatus === 'ok'
              ? 'bg-green-500/10 text-green-500 border-green-500/20'
              : healthStatus === 'error'
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                : 'bg-slate-800 text-slate-400 border-slate-700'
          }`}
        >
          {healthStatus === 'ok'
            ? isRTL ? 'الخادم يعمل بشكل سليم' : 'Serveur opérationnel'
            : healthStatus === 'error'
              ? isRTL ? 'تعذر الاتصال بالخادم' : 'Serveur inaccessible'
              : isRTL ? 'جاري الفحص...' : 'Vérification...'}
          <i className={`fa-solid ${healthStatus === 'ok' ? 'fa-circle-check' : 'fa-circle-info'} ms-2`}></i>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: isRTL ? 'مجموع الأساتذة المسجلين' : 'Enseignants inscrits', value: stats.totalUsers, icon: 'fa-users', color: 'text-blue-500' },
          { label: isRTL ? 'الوثائق المحفوظة في الخادم' : 'Ressources enregistrées', value: stats.totalLibraryItems, icon: 'fa-folder-open', color: 'text-indigo-500' },
          { label: isRTL ? 'حالة واجهة Groq' : 'Statut API', value: healthStatus === 'ok' ? 'Online' : 'Offline', icon: 'fa-server', color: 'text-emerald-500' },
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl space-y-4">
            <div className="flex justify-between items-center">
              <i className={`fa-solid ${stat.icon} text-2xl ${stat.color}`}></i>
            </div>
            <div>
              <p className="text-slate-400 text-sm">{stat.label}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-slate-800">
          <h3 className="font-bold text-white">{isRTL ? 'آخر الحسابات المسجلة' : 'Derniers comptes inscrits'}</h3>
        </div>
        <table className="w-full">
          <thead className="bg-slate-900/50 text-slate-400 text-xs uppercase">
            <tr>
              <th className="p-4 text-start">{isRTL ? 'الاسم' : 'Nom'}</th>
              <th className="p-4 text-start">{isRTL ? 'البريد' : 'Email'}</th>
              <th className="p-4 text-start">{isRTL ? 'الدور' : 'Rôle'}</th>
              <th className="p-4 text-start">{isRTL ? 'التاريخ' : 'Date'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {stats.recentUsers.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-center text-slate-500 text-sm">
                  {isRTL ? 'لا توجد حسابات مسجلة بعد.' : 'Aucun utilisateur enregistré pour le moment.'}
                </td>
              </tr>
            ) : (
              stats.recentUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-900/30 transition-colors">
                  <td className="p-4 font-medium text-white">{u.name}</td>
                  <td className="p-4 text-slate-400">{u.email}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded text-xs font-bold bg-indigo-500/10 text-indigo-400">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-slate-500 text-sm">{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
