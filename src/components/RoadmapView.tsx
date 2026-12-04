import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  FolderGit2,
  MessageSquare,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  CareerRoadmap,
  CompletionStats,
  DiagnosticProfile,
} from '../types/career';
import {
  STAGE_META,
  calculateWeekCompletion,
  isSchoolStage,
} from '../utils/careerLogic';

interface RoadmapViewProps {
  profile: DiagnosticProfile | null;
  roadmap: CareerRoadmap | null;
  currentWeek: 1 | 2 | 3 | 4;
  stats: CompletionStats;
  onToggleTask: (weekNumber: 1 | 2 | 3 | 4, taskId: string) => void;
  onToggleMiniProject: (weekNumber: 1 | 2 | 3 | 4) => void;
  onSelectCurrentWeek: (weekNumber: 1 | 2 | 3 | 4) => void;
  onGoToDiscover: () => void;
  onLoadClass10Demo: () => void;
  onLoadCollegeDemo: () => void;
  onAskAgentAboutWeek: (weekNumber: 1 | 2 | 3 | 4) => void;
}

export function RoadmapView({
  profile,
  roadmap,
  currentWeek,
  stats,
  onToggleTask,
  onToggleMiniProject,
  onSelectCurrentWeek,
  onGoToDiscover,
  onLoadClass10Demo,
  onLoadCollegeDemo,
  onAskAgentAboutWeek,
}: RoadmapViewProps) {
  const [expandedWeeks, setExpandedWeeks] = useState<Record<number, boolean>>({
    1: true,
    2: false,
    3: false,
    4: false,
  });

  useEffect(() => {
    setExpandedWeeks((prev) => ({
      ...prev,
      [currentWeek]: true,
    }));
  }, [currentWeek]);

  if (!roadmap) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-8 py-16">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-8">
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
            No active roadmap yet
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Pick your academic stage (Class 10, Class 11–12, or College) in Discover to generate a personalized 4-week plan, or launch a 1-click demo below.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onGoToDiscover}
              className="h-10 px-5 rounded-lg text-sm font-semibold bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              Start 4-Question Diagnostic
            </button>
            <button
              type="button"
              onClick={onLoadClass10Demo}
              className="h-10 px-4 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Demo: Class 10
            </button>
            <button
              type="button"
              onClick={onLoadCollegeDemo}
              className="h-10 px-4 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Demo: College
            </button>
          </div>
        </div>
      </div>
    );
  }

  const stage = roadmap.stage ?? profile?.stage ?? 'college';
  const isSchool = isSchoolStage(stage);
  const stageMeta = STAGE_META[stage];

  const toggleWeekExpanded = (weekNumber: number) => {
    setExpandedWeeks((prev) => ({
      ...prev,
      [weekNumber]: !prev[weekNumber],
    }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Career Path & Overall Progress Header */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
          <span className="font-semibold text-blue-600 dark:text-blue-400">
            {stageMeta.shortLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span>{roadmap.roadmapModeLabel}</span>
          {profile && (
            <>
              <span aria-hidden="true">·</span>
              <span>{profile.academicYear}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.branch}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{profile.weeklyHours} hrs / week</span>
            </>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="max-w-2xl">
            <h1
              data-testid="roadmap-track-title"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]"
            >
              {roadmap.trackTitle}
            </h1>

            {isSchool && roadmap.recommendedStream && (
              <div
                data-testid="recommended-stream-box"
                className="mt-3 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 px-3.5 py-2.5 text-xs"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Recommended Stream / Subject Combination:{' '}
                </span>
                <span className="font-semibold text-blue-700 dark:text-blue-300">
                  {roadmap.recommendedStream}
                </span>
              </div>
            )}

            {roadmap.rebalancedForExams && (
              <div
                data-testid="rebalanced-exams-banner"
                role="status"
                className="mt-3 rounded-lg border border-amber-300 dark:border-amber-800/80 bg-amber-50/80 dark:bg-amber-950/40 px-3.5 py-2.5 flex items-start gap-2.5 text-xs"
              >
                <SlidersHorizontal className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-amber-900 dark:text-amber-200">
                    Rebalanced for Exams
                  </span>
                  <p className="mt-0.5 text-amber-800/90 dark:text-amber-300/90">
                    {roadmap.rebalancedNote ||
                      'Pending tasks across Weeks 2–4 reduced by 50% while preserving all completed tasks.'}
                  </p>
                </div>
              </div>
            )}

            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {roadmap.summary}
            </p>

            {roadmap.targetRoles.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {isSchool ? 'Future directions:' : 'Target internship roles:'}
                </span>
                {roadmap.targetRoles.map((role, index) => (
                  <span key={role} className="inline-flex items-center gap-2">
                    {index > 0 && <span aria-hidden="true">/</span>}
                    <span>{role}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="md:w-56 shrink-0 pt-1">
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Plan completion
              </span>
              <span
                data-testid="roadmap-completion-pct"
                className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-50 tabular-nums"
              >
                {stats.percentage}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {stats.completedTasks} of {stats.totalTasks} tasks ·{' '}
              {stats.completedProjects} of {stats.totalProjects} mini-projects
            </p>
          </div>
        </div>
      </section>

      {/* Skill-Gap / Exploration Readiness Summary */}
      <section aria-labelledby="skill-gap-heading">
        <div className="flex items-baseline justify-between gap-4 mb-3">
          <h2
            id="skill-gap-heading"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            {isSchool ? 'Exploration & Readiness Breakdown' : 'Skill-Gap Breakdown'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Mapped across Weeks 1–4
          </span>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 overflow-hidden">
          {/* Mobile stacked view */}
          <ul className="sm:hidden divide-y divide-slate-100 dark:divide-slate-800/80">
            {roadmap.skillGaps.map((item) => {
              const statusClass =
                item.currentLevel === 'Known'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : item.currentLevel === 'Partial'
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-slate-700 dark:text-slate-300';
              return (
                <li key={item.skill} className="p-4 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.skill}
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      Week {item.targetWeek}
                    </span>
                  </div>
                  <div className={`text-xs font-semibold ${statusClass}`}>
                    {item.currentLevel === 'Known'
                      ? 'Known'
                      : item.currentLevel === 'Partial'
                      ? 'Partial foundation'
                      : 'Priority focus'}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.rationale}
                  </p>
                </li>
              );
            })}
          </ul>

          {/* Desktop table view */}
          <table className="hidden sm:table w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">{isSchool ? 'Foundation Area' : 'Skill Area'}</th>
                <th className="py-3 px-4">Readiness</th>
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Why it matters</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {roadmap.skillGaps.map((item) => {
                const statusClass =
                  item.currentLevel === 'Known'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : item.currentLevel === 'Partial'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-slate-700 dark:text-slate-300';
                return (
                  <tr
                    key={item.skill}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">
                      {item.skill}
                    </td>
                    <td className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${statusClass}`}>
                      {item.currentLevel === 'Known'
                        ? 'Known'
                        : item.currentLevel === 'Partial'
                        ? 'Partial foundation'
                        : 'Priority focus'}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      Week {item.targetWeek}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.rationale}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4 Expandable Weekly Cards */}
      <section aria-labelledby="weekly-plan-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="weekly-plan-heading"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            {roadmap.roadmapModeLabel}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Active focus: Week {currentWeek}
          </span>
        </div>

        <div className="space-y-3">
          {roadmap.weeks.map((week) => {
            const isExpanded = Boolean(expandedWeeks[week.weekNumber]);
            const isCurrent = currentWeek === week.weekNumber;
            const weekProgress = calculateWeekCompletion(week);
            const weekComplete = weekProgress.completed === weekProgress.total;

            return (
              <div
                key={week.weekNumber}
                data-testid={`week-card-${week.weekNumber}`}
                className={`rounded-xl border transition-colors bg-white dark:bg-slate-900/70 ${
                  isCurrent
                    ? 'border-blue-300 dark:border-blue-800'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleWeekExpanded(week.weekNumber)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 rounded-xl"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                        Week 0{week.weekNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{week.estimatedHours} hrs est.</span>
                      {isCurrent && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-blue-600 dark:text-blue-400">
                            Active week
                          </span>
                        </>
                      )}
                      {weekComplete && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            Completed
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {week.focusTheme}
                    </h3>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="hidden sm:flex items-center gap-2.5">
                      <div className="w-20 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            weekComplete
                              ? 'bg-emerald-600 dark:bg-emerald-500'
                              : 'bg-blue-600 dark:bg-blue-500'
                          }`}
                          style={{ width: `${weekProgress.percentage}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                        {weekProgress.completed}/{weekProgress.total}
                      </span>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-200 dark:border-slate-800">
                    <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800/80">
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {week.focusOutcome}
                      </p>
                      <div className="flex items-center gap-3 shrink-0">
                        {!isCurrent && (
                          <button
                            type="button"
                            onClick={() => onSelectCurrentWeek(week.weekNumber)}
                            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                          >
                            Set as active week
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onAskAgentAboutWeek(week.weekNumber)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Ask mentor</span>
                        </button>
                      </div>
                    </div>

                    {/* Checkable Weekly Tasks */}
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {week.tasks.map((task) => (
                        <li key={task.id}>
                          <label className="flex items-start gap-3.5 px-5 py-3.5 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors">
                            <input
                              type="checkbox"
                              checked={task.completed}
                              onChange={() =>
                                onToggleTask(week.weekNumber, task.id)
                              }
                              className="mt-1 h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-600 dark:bg-slate-950 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-baseline justify-between gap-3">
                                <span
                                  className={`text-sm font-medium ${
                                    task.completed
                                      ? 'line-through text-slate-400 dark:text-slate-500'
                                      : 'text-slate-900 dark:text-slate-100'
                                  }`}
                                >
                                  {task.title}
                                </span>
                                <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                                  {task.estimatedHours}h
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                {task.description}
                              </p>
                            </div>
                          </label>
                        </li>
                      ))}
                    </ul>

                    {/* Concrete Mini-Project */}
                    <div className="px-5 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 rounded-b-xl">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <FolderGit2 className="w-4 h-4 mt-0.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                              <span className="font-semibold text-slate-700 dark:text-slate-300">
                                Week {week.weekNumber} Mini-Project
                              </span>
                              {week.miniProject.tools.length > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{week.miniProject.tools.join(' · ')}</span>
                                </>
                              )}
                            </div>
                            <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {week.miniProject.title}
                            </h4>
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                              {week.miniProject.summary}
                            </p>
                            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-medium text-slate-700 dark:text-slate-300">
                                Deliverable:
                              </span>{' '}
                              {week.miniProject.deliverable}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleMiniProject(week.weekNumber)}
                          aria-pressed={week.miniProject.completed}
                          className={`h-9 px-3.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                            week.miniProject.completed
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>
                            {week.miniProject.completed ? 'Shipped' : 'Mark Shipped'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
