export type StudentStage = 'class_10' | 'class_11_12' | 'college';

export type WorkStyle =
  | 'building_ui'
  | 'analyzing_data'
  | 'backend_systems'
  | 'hardware';

export type ActiveView = 'discover' | 'roadmap';
export type ThemeMode = 'light' | 'dark';

export interface DiagnosticProfile {
  stage: StudentStage;
  academicYear: string;
  branch: string;
  knownSkills: string[];
  weeklyHours: number;
  workStyle: WorkStyle;
}

export interface DiscoveredTrack {
  id: string;
  title: string;
  recommendedStream?: string;
  matchScore: number;
  whyItFits: string;
  missingSkills: string[];
  firstProjectIdea: string;
}

export interface WeeklyTask {
  id: string;
  title: string;
  description: string;
  estimatedHours: number;
  completed: boolean;
}

export interface MiniProject {
  title: string;
  summary: string;
  deliverable: string;
  tools: string[];
  completed: boolean;
}

export interface RoadmapWeek {
  weekNumber: 1 | 2 | 3 | 4;
  focusTheme: string;
  focusOutcome: string;
  estimatedHours: number;
  tasks: WeeklyTask[];
  miniProject: MiniProject;
}

export interface SkillGapItem {
  skill: string;
  currentLevel: 'Known' | 'Partial' | 'Gap';
  targetWeek: number;
  rationale: string;
}

export interface CareerRoadmap {
  stage: StudentStage;
  trackTitle: string;
  recommendedStream?: string;
  roadmapModeLabel: string;
  targetRoles: string[];
  summary: string;
  skillGaps: SkillGapItem[];
  weeks: RoadmapWeek[];
  generatedAt: string;
  rebalancedForExams?: boolean;
  rebalancedNote?: string;
  rebalancedAt?: string;
}

export interface RoadmapPatch {
  summaryNote: string;
  updatedWeeks: RoadmapWeek[];
  isExamRebalance?: boolean;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  proposedPatch?: RoadmapPatch | null;
  patchApplied?: boolean;
}

export interface AppState {
  activeView: ActiveView;
  theme: ThemeMode;
  stage: StudentStage;
  currentWeek: 1 | 2 | 3 | 4;
  profile: DiagnosticProfile | null;
  discoveredTracks: DiscoveredTrack[];
  selectedTrack: DiscoveredTrack | null;
  roadmap: CareerRoadmap | null;
  messages: AgentMessage[];
}

export interface CompletionStats {
  completedItems: number;
  totalItems: number;
  percentage: number;
  completedTasks: number;
  totalTasks: number;
  completedProjects: number;
  totalProjects: number;
}

export type MilestoneBadgeId =
  | 'direction_found'
  | 'first_step'
  | 'adaptable'
  | 'sprint_finisher';

export interface MilestoneBadge {
  id: MilestoneBadgeId;
  title: string;
  description: string;
  rewardLabel: string;
  unlocked: boolean;
}
