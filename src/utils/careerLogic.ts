import type {
  AppState,
  CareerRoadmap,
  CompletionStats,
  DiagnosticProfile,
  DiscoveredTrack,
  MilestoneBadge,
  RoadmapPatch,
  RoadmapWeek,
  StudentStage,
  WorkStyle,
} from '../types/career';

export const STORAGE_KEY = 'careeros_state_v1';

export const STAGE_META: Record<
  StudentStage,
  {
    tabLabel: string;
    shortLabel: string;
    badgeLabel: string;
    headline: string;
    subheadline: string;
    q1Title: string;
    q1GroupLabel: string;
    q1Options: readonly string[];
    q1InputLabel: string;
    q1InputPlaceholder: string;
    q1Presets: readonly string[];
    q2Title: string;
    q2Helper: string;
    q2Skills: readonly string[];
    q2InputPlaceholder: string;
    q3HourOptions: readonly { value: number; label: string; description: string }[];
    q4Styles: Record<WorkStyle, { label: string; subtitle: string }>;
  }
> = {
  class_10: {
    tabLabel: 'Class 10 Student',
    shortLabel: 'Class 10',
    badgeLabel: 'Stream & Career Discovery',
    headline: 'Choose your Class 11 stream with hands-on proof, not guesswork',
    subheadline:
      'Answer four quick questions about your favorite school subjects and how you like to learn. CareerOS recommends matching Class 11–12 streams and builds a 4-week "Try Before You Choose" exploration plan.',
    q1Title: '01. School Board & Learning Preferences',
    q1GroupLabel: 'Current board',
    q1Options: ['CBSE', 'ICSE', 'State Board', 'IB / IGCSE'],
    q1InputLabel: 'Learning style or subjects you want to avoid',
    q1InputPlaceholder: 'e.g., Enjoys logical puzzles, dislikes rote memorization',
    q1Presets: [
      'Dislikes rote memorization',
      'Enjoys hands-on experiments',
      'Curious about tech & startups',
      'Interested in economics & numbers',
    ],
    q2Title: '02. Favorite School Subjects & Interests',
    q2Helper: 'Pick the school subjects or club activities you genuinely look forward to.',
    q2Skills: [
      'Mathematics',
      'Computer Applications / Coding',
      'Physics',
      'Chemistry',
      'Biology',
      'Economics',
      'Business & Commerce',
      'Visual Design & Art',
      'Robotics / Electronics',
      'English & Writing',
    ],
    q2InputPlaceholder: 'Add another subject or hobby (e.g., Astronomy, Debate, Scratch)',
    q3HourOptions: [
      { value: 5, label: '5 hrs / week', description: 'Light weekend exploration around schoolwork' },
      { value: 8, label: '7–9 hrs / week', description: 'Two focused evening sessions + Saturday' },
      { value: 11, label: '10–12 hrs / week', description: 'Deep stream test-drive sprint' },
      { value: 15, label: '14+ hrs / week', description: 'Holiday or break intensive discovery' },
    ],
    q4Styles: {
      building_ui: {
        label: 'Building & Coding',
        subtitle: 'Making interactive apps, websites, games, or visual tools from scratch',
      },
      analyzing_data: {
        label: 'Exploring Data & Puzzles',
        subtitle: 'Investigating patterns, experiments, math problems, and financial trends',
      },
      backend_systems: {
        label: 'Logic & Engineering Systems',
        subtitle: 'Understanding how software engines, automation, and algorithms work',
      },
      hardware: {
        label: 'Hands-on Hardware & Science',
        subtitle: 'Tinkering with circuits, sensors, robotics kits, or mechanical builds',
      },
    },
  },
  class_11_12: {
    tabLabel: 'Class 11–12 Student',
    shortLabel: 'Class 11–12',
    badgeLabel: 'Entrance & Skill Foundations',
    headline: 'Balance board/entrance prep with real-world career skill foundations',
    subheadline:
      'Tell us your current Class 11–12 stream, strongest subjects, and weekly hours. CareerOS maps career paths aligned with your subjects and builds a 4-week foundation roadmap without overloading exam prep.',
    q1Title: '01. Class, Stream & Target Exams',
    q1GroupLabel: 'Current grade',
    q1Options: ['Class 11', 'Class 12', 'Gap / Prep Year'],
    q1InputLabel: 'Current stream & entrance goals',
    q1InputPlaceholder: 'e.g., MPC + Computer Science · JEE / BITSAT / CS',
    q1Presets: [
      'MPC + Computer Science',
      'PCB + Biotechnology',
      'Commerce + Applied Math',
      'Humanities + Economics',
    ],
    q2Title: '02. Strongest Subjects & Core Tools',
    q2Helper: 'Select subjects and technical basics you feel comfortable building on.',
    q2Skills: [
      'Mathematics',
      'Physics',
      'Computer Science (Python)',
      'C++ Basics',
      'Chemistry',
      'Biology',
      'Accountancy',
      'Economics',
      'HTML / CSS',
      'SQL',
      'Statistics',
      'Figma',
    ],
    q2InputPlaceholder: 'Add another subject or tool (e.g., Arduino, R, Financial Literacy)',
    q3HourOptions: [
      { value: 5, label: '4–6 hrs / week', description: 'Low-load weekends alongside heavy exam prep' },
      { value: 8, label: '7–9 hrs / week', description: 'Steady skill foundation block' },
      { value: 12, label: '10–14 hrs / week', description: 'Dedicated post-exam or vacation sprint' },
      { value: 16, label: '15+ hrs / week', description: 'Full portfolio & competition build' },
    ],
    q4Styles: {
      building_ui: {
        label: 'Building Products & UI',
        subtitle: 'Designing and coding user-facing web apps and interactive prototypes',
      },
      analyzing_data: {
        label: 'Data, Math & Research',
        subtitle: 'Statistical modeling, scientific simulations, and quantitative analysis',
      },
      backend_systems: {
        label: 'Algorithms & Systems',
        subtitle: 'Problem-solving, APIs, automation scripts, and software architecture',
      },
      hardware: {
        label: 'Circuits, Robotics & Devices',
        subtitle: 'Embedded hardware, physics simulations, and physical computing',
      },
    },
  },
  college: {
    tabLabel: 'College Student',
    shortLabel: 'College',
    badgeLabel: 'Projects & Internship Readiness',
    headline: 'Turn career uncertainty into a 4-week internship plan',
    subheadline:
      'Answer four quick questions about your coursework, current tech stack, and weekly schedule. CareerOS recommends matching internship tracks and builds a scoped 4-week portfolio sprint.',
    q1Title: '01. Current Year & Branch',
    q1GroupLabel: 'Academic year',
    q1Options: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Master’s / Grad'],
    q1InputLabel: 'Current branch or major',
    q1InputPlaceholder: 'e.g., Computer Science, Electronics & ECE, Mechanical',
    q1Presets: [
      'Computer Science',
      'Electronics & Communication',
      'Data Science & AI',
      'Mechanical Engineering',
      'Information Technology',
    ],
    q2Title: '02. Tech Stack & Tools Known',
    q2Helper: 'Select everything you have used in coursework or side projects so far.',
    q2Skills: [
      'HTML / CSS',
      'JavaScript',
      'TypeScript',
      'React',
      'Python',
      'SQL',
      'Git & GitHub',
      'Node.js',
      'C / C++',
      'Figma',
      'Pandas',
      'Linux CLI',
      'Docker',
      'Arduino / ESP32',
    ],
    q2InputPlaceholder: 'Add another tool (e.g., MATLAB, FastAPI, SolidWorks)',
    q3HourOptions: [
      { value: 6, label: '5–8 hrs / week', description: 'Steady pace alongside heavy coursework' },
      { value: 11, label: '9–12 hrs / week', description: 'Balanced sprint with 2 focused sessions' },
      { value: 16, label: '13–18 hrs / week', description: 'Accelerated internship prep cadence' },
      { value: 22, label: '19+ hrs / week', description: 'Intensive portfolio & interview build' },
    ],
    q4Styles: {
      building_ui: {
        label: 'Building UI',
        subtitle: 'Interactive interfaces, design systems, and responsive front-end products',
      },
      analyzing_data: {
        label: 'Analyzing Data',
        subtitle: 'Exploratory pipelines, statistical modeling, and decision dashboards',
      },
      backend_systems: {
        label: 'Backend & AI Systems',
        subtitle: 'APIs, distributed data stores, AI workflows, and server architecture',
      },
      hardware: {
        label: 'Hardware',
        subtitle: 'Embedded firmware, circuit validation, PCB workflows, and edge systems',
      },
    },
  },
};

