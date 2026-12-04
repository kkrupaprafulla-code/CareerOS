import { Moon, Sun } from 'lucide-react';
import type { ActiveView, StudentStage, ThemeMode } from '../types/career';

interface TopBarProps {
  activeView: ActiveView;
  hasRoadmap: boolean;
  stage: StudentStage;
  clarityXp: number;
  theme: ThemeMode;
  onSelectView: (view: ActiveView) => void;
  onToggleTheme: () => void;
  onStartNewDiagnostic: () => void;
  onLoadClass10Demo: () => void;
  onLoadCollegeDemo: () => void;
}

export function TopBar({
  activeView,
  hasRoadmap,
  stage,
  clarityXp,
  theme,
  onSelectView,
  onToggleTheme,
  onStartNewDiagnostic,
  onLoadClass10Demo,
  onLoadCollegeDemo,
}: TopBarProps) {
  const isClass10Active = hasRoadmap && stage === 'class_10';
  const isCollegeActive = hasRoadmap && stage === 'college';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
      <div className="h-14 px-4 sm:px-6 flex items-center justify-between gap-2 sm:gap-5">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectView(hasRoadmap ? 'roadmap' : 'discover');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-sm"
        >
          CareerOS
        </a>

        {/* Zone 2: Clean single-line text navigation */}
        <nav aria-label="Primary workspace navigation" className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => onSelectView('discover')}
            className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
              activeView === 'discover'
                ? 'border-blue-600 dark:border-blue-500 text-slate-900 dark:text-slate-50'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Discover
          </button>
          <button
            type="button"
            onClick={() => onSelectView('roadmap')}
            className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
              activeView === 'roadmap'
                ? 'border-blue-600 dark:border-blue-500 text-slate-900 dark:text-slate-50'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Roadmap
          </button>
        </nav>

        {/* Zone 3: Career Clarity Meter + Dual 1-click demos (desktop) + theme + CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            data-testid="clarity-meter-desktop"
            aria-label={`Clarity Score: ${clarityXp} of 100 XP`}
            className="hidden lg:flex flex-col justify-center gap-1 min-w-[154px] pr-2.5 border-r border-slate-200 dark:border-slate-800"
          >
            <div className="flex items-baseline justify-between gap-2 text-[11px] leading-none">
              <span className="font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Clarity Score
              </span>
              <span
                data-testid="clarity-xp-value"
                className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap"
              >
                {clarityXp} / 100 XP
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
                style={{ width: `${clarityXp}%` }}
              />
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1.5 pr-1 border-r border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onLoadClass10Demo}
              data-testid="demo-class10-btn"
              className={`h-8 px-2.5 inline-flex items-center justify-center rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isClass10Active
                  ? 'border-blue-600 dark:border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              Demo: Class 10
            </button>
            <button
              type="button"
              onClick={onLoadCollegeDemo}
              data-testid="demo-college-btn"
              className={`h-8 px-2.5 inline-flex items-center justify-center rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isCollegeActive
                  ? 'border-blue-600 dark:border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              Demo: College
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {hasRoadmap && activeView === 'roadmap' ? (
            <button
              type="button"
              onClick={onStartNewDiagnostic}
              className="h-9 px-3 sm:px-4 inline-flex items-center justify-center rounded-lg text-xs font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span className="sm:hidden">New Plan</span>
              <span className="hidden sm:inline">Retake Diagnostic</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectView(hasRoadmap ? 'roadmap' : 'discover')}
              className="h-9 px-3 sm:px-4 inline-flex items-center justify-center rounded-lg text-xs font-semibold bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {hasRoadmap ? 'Open Plan' : 'Start Plan'}
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile clarity & demo strip below header on narrow screens */}
      <div className="lg:hidden border-t border-slate-100 dark:border-slate-800/80 px-4 py-1.5 flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-950">
        <span
          data-testid="clarity-xp-mobile"
          className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap"
        >
          Clarity: {clarityXp} XP
        </span>
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onLoadClass10Demo}
            className={`h-7 px-2.5 inline-flex items-center justify-center rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              isClass10Active
                ? 'border-blue-600 dark:border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            Demo: Class 10
          </button>
          <button
            type="button"
            onClick={onLoadCollegeDemo}
            className={`h-7 px-2.5 inline-flex items-center justify-center rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              isCollegeActive
                ? 'border-blue-600 dark:border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            Demo: College
          </button>
        </div>
      </div>
    </header>
  );
}
