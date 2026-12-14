import {
  Activity,
  Banknote,
  Building2,
  GitBranch,
  Info,
  Menu,
  Moon,
  Sun,
  Users,
  X,
} from 'lucide-react';
import {useEffect, useState, type ReactNode} from 'react';
import {NavLink, useLocation} from 'react-router-dom';
import {useAppContext} from '../context/AppContext';
import {getDataBaseUrl} from '../services/dataClient';
import {formatTimestamp} from '../utils/formatters';

interface NavItem {
  to: string;
  label: string;
  icon: typeof Activity;
}

const NAV_ITEMS: NavItem[] = [
  {to: '/', label: 'Overview', icon: Activity},
  {to: '/admissions', label: 'Admissions & Encounters', icon: Building2},
  {to: '/claims', label: 'Claims & Costs', icon: Banknote},
  {to: '/patients', label: 'Patients', icon: Users},
  {to: '/pipeline', label: 'Pipeline Health', icon: GitBranch},
  {to: '/about', label: 'About', icon: Info},
];

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Overview',
  '/admissions': 'Admissions & Encounters',
  '/claims': 'Claims & Costs',
  '/patients': 'Patients',
  '/pipeline': 'Pipeline Health',
  '/about': 'About',
};

function BrandLogo() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-teal-600 dark:text-teal-400"
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M5.5 12.5H8.5L10.25 8.5L13.25 16L15.25 11.5H18.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Layout({children}: {children: ReactNode}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {theme, toggleTheme, timeWindow, setTimeWindow, lastUpdated} =
    useAppContext();
  const location = useLocation();

  const currentTitle = ROUTE_TITLES[location.pathname] ?? 'Overview';
  const showWindowControl =
    location.pathname === '/' ||
    location.pathname === '/admissions' ||
    location.pathname === '/claims';
  const dataSource = getDataBaseUrl();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex h-14 items-center gap-2.5 border-b border-slate-200 px-5 dark:border-slate-800">
          <BrandLogo />
          <NavLink
            to="/"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-100"
          >
            MediFlow
          </NavLink>
        </div>

        <nav
          aria-label="Primary navigation"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({isActive}) =>
                  `flex min-h-[40px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-3 dark:border-slate-800">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="flex min-h-[40px] w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              {theme === 'light' ? (
                <Moon className="h-4 w-4 text-slate-500" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
              )}
              <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
            </span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {theme === 'light' ? 'Off' : 'On'}
            </span>
          </button>

          <p className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
            Source: {dataSource}
          </p>
        </div>
      </aside>

      {/* Mobile Sticky Header (<= 56px, well under 15% mobile height) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <NavLink
            to="/"
            className="flex items-center gap-2 font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-100"
          >
            <BrandLogo />
            <span>MediFlow</span>
          </NavLink>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {theme === 'light' ? (
            <Moon className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl dark:bg-[#111827]">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <BrandLogo />
                <span className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                  MediFlow
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Mobile primary navigation"
              className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({isActive}) =>
                      `flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                        isActive
                          ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="border-t border-slate-200 p-4 dark:border-slate-800">
              <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                Source: {dataSource}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Contextual Top Bar */}
        <div className="border-b border-slate-200 bg-white/90 px-4 py-3 sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-[#111827]/90">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-500 dark:text-slate-400">
                MediFlow
              </span>
              <span
                aria-hidden="true"
                className="text-slate-300 dark:text-slate-600"
              >
                /
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {currentTitle}
              </span>
            </div>

            {showWindowControl && (
              <div
                role="group"
                aria-label="Reporting time window"
                className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800"
              >
                <button
                  type="button"
                  onClick={() => setTimeWindow('12m')}
                  className={`min-h-[32px] whitespace-nowrap shrink-0 rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                    timeWindow === '12m'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  Last 12 Months
                </button>
                <button
                  type="button"
                  onClick={() => setTimeWindow('24m')}
                  className={`min-h-[32px] whitespace-nowrap shrink-0 rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                    timeWindow === '24m'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  24 Months
                </button>
              </div>
            )}
          </div>
        </div>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-[#111827]">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-slate-400">
            <p className="tabular-nums">
              Synthetic data only. Last updated:{' '}
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {lastUpdated ? formatTimestamp(lastUpdated) : 'Loading...'}
              </span>
            </p>
            <div className="flex items-center gap-3">
              <NavLink
                to="/pipeline"
                className="hover:text-teal-700 hover:underline dark:hover:text-teal-300"
              >
                Pipeline Health
              </NavLink>
              <span aria-hidden="true">·</span>
              <NavLink
                to="/about"
                className="hover:text-teal-700 hover:underline dark:hover:text-teal-300"
              >
                Architecture &amp; Repo
              </NavLink>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