export const WORK_STYLE_META: Record<
  WorkStyle,
  { label: string; subtitle: string; defaultTrack: string; targetRoles: string[] }
> = {
  building_ui: {
    label: 'Building UI',
    subtitle: 'Interactive interfaces, design systems, and responsive front-end products',
    defaultTrack: 'Frontend & Product UI Engineering',
    targetRoles: ['Frontend Engineering Intern', 'Product UI Engineer Intern'],
  },
  analyzing_data: {
    label: 'Analyzing Data',
    subtitle: 'Exploratory pipelines, statistical modeling, and decision dashboards',
    defaultTrack: 'Data Analytics & Applied ML Engineering',
    targetRoles: ['Data Analyst Intern', 'Data Science & Analytics Intern'],
  },
  backend_systems: {
    label: 'Backend & AI Systems',
    subtitle: 'APIs, distributed data stores, AI pipelines, and server architecture',
    defaultTrack: 'Backend & AI Systems Engineering',
    targetRoles: ['Backend & AI Systems Intern', 'Software Systems Intern'],
  },
  hardware: {
    label: 'Hardware',
    subtitle: 'Embedded firmware, circuit validation, PCB workflows, and edge systems',
    defaultTrack: 'Embedded Systems & Hardware Engineering',
    targetRoles: ['Embedded Systems Intern', 'Hardware Validation Intern'],
  },
};

export function getAgentQuickActions(stage: StudentStage): readonly string[] {
  if (stage === 'class_10' || stage === 'class_11_12') {
    return [
      'Board/School exams next week — cut my tasks by 50%',
      'Summarize this path for my parents',
      'Suggest a weekend mini-project for Week 2',
    ];
  }
  return [
    'Mid-sem exams next week — rebalance my sprint',
    'Turn Week 1–2 into a resume bullet',
    'Suggest a portfolio project for Week 2',
  ];
}

export function isSchoolStage(stage: StudentStage): boolean {
  return stage === 'class_10' || stage === 'class_11_12';
}

export function isRebalanceMessage(text: string): boolean {
  return /exam|mid-sem|cut\s*(my\s*)?tasks|50%|behind|rebalance|workload|lighter|slow\s*down|busy|overload/i.test(
    text
  );
}

