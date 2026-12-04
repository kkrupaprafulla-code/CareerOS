import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, MessageSquare } from 'lucide-react';
import { CareerAgentSidebar } from './components/CareerAgentSidebar';
import { DiscoverView } from './components/DiscoverView';
import { RoadmapView } from './components/RoadmapView';
import { TopBar } from './components/TopBar';
import type {
  ActiveView,
  AgentMessage,
  AppState,
  CareerRoadmap,
  DiagnosticProfile,
  DiscoveredTrack,
  MilestoneBadgeId,
  RoadmapPatch,
  StudentStage,
} from './types/career';
import {
  STAGE_META,
  applyRoadmapPatch,
  buildClass10DemoBundle,
  buildCollegeDemoBundle,
  calculateCareerClarityXp,
  calculateCompletionStats,
  createInitialState,
  getCurrentActiveWeek,
  getMilestoneBadges,
  isRebalanceMessage,
  loadAppState,
  rebalanceRoadmapForExams,
  saveAppState,
  toggleMiniProjectInRoadmap,
  toggleTaskInRoadmap,
} from './utils/careerLogic';
import { buildFallbackAgentResponse } from './utils/careerFallback';

function resolveInitialState(): AppState {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const seeded = createInitialState(true);
      saveAppState(seeded);
      return seeded;
    }
    const stored = loadAppState();
    if (stored) {
      return stored;
    }
  }
  return createInitialState(false);
}

