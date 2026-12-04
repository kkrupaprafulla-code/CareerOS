import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowUp,
  Award,
  Check,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  AgentMessage,
  CareerRoadmap,
  CompletionStats,
  MilestoneBadge,
  RoadmapPatch,
  StudentStage,
} from '../types/career';
import { STAGE_META, getAgentQuickActions } from '../utils/careerLogic';

interface CareerAgentSidebarProps {
  stage: StudentStage;
  roadmap: CareerRoadmap | null;
  currentWeek: 1 | 2 | 3 | 4;
  stats: CompletionStats;
  badges: MilestoneBadge[];
  messages: AgentMessage[];
  isSending: boolean;
  agentError: string | null;
  draftPrompt: string;
  onDraftPromptChange: (value: string) => void;
  onSendMessage: (text: string) => Promise<void>;
  onApplyPatch: (messageId: string, patch: RoadmapPatch) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function CareerAgentSidebar({
  stage,
  roadmap,
  currentWeek,
  stats,
  badges,
  messages,
  isSending,
  agentError,
  draftPrompt,
  onDraftPromptChange,
  onSendMessage,
  onApplyPatch,
  isMobileOpen,
  onCloseMobile,
}: CareerAgentSidebarProps) {
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const effectiveStage: StudentStage = roadmap?.stage ?? stage;
  const quickActions = getAgentQuickActions(effectiveStage);
  const stageMeta = STAGE_META[effectiveStage];

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isSending]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draftPrompt.trim();
    if (!trimmed) {
      setLocalError('Enter a question or select a quick action below.');
      return;
    }
    setLocalError(null);
    onDraftPromptChange('');
    await onSendMessage(trimmed);
    inputRef.current?.focus();
  };

  const handleQuickAction = async (promptText: string) => {
    setLocalError(null);
    await onSendMessage(promptText);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Persistent Context Header */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 min-w-0">
            <h2 className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Career Agent
            </h2>
            <span
              data-testid="agent-active-stage"
              className="text-[11px] font-medium text-blue-600 dark:text-blue-400 truncate"
            >
              {stageMeta.shortLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close Career Agent panel"
            className="lg:hidden h-8 w-8 inline-flex items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Always displays active track, current week, and completion percentage */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
          <div>
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Active track
            </span>
            <p
              data-testid="agent-active-track"
              className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              {roadmap ? roadmap.trackTitle : 'Not assigned — complete Discover'}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Current week: </span>
              <span
                data-testid="agent-current-week"
                className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums"
              >
                Week {currentWeek} of 4
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Done: </span>
              <span
                data-testid="agent-completion-pct"
                className="font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums"
              >
                {stats.percentage}%
              </span>
            </div>
          </div>

          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
              style={{ width: `${stats.percentage}%` }}
            />
          </div>

          {/* 4 Unlockable Milestone Badges */}
          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Milestones
              </span>
              <span
                data-testid="milestones-count"
                className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums"
              >
                {badges.filter((b) => b.unlocked).length}/4
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  title={badge.description}
                  data-testid={`milestone-badge-${badge.id}`}
                  data-unlocked={badge.unlocked ? 'true' : 'false'}
                  className={`rounded-full px-2.5 py-1 border inline-flex items-center gap-1.5 text-[11px] font-medium transition-colors min-w-0 ${
                    badge.unlocked
                      ? 'border-emerald-300 dark:border-emerald-700/80 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {badge.unlocked ? (
                    <Award className="w-3 h-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Lock className="w-3 h-3 shrink-0 opacity-60" />
                  )}
                  <span className="truncate">{badge.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stage-Aware Quick Actions */}
      <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 shrink-0">
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
          Quick mentor actions · {stageMeta.shortLabel}
        </p>
        <div className="flex flex-col gap-1.5">
          {quickActions.map((action) => (
            <button
              key={action}
              type="button"
              disabled={isSending}
              onClick={() => handleQuickAction(action)}
              className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-600 hover:text-slate-900 dark:hover:text-white disabled:opacity-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {action}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation Thread */}
      <div
        className="flex-1 overflow-y-auto px-5 py-4 space-y-4"
        aria-live="polite"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mb-1">
                {isUser ? 'You' : 'Career Agent'}
              </span>
              <div
                className={`max-w-[92%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? 'bg-blue-600 dark:bg-blue-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                }`}
              >
                {msg.content}
              </div>

              {msg.proposedPatch && roadmap && (
                <div className="mt-2 w-full max-w-[92%] rounded-lg border border-blue-200 dark:border-blue-900/70 bg-blue-50/70 dark:bg-blue-950/30 p-3">
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    {msg.proposedPatch.summaryNote}
                  </p>
                  {msg.patchApplied ? (
                    <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <Check className="w-3.5 h-3.5" />
                      <span>Roadmap updated (completed tasks preserved)</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onApplyPatch(msg.id, msg.proposedPatch!)}
                      className="mt-2 h-8 px-3 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Apply update to Roadmap</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {isSending && (
          <div className="flex flex-col items-start">
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mb-1">
              Career Agent
            </span>
            <div className="rounded-xl px-3.5 py-2.5 text-xs bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              Reviewing your path and drafting advice...
            </div>
          </div>
        )}

        {(agentError || localError) && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/30 p-3 flex items-start gap-2 text-xs text-red-700 dark:text-red-300"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <span>{agentError || localError}</span>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Custom Input Box */}
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shrink-0"
      >
        <label htmlFor="career-agent-input" className="sr-only">
          Ask Career Agent a question
        </label>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            id="career-agent-input"
            type="text"
            value={draftPrompt}
            onChange={(e) => {
              onDraftPromptChange(e.target.value);
              if (localError) setLocalError(null);
            }}
            disabled={isSending}
            placeholder="Ask about tasks, projects, or pacing..."
            className="flex-1 h-10 px-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-blue-500 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isSending}
            aria-label="Send message to Career Agent"
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );

  return (
    <>
      {/* Persistent Desktop Right Sidebar */}
      <aside
        aria-label="Career Agent Mentor Sidebar"
        className="hidden lg:block w-[360px] xl:w-[380px] shrink-0 border-l border-slate-200 dark:border-slate-800 h-[calc(100vh-3.5rem)] sticky top-14"
      >
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Career Agent Mentor Drawer"
            className="relative z-10 w-full max-w-sm h-full border-l border-slate-200 dark:border-slate-800 shadow-xl"
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
