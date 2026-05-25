/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Compass, 
  Mail, 
  BookOpen, 
  MessageSquare,
  User as UserIcon, 
  LogOut, 
  Sparkles,
  Award,
  Calendar
} from "lucide-react";
import { User } from "../types";
import { useApp } from "../context/AppContext";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User;
  onLogout: () => void;
  unreadEmailCount: number;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  currentUser, 
  onLogout,
  unreadEmailCount
}: SidebarProps) {
  // Read state and translator directly from global Context
  const { t } = useApp();

  const menuItems = [
    { id: "feed", name: t("nav.feed"), icon: Compass, badge: 0 },
    { id: "chat", name: t("nav.chat"), icon: MessageSquare, badge: 0 },
    { id: "email", name: t("nav.email"), icon: Mail, badge: unreadEmailCount },
    { id: "homework", name: t("nav.homework"), icon: BookOpen, badge: 0 },
    { id: "booking", name: t("nav.booking"), icon: Calendar, badge: 0 },
    { id: "blackboard", name: t("nav.blackboard"), icon: Sparkles, badge: 0 },
    { id: "profile", name: t("nav.profile"), icon: UserIcon, badge: 0 },
  ];

  return (
    <aside id="sidebar-container" className="fixed top-0 left-0 h-screen w-64 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex flex-col justify-between border-r border-slate-200 dark:border-slate-800 z-30 font-sans transition-colors duration-200">
      <div className="p-6">
        
        {/* Emblem under active theme accents */}
        <div className="mb-10 select-none">
          <h1 className="text-[26px] font-black tracking-tighter text-blue-700 dark:text-blue-400 leading-none underline decoration-yellow-400 dark:decoration-yellow-500 decoration-[5px] underline-offset-4 font-display">
            CNEC<br/>INSTA
          </h1>
          <p className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 dark:text-slate-500 mt-2">Christian College Portal</p>
        </div>

        {/* Current Active User Info with Liquid Rounded styling */}
        <div className="mb-6 p-4 bg-slate-50/60 dark:bg-slate-800/40 rounded-[24px] border border-slate-250/50 dark:border-slate-800 flex items-center gap-3">
          <div className="liquid-avatar-sphere shrink-0">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-10 h-10 object-cover" 
            />
          </div>
          <div className="min-w-0">
            <div className="font-black text-xs text-slate-900 dark:text-slate-100 truncate flex items-center gap-1 font-display uppercase tracking-tight">
              <span>{currentUser.name}</span>
              {currentUser.role === "teacher" && (
                <Award className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0" />
              )}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 font-bold uppercase tracking-wide">
              <span className="bg-blue-105 dark:bg-blue-900/50 px-1.5 py-0.5 rounded-lg text-[8px] text-blue-700 dark:text-blue-300">
                {currentUser.role === "teacher" ? t("role.teacher") : t("role.student")}
              </span>
              <span className="truncate font-mono">{currentUser.class}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Translatable List items */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-full transition-all duration-200 text-xs font-bold leading-none cursor-pointer ${
                  isActive 
                    ? "bg-blue-600 dark:bg-blue-600 text-white font-black scale-[1.02] shadow-md shadow-blue-500/15" 
                    : "text-slate-500 dark:text-slate-400 hover:bg-slate-100/60 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white font-bold"
                }`}
              >
                <div className="flex items-center gap-3">
                  <IconComponent className={`w-4.5 h-4.5 ${isActive ? "text-white stroke-[2.5]" : "text-slate-450 dark:text-slate-500 stroke-[2]"}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge > 0 && (
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black shadow-sm ${
                    isActive ? "bg-blue-700 text-white" : "bg-red-500 text-white"
                  }`}>
                    {item.badge}
                  </span>
                )}
                {item.id === "blackboard" && (
                  <Sparkles className="w-3.5 h-3.5 text-yellow-501 tracking-wider animate-bounce" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Faculty Console Badge and Dynamic Profile Controls */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
        {currentUser.role === "teacher" && (
          <div className="p-2.5 bg-yellow-450/10 border border-yellow-450/20 dark:border-yellow-500/10 rounded-xl text-[9px] text-yellow-800 dark:text-yellow-405 font-mono font-black uppercase tracking-wider text-center">
            {t("sidebar.facultyControl")}
          </div>
        )}
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-between px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-600 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 rounded-lg transition text-xs font-extrabold cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            <span>{t("sidebar.logout")}</span>
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">{currentUser.studentId}</span>
        </button>
      </div>
    </aside>
  );
}