export function validateDiagnosticProfile(profile: Partial<DiagnosticProfile>): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const stage: StudentStage = profile.stage ?? 'college';

  if (!profile.academicYear || !profile.academicYear.trim()) {
    errors.academicYear =
      stage === 'class_10'
        ? 'Select your current school board.'
        : stage === 'class_11_12'
        ? 'Select your current grade.'
        : 'Select your current academic year.';
  }
  if (!profile.branch || profile.branch.trim().length < 2) {
    errors.branch =
      stage === 'class_10'
        ? 'Share your learning preference or what you enjoy/dislike.'
        : stage === 'class_11_12'
        ? 'Enter your stream and target exams (e.g., MPC + CS).'
        : 'Enter your branch or major (e.g., Computer Science, ECE).';
  }
  if (!profile.knownSkills || profile.knownSkills.length === 0) {
    errors.knownSkills =
      stage === 'college'
        ? 'Select or add at least one skill or tool you have touched.'
        : 'Select or add at least one favorite subject or interest.';
  }
  if (!profile.weeklyHours || profile.weeklyHours < 3) {
    errors.weeklyHours = 'Choose how many weekly hours you can commit.';
  }
  if (!profile.workStyle) {
    errors.workStyle = 'Pick the work style that matches what you enjoy.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function calculateWeekCompletion(week: RoadmapWeek): {
  completed: number;
  total: number;
  percentage: number;
} {
  const completedTasks = week.tasks.filter((t) => t.completed).length;
  const projectDone = week.miniProject.completed ? 1 : 0;
  const completed = completedTasks + projectDone;
  const total = week.tasks.length + 1;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, percentage };
}

export function calculateCompletionStats(roadmap: CareerRoadmap | null): CompletionStats {
  if (!roadmap || roadmap.weeks.length === 0) {
    return {
      completedItems: 0,
      totalItems: 0,
      percentage: 0,
      completedTasks: 0,
      totalTasks: 0,
      completedProjects: 0,
      totalProjects: 0,
    };
  }

  let completedTasks = 0;
  let totalTasks = 0;
  let completedProjects = 0;
  const totalProjects = roadmap.weeks.length;

  for (const week of roadmap.weeks) {
    totalTasks += week.tasks.length;
    completedTasks += week.tasks.filter((t) => t.completed).length;
    if (week.miniProject.completed) {
      completedProjects += 1;
    }
  }

  const completedItems = completedTasks + completedProjects;
  const totalItems = totalTasks + totalProjects;
  const percentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  return {
    completedItems,
    totalItems,
    percentage,
    completedTasks,
    totalTasks,
    completedProjects,
    totalProjects,
  };
}

export function calculateCareerClarityXp(
  state: Pick<AppState, 'profile' | 'discoveredTracks' | 'selectedTrack' | 'roadmap'>
): number {
  const diagnosticXp =
    state.profile || state.discoveredTracks.length > 0 ? 30 : 0;
  const pathXp = state.selectedTrack || state.roadmap ? 20 : 0;
  const { completedTasks } = calculateCompletionStats(state.roadmap);
  const taskXp = completedTasks * 10;
  return Math.min(100, diagnosticXp + pathXp + taskXp);
}

export function getMilestoneBadges(
  state: Pick<AppState, 'selectedTrack' | 'roadmap' | 'messages'>
): MilestoneBadge[] {
  const hasLockedTrack = Boolean(state.selectedTrack || state.roadmap);
  const { completedTasks } = calculateCompletionStats(state.roadmap);
  const hasFirstTask = completedTasks >= 1;

  const hasExamTrigger = state.messages.some(
    (m) => m.role === 'user' && isRebalanceMessage(m.content)
  );
  const hasAppliedPatch = state.messages.some(
    (m) => m.role === 'assistant' && Boolean(m.patchApplied)
  );
  const hasAdaptable =
    Boolean(state.roadmap?.rebalancedForExams) ||
    (hasExamTrigger && hasAppliedPatch);

  const hasCompletedWeek = Boolean(
    state.roadmap?.weeks.some(
      (week) => week.tasks.length > 0 && week.tasks.every((t) => t.completed)
    )
  );

  return [
    {
      id: 'direction_found',
      title: 'Direction Found',
      description: 'Locked in a career or stream track',
      rewardLabel: '+20 XP',
      unlocked: hasLockedTrack,
    },
    {
      id: 'first_step',
      title: 'First Step',
      description: 'Checked off 1 weekly task',
      rewardLabel: '+10 XP',
      unlocked: hasFirstTask,
    },
    {
      id: 'adaptable',
      title: 'Adaptable',
      description: 'Triggered exam task-reduction rebalance',
      rewardLabel: 'Rebalanced',
      unlocked: hasAdaptable,
    },
    {
      id: 'sprint_finisher',
      title: 'Sprint Finisher',
      description: 'Completed all tasks in any single week',
      rewardLabel: 'Week Done',
      unlocked: hasCompletedWeek,
    },
  ];
}

export function getCurrentActiveWeek(roadmap: CareerRoadmap | null): 1 | 2 | 3 | 4 {
  if (!roadmap) return 1;
  for (const week of roadmap.weeks) {
    const { completed, total } = calculateWeekCompletion(week);
    if (completed < total) {
      return week.weekNumber;
    }
  }
  return 4;
}

export function toggleTaskInRoadmap(
  roadmap: CareerRoadmap,
  weekNumber: 1 | 2 | 3 | 4,
  taskId: string
): CareerRoadmap {
  return {
    ...roadmap,
    weeks: roadmap.weeks.map((week) => {
      if (week.weekNumber !== weekNumber) return week;
      return {
        ...week,
        tasks: week.tasks.map((task) =>
          task.id === taskId ? { ...task, completed: !task.completed } : task
        ),
      };
    }),
  };
}

export function toggleMiniProjectInRoadmap(
  roadmap: CareerRoadmap,
  weekNumber: 1 | 2 | 3 | 4
): CareerRoadmap {
  return {
    ...roadmap,
    weeks: roadmap.weeks.map((week) => {
      if (week.weekNumber !== weekNumber) return week;
      return {
        ...week,
        miniProject: {
          ...week.miniProject,
          completed: !week.miniProject.completed,
        },
      };
    }),
  };
}

