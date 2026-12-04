import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Check,
  Cpu,
  Layout,
  Plus,
  Server,
} from 'lucide-react';
import type {
  DiagnosticProfile,
  DiscoveredTrack,
  StudentStage,
  WorkStyle,
} from '../types/career';
import {
  STAGE_META,
  isSchoolStage,
  validateDiagnosticProfile,
} from '../utils/careerLogic';

interface DiscoverViewProps {
  stage: StudentStage;
  initialProfile: DiagnosticProfile | null;
  discoveredTracks: DiscoveredTrack[];
  selectedTrack: DiscoveredTrack | null;
  isDiscoveringTracks: boolean;
  isGeneratingRoadmap: boolean;
  generatingTrackId: string | null;
  apiError: string | null;
  onChangeStage: (stage: StudentStage) => void;
  onDiscoverTracks: (profile: DiagnosticProfile) => Promise<void>;
  onSelectTrack: (track: DiscoveredTrack) => Promise<void>;
  onLoadStageDemo: (stage: StudentStage) => void;
}

const STAGE_ORDER: readonly StudentStage[] = ['class_10', 'class_11_12', 'college'];

const WORK_STYLE_ICONS: Record<WorkStyle, typeof Layout> = {
  building_ui: Layout,
  analyzing_data: BarChart3,
  backend_systems: Server,
  hardware: Cpu,
};

