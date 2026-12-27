import React from 'react';
import { AppTab, Language } from '../types';
import { CURRENT_ACADEMIC_YEAR } from '../data/moroccanCurriculum';
import {
  Home,
  BookOpen,
  FileSignature,
  FileText,
  Zap,
  Megaphone,
  ClipboardList,
  Camera,
  Library,
  HelpCircle,
  CircleDollarSign,
  GraduationCap,
  LayoutDashboard,
  BookMarked,
  Scan,
  MessageSquare,
  Brain,
  MessageCircle,
  Shield,
} from 'lucide-react';

interface SidebarProps {
  activeTab: AppTab | 'INVESTOR';
  setActiveTab: (tab: AppTab | 'INVESTOR') => void;
  isLoggedIn: boolean;
  userRole?: string;
  lang: Language;
}

interface NavGroup {
  title: string;
  items: { id: AppTab | 'INVESTOR'; icon: React.ComponentType<any>; label: string }[];
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isLoggedIn, userRole, lang }) => {
  const isRTL = lang === 'ar';

  const labels: Record<string, string> = isRTL
    ? {
        group_core: 'المنهاج والتحضير',
        group_eval: 'التقويم والتصحيح',
        group_tools: 'الموارد والمساعدة',
        dashboard: 'لوحة القيادة',
        welcome: 'الرئيسية',
        lessons: 'دروس المنهاج',
        lesson_plan: 'الجذاذات البيداغوجية',
        curriculum: 'موسوعة المناهج',
        summary_gen: 'ملخصات الدروس',
        exam_gen: 'توليد الفروض',
        quiz: 'الاختبارات التفاعلية',
        correction: 'التصحيح البصري',
        scanner: 'الماسح المزدوج',
        chat: 'المساعد الذكي',
        models: 'مركز الخبرات',
        parents: 'تواصل الأولياء',
        library: 'المكتبة الرقمية',
        marketing: 'التسويق والشراكات',
        manual: 'دليل الاستخدام',
        invest: 'خطة الاستثمار',
        admin: 'لوحة الإدارة',
      }
    : {
        group_core: 'Programme & Cours',
        group_eval: 'Évaluation',
        group_tools: 'Ressources',
        dashboard: 'Tableau de bord',
        welcome: 'Accueil',
        lessons: 'Leçons du programme',
        lesson_plan: 'Fiches pédagogiques',
        curriculum: 'Répertoire officiel',
        summary_gen: 'Résumés de cours',
        exam_gen: 'Générateur d’examens',
        quiz: 'Quiz interactifs',
        correction: 'Correction visuelle',
        scanner: 'Scanner double',
        chat: 'Assistant IA',
        models: 'Experts IA',
        parents: 'Suivi Parents',
        library: 'Bibliothèque',
        marketing: 'Marketing',
        manual: 'Guide d’utilisation',
        invest: 'Plan d’investissement',
        admin: 'Administration',
      };

  const navGroups: NavGroup[] = isLoggedIn
    ? [
        {
          title: labels.group_core,
          items: [
            { id: AppTab.DASHBOARD, icon: LayoutDashboard, label: labels.dashboard },
            { id: AppTab.LESSONS, icon: BookOpen, label: labels.lessons },
            { id: AppTab.LESSON_PLANNER, icon: ClipboardList, label: labels.lesson_plan },
            { id: AppTab.SUMMARY_GEN, icon: FileText, label: labels.summary_gen },
            { id: AppTab.CURRICULUM_HUB, icon: BookMarked, label: labels.curriculum },
          ],
        },
        {
          title: labels.group_eval,
          items: [
            { id: AppTab.EXAM_GEN, icon: FileSignature, label: labels.exam_gen },
            { id: AppTab.QUIZ, icon: Zap, label: labels.quiz },
            { id: AppTab.CORRECTION, icon: Camera, label: labels.correction },
            { id: AppTab.SCANNER, icon: Scan, label: labels.scanner },
          ],
        },
        {
          title: labels.group_tools,
          items: [
            { id: AppTab.CHAT, icon: MessageSquare, label: labels.chat },
            { id: AppTab.MODEL_HUB, icon: Brain, label: labels.models },
            { id: AppTab.PARENT_CONNECT, icon: MessageCircle, label: labels.parents },
            { id: AppTab.LIBRARY, icon: Library, label: labels.library },
            { id: AppTab.MARKETING, icon: Megaphone, label: labels.marketing },
            { id: AppTab.APP_MANUAL, icon: HelpCircle, label: labels.manual },
            { id: 'INVESTOR', icon: CircleDollarSign, label: labels.invest },
            ...(userRole === 'admin' ? [{ id: AppTab.ADMIN, icon: Shield, label: labels.admin }] : []),
          ],
        },
      ]
    : [
        {
          title: labels.group_core,
          items: [
            { id: AppTab.LANDING, icon: Home, label: labels.welcome },
            { id: AppTab.LESSONS, icon: BookOpen, label: labels.lessons },
            { id: AppTab.LESSON_PLANNER, icon: ClipboardList, label: labels.lesson_plan },
            { id: AppTab.SUMMARY_GEN, icon: FileText, label: labels.summary_gen },
            { id: AppTab.CURRICULUM_HUB, icon: BookMarked, label: labels.curriculum },
          ],
        },
        {
          title: labels.group_eval,
          items: [
            { id: AppTab.EXAM_GEN, icon: FileSignature, label: labels.exam_gen },
            { id: AppTab.QUIZ, icon: Zap, label: labels.quiz },
            { id: AppTab.CORRECTION, icon: Camera, label: labels.correction },
          ],
        },
        {
          title: labels.group_tools,
          items: [
            { id: AppTab.CHAT, icon: MessageSquare, label: labels.chat },
            { id: AppTab.MODEL_HUB, icon: Brain, label: labels.models },
            { id: AppTab.PARENT_CONNECT, icon: MessageCircle, label: labels.parents },
            { id: AppTab.MARKETING, icon: Megaphone, label: labels.marketing },
            { id: AppTab.APP_MANUAL, icon: HelpCircle, label: labels.manual },
            { id: 'INVESTOR', icon: CircleDollarSign, label: labels.invest },
            ...(userRole === 'admin' ? [{ id: AppTab.ADMIN, icon: Shield, label: labels.admin }] : []),
          ],
        },
      ];

  return (
    <aside
      className={`w-[72px] md:w-64 shrink-0 flex flex-col bg-[#0e131d] h-full ${
        isRTL ? 'border-l' : 'border-r'
      } border-slate-800/80 no-print z-50 transition-colors`}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 md:px-5 border-b border-slate-800/80 flex items-center gap-3 shrink-0">
        <button
          onClick={() => setActiveTab(isLoggedIn ? AppTab.DASHBOARD : AppTab.LANDING)}
          className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0 hover:bg-indigo-500 transition-colors"
          aria-label="Prof Maroc"
        >
          <GraduationCap size={20} />
        </button>
        <div className="hidden md:flex flex-col min-w-0">
          <span className="font-display font-extrabold text-[15px] text-white leading-tight truncate">
            {isRTL ? 'أستاذ المغرب' : 'Prof Maroc'}
          </span>
          <span className="text-[11px] font-medium text-slate-400 tabular-nums truncate">
            {CURRENT_ACADEMIC_YEAR}
          </span>
        </div>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 px-2.5 md:px-3 py-4 space-y-5 overflow-y-auto custom-scrollbar">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="hidden md:block px-3 pb-1 text-[11px] font-semibold text-slate-500 truncate">
              {group.title}
            </p>
            {group.items.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  title={item.label}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 ${
                    isActive
                      ? 'bg-indigo-600/15 text-white border border-indigo-500/30'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <item.icon
                    size={18}
                    className={`shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`}
                  />
                  <span className="hidden md:block whitespace-nowrap truncate">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Quiet Academic Footer */}
      <div className="hidden md:flex items-center justify-between px-5 py-3.5 border-t border-slate-800/80 text-[11px] text-slate-500 font-medium">
        <span className="truncate">Mustapha Laaraari</span>
        <span className="tabular-nums shrink-0">{CURRENT_ACADEMIC_YEAR}</span>
      </div>
    </aside>
  );
};

export default Sidebar;