export function normalizeDiscoveredTracks(
  rawTracks: unknown[],
  stage: StudentStage = 'college'
): DiscoveredTrack[] {
  return rawTracks.slice(0, 3).map((item, idx) => {
    const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    const rawScore = Number(obj.matchScore);
    const matchScore = Number.isFinite(rawScore)
      ? Math.min(100, Math.max(1, Math.round(rawScore)))
      : 85 - idx * 5;
    const missingSkills = Array.isArray(obj.missingSkills)
      ? obj.missingSkills.map((s) => String(s).trim()).filter(Boolean)
      : [];

    const recommendedStream =
      typeof obj.recommendedStream === 'string' && obj.recommendedStream.trim()
        ? obj.recommendedStream.trim()
        : stage !== 'college'
        ? 'MPC + Computer Science'
        : undefined;

    return {
      id: typeof obj.id === 'string' && obj.id.trim() ? obj.id : `track-${idx + 1}`,
      title: typeof obj.title === 'string' && obj.title.trim() ? obj.title.trim() : `Track ${idx + 1}`,
      recommendedStream,
      matchScore,
      whyItFits:
        typeof obj.whyItFits === 'string' && obj.whyItFits.trim()
          ? obj.whyItFits.trim()
          : 'Aligned with your current subjects and weekly schedule.',
      missingSkills,
      firstProjectIdea:
        typeof obj.firstProjectIdea === 'string' && obj.firstProjectIdea.trim()
          ? obj.firstProjectIdea.trim()
          : 'Build a focused Week 1 starter project.',
    };
  });
}

function trimWeekPendingTasksByHalf(
  week: RoadmapWeek,
  alreadyRebalanced: boolean
): RoadmapWeek {
  const completedTasks = week.tasks.filter((t) => t.completed);
  const pendingTasks = week.tasks.filter((t) => !t.completed);

  let keepPendingCount = pendingTasks.length;
  if (pendingTasks.length >= 2) {
    keepPendingCount = Math.max(1, Math.floor(pendingTasks.length / 2));
  } else if (pendingTasks.length === 1 && completedTasks.length > 0 && week.weekNumber >= 2) {
    keepPendingCount = 0;
  }

  const keptPending = pendingTasks.slice(0, keepPendingCount).map((t) => ({
    ...t,
    estimatedHours: alreadyRebalanced
      ? t.estimatedHours
      : Math.max(1, Math.round(t.estimatedHours * 0.7)),
  }));

  const targetHours = alreadyRebalanced
    ? week.estimatedHours
    : Math.max(2, Math.round(week.estimatedHours * 0.5));

  return {
    ...week,
    estimatedHours: targetHours,
    focusOutcome: `Exam-adjusted focus (~${targetHours} hrs): keep momentum without impacting exam prep.`,
    tasks: [...completedTasks, ...keptPending],
  };
}

export function rebalanceRoadmapForExams(
  roadmap: CareerRoadmap,
  currentWeek: number = 1
): { updatedRoadmap: CareerRoadmap; patch: RoadmapPatch } {
  const alreadyRebalanced = Boolean(roadmap.rebalancedForExams);
  const summaryNote =
    'Rebalanced for Exams: reduced pending tasks across Weeks 2–4 by 50% while preserving completed tasks';

  const updatedWeeks = roadmap.weeks
    .filter((w) => w.weekNumber >= 2 || w.weekNumber === currentWeek)
    .map((week) => trimWeekPendingTasksByHalf(week, alreadyRebalanced));

  const patch: RoadmapPatch = {
    summaryNote,
    updatedWeeks,
    isExamRebalance: true,
  };

  const updatedRoadmap: CareerRoadmap = {
    ...roadmap,
    rebalancedForExams: true,
    rebalancedNote: summaryNote,
    rebalancedAt: new Date().toISOString(),
    weeks: roadmap.weeks.map((existing) => {
      const updated = updatedWeeks.find((u) => u.weekNumber === existing.weekNumber);
      return updated ?? existing;
    }),
  };

  return { updatedRoadmap, patch };
}

