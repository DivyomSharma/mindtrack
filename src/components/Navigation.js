'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  ClipboardCheck, 
  BookOpen, 
  Heart, 
  Sparkles, 
  User, 
  LogOut, 
  Menu, 
  X 
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Assessments', href: '/assessments', icon: ClipboardCheck },
  { name: 'Journal', href: '/journal', icon: BookOpen },
  { name: 'Exercises', href: '/exercises', icon: Heart },
  { name: 'Recommendations', href: '/recommendations', icon: Sparkles },
  { name: 'Profile', href: '/profile', icon: User },
];

export default function Navigation({ session }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (response.ok) {
        router.refresh();
        router.push('/');
      }
    } catch (e) {
      console.error('Logout failed:', e);
    }
  };

  return (
    <>
      {/* Mobile Top Navbar */}
      <header className="md:hidden flex items-center justify-between bg-white px-6 py-4 border-b border-slate-100 shadow-sm w-full sticky top-0 z-30">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-bold text-lg shadow-sm shadow-indigo-200">
            M
          </div>
          <span className="font-semibold text-lg text-slate-800 tracking-tight">MindTrack</span>
        </Link>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="text-slate-500 hover:text-indigo-600 focus:outline-none p-1.5 rounded-lg hover:bg-slate-50 transition-colors"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile Sidebar overlay menu */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-20 flex flex-col bg-white pt-20 px-6 pb-6 shadow-xl animate-in slide-in-from-top duration-200">
          <nav className="flex-1 flex flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
                    isActive 
                      ? 'bg-indigo-50 text-indigo-600' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
          
          <div className="border-t border-slate-100 pt-4 mt-auto">
            <div className="px-4 py-3 mb-4 rounded-xl bg-slate-50">
              <p className="text-sm font-semibold text-slate-700">{session?.name}</p>
              <p className="text-xs text-slate-400 truncate">{session?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors font-medium rounded-xl"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-100 p-6 min-h-screen shrink-0 sticky top-0">
        <Link href="/dashboard" className="flex items-center gap-2.5 mb-8">
          <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-bold text-xl shadow-md shadow-indigo-100">
            M
          </div>
          <span className="font-bold text-xl text-slate-800 tracking-tight">MindTrack</span>
        </Link>

        <nav className="flex-1 flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
                  isActive 
                    ? 'bg-indigo-50 text-indigo-600' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 pt-5 mt-auto">
          <div className="px-4 py-3 mb-4 rounded-2xl bg-slate-50/70 border border-slate-100/50">
            <p className="text-sm font-semibold text-slate-700 truncate">{session?.name}</p>
            <p className="text-xs text-slate-400 truncate mt-0.5">{session?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3.5 px-4 py-3 text-red-500 hover:bg-red-50/80 hover:text-red-600 transition-colors font-medium rounded-xl"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
