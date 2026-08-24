'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, PlusCircle, Activity, User } from 'lucide-react';

export default function BottomNav() {
  const pathname = usePathname();

  // Hide nav on auth and onboarding screens
  if (['/login', '/signup', '/onboarding'].includes(pathname)) {
    return null;
  }

  const navItems = [
    { name: 'Journey', href: '/', icon: Compass },
    { name: 'Log', href: '/log', icon: PlusCircle },
    { name: 'Progress', href: '/progress', icon: Activity },
    { name: 'Profile', href: '/profile', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t border-slate-200 pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.03)]">
      <div className="max-w-md mx-auto px-6 h-16 flex items-center justify-between">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={`flex flex-col items-center justify-center w-16 h-full transition-all duration-300 ${isActive ? 'text-emerald-600 scale-110' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <div className={`relative flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${isActive && item.name === 'Log' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 -translate-y-2' : ''}`}>
                <Icon className={`w-5 h-5 ${isActive && item.name === 'Log' ? 'text-white' : ''}`} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-[10px] font-bold mt-0.5 ${isActive && item.name === 'Log' ? 'opacity-0 h-0' : ''}`}>{item.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