export function applyRoadmapPatch(
  roadmap: CareerRoadmap,
  patch: RoadmapPatch,
  options?: { isRebalance?: boolean }
): CareerRoadmap {
  const isRebalance = Boolean(
    options?.isRebalance ||
      patch.isExamRebalance ||
      isRebalanceMessage(patch.summaryNote || '')
  );

  const byWeek = new Map<number, RoadmapWeek>();
  for (const w of patch.updatedWeeks ?? []) {
    byWeek.set(w.weekNumber, w);
  }

  const mergedWeeks = roadmap.weeks.map((existing) => {
    const incoming = byWeek.get(existing.weekNumber);
    if (!incoming) {
      // For exam rebalance requests, ensure Weeks 2-4 still get 50% pending reduction even if omitted
      if (isRebalance && existing.weekNumber >= 2 && !roadmap.rebalancedForExams) {
        return trimWeekPendingTasksByHalf(existing, false);
      }
      return existing;
    }

    // Strictly preserve all already-completed tasks even if omitted or unchecked in incoming patch
    const existingCompletedTasks = existing.tasks.filter((t) => t.completed);
    const existingCompletedIds = new Set(existingCompletedTasks.map((t) => t.id));
    const existingCompletedTitles = new Set(
      existingCompletedTasks.map((t) => t.title.trim().toLowerCase())
    );

    const incomingTasks = (incoming.tasks ?? []).map((task, idx) => {
      const wasDone =
        existingCompletedIds.has(task.id) ||
        existingCompletedTitles.has(task.title.trim().toLowerCase());
      return {
        ...task,
        id: task.id || `w${existing.weekNumber}-t${idx + 1}`,
        completed: wasDone ? true : Boolean(task.completed),
      };
    });

    const incomingIds = new Set(incomingTasks.map((t) => t.id));
    const incomingTitles = new Set(
      incomingTasks.map((t) => t.title.trim().toLowerCase())
    );

    const missingCompletedTasks = existingCompletedTasks.filter(
      (t) =>
        !incomingIds.has(t.id) &&
        !incomingTitles.has(t.title.trim().toLowerCase())
    );

    const preservedProjectDone =
      existing.miniProject.completed || Boolean(incoming.miniProject?.completed);

    let mergedWeek: RoadmapWeek = {
      ...existing,
      ...incoming,
      weekNumber: existing.weekNumber,
      focusTheme:
        incoming.focusTheme ||
        (incoming as unknown as { theme?: string }).theme ||
        existing.focusTheme,
      tasks: [...missingCompletedTasks, ...incomingTasks],
      miniProject: {
        title: incoming.miniProject?.title || existing.miniProject.title,
        summary: incoming.miniProject?.summary || existing.miniProject.summary,
        deliverable: incoming.miniProject?.deliverable || existing.miniProject.deliverable,
        tools: Array.isArray(incoming.miniProject?.tools)
          ? incoming.miniProject.tools
          : existing.miniProject.tools ?? [],
        completed: preservedProjectDone,
      },
    };

    // Safeguard: if this is a rebalance patch and Weeks 2-4 pending tasks were not yet halved, enforce 50% cap
    if (isRebalance && existing.weekNumber >= 2) {
      const originalPendingCount = existing.tasks.filter((t) => !t.completed).length;
      const mergedPendingCount = mergedWeek.tasks.filter((t) => !t.completed).length;
      const maxAllowedPending =
        originalPendingCount >= 2
          ? Math.max(1, Math.floor(originalPendingCount / 2))
          : originalPendingCount;

      if (mergedPendingCount > maxAllowedPending) {
        const done = mergedWeek.tasks.filter((t) => t.completed);
        const pending = mergedWeek.tasks
          .filter((t) => !t.completed)
          .slice(0, maxAllowedPending);
        mergedWeek = {
          ...mergedWeek,
          estimatedHours: Math.min(
            mergedWeek.estimatedHours,
            Math.max(2, Math.round(existing.estimatedHours * 0.5))
          ),
          tasks: [...done, ...pending],
        };
      }
    }

    return mergedWeek;
  });

  return {
    ...roadmap,
    rebalancedForExams: roadmap.rebalancedForExams || isRebalance,
    rebalancedNote: isRebalance
      ? patch.summaryNote ||
        'Rebalanced for Exams: pending tasks across Weeks 2–4 reduced by 50%.'
      : roadmap.rebalancedNote,
    rebalancedAt: isRebalance ? new Date().toISOString() : roadmap.rebalancedAt,
    weeks: mergedWeeks,
  };
}