async function postJsonWithTimeout<T>(
  url: string,
  payload: unknown,
  timeoutMs = 65000
): Promise<{ ok: boolean; data: T & { error?: string } }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const rawText = await response.text();
    let parsed: (T & { error?: string }) | null = null;
    try {
      parsed = rawText ? (JSON.parse(rawText) as T & { error?: string }) : ({} as T & { error?: string });
    } catch {
      throw new Error(
        response.ok
          ? 'Received an unexpected response from the server. Please try again.'
          : `Server error (${response.status}). Please retry in a moment.`
      );
    }
    return { ok: response.ok, data: parsed };
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Request timed out while waiting for the AI mentor. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(() => resolveInitialState());
  const [isDiscoveringTracks, setIsDiscoveringTracks] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingTrackId, setGeneratingTrackId] = useState<string | null>(null);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [isSendingAgent, setIsSendingAgent] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);
  const [draftPrompt, setDraftPrompt] = useState('');
  const [isMobileAgentOpen, setIsMobileAgentOpen] = useState(false);
  const [milestoneToast, setMilestoneToast] = useState<{
    id: number;
    title: string;
    rewardLabel: string;
  } | null>(null);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Persist all progress immediately to localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const stats = useMemo(
    () => calculateCompletionStats(state.roadmap),
    [state.roadmap]
  );

  const clarityXp = useMemo(() => calculateCareerClarityXp(state), [state]);
  const badges = useMemo(() => getMilestoneBadges(state), [state]);

  const prevUnlockedRef = useRef<Set<MilestoneBadgeId> | null>(null);
  useEffect(() => {
    const currentUnlocked = new Set(
      badges.filter((b) => b.unlocked).map((b) => b.id)
    );
    if (prevUnlockedRef.current === null) {
      prevUnlockedRef.current = currentUnlocked;
      return;
    }
    const newlyUnlocked = badges.filter(
      (b) => b.unlocked && !prevUnlockedRef.current!.has(b.id)
    );
    prevUnlockedRef.current = currentUnlocked;

    if (newlyUnlocked.length > 0) {
      const target = newlyUnlocked[0];
      setMilestoneToast({
        id: Date.now(),
        title: target.title,
        rewardLabel: target.rewardLabel,
      });
    }
  }, [badges]);

  useEffect(() => {
    if (!milestoneToast) return;
    const timer = setTimeout(() => {
      setMilestoneToast(null);
    }, 3000);
    return () => clearTimeout(timer);
  }, [milestoneToast]);

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleSelectView = (view: ActiveView) => {
    setState((prev) => ({
      ...prev,
      activeView: view,
    }));
  };

  const handleChangeStage = (nextStage: StudentStage) => {
    setGenerateError(null);
    setState((prev) => {
      if (prev.stage === nextStage) return prev;
      const keepMatchingTracks = prev.profile?.stage === nextStage;
      return {
        ...prev,
        stage: nextStage,
        discoveredTracks: keepMatchingTracks ? prev.discoveredTracks : [],
      };
    });
  };

  const handleDiscoverTracks = async (profile: DiagnosticProfile) => {
    setIsDiscoveringTracks(true);
    setGenerateError(null);
    try {
      const { ok, data } = await postJsonWithTimeout<{ tracks?: DiscoveredTrack[] }>(
        '/api/tracks/discover',
        { profile }
      );
      if (!ok || !Array.isArray(data.tracks) || data.tracks.length === 0) {
        throw new Error(data.error || 'Could not discover tailored career tracks.');
      }

      setState((prev) => ({
        ...prev,
        stage: profile.stage,
        profile,
        discoveredTracks: data.tracks!,
        selectedTrack: null,
      }));
    } catch (err: unknown) {
      setGenerateError(
        err instanceof Error ? err.message : 'Network error while discovering tracks.'
      );
    } finally {
      setIsDiscoveringTracks(false);
    }
  };

  const handleSelectTrackAndGenerateRoadmap = async (track: DiscoveredTrack) => {
    if (!state.profile) {
      setGenerateError('Complete the 4-question diagnostic first.');
      return;
    }

    setIsGenerating(true);
    setGeneratingTrackId(track.id);
    setGenerateError(null);
    try {
      const { ok, data } = await postJsonWithTimeout<{ roadmap?: CareerRoadmap }>(
        '/api/roadmap/generate',
        {
          profile: state.profile,
          selectedTrack: track,
        }
      );
      if (!ok || !data.roadmap) {
        throw new Error(data.error || 'Could not generate your 4-week roadmap.');
      }

      const generated = data.roadmap;
      setState((prev) => ({
        ...prev,
        stage: generated.stage,
        selectedTrack: track,
        roadmap: generated,
        currentWeek: 1,
        activeView: 'roadmap',
        messages: [
          ...prev.messages,
          {
            id: `track-ready-${Date.now()}`,
            role: 'assistant',
            content: `Locked in "${generated.trackTitle}" (${track.matchScore}% match)${
              generated.recommendedStream
                ? ` · Recommended stream: ${generated.recommendedStream}`
                : ''
            }. Your ${generated.roadmapModeLabel} is calibrated for ${
              prev.profile?.weeklyHours ?? 6
            } hrs/week starting with Week 1: ${generated.weeks[0]?.focusTheme ?? 'Foundations'}.`,
            createdAt: new Date().toISOString(),
          },
        ],
      }));
    } catch (err: unknown) {
      setGenerateError(
        err instanceof Error ? err.message : 'Network error while generating roadmap.'
      );
    } finally {
      setIsGenerating(false);
      setGeneratingTrackId(null);
    }
  };

  const handleLoadClass10Demo = () => {
    const bundle = buildClass10DemoBundle();
    setGenerateError(null);
    setAgentError(null);
    setState((prev) => ({
      ...prev,
      stage: 'class_10',
      profile: bundle.profile,
      discoveredTracks: bundle.tracks,
      selectedTrack: bundle.selectedTrack,
      roadmap: bundle.roadmap,
      currentWeek: getCurrentActiveWeek(bundle.roadmap),
      activeView: 'roadmap',
      messages: [
        ...prev.messages,
        {
          id: `demo-c10-${Date.now()}`,
          role: 'assistant',
          content:
            'Loaded Demo: Class 10 (CBSE · Math & Computers, dislikes rote memorization, 5 hrs/wk). Recommended stream: MPC + Computer Science with a 4-week "Try Before You Choose" exploration plan.',
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  };

  const handleLoadCollegeDemo = () => {
    const bundle = buildCollegeDemoBundle();
    setGenerateError(null);
    setAgentError(null);
    setState((prev) => ({
      ...prev,
      stage: 'college',
      profile: bundle.profile,
      discoveredTracks: bundle.tracks,
      selectedTrack: bundle.selectedTrack,
      roadmap: bundle.roadmap,
      currentWeek: getCurrentActiveWeek(bundle.roadmap),
      activeView: 'roadmap',
      messages: [
        ...prev.messages,
        {
          id: `demo-college-${Date.now()}`,
          role: 'assistant',
          content:
            'Loaded Demo: College (2nd-year CSE · Python, HTML/CSS, Git & GitHub, 6 hrs/wk · Backend & AI Systems). Try the quick mentor actions above to rebalance for mid-sem exams or draft resume bullets.',
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  };

  const handleLoadStageDemo = (targetStage: StudentStage) => {
    if (targetStage === 'class_10' || targetStage === 'class_11_12') {
      handleLoadClass10Demo();
      return;
    }
    handleLoadCollegeDemo();
  };

  const handleToggleTask = (weekNumber: 1 | 2 | 3 | 4, taskId: string) => {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      const updatedRoadmap = toggleTaskInRoadmap(prev.roadmap, weekNumber, taskId);
      return {
        ...prev,
        roadmap: updatedRoadmap,
        currentWeek: getCurrentActiveWeek(updatedRoadmap),
      };
    });
  };

  const handleToggleMiniProject = (weekNumber: 1 | 2 | 3 | 4) => {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      const updatedRoadmap = toggleMiniProjectInRoadmap(prev.roadmap, weekNumber);
      return {
        ...prev,
        roadmap: updatedRoadmap,
        currentWeek: getCurrentActiveWeek(updatedRoadmap),
      };
    });
  };

  const handleSelectCurrentWeek = (weekNumber: 1 | 2 | 3 | 4) => {
    setState((prev) => ({
      ...prev,
      currentWeek: weekNumber,
    }));
  };

  const handleSendAgentMessage = async (text: string) => {
    const userMessage: AgentMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };
    const rebalanceRequested = isRebalanceMessage(text);
    const roadmapSnapshot = state.roadmap;
    const optimisticPatch =
      rebalanceRequested && roadmapSnapshot
        ? rebalanceRoadmapForExams(roadmapSnapshot, state.currentWeek).patch
        : null;

    setAgentError(null);
    setIsSendingAgent(true);
    setState((prev) => {
      const nextRoadmap =
        rebalanceRequested && prev.roadmap
          ? rebalanceRoadmapForExams(prev.roadmap, prev.currentWeek).updatedRoadmap
          : prev.roadmap;
      const nextState: AppState = {
        ...prev,
        roadmap: nextRoadmap,
        currentWeek: nextRoadmap ? getCurrentActiveWeek(nextRoadmap) : prev.currentWeek,
        messages: [...prev.messages, userMessage],
      };
      saveAppState(nextState);
      return nextState;
    });

    try {
      const { ok, data } = await postJsonWithTimeout<{
        reply?: string;
        proposedPatch?: RoadmapPatch | null;
      }>('/api/agent/chat', {
        message: text,
        stage: roadmapSnapshot?.stage ?? state.stage,
        profile: state.profile,
        roadmap: roadmapSnapshot,
        currentWeek: state.currentWeek,
        completionPercentage: stats.percentage,
        history: state.messages.slice(-6).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      if (!ok || !data.reply) {
        throw new Error(data.error || 'Career Agent could not respond right now.');
      }

      const incomingPatch =
        data.proposedPatch &&
        Array.isArray(data.proposedPatch.updatedWeeks) &&
        data.proposedPatch.updatedWeeks.length > 0
          ? {
              ...data.proposedPatch,
              isExamRebalance:
                Boolean(data.proposedPatch.isExamRebalance) || rebalanceRequested,
            }
          : optimisticPatch;

      const hasPatch = Boolean(
        incomingPatch && incomingPatch.updatedWeeks.length > 0
      );

      setState((prev) => {
        const nextRoadmap =
          hasPatch && prev.roadmap && incomingPatch
            ? prev.roadmap.rebalancedForExams && rebalanceRequested
              ? prev.roadmap
              : applyRoadmapPatch(prev.roadmap, incomingPatch, {
                  isRebalance: rebalanceRequested,
                })
            : prev.roadmap;

        const assistantMessage: AgentMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data.reply!,
          createdAt: new Date().toISOString(),
          proposedPatch: incomingPatch ?? null,
          patchApplied: Boolean(
            (hasPatch || (rebalanceRequested && prev.roadmap?.rebalancedForExams)) &&
              prev.roadmap
          ),
        };

        const nextState: AppState = {
          ...prev,
          roadmap: nextRoadmap,
          currentWeek: nextRoadmap ? getCurrentActiveWeek(nextRoadmap) : prev.currentWeek,
          messages: [...prev.messages, assistantMessage],
        };
        saveAppState(nextState);
        return nextState;
      });
    } catch {
      const fallback = buildFallbackAgentResponse({
        message: text,
        stage: roadmapSnapshot?.stage ?? state.stage,
        profile: state.profile,
        roadmap: roadmapSnapshot,
        currentWeek: state.currentWeek,
        completionPercentage: stats.percentage,
      });

      setState((prev) => {
        const fallbackPatch = fallback.proposedPatch ?? optimisticPatch;
        const hasPatch = Boolean(
          fallbackPatch && fallbackPatch.updatedWeeks.length > 0
        );
        const nextRoadmap =
          hasPatch && prev.roadmap && fallbackPatch
            ? prev.roadmap.rebalancedForExams && rebalanceRequested
              ? prev.roadmap
              : applyRoadmapPatch(prev.roadmap, fallbackPatch, {
                  isRebalance: rebalanceRequested,
                })
            : prev.roadmap;

        const assistantMessage: AgentMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: fallback.reply,
          createdAt: new Date().toISOString(),
          proposedPatch: fallbackPatch ?? null,
          patchApplied: Boolean(hasPatch && prev.roadmap),
        };

        const nextState: AppState = {
          ...prev,
          roadmap: nextRoadmap,
          currentWeek: nextRoadmap ? getCurrentActiveWeek(nextRoadmap) : prev.currentWeek,
          messages: [...prev.messages, assistantMessage],
        };
        saveAppState(nextState);
        return nextState;
      });
    } finally {
      setIsSendingAgent(false);
    }
  };

  const handleApplyPatch = (messageId: string, patch: RoadmapPatch) => {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      const updatedRoadmap = applyRoadmapPatch(prev.roadmap, patch);
      return {
        ...prev,
        roadmap: updatedRoadmap,
        currentWeek: getCurrentActiveWeek(updatedRoadmap),
        messages: prev.messages.map((m) =>
          m.id === messageId ? { ...m, patchApplied: true } : m
        ),
      };
    });
  };

  const handleAskAgentAboutWeek = (weekNumber: 1 | 2 | 3 | 4) => {
    setDraftPrompt(`Give me practical advice on completing Week ${weekNumber} efficiently.`);
    setIsMobileAgentOpen(true);
  };

  const activeStage = state.roadmap?.stage ?? state.stage;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <TopBar
        activeView={state.activeView}
        hasRoadmap={Boolean(state.roadmap)}
        stage={activeStage}
        clarityXp={clarityXp}
        theme={state.theme}
        onSelectView={handleSelectView}
        onToggleTheme={handleToggleTheme}
        onStartNewDiagnostic={() => handleSelectView('discover')}
        onLoadClass10Demo={handleLoadClass10Demo}
        onLoadCollegeDemo={handleLoadCollegeDemo}
      />

      {/* Mobile Career Agent Trigger Strip */}
      <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-2 flex items-center justify-between gap-3">
        <div className="text-xs text-slate-600 dark:text-slate-400 truncate tabular-nums">
          {state.roadmap
            ? `${STAGE_META[activeStage].shortLabel} · ${state.roadmap.trackTitle} · W${state.currentWeek} · ${stats.percentage}%`
            : `${STAGE_META[state.stage].shortLabel} · Diagnostic · 0%`}
        </div>
        <button
          type="button"
          onClick={() => setIsMobileAgentOpen(true)}
          className="h-8 px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <MessageSquare className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>Career Agent</span>
        </button>
      </div>

      {/* Main Workspace Split */}
      <div className="flex-1 flex min-w-0">
        <main className="flex-1 min-w-0">
          {state.activeView === 'discover' ? (
            <DiscoverView
              stage={state.stage}
              initialProfile={state.profile}
              discoveredTracks={state.discoveredTracks}
              selectedTrack={state.selectedTrack}
              isDiscoveringTracks={isDiscoveringTracks}
              isGeneratingRoadmap={isGenerating}
              generatingTrackId={generatingTrackId}
              apiError={generateError}
              onChangeStage={handleChangeStage}
              onDiscoverTracks={handleDiscoverTracks}
              onSelectTrack={handleSelectTrackAndGenerateRoadmap}
              onLoadStageDemo={handleLoadStageDemo}
            />
          ) : (
            <RoadmapView
              profile={state.profile}
              roadmap={state.roadmap}
              currentWeek={state.currentWeek}
              stats={stats}
              onToggleTask={handleToggleTask}
              onToggleMiniProject={handleToggleMiniProject}
              onSelectCurrentWeek={handleSelectCurrentWeek}
              onGoToDiscover={() => handleSelectView('discover')}
              onLoadClass10Demo={handleLoadClass10Demo}
              onLoadCollegeDemo={handleLoadCollegeDemo}
              onAskAgentAboutWeek={handleAskAgentAboutWeek}
            />
          )}
        </main>

        <CareerAgentSidebar
          stage={activeStage}
          roadmap={state.roadmap}
          currentWeek={state.currentWeek}
          stats={stats}
          badges={badges}
          messages={state.messages}
          isSending={isSendingAgent}
          agentError={agentError}
          draftPrompt={draftPrompt}
          onDraftPromptChange={setDraftPrompt}
          onSendMessage={handleSendAgentMessage}
          onApplyPatch={handleApplyPatch}
          isMobileOpen={isMobileAgentOpen}
          onCloseMobile={() => setIsMobileAgentOpen(false)}
        />
      </div>

      {/* Subtle 3-second Milestone Unlock Toast */}
      {milestoneToast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="milestone-toast"
          className="pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 z-50"
        >
          <div className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 shadow-lg px-4 py-2.5 flex items-center gap-2.5 text-xs font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
            <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              Badge Unlocked:{' '}
              <strong className="font-semibold">{milestoneToast.title}</strong>{' '}
              <span className="font-mono text-emerald-700 dark:text-emerald-400">
                ({milestoneToast.rewardLabel})
              </span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