export function DiscoverView({
  stage,
  initialProfile,
  discoveredTracks,
  selectedTrack,
  isDiscoveringTracks,
  isGeneratingRoadmap,
  generatingTrackId,
  apiError,
  onChangeStage,
  onDiscoverTracks,
  onSelectTrack,
  onLoadStageDemo,
}: DiscoverViewProps) {
  const tracksSectionRef = useRef<HTMLElement | null>(null);
  const meta = STAGE_META[stage];
  const isSchool = isSchoolStage(stage);

  const matchingProfile =
    initialProfile && initialProfile.stage === stage ? initialProfile : null;

  const [academicYear, setAcademicYear] = useState<string>(
    matchingProfile?.academicYear ?? ''
  );
  const [branch, setBranch] = useState<string>(matchingProfile?.branch ?? '');
  const [knownSkills, setKnownSkills] = useState<string[]>(
    matchingProfile?.knownSkills ?? []
  );
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [weeklyHours, setWeeklyHours] = useState<number>(
    matchingProfile?.weeklyHours ?? 0
  );
  const [workStyle, setWorkStyle] = useState<WorkStyle | ''>(
    matchingProfile?.workStyle ?? ''
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Sync form inputs whenever stage changes or an external demo preset loads
  useEffect(() => {
    if (initialProfile && initialProfile.stage === stage) {
      setAcademicYear(initialProfile.academicYear);
      setBranch(initialProfile.branch);
      setKnownSkills(initialProfile.knownSkills);
      setWeeklyHours(initialProfile.weeklyHours);
      setWorkStyle(initialProfile.workStyle);
    } else {
      setAcademicYear('');
      setBranch('');
      setKnownSkills([]);
      setWeeklyHours(0);
      setWorkStyle('');
    }
    setCustomSkillInput('');
    setErrors({});
  }, [stage, initialProfile]);

  useEffect(() => {
    if (discoveredTracks.length > 0) {
      tracksSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [discoveredTracks]);

  const toggleSkill = (skill: string) => {
    setKnownSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
    setErrors((prev) => {
      if (!prev.knownSkills) return prev;
      const next = { ...prev };
      delete next.knownSkills;
      return next;
    });
  };

  const handleAddCustomSkill = () => {
    const cleaned = customSkillInput.trim();
    if (!cleaned) return;
    if (!knownSkills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setKnownSkills((prev) => [...prev, cleaned]);
    }
    setCustomSkillInput('');
    setErrors((prev) => {
      if (!prev.knownSkills) return prev;
      const next = { ...prev };
      delete next.knownSkills;
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const candidate: Partial<DiagnosticProfile> = {
      stage,
      academicYear,
      branch: branch.trim(),
      knownSkills,
      weeklyHours,
      workStyle: workStyle || undefined,
    };
    const validation = validateDiagnosticProfile(candidate);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    await onDiscoverTracks(candidate as DiagnosticProfile);
  };

  const allDisplaySkills = Array.from(
    new Set([...meta.q2Skills, ...knownSkills])
  );

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
      {/* 3-Tab Academic Stage Selector */}
      <div className="mb-6">
        <div
          role="tablist"
          aria-label="Student academic stage"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/70"
        >
          {STAGE_ORDER.map((stageKey) => {
            const stageInfo = STAGE_META[stageKey];
            const active = stage === stageKey;
            return (
              <button
                key={stageKey}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`stage-tab-${stageKey}`}
                onClick={() => onChangeStage(stageKey)}
                className={`px-3.5 py-2.5 rounded-lg text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 shadow-xs border border-slate-200/80 dark:border-slate-800'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 border border-transparent'
                }`}
              >
                <span className="block font-display text-sm font-semibold whitespace-nowrap">
                  {stageInfo.tabLabel}
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {stageInfo.badgeLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-8">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
          {meta.shortLabel} · {meta.badgeLabel} · Saved locally in your browser
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
          {meta.headline}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
          {meta.subheadline}
        </p>
      </div>

      {apiError && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/30 p-4 flex items-start gap-3 text-sm text-red-800 dark:text-red-200"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600 dark:text-red-400" />
          <div className="flex-1">
            <p className="font-semibold">Unable to generate roadmap</p>
            <p className="mt-0.5 text-red-700 dark:text-red-300">{apiError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        {/* Question 1 */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              {meta.q1Title}
            </h2>
            <span className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums">
              1 of 4
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                {meta.q1GroupLabel}
              </span>
              <div className="flex flex-wrap gap-2" role="group" aria-label={meta.q1GroupLabel}>
                {meta.q1Options.map((yr) => {
                  const selected = academicYear === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setAcademicYear(yr);
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.academicYear;
                          return next;
                        });
                      }}
                      className={`h-10 px-4 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        selected
                          ? 'bg-blue-600 dark:bg-blue-500 border-blue-600 dark:border-blue-500 text-white'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {yr}
                    </button>
                  );
                })}
              </div>
              {errors.academicYear && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.academicYear}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="branch-input"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                {meta.q1InputLabel}
              </label>
              <input
                id="branch-input"
                type="text"
                value={branch}
                onChange={(e) => {
                  setBranch(e.target.value);
                  if (errors.branch) {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.branch;
                      return next;
                    });
                  }
                }}
                placeholder={meta.q1InputPlaceholder}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-blue-500"
              />
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>Quick picks:</span>
                {meta.q1Presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setBranch(preset);
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.branch;
                        return next;
                      });
                    }}
                    className="underline decoration-slate-300 dark:decoration-slate-700 underline-offset-2 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
              {errors.branch && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.branch}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Question 2 */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-4 mb-2">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              {meta.q2Title}
            </h2>
            <span className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums">
              2 of 4
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            {meta.q2Helper}
          </p>

          <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label={meta.q2Title}>
            {allDisplaySkills.map((skill) => {
              const selected = knownSkills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleSkill(skill)}
                  className={`h-10 px-3.5 rounded-lg text-sm font-medium border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    selected
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 dark:border-blue-500 text-blue-700 dark:text-blue-300'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{skill}</span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <label htmlFor="custom-skill-input" className="sr-only">
              {meta.q2InputPlaceholder}
            </label>
            <input
              id="custom-skill-input"
              type="text"
              value={customSkillInput}
              onChange={(e) => setCustomSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomSkill();
                }
              }}
              placeholder={meta.q2InputPlaceholder}
              className="flex-1 h-10 px-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={handleAddCustomSkill}
              className="h-10 px-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
          {errors.knownSkills && (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400">
              {errors.knownSkills}
            </p>
          )}
        </section>

        {/* Question 3: Weekly Hours Available */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              03. Weekly Hours Available
            </h2>
            <span className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums">
              3 of 4
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Weekly hours available">
            {meta.q3HourOptions.map((opt) => {
              const selected = weeklyHours === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setWeeklyHours(opt.value);
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.weeklyHours;
                      return next;
                    });
                  }}
                  className={`text-left p-4 rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    selected
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 dark:border-blue-500'
                      : 'bg-slate-50/70 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {opt.label}
                    </span>
                    {selected && (
                      <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>
          {errors.weeklyHours && (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400">
              {errors.weeklyHours}
            </p>
          )}
        </section>

        {/* Question 4: Preferred Work Style */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              04. Preferred Work Style
            </h2>
            <span className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums">
              4 of 4
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Preferred work style">
            {(Object.keys(meta.q4Styles) as WorkStyle[]).map((styleKey) => {
              const styleMeta = meta.q4Styles[styleKey];
              const Icon = WORK_STYLE_ICONS[styleKey];
              const selected = workStyle === styleKey;
              return (
                <button
                  key={styleKey}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setWorkStyle(styleKey);
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.workStyle;
                      return next;
                    });
                  }}
                  className={`text-left p-4 rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    selected
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 dark:border-blue-500'
                      : 'bg-slate-50/70 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                      <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                      <span>{styleMeta.label}</span>
                    </span>
                    {selected && (
                      <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {styleMeta.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
          {errors.workStyle && (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400">
              {errors.workStyle}
            </p>
          )}
        </section>

        {/* Form Actions */}
        {apiError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/30 p-4 flex items-start gap-3 text-sm text-red-800 dark:text-red-200"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600 dark:text-red-400" />
            <div className="flex-1">
              <p className="font-semibold">Unable to generate roadmap</p>
              <p className="mt-0.5 text-red-700 dark:text-red-300">{apiError}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={() => onLoadStageDemo(stage)}
            disabled={isDiscoveringTracks || isGeneratingRoadmap}
            className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 underline underline-offset-4 transition-colors text-left disabled:opacity-50"
          >
            {isSchool
              ? 'Load sample Class 10 exploration plan'
              : 'Load sample 2nd-year CSE internship plan'}
          </button>

          <button
            type="submit"
            disabled={isDiscoveringTracks || isGeneratingRoadmap}
            className="h-11 px-6 rounded-lg text-sm font-semibold bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {isDiscoveringTracks
              ? 'Finding 3 Career Tracks...'
              : discoveredTracks.length > 0
              ? 'Refresh 3 Career Tracks'
              : 'Find 3 Career Tracks'}
          </button>
        </div>
      </form>

      {/* Step 2: Track Discovery Selection (Exactly 3 Tailored Career Tracks) */}
      {discoveredTracks.length > 0 && (
        <section
          ref={tracksSectionRef}
          aria-labelledby="discovered-tracks-heading"
          className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 space-y-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2
                id="discovered-tracks-heading"
                className="font-display text-xl font-bold text-slate-900 dark:text-slate-50"
              >
                {isSchool ? 'Recommended Streams & Career Paths' : 'Recommended Career Tracks'}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {isSchool
                  ? 'Select one path below to lock in the recommended stream and generate your 4-week "Try Before You Choose" exploration plan.'
                  : 'Select one track below to lock it in and generate your tailored 4-week Portfolio & Internship Sprint.'}
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {discoveredTracks.length} paths matched
            </span>
          </div>

          <div className="space-y-4">
            {discoveredTracks.map((track, index) => {
              const isSelected = selectedTrack?.id === track.id;
              const isBuildingThis =
                isGeneratingRoadmap && generatingTrackId === track.id;

              return (
                <div
                  key={track.id}
                  data-testid={`discovered-track-${index + 1}`}
                  className={`rounded-xl border p-5 sm:p-6 bg-white dark:bg-slate-900/70 transition-colors ${
                    isSelected
                      ? 'border-blue-600 dark:border-blue-500'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                          {track.matchScore}% match
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Option {index + 1} of 3</span>
                        {isSelected && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                              Locked in
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                        {track.title}
                      </h3>

                      {track.recommendedStream && (
                        <p className="text-xs text-blue-700 dark:text-blue-300">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            Recommended Stream / Subjects:
                          </span>{' '}
                          {track.recommendedStream}
                        </p>
                      )}

                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {track.whyItFits}
                      </p>

                      {track.missingSkills.length > 0 && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {isSchool ? 'Foundations to explore:' : 'Skills to bridge:'}
                          </span>{' '}
                          {track.missingSkills.join(' · ')}
                        </p>
                      )}

                      <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          Week 1 starter project:
                        </span>{' '}
                        {track.firstProjectIdea}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isGeneratingRoadmap || isDiscoveringTracks}
                      onClick={() => onSelectTrack(track)}
                      className="h-10 px-4 rounded-lg text-xs font-semibold bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-60 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                      <span>
                        {isBuildingThis
                          ? 'Building Roadmap...'
                          : isSelected
                          ? 'Rebuild Roadmap'
                          : 'Select & Build Plan'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