export function buildClass10DemoBundle(): {
  profile: DiagnosticProfile;
  tracks: DiscoveredTrack[];
  selectedTrack: DiscoveredTrack;
  roadmap: CareerRoadmap;
} {
  const profile: DiagnosticProfile = {
    stage: 'class_10',
    academicYear: 'CBSE',
    branch: 'Enjoys Math & Computers, dislikes rote memorization',
    knownSkills: ['Mathematics', 'Computer Applications / Coding'],
    weeklyHours: 5,
    workStyle: 'building_ui',
  };

  const selectedTrack: DiscoveredTrack = {
    id: 'demo-c10-1',
    title: 'Software & Computational Problem Solving',
    recommendedStream: 'MPC + Computer Science (Math, Physics, Chemistry, CS)',
    matchScore: 95,
    whyItFits:
      'Matches your love for logical Math and Computers while keeping memorization-heavy subjects minimal.',
    missingSkills: ['Python Logic & Functions', 'Interactive Web Basics', 'Data Visualization'],
    firstProjectIdea: 'Interactive Class 10 Algebra & Formula Visualizer',
  };

  const tracks: DiscoveredTrack[] = [
    selectedTrack,
    {
      id: 'demo-c10-2',
      title: 'Quantitative Economics & FinTech Modeling',
      recommendedStream: 'Commerce + Applied Math & Computer Science',
      matchScore: 86,
      whyItFits:
        'Uses mathematical reasoning to analyze real-world budgets, pricing, and market behavior without heavy biology or chemistry memorization.',
      missingSkills: ['Spreadsheet Modeling', 'Applied Statistics', 'Python Basics'],
      firstProjectIdea: 'Pocket Money & Savings Goal Simulator',
    },
    {
      id: 'demo-c10-3',
      title: 'Embedded Robotics & Smart Devices',
      recommendedStream: 'MPC + Electronics / Tinkering Lab',
      matchScore: 81,
      whyItFits:
        'Connects math and coding directly to physical sensors and automated hardware projects.',
      missingSkills: ['Basic Circuit Logic', 'Microcontroller Loops', 'Sensor Calibration'],
      firstProjectIdea: 'Simulated Smart Study Desk Timer & Sensor Alert',
    },
  ];

  const roadmap: CareerRoadmap = {
    stage: 'class_10',
    trackTitle: selectedTrack.title,
    recommendedStream: selectedTrack.recommendedStream,
    roadmapModeLabel: '4-Week Try Before You Choose Exploration',
    targetRoles: ['Software Engineering Path', 'Computer Science & AI Undergraduate'],
    summary:
      'A low-stress 5 hrs/week "Try Before You Choose" exploration sprint to test whether MPC + Computer Science genuinely excites you before Class 11 admissions.',
    skillGaps: [
      {
        skill: 'Algorithmic Thinking (Zero Rote)',
        currentLevel: 'Partial',
        targetWeek: 1,
        rationale: 'Learn how coding replaces memorization with repeatable step-by-step logic.',
      },
      {
        skill: 'Interactive Math Visualization',
        currentLevel: 'Gap',
        targetWeek: 2,
        rationale: 'See Class 10 quadratic and geometry concepts come alive on screen.',
      },
      {
        skill: 'Physics + Code Simulation',
        currentLevel: 'Gap',
        targetWeek: 3,
        rationale: 'Test whether Physics concepts in MPC feel intuitive when simulated in code.',
      },
      {
        skill: 'Stream Decision Reflection',
        currentLevel: 'Gap',
        targetWeek: 4,
        rationale: 'Decide confidently between MPC+CS and Commerce+Applied Math with real proof.',
      },
    ],
    weeks: [
      {
        weekNumber: 1,
        focusTheme: 'Code Your First Math Visualizer',
        focusOutcome: 'Experience building something interactive using pure logic instead of textbook drills.',
        estimatedHours: 5,
        tasks: [
          {
            id: 'c10-w1-t1',
            title: 'Set up a beginner browser code playground',
            description: 'Open Replit or CodePen and write a function that solves quadratic roots cleanly.',
            estimatedHours: 1,
            completed: true,
          },
          {
            id: 'c10-w1-t2',
            title: 'Add sliders to change equation coefficients live',
            description: 'Connect HTML range inputs so values update immediately without refreshing.',
            estimatedHours: 2,
            completed: false,
          },
          {
            id: 'c10-w1-t3',
            title: 'Write a 3-line reflection on what felt fun vs tedious',
            description: 'Note whether debugging logic felt energizing compared to memorizing notes.',
            estimatedHours: 1,
            completed: false,
          },
        ],
        miniProject: {
          title: 'Interactive Class 10 Algebra & Formula Visualizer',
          summary: 'A simple web page where sliding a, b, and c dynamically plots roots and vertex coordinates.',
          deliverable: 'Working live link you can demo to parents or teachers.',
          tools: ['HTML / CSS', 'JavaScript', 'Math'],
          completed: false,
        },
      },
      {
        weekNumber: 2,
        focusTheme: 'Test Physics Through Simple Simulation',
        focusOutcome: 'Preview Class 11 MPC Physics concepts visually before choosing the stream.',
        estimatedHours: 5,
        tasks: [
          {
            id: 'c10-w2-t1',
            title: 'Model projectile motion with velocity and angle inputs',
            description: 'Use basic sin/cos math in code to calculate range and max height.',
            estimatedHours: 2,
            completed: false,
          },
          {
            id: 'c10-w2-t2',
            title: 'Draw the trajectory path on an HTML Canvas',
            description: 'Animate a ball arc so physics equations feel tangible and visual.',
            estimatedHours: 2,
            completed: false,
          },
        ],
        miniProject: {
          title: 'Projectile Arc & Gravity Sandbox',
          summary: 'Mini simulator letting you adjust launch angle and gravity (Earth vs Moon) to hit a target.',
          deliverable: 'Interactive canvas page + 3 screenshots.',
          tools: ['JavaScript', 'HTML Canvas', 'Trigonometry'],
          completed: false,
        },
      },
      {
        weekNumber: 3,
        focusTheme: 'Compare CS Logic vs Commerce + Applied Math',
        focusOutcome: 'Try a 1-week financial logic build to compare stream options fairly.',
        estimatedHours: 5,
        tasks: [
          {
            id: 'c10-w3-t1',
            title: 'Build a compound interest vs inflation calculator',
            description: 'Compare 10-year savings growth across two investment scenarios.',
            estimatedHours: 2,
            completed: false,
          },
          {
            id: 'c10-w3-t2',
            title: 'Chart year-by-year outcomes in a clean table',
            description: 'Format numbers clearly and compare how much you enjoyed this vs Week 2.',
            estimatedHours: 2,
            completed: false,
          },
        ],
        miniProject: {
          title: 'Student Compound Growth Explorer',
          summary: 'A clean calculator showing how monthly savings grow over 5, 10, and 20 years.',
          deliverable: 'Live calculator + side-by-side notes comparing MPC+CS vs Commerce+Math.',
          tools: ['JavaScript', 'Applied Math'],
          completed: false,
        },
      },
      {
        weekNumber: 4,
        focusTheme: 'Lock In Your Class 11 Stream Decision',
        focusOutcome: 'Package your 3 mini-builds and make an evidence-backed stream choice.',
        estimatedHours: 5,
        tasks: [
          {
            id: 'c10-w4-t1',
            title: 'Review Class 11 NCERT Chapter 1 of CS & Physics',
            description: 'Skim the first 15 pages to verify comfort with conceptual depth.',
            estimatedHours: 2,
            completed: false,
          },
          {
            id: 'c10-w4-t2',
            title: 'Prepare a 1-page stream pitch for your parents',
            description: 'Summarize your 3 builds and why MPC + CS fits your strengths.',
            estimatedHours: 2,
            completed: false,
          },
        ],
        miniProject: {
          title: 'My 3-Project Stream Decision Showcase',
          summary: 'A single clean page linking all 3 experiments with your final Class 11 stream pick.',
          deliverable: 'Shareable portfolio page for family & school counselor review.',
          tools: ['HTML / CSS', 'Writing'],
          completed: false,
        },
      },
    ],
    generatedAt: new Date().toISOString(),
  };

  return { profile, tracks, selectedTrack, roadmap };
}

