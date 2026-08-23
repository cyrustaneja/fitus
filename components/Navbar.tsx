'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Dumbbell,
  Bot,
  TrendingUp,
  Flame,
  KeyRound,
  Sparkles,
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'Today', icon: LayoutDashboard },
  { href: '/food', label: 'Nutrition', icon: UtensilsCrossed },
  { href: '/workouts', label: 'Fitness', icon: Dumbbell },
  { href: '/coach', label: 'AI Coach', icon: Bot },
  { href: '/progress', label: 'Metrics', icon: TrendingUp },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <>
      {/* ─── Desktop Top Header ─── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/85 backdrop-blur-xl border-b border-black/[0.08] shadow-xs">
        <div className="max-w-6xl mx-auto px-4 h-15 flex items-center justify-between gap-4">

          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 active:scale-95 transition-transform">
            <div
              className="w-8.5 h-8.5 rounded-2xl flex items-center justify-center text-white text-base font-black shadow-xs bg-indigo-600"
            >
              F
            </div>
            <span className="font-heading text-lg font-black tracking-tight text-slate-900">
              FitUs
            </span>
            {/* Streak Tag */}
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60">
              <Flame className="w-3 h-3 text-indigo-600 fill-indigo-600" />
              14 Days
            </span>
          </Link>

          {/* Desktop Nav Pills */}
          <nav className="hidden md:flex items-center gap-1 bg-[#F0F3F8] p-1 rounded-2xl border border-black/[0.05]">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                    active
                      ? 'bg-white text-indigo-950 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-indigo-600' : ''}`} />
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Right Quick Controls */}
          <div className="flex items-center gap-2">
            <Link
              href="/onboarding"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl bg-indigo-50 text-indigo-900 border border-indigo-200/80 hover:bg-indigo-100 transition-colors active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>+ Setup Plan</span>
            </Link>

            <Link
              href="/login"
              className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors active:scale-95"
              title="Master Login / Switch User"
            >
              <KeyRound className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden sm:inline">Master Access</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ─── iOS Mobile Native Bottom Tab Bar ─── */}
      <div
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/85 backdrop-blur-2xl border-t border-black/[0.08] shadow-lg"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 8px) + 2px)' }}
      >
        <div className="grid grid-cols-5 items-center px-1 pt-1.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all duration-150 active:scale-90 ${
                  active ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5.5 h-5.5 ${active ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
                  {active && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-600" />
                  )}
                </div>
                <span className={`text-[10px] tracking-tight mt-1 ${active ? 'font-black text-indigo-950' : 'font-medium'}`}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
