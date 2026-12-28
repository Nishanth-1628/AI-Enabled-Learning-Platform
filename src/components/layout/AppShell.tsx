'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  CheckSquare,
  ChevronLeft,
  Code2,
  Compass,
  Flame,
  History,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Mic,
  Sparkles,
  User,
  X,
  Zap,
} from 'lucide-react';
import { signOutAction } from '@/app/auth/actions';
import type { StudentProfile } from '@/types/database';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/daily-tasks', label: 'Daily Tasks', icon: CheckSquare },
  { href: '/coding', label: 'Coding & Editor', icon: Code2 },
  { href: '/communication', label: 'Communication Test', icon: Mic },
  { href: '/reading', label: 'Reading Test', icon: BookOpen },
  { href: '/assistant', label: 'AI Assistant', icon: Bot },
  { href: '/learning-path', label: 'Learning Path', icon: Compass },
  { href: '/analytics', label: 'Performance Analysis', icon: BarChart3 },
  { href: '/history', label: 'History', icon: History },
  { href: '/reminders', label: 'Email Reminders', icon: Mail },
  { href: '/profile', label: 'Student Profile', icon: User },
];

function getInitials(name: string, email: string): string {
  const source = (name || email || 'ST').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AppShell({
  profile,
  children,
}: {
  profile: StudentProfile;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadDot, setUnreadDot] = useState(true);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const initials = getInitials(profile.full_name, profile.email);

  const sidebarContent = (isMobile = false) => {
    const isMini = !isMobile && collapsed;
    return (
      <div className="flex flex-col h-full">
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/70">
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 overflow-hidden"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 via-violet-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/25 shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            {!isMini && (
              <div className="truncate">
                <div className="font-display font-bold text-sm tracking-tight text-white flex items-center gap-1.5">
                  SkillPulse{' '}
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-500/20 text-cyan-300 border border-blue-500/30">
                    AI
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">Student Learning OS</div>
              </div>
            )}
          </Link>

          {!isMobile ? (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex w-7 h-7 rounded-lg items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800/80 transition cursor-pointer"
            >
              <ChevronLeft
                className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`}
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="lg:hidden w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800/80"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {!isMini && (
            <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Navigation
            </div>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                onClick={() => setMobileOpen(false)}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200 ${
                  isMini ? 'justify-center px-0' : ''
                } ${
                  active
                    ? 'bg-gradient-to-r from-blue-500/20 to-violet-500/15 text-white border-blue-500/35 shadow-[0_0_18px_rgba(59,130,246,0.15)]'
                    : 'text-slate-400 border-transparent hover:text-slate-100 hover:bg-slate-800/50'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-[20%] h-[60%] w-[3px] rounded-r bg-gradient-to-b from-blue-500 to-violet-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                )}
                <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-cyan-300' : ''}`} />
                {!isMini && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom DB Status, Profile & Sign Out */}
        <div className="p-3 border-t border-slate-800/70 space-y-2.5 bg-slate-950/30">
          <div
            className={`flex items-center ${
              isMini ? 'justify-center px-1' : 'justify-between px-2.5'
            } py-1.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20`}
          >
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              {!isMini && (
                <span className="text-[11px] font-medium text-emerald-300">
                  Connected · Live Sync
                </span>
              )}
            </div>
            {!isMini && <span className="text-[10px] text-slate-500">DB</span>}
          </div>

          <Link
            href="/profile"
            onClick={() => setMobileOpen(false)}
            className={`w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/60 transition group ${
              isMini ? 'justify-center' : ''
            }`}
          >
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-display font-bold text-xs text-white ring-2 ring-blue-500/30">
                {initials}
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
            </div>
            {!isMini && (
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-white truncate group-hover:text-cyan-300 transition">
                  {profile.full_name || 'Student'}
                </div>
                <div className="text-[11px] text-slate-400 truncate">{profile.target_role}</div>
              </div>
            )}
          </Link>

          <form action={signOutAction}>
            <button
              type="submit"
              title="Sign Out"
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/40 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!isMini && <span>Sign Out</span>}
            </button>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="relative min-h-screen bg-[#050816] text-slate-100 flex">
      <div className="ambient-bg" />

      {/* Desktop Sidebar */}
      <aside
        className={`relative z-30 hidden lg:flex flex-col shrink-0 sticky top-0 h-screen glass-panel border-r border-slate-800/80 transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] glass-panel border-r border-slate-800 h-full z-10">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 glass-panel border-b border-slate-800/70 px-4 lg:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/70 transition"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-slate-400">Target:</span>
              <span className="font-semibold text-white truncate max-w-[200px]">
                {profile.target_role}
              </span>
            </div>
            <div className="sm:hidden font-display font-bold text-sm text-white truncate">
              SkillPulse AI
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Streak Counter */}
            <div
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/25 text-xs font-semibold text-orange-300"
              title="Current Learning Streak"
            >
              <Flame className="w-4 h-4 text-orange-400 animate-flame" />
              <span>{profile.streak_days}</span>
              <span className="hidden md:inline text-orange-300/80 font-normal">Day Streak</span>
            </div>

            {/* XP Points */}
            <div
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/25 text-xs font-semibold text-violet-300"
              title="Total XP Earned"
            >
              <Zap className="w-3.5 h-3.5 text-violet-400" />
              <span>{profile.xp_points.toLocaleString()}</span>
              <span className="text-violet-300/75 font-normal">XP</span>
            </div>

            {/* Overall Score */}
            <div
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-xs font-semibold text-cyan-300"
              title="Overall Performance Score"
            >
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>{profile.overall_score}%</span>
            </div>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent hover:border-slate-700/80 transition cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadDot && (
                  <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] glass-panel rounded-2xl border border-slate-700/70 shadow-2xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-slate-800">
                    <span className="text-xs font-semibold text-white">Notifications</span>
                    <button
                      type="button"
                      onClick={() => {
                        setUnreadDot(false);
                        setNotifOpen(false);
                      }}
                      className="text-[11px] text-cyan-400 hover:text-cyan-300 cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="space-y-2 text-xs">
                    <Link
                      href="/coding"
                      onClick={() => setNotifOpen(false)}
                      className="block p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 hover:border-blue-400/40"
                    >
                      <div className="font-medium text-white">AI Assessment Ready</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Test your {profile.preferred_language} logic in the Coding Lab.
                      </div>
                    </Link>
                    <Link
                      href="/daily-tasks"
                      onClick={() => setNotifOpen(false)}
                      className="block p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/40 hover:border-slate-600"
                    >
                      <div className="font-medium text-white">
                        {profile.streak_days}-Day Learning Streak
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Complete daily tasks to grow your {profile.xp_points} XP.
                      </div>
                    </Link>
                    <Link
                      href="/reminders"
                      onClick={() => setNotifOpen(false)}
                      className="block p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/40 hover:border-slate-600"
                    >
                      <div className="font-medium text-white">Email Reminders</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {profile.reminder_enabled
                          ? `Scheduled daily at ${profile.reminder_time}`
                          : 'Reminders paused — click to enable'}
                      </div>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/profile"
              title="Student Profile"
              className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-display font-bold text-xs text-white ring-2 ring-slate-700/80 hover:ring-blue-500/60 transition shrink-0"
            >
              {initials}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