export function buildCollegeDemoBundle(): {
  profile: DiagnosticProfile;
  tracks: DiscoveredTrack[];
  selectedTrack: DiscoveredTrack;
  roadmap: CareerRoadmap;
} {
  const profile: DiagnosticProfile = {
    stage: 'college',
    academicYear: '2nd Year',
    branch: 'Computer Science & Engineering',
    knownSkills: ['Python', 'HTML / CSS', 'Git & GitHub'],
    weeklyHours: 6,
    workStyle: 'backend_systems',
  };

  const selectedTrack: DiscoveredTrack = {
    id: 'demo-col-1',
    title: 'Backend & AI Systems Engineering Intern',
    matchScore: 93,
    whyItFits:
      'Your Python foundation and Backend & AI Systems preference align directly with building FastAPI services and LLM-powered data workflows.',
    missingSkills: ['FastAPI & REST Validation', 'PostgreSQL / SQLite Persistence', 'Async Error Handling', 'Automated API Tests'],
    firstProjectIdea: 'Structured Resume & Job Description Matcher API',
  };

  const tracks: DiscoveredTrack[] = [
    selectedTrack,
    {
      id: 'demo-col-2',
      title: 'Data Engineering & Analytics Intern',
      matchScore: 84,
      whyItFits:
        'Builds cleanly on your Python comfort by focusing on ETL scripts, SQL queries, and repeatable metrics.',
      missingSkills: ['SQL Window Functions', 'Pandas Pipelines', 'Schema Validation'],
      firstProjectIdea: 'Campus Placement & Internship Trend Pipeline',
    },
    {
      id: 'demo-col-3',
      title: 'Full-Stack Python & Web Intern',
      matchScore: 79,
      whyItFits:
        'Combines your HTML/CSS familiarity with Python APIs to ship complete web utilities.',
      missingSkills: ['Flask / FastAPI Templates', 'Fetch API Integration', 'Docker Basics'],
      firstProjectIdea: 'Student Study Room & Lab Slot Booker',
    },
  ];

  const roadmap: CareerRoadmap = {
    stage: 'college',
    trackTitle: selectedTrack.title,
    roadmapModeLabel: '4-Week Portfolio & Internship Sprint',
    targetRoles: ['Backend & AI Systems Intern', 'Python Backend Developer Intern'],
    summary:
      'A focused 6 hrs/week Portfolio & Internship Sprint for a 2nd-year CSE student moving from Python & HTML/CSS basics to shipping tested Backend & AI Systems.',
    skillGaps: [
      {
        skill: 'FastAPI & Typed Request Schemas',
        currentLevel: 'Gap',
        targetWeek: 1,
        rationale: 'Backend internships expect clean REST endpoints with Pydantic input validation.',
      },
      {
        skill: 'SQLite / SQL Data Persistence',
        currentLevel: 'Gap',
        targetWeek: 2,
        rationale: 'Real services store, index, and query records reliably across restarts.',
      },
      {
        skill: 'Structured LLM / AI Tool Integration',
        currentLevel: 'Partial',
        targetWeek: 3,
        rationale: 'Modern AI systems roles require deterministic JSON parsing and fallback handling.',
      },
      {
        skill: 'Pytest Suite & Deployed API Docs',
        currentLevel: 'Gap',
        targetWeek: 4,
        rationale: 'Automated tests and clean OpenAPI docs prove production readiness to recruiters.',
      },
    ],
    weeks: [
      {
        weekNumber: 1,
        focusTheme: 'FastAPI Foundations & Schema Validation',
        focusOutcome: 'Move from standalone Python scripts to a typed, multi-route backend service.',
        estimatedHours: 6,
        tasks: [
          {
            id: 'col-w1-t1',
            title: 'Scaffold a FastAPI service with virtual environment & Git',
            description: 'Set up pyproject/requirements.txt, health endpoint, and clean repo structure.',
            estimatedHours: 2,
            completed: true,
          },
          {
            id: 'col-w1-t2',
            title: 'Define Pydantic models for strict input/output validation',
            description: 'Validate payloads and return clear 422 error responses on malformed input.',
            estimatedHours: 2,
            completed: false,
          },
        ],
        miniProject: {
          title: 'Structured Resume & Job Description Matcher API',
          summary: 'A FastAPI endpoint that extracts keyword overlap and missing skills between a resume snippet and job posting.',
          deliverable: 'GitHub repo with OpenAPI Swagger screenshots + sample curl requests.',
          tools: ['Python', 'FastAPI', 'Pydantic'],
          completed: false,
        },
      },
      {
        weekNumber: 2,
        focusTheme: 'SQL Persistence & Clean Query Layer',
        focusOutcome: 'Persist application records and query metrics reliably with SQL.',
        estimatedHours: 6,
        tasks: [
          {
            id: 'col-w2-t1',
            title: 'Design normalized SQLite tables for users and runs',
            description: 'Separate raw inputs from scored results with foreign keys and timestamps.',
            estimatedHours: 2,
            completed: false,
          },
          {
            id: 'col-w2-t2',
            title: 'Implement parameterized CRUD endpoints with pagination',
            description: 'Eliminate SQL injection risks and support limit/offset filtering.',
            estimatedHours: 2,
            completed: false,
          },
        ],
        miniProject: {
          title: 'Internship Application & Interview Log API',
          summary: 'Backed by SQLite with filterable status queries and an HTML/CSS summary dashboard.',
          deliverable: 'GitHub repo + lightweight HTML/CSS frontend connected to FastAPI.',
          tools: ['Python', 'SQLite', 'HTML / CSS'],
          completed: false,
        },
      },
      {
        weekNumber: 3,
        focusTheme: 'AI Workflow Reliability & Rate-Limit Handling',
        focusOutcome: 'Integrate an LLM endpoint safely with retries, timeouts, and structured JSON.',
        estimatedHours: 6,
        tasks: [
          {
            id: 'col-w3-t1',
            title: 'Add structured JSON prompt wrapper with exponential backoff',
            description: 'Handle 429/503 responses gracefully without crashing client requests.',
            estimatedHours: 2,
            completed: false,
          },
          {
            id: 'col-w3-t2',
            title: 'Log token latency and parse failures cleanly on the server',
            description: 'Keep API keys strictly in server environment variables.',
            estimatedHours: 2,
            completed: false,
          },
        ],
        miniProject: {
          title: 'AI Study Note & Quiz Extractor Microservice',
          summary: 'Accepts lecture text and outputs strictly typed JSON flashcards saved in SQLite.',
          deliverable: 'Working service with retry tests and concise README architecture diagram.',
          tools: ['Python', 'FastAPI', 'Gemini API'],
          completed: false,
        },
      },
      {
        weekNumber: 4,
        focusTheme: 'Automated Testing, Deployment & Resume Polish',
        focusOutcome: 'Ship a tested public endpoint and turn your builds into crisp resume bullets.',
        estimatedHours: 6,
        tasks: [
          {
            id: 'col-w4-t1',
            title: 'Write 6+ pytest integration tests for happy & error paths',
            description: 'Use FastAPI TestClient to verify status codes and SQL persistence.',
            estimatedHours: 2,
            completed: false,
          },
          {
            id: 'col-w4-t2',
            title: 'Deploy live API + craft 3 metric-backed resume bullets',
            description: 'Quantify endpoints, test coverage, and latency improvements.',
            estimatedHours: 2,
            completed: false,
          },
        ],
        miniProject: {
          title: 'Production-Ready Backend Case Study',
          summary: 'Deployed FastAPI + AI service with automated pytest CI badge and architectural tradeoffs.',
          deliverable: 'Live API URL + updated 1-page resume ready for 2nd-year internship applications.',
          tools: ['Pytest', 'GitHub Actions', 'FastAPI'],
          completed: false,
        },
      },
    ],
    generatedAt: new Date().toISOString(),
  };

  return { profile, tracks, selectedTrack, roadmap };
}

