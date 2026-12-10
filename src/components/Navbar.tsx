import React, { useState } from 'react';
import { Menu, X, Globe, LogOut, LayoutDashboard } from 'lucide-react';
import { Logo } from './Logo';
import { Language, User } from '../types';
import { t } from '../data/translations';

export type RouteKey =
  | 'home'
  | 'find-jobs'
  | 'find-workers'
  | 'job-details'
  | 'how-it-works'
  | 'about'
  | 'contact'
  | 'login'
  | 'register'
  | 'worker-dashboard'
  | 'worker-profile'
  | 'employer-dashboard'
  | 'post-job'
  | 'admin-dashboard'
  | 'privacy'
  | 'terms';

interface NavbarProps {
  currentRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
  currentUser: User | null;
  onLogout: () => void;
  lang: Language;
  onToggleLang: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  currentUser,
  onLogout,
  lang,
  onToggleLang,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; route: RouteKey }[] = [
    { label: t(lang, 'navHome'), route: 'home' },
    { label: t(lang, 'navFindJobs'), route: 'find-jobs' },
    { label: t(lang, 'navFindWorkers'), route: 'find-workers' },
    { label: t(lang, 'navHowItWorks'), route: 'how-it-works' },
    { label: t(lang, 'navAbout'), route: 'about' },
    { label: t(lang, 'navContact'), route: 'contact' },
  ];

  const dashboardRoute: RouteKey =
    currentUser?.role === 'admin'
      ? 'admin-dashboard'
      : currentUser?.role === 'employer'
      ? 'employer-dashboard'
      : 'worker-dashboard';

  const handleLink = (route: RouteKey) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="text-left focus:outline-none cursor-pointer shrink-0"
          aria-label="KaamConnect Home"
        >
          <Logo />
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
          {navItems.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLink(item.route)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0F294A] border-[#0F294A] font-semibold'
                    : 'border-transparent hover:text-[#0F294A] hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language + Primary Action */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Switch Language / ಭಾಷೆ ಬದಲಾಯಿಸಿ"
          >
            <Globe className="w-3.5 h-3.5 text-[#0F294A]" />
            <span>{lang === 'en' ? 'ಕನ್ನಡ' : 'English'}</span>
          </button>

          {currentUser ? (
            <>
              <button
                type="button"
                onClick={() => handleLink(dashboardRoute)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] hover:bg-[#173a66] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                {t(lang, 'navDashboard')}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-red-700 border border-slate-200 hover:border-red-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t(lang, 'navLogout')}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleLink('login')}
                className="px-3.5 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t(lang, 'navLogin')}
              </button>
              <button
                type="button"
                onClick={() => handleLink('register')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] hover:bg-[#173a66] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t(lang, 'navRegister')}
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-md"
          >
            <Globe className="w-3.5 h-3.5" />
            {lang === 'en' ? 'ಕನ್ನಡ' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 text-slate-700 rounded-lg hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleLink(item.route)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentRoute === item.route
                  ? 'bg-[#0F294A]/5 text-[#0F294A] font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-2">
            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => handleLink(dashboardRoute)}
                  className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#0F294A] rounded-lg"
                >
                  {t(lang, 'navDashboard')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileOpen(false);
                  }}
                  className="py-2.5 px-4 text-sm font-medium text-red-700 border border-red-200 rounded-lg"
                >
                  {t(lang, 'navLogout')}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleLink('login')}
                  className="flex-1 py-2.5 px-4 text-sm font-semibold text-[#0F294A] border border-[#0F294A] rounded-lg"
                >
                  {t(lang, 'navLogin')}
                </button>
                <button
                  type="button"
                  onClick={() => handleLink('register')}
                  className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#0F294A] rounded-lg"
                >
                  {t(lang, 'navRegister')}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