export function buildSeedProfile(): DiagnosticProfile {
  return buildCollegeDemoBundle().profile;
}

export function buildSeedRoadmap(profile: DiagnosticProfile): CareerRoadmap {
  if (profile.stage === 'class_10' || profile.stage === 'class_11_12') {
    const bundle = buildClass10DemoBundle();
    return {
      ...bundle.roadmap,
      stage: profile.stage,
    };
  }
  return buildCollegeDemoBundle().roadmap;
}

export function createInitialState(autostart = false): AppState {
  if (autostart) {
    const bundle = buildCollegeDemoBundle();
    return {
      activeView: 'roadmap',
      theme: 'light',
      stage: 'college',
      currentWeek: getCurrentActiveWeek(bundle.roadmap),
      profile: bundle.profile,
      discoveredTracks: bundle.tracks,
      selectedTrack: bundle.selectedTrack,
      roadmap: bundle.roadmap,
      messages: [
        {
          id: 'welcome-autostart',
          role: 'assistant',
          content:
            'Loaded the College Backend & AI Systems sprint. Week 1 starts with FastAPI and Pydantic validation. Ask me anytime if mid-sem exams come up or if you want resume bullets.',
          createdAt: new Date().toISOString(),
        },
      ],
    };
  }

  return {
    activeView: 'discover',
    theme: 'light',
    stage: 'college',
    currentWeek: 1,
    profile: null,
    discoveredTracks: [],
    selectedTrack: null,
    roadmap: null,
    messages: [
      {
        id: 'welcome-discover',
        role: 'assistant',
        content:
          'Choose your stage (Class 10, Class 11–12, or College) and complete the 4-question diagnostic to discover 3 tailored paths—or try one of the 1-click demos in the top bar.',
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

export function loadAppState(): AppState | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return null;

    const stage: StudentStage =
      parsed.stage === 'class_10' || parsed.stage === 'class_11_12'
        ? parsed.stage
        : 'college';

    const normalizedRoadmap: CareerRoadmap | null = parsed.roadmap
      ? {
          ...parsed.roadmap,
          stage: parsed.roadmap.stage ?? stage,
          roadmapModeLabel:
            parsed.roadmap.roadmapModeLabel ||
            (stage === 'college'
              ? '4-Week Portfolio & Internship Sprint'
              : '4-Week Try Before You Choose Exploration'),
          weeks: (parsed.roadmap.weeks ?? []).map((w) => ({
            ...w,
            focusTheme:
              w.focusTheme ||
              (w as unknown as { theme?: string }).theme ||
              `Week ${w.weekNumber}`,
          })),
        }
      : null;

    return {
      activeView: parsed.activeView === 'roadmap' ? 'roadmap' : 'discover',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      stage,
      currentWeek:
        parsed.currentWeek === 2 || parsed.currentWeek === 3 || parsed.currentWeek === 4
          ? parsed.currentWeek
          : 1,
      profile: parsed.profile
        ? { ...parsed.profile, stage: parsed.profile.stage ?? stage }
        : null,
      discoveredTracks: Array.isArray(parsed.discoveredTracks)
        ? parsed.discoveredTracks
        : [],
      selectedTrack: parsed.selectedTrack ?? null,
      roadmap: normalizedRoadmap,
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    };
  } catch {
    return null;
  }
}

export function saveAppState(state: AppState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}
