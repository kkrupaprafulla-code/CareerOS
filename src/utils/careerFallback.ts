import type {
  CareerRoadmap,
  DiagnosticProfile,
  DiscoveredTrack,
  RoadmapPatch,
  RoadmapWeek,
  SkillGapItem,
  StudentStage,
  WorkStyle,
} from '../types/career';

function inferSchoolStream(
  profile: DiagnosticProfile,
  style: WorkStyle
): string {
  const combined = `${profile.branch} ${profile.knownSkills.join(' ')}`.toLowerCase();
  if (/bio|med|health|chem/.test(combined) && style !== 'backend_systems') {
    return 'PCB + Biotechnology & Applied Computing';
  }
  if (/commerce|account|econ|finance|business/.test(combined) && style === 'analyzing_data') {
    return 'Commerce + Applied Math & Data Analytics';
  }
  if (/design|art|writing|humanit/.test(combined) && style === 'building_ui') {
    return 'Humanities / Commerce + Design & Web Technologies';
  }
  if (style === 'hardware') {
    return 'MPC + Electronics & Robotics Lab';
  }
  if (style === 'analyzing_data') {
    return 'MPC + Computer Science & Applied Statistics';
  }
  return 'MPC + Computer Science (Math, Physics, Chemistry, CS)';
}

function filterMissingSkills(candidates: string[], knownSkills: string[]): string[] {
  const knownLower = new Set(knownSkills.map((s) => s.trim().toLowerCase()));
  const filtered = candidates.filter((skill) => {
    const lower = skill.toLowerCase();
    for (const k of knownLower) {
      if (lower.includes(k) || k.includes(lower)) return false;
    }
    return true;
  });
  return (filtered.length >= 2 ? filtered : candidates).slice(0, 4);
}

interface TrackBlueprint {
  style: WorkStyle;
  schoolTitle: string;
  collegeTitle: string;
  schoolStream: string;
  schoolWhy: (p: DiagnosticProfile) => string;
  collegeWhy: (p: DiagnosticProfile) => string;
  schoolMissing: string[];
  collegeMissing: string[];
  schoolProject: string;
  collegeProject: string;
  schoolRoles: string[];
  collegeRoles: string[];
}

const BLUEPRINTS: Record<WorkStyle, TrackBlueprint> = {
  building_ui: {
    style: 'building_ui',
    schoolTitle: 'Interactive Product Design & Web Engineering',
    collegeTitle: 'Frontend & Product UI Engineering Intern',
    schoolStream: 'MPC + Computer Science',
    schoolWhy: (p) =>
      `Blends your preference for Building & Coding with your ${p.knownSkills.slice(0, 2).join(' & ')} interests in visual, hands-on mini-builds suited to ${p.weeklyHours} hrs/week.`,
    collegeWhy: (p) =>
      `Connects your ${p.academicYear} ${p.branch} background and ${p.knownSkills.slice(0, 3).join(', ')} foundation directly to responsive, accessible product UI engineering.`,
    schoolMissing: ['Responsive HTML/CSS Layouts', 'Interactive DOM Logic', 'UI Wireframing', 'State Transitions'],
    collegeMissing: ['Component State Architecture', 'TypeScript Props & Forms', 'Accessible UI Testing', 'API Error Handling'],
    schoolProject: 'Interactive Subject Concept Visualizer & Quiz Card App',
    collegeProject: 'Accessible Student Study Planner with Live Filterable Dashboard',
    schoolRoles: ['Product Engineering Undergraduate', 'UX & Frontend Engineering Path'],
    collegeRoles: ['Frontend Engineering Intern', 'Product UI Engineer Intern'],
  },
  analyzing_data: {
    style: 'analyzing_data',
    schoolTitle: 'Quantitative Data Science & Applied Modeling',
    collegeTitle: 'Data Analytics & Applied ML Engineering Intern',
    schoolStream: 'MPC + Computer Science & Statistics',
    schoolWhy: (p) =>
      `Channels your curiosity for patterns, ${p.knownSkills.slice(0, 2).join(' & ')}, and problem-solving into real-world datasets within ${p.weeklyHours} hrs/week.`,
    collegeWhy: (p) =>
      `Builds on your ${p.academicYear} ${p.branch} coursework (${p.knownSkills.slice(0, 3).join(', ')}) to turn raw datasets into reproducible insights and metrics dashboards.`,
    schoolMissing: ['Spreadsheet & CSV Exploration', 'Data Charting & Storytelling', 'Probability Reasoning', 'Python Pandas Basics'],
    collegeMissing: ['SQL Analytical Queries', 'Pandas Data Cleaning Pipelines', 'Statistical Validation', 'Interactive Metric Dashboards'],
    schoolProject: 'School Sports & Study Habit Pattern Explorer',
    collegeProject: 'Campus Internship Trends & Skill Demand Analyzer',
    schoolRoles: ['Data Science & Statistics Undergraduate', 'Quantitative Economics Path'],
    collegeRoles: ['Data Analyst Intern', 'Applied ML Engineering Intern'],
  },
  backend_systems: {
    style: 'backend_systems',
    schoolTitle: 'Software Engineering & Algorithmic Systems',
    collegeTitle: 'Backend & AI Systems Engineering Intern',
    schoolStream: 'MPC + Computer Science',
    schoolWhy: (p) =>
      `Matches your logical problem-solving mindset and ${p.knownSkills.slice(0, 2).join(' & ')} interests with structured coding builds calibrated to ${p.weeklyHours} hrs/week.`,
    collegeWhy: (p) =>
      `Leverages your ${p.academicYear} ${p.branch} foundation (${p.knownSkills.slice(0, 3).join(', ')}) to ship typed REST APIs, database persistence, and reliable AI workflows.`,
    schoolMissing: ['Modular Functions & Logic', 'JSON Data Modeling', 'Simple Web APIs', 'Debugging & Test Cases'],
    collegeMissing: ['Typed REST API Design', 'SQL Persistence & Indexing', 'Structured AI Output Handling', 'Automated Integration Tests'],
    schoolProject: 'Interactive Formula Solver & Study Streak CLI/Web Tool',
    collegeProject: 'Structured Resume & Job Description Matcher API',
    schoolRoles: ['Computer Science & AI Undergraduate', 'Systems Software Engineering Path'],
    collegeRoles: ['Backend & AI Systems Intern', 'Software Engineer Intern'],
  },
  hardware: {
    style: 'hardware',
    schoolTitle: 'Embedded Robotics & Smart Physical Systems',
    collegeTitle: 'Embedded Systems & Hardware Engineering Intern',
    schoolStream: 'MPC + Electronics & Robotics Lab',
    schoolWhy: (p) =>
      `Connects your interest in ${p.knownSkills.slice(0, 2).join(' & ')} directly to sensors, logic circuits, and simulated physical builds in ${p.weeklyHours} hrs/week.`,
    collegeWhy: (p) =>
      `Applies your ${p.academicYear} ${p.branch} coursework and ${p.knownSkills.slice(0, 3).join(', ')} tools toward firmware state machines, telemetry, and hardware validation.`,
    schoolMissing: ['Digital Logic & Sensors', 'Microcontroller Event Loops', 'Circuit Simulation (Wokwi/Tinkercad)', 'Serial Telemetry'],
    collegeMissing: ['Embedded C/State Machines', 'I2C/SPI Sensor Telemetry', 'Hardware-in-Loop Logging', 'PCB/Schematic Checklist'],
    schoolProject: 'Simulated Smart Desk Light & Study Timer Controller',
    collegeProject: 'Simulated Telemetry Node with Threshold Alert State Machine',
    schoolRoles: ['Electronics & Robotics Undergraduate', 'Mechatronics Engineering Path'],
    collegeRoles: ['Embedded Systems Intern', 'Hardware Validation Intern'],
  },
};

export function buildFallbackTracks(profile: DiagnosticProfile): DiscoveredTrack[] {
  const stage: StudentStage = profile.stage ?? 'college';
  const isSchool = stage === 'class_10' || stage === 'class_11_12';
  const primaryStyle = profile.workStyle;

  const secondaryOrder: WorkStyle[] = (
    ['backend_systems', 'analyzing_data', 'building_ui', 'hardware'] as WorkStyle[]
  ).filter((s) => s !== primaryStyle);

  const orderedStyles: WorkStyle[] = [primaryStyle, secondaryOrder[0], secondaryOrder[1]];
  const scores = [94, 86, 79];

  return orderedStyles.map((styleKey, idx) => {
    const bp = BLUEPRINTS[styleKey];
    const title = isSchool ? bp.schoolTitle : bp.collegeTitle;
    const rawMissing = isSchool ? bp.schoolMissing : bp.collegeMissing;
    const recommendedStream = isSchool
      ? idx === 0
        ? inferSchoolStream(profile, styleKey)
        : bp.schoolStream
      : undefined;

    return {
      id: `track-${idx + 1}`,
      title,
      recommendedStream,
      matchScore: scores[idx],
      whyItFits: isSchool ? bp.schoolWhy(profile) : bp.collegeWhy(profile),
      missingSkills: filterMissingSkills(rawMissing, profile.knownSkills),
      firstProjectIdea: isSchool ? bp.schoolProject : bp.collegeProject,
    };
  });
}

function splitHours(weeklyHours: number, count: number): number[] {
  const total = Math.max(3, Math.round(weeklyHours));
  const base = Math.max(1, Math.floor(total / count));
  const rem = total - base * count;
  return Array.from({ length: count }, (_, i) => (i < rem ? base + 1 : base));
}

export function buildFallbackRoadmap(
  profile: DiagnosticProfile,
  selectedTrack?: DiscoveredTrack
): CareerRoadmap {
  const stage: StudentStage = profile.stage ?? 'college';
  const isSchool = stage === 'class_10' || stage === 'class_11_12';
  const bp = BLUEPRINTS[profile.workStyle] ?? BLUEPRINTS.backend_systems;

  const trackTitle =
    selectedTrack?.title || (isSchool ? bp.schoolTitle : bp.collegeTitle);
  const recommendedStream = isSchool
    ? selectedTrack?.recommendedStream || inferSchoolStream(profile, profile.workStyle)
    : undefined;
  const roadmapModeLabel = isSchool
    ? '4-Week Try Before You Choose Exploration'
    : '4-Week Portfolio & Internship Sprint';

  const knownPreview = profile.knownSkills.slice(0, 3).join(', ');
  const week1ProjectTitle =
    selectedTrack?.firstProjectIdea ||
    (isSchool ? bp.schoolProject : bp.collegeProject);

  const gapCandidates =
    selectedTrack &&
    Array.isArray(selectedTrack.missingSkills) &&
    selectedTrack.missingSkills.length > 0
      ? selectedTrack.missingSkills
      : isSchool
      ? bp.schoolMissing
      : bp.collegeMissing;

  const skillGaps: SkillGapItem[] = gapCandidates.slice(0, 4).map((skill, idx) => {
    const matchedKnown = profile.knownSkills.some(
      (k) =>
        k.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(k.toLowerCase())
    );
    return {
      skill,
      currentLevel: matchedKnown ? 'Partial' : idx === 0 ? 'Partial' : 'Gap',
      targetWeek: ((idx % 4) + 1) as 1 | 2 | 3 | 4,
      rationale: isSchool
        ? `Explores whether "${skill}" energizes you before locking in your Class 11–12 academic direction.`
        : `Core competency expected in ${trackTitle} internship technical screens and project reviews.`,
    };
  });

  const h3 = splitHours(profile.weeklyHours, 3);
  const h2 = splitHours(profile.weeklyHours, 2);
  const primaryTool = profile.knownSkills[0] || (isSchool ? 'JavaScript' : 'Python');
  const secondaryTool = profile.knownSkills[1] || (isSchool ? 'HTML / CSS' : 'Git & GitHub');

  const weeks: RoadmapWeek[] = isSchool
    ? [
        {
          weekNumber: 1,
          focusTheme: 'Hands-On Stream Taste Test',
          focusOutcome: `Experience building "${week1ProjectTitle}" with ${primaryTool} instead of passive memorization.`,
          estimatedHours: profile.weeklyHours,
          tasks: [
            {
              id: 'w1-t1',
              title: `Set up a clean sandbox using ${primaryTool}`,
              description: `Create a minimal starter file connecting ${profile.branch} concepts to a working script or page.`,
              estimatedHours: h3[0],
              completed: false,
            },
            {
              id: 'w1-t2',
              title: 'Build the core interactive input and calculation flow',
              description: 'Wire user inputs so results update immediately and verify two edge cases.',
              estimatedHours: h3[1],
              completed: false,
            },
            {
              id: 'w1-t3',
              title: 'Log a 3-sentence interest reflection after testing',
              description: 'Note which part felt genuinely fun versus tedious to inform your stream choice.',
              estimatedHours: h3[2],
              completed: false,
            },
          ],
          miniProject: {
            title: week1ProjectTitle,
            summary: `A focused beginner build tailored to ${profile.branch} using ${primaryTool} and ${secondaryTool}.`,
            deliverable: 'Working live demo link + 3 reflection notes.',
            tools: [primaryTool, secondaryTool],
            completed: false,
          },
        },
        {
          weekNumber: 2,
          focusTheme: `Explore ${skillGaps[1]?.skill || 'Core Problem Solving'}`,
          focusOutcome: 'Test how the analytical core of this stream feels across a second real scenario.',
          estimatedHours: profile.weeklyHours,
          tasks: [
            {
              id: 'w2-t1',
              title: `Break down one real problem from ${skillGaps[1]?.skill || 'this track'}`,
              description: 'Sketch inputs, steps, and expected outputs before writing any code or diagrams.',
              estimatedHours: h2[0],
              completed: false,
            },
            {
              id: 'w2-t2',
              title: 'Implement and visualize outputs with sample test inputs',
              description: 'Render clear results cleanly so anyone in your family can understand what it does.',
              estimatedHours: h2[1],
              completed: false,
            },
          ],
          miniProject: {
            title: `${trackTitle.split('&')[0].trim()} Visual Simulator`,
            summary: 'Interactive visual sandbox comparing two scenarios side by side.',
            deliverable: 'Annotated screenshots + short walkthrough notes.',
            tools: [primaryTool, 'Problem Decomposition'],
            completed: false,
          },
        },
        {
          weekNumber: 3,
          focusTheme: `Compare Real-World Fit for ${recommendedStream?.split('+')[0]?.trim() || 'Stream'}`,
          focusOutcome: 'Preview upcoming Class 11–12 depth without exam pressure.',
          estimatedHours: profile.weeklyHours,
          tasks: [
            {
              id: 'w3-t1',
              title: 'Preview Chapter 1 concepts of the target stream',
              description: 'Read 10–15 conceptual pages and solve 3 logic-focused questions (skip rote definitions).',
              estimatedHours: h2[0],
              completed: false,
            },
            {
              id: 'w3-t2',
              title: 'Connect one textbook concept directly into code or a mini-model',
              description: 'Turn an abstract formula or principle into an interactive check.',
              estimatedHours: h2[1],
              completed: false,
            },
          ],
          miniProject: {
            title: 'Concept-to-Practice Mini Experiment',
            summary: 'Bridges one school syllabus idea with a practical interactive mini-tool.',
            deliverable: 'Working script/page + comparison notes against alternate streams.',
            tools: [primaryTool, secondaryTool],
            completed: false,
          },
        },
        {
          weekNumber: 4,
          focusTheme: 'Finalize Stream Choice & Parent Showcase',
          focusOutcome: 'Package your 3 builds and make an evidence-backed stream recommendation.',
          estimatedHours: profile.weeklyHours,
          tasks: [
            {
              id: 'w4-t1',
              title: 'Assemble links and screenshots of Weeks 1–3 mini-projects',
              description: 'Organize everything into one tidy folder or single summary page.',
              estimatedHours: h2[0],
              completed: false,
            },
            {
              id: 'w4-t2',
              title: `Draft a crisp 1-page summary for ${recommendedStream || 'your chosen stream'}`,
              description: 'Explain what you built, what excited you, and your long-term college goals.',
              estimatedHours: h2[1],
              completed: false,
            },
          ],
          miniProject: {
            title: 'My 4-Week Stream Exploration Portfolio',
            summary: `Showcases your hands-on proof supporting ${recommendedStream || trackTitle}.`,
            deliverable: 'Shareable 1-page stream decision showcase for family & counselor.',
            tools: [secondaryTool, 'Structured Reflection'],
            completed: false,
          },
        },
      ]
    : [
        {
          weekNumber: 1,
          focusTheme: `Ship Core MVP: ${week1ProjectTitle}`,
          focusOutcome: `Turn ${knownPreview} into a scoped working MVP aligned with ${trackTitle}.`,
          estimatedHours: profile.weeklyHours,
          tasks: [
            {
              id: 'w1-t1',
              title: `Initialize repository & typed architecture using ${primaryTool}`,
              description: `Set up clean folder layout, dependency manifest, and README tailored to ${trackTitle}.`,
              estimatedHours: h3[0],
              completed: false,
            },
            {
              id: 'w1-t2',
              title: `Implement core functionality for ${week1ProjectTitle}`,
              description: 'Focus on one rock-solid end-to-end user flow with clear validation.',
              estimatedHours: h3[1],
              completed: false,
            },
            {
              id: 'w1-t3',
              title: 'Verify edge cases and commit clean documentation',
              description: 'Document setup commands and sample input/output behavior.',
              estimatedHours: h3[2],
              completed: false,
            },
          ],
          miniProject: {
            title: week1ProjectTitle,
            summary: `Focused Week 1 portfolio deliverable leveraging ${primaryTool} and ${secondaryTool}.`,
            deliverable: 'Public GitHub repo + live demo screenshot or curl/test trace.',
            tools: [primaryTool, secondaryTool, skillGaps[0]?.skill || 'Validation'].slice(0, 3),
            completed: false,
          },
        },
        {
          weekNumber: 2,
          focusTheme: `Bridge Priority Gap: ${skillGaps[1]?.skill || 'Persistence & Data Flow'}`,
          focusOutcome: 'Add real data handling, state persistence, or structured queries to your portfolio.',
          estimatedHours: profile.weeklyHours,
          tasks: [
            {
              id: 'w2-t1',
              title: `Design clean data model & schema for ${skillGaps[1]?.skill || 'core records'}`,
              description: 'Separate input parsing from storage/rendering so bugs stay isolated.',
              estimatedHours: h2[0],
              completed: false,
            },
            {
              id: 'w2-t2',
              title: 'Implement full create/read/filter workflow with error states',
              description: 'Handle empty states and invalid inputs cleanly without crashes.',
              estimatedHours: h2[1],
              completed: false,
            },
          ],
          miniProject: {
            title: `${trackTitle.replace(/\s+Intern$/i, '')} Data-Backed Module`,
            summary: `Upgrades your Week 1 foundation with ${skillGaps[1]?.skill || 'clean persistence'}.`,
            deliverable: 'Tagged v0.2 GitHub release + updated architecture notes.',
            tools: [primaryTool, skillGaps[1]?.skill || secondaryTool],
            completed: false,
          },
        },
        {
          weekNumber: 3,
          focusTheme: `Production Reliability: ${skillGaps[2]?.skill || 'Testing & Edge Cases'}`,
          focusOutcome: 'Harden error handling, async flows, and automated verification.',
          estimatedHours: profile.weeklyHours,
          tasks: [
            {
              id: 'w3-t1',
              title: `Add automated checks covering happy paths & failure handling`,
              description: 'Write repeatable tests verifying core logic and error fallbacks.',
              estimatedHours: h2[0],
              completed: false,
            },
            {
              id: 'w3-t2',
              title: `Integrate ${skillGaps[2]?.skill || 'performance & UX polish'}`,
              description: 'Eliminate brittle assumptions and measure response or render speed.',
              estimatedHours: h2[1],
              completed: false,
            },
          ],
          miniProject: {
            title: 'Verified & Tested Portfolio Component',
            summary: 'Demonstrates engineering rigor expected during internship code reviews.',
            deliverable: 'Passing test suite output + concise tradeoff log in README.',
            tools: [primaryTool, skillGaps[2]?.skill || 'Automated Tests'],
            completed: false,
          },
        },
        {
          weekNumber: 4,
          focusTheme: 'Deployment, Case Study & Internship Applications',
          focusOutcome: 'Package your sprint into recruiter-ready resume bullets and live links.',
          estimatedHours: profile.weeklyHours,
          tasks: [
            {
              id: 'w4-t1',
              title: 'Deploy final build & verify clean walkthrough in fresh browser',
              description: 'Record 2 screenshots and test every primary button end-to-end.',
              estimatedHours: h2[0],
              completed: false,
            },
            {
              id: 'w4-t2',
              title: 'Draft 3 metric-backed resume bullets & apply to 5 target roles',
              description: `Quantify what you shipped across Weeks 1–4 for ${trackTitle} roles.`,
              estimatedHours: h2[1],
              completed: false,
            },
          ],
          miniProject: {
            title: `${trackTitle.replace(/\s+Intern$/i, '')} Capstone Case Study`,
            summary: 'Live deployed project paired with crisp architectural summary and resume bullets.',
            deliverable: 'Live URL + updated 1-page resume ready for internship applications.',
            tools: [primaryTool, secondaryTool, 'Documentation'],
            completed: false,
          },
        },
      ];

  return {
    stage,
    trackTitle,
    recommendedStream,
    roadmapModeLabel,
    targetRoles: isSchool ? bp.schoolRoles : bp.collegeRoles,
    summary: isSchool
      ? `A low-stress ${profile.weeklyHours} hrs/week "Try Before You Choose" exploration plan for ${profile.academicYear} (${profile.branch}) testing real fit for ${recommendedStream || trackTitle}.`
      : `A scoped ${profile.weeklyHours} hrs/week Portfolio & Internship Sprint for a ${profile.academicYear} ${profile.branch} student turning ${knownPreview} into shipped ${trackTitle} proof.`,
    skillGaps,
    weeks,
    generatedAt: new Date().toISOString(),
  };
}

export function buildFallbackAgentResponse(params: {
  message: string;
  stage: StudentStage;
  profile?: DiagnosticProfile | null;
  roadmap?: CareerRoadmap | null;
  currentWeek?: number;
  completionPercentage?: number;
}): { reply: string; proposedPatch: RoadmapPatch | null } {
  const { message, stage, profile, roadmap, currentWeek = 1, completionPercentage = 0 } = params;
  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();
  const isSchool = stage === 'class_10' || stage === 'class_11_12';
  const activeTrack = roadmap?.trackTitle || 'your target path';
  const hours = profile?.weeklyHours ?? (isSchool ? 5 : 8);

  // 1. Parent summary (School)
  if (/parent|family|mom|dad|guardian|summarize/.test(lower)) {
    const stream = roadmap?.recommendedStream || 'MPC + Computer Science';
    const w1Project = roadmap?.weeks[0]?.miniProject.title || 'a weekend hands-on mini-project';
    return {
      reply: `Parent Summary for ${activeTrack}:\n\n• Recommended Stream: ${stream} — chosen based on strong interest in ${profile?.knownSkills.slice(0, 3).join(', ') || 'analytical problem solving'} and minimal reliance on rote memorization.\n• Why a 4-Week Try-Before-You-Choose Plan: Instead of guessing before Class 11 admissions, the student spends just ${hours} hours/week on practical mini-builds (starting with "${w1Project}") alongside regular schoolwork.\n• Outcome: Concrete evidence of aptitude and genuine enjoyment across 4 weeks before locking in subjects.`,
      proposedPatch: null,
    };
  }

  // 2. Resume bullets (College)
  if (/resume|bullet|cv/.test(lower)) {
    const w1 = roadmap?.weeks[0];
    const w2 = roadmap?.weeks[1];
    const tools = Array.from(
      new Set([...(w1?.miniProject.tools ?? []), ...(w2?.miniProject.tools ?? []), ...(profile?.knownSkills.slice(0, 2) ?? [])])
    )
      .slice(0, 4)
      .join(', ');
    return {
      reply: `Here are two crisp, metric-focused resume bullets based on Weeks 1–2 of ${activeTrack}:\n\n• Engineered "${w1?.miniProject.title || 'Core MVP'}" using ${tools || 'Python & Git'}, implementing typed input validation and modular workflows across ${w1?.tasks.length ?? 2} scoped engineering milestones.\n• Extended the application with "${w2?.miniProject.title || 'Data Persistence Layer'}", designing structured data models and edge-case error handling (${completionPercentage}% sprint completion toward ${activeTrack}).`,
      proposedPatch: null,
    };
  }

  // 3. Exam task-reduction / falling behind / rebalance
  if (
    roadmap &&
    /exam|mid-sem|cut my tasks|50%|behind|rebalance|slow|busy|overload/.test(lower)
  ) {
    const updatedWeeks = roadmap.weeks
      .filter((w) => w.weekNumber >= currentWeek)
      .map((week) => {
        const completedTasks = week.tasks.filter((t) => t.completed);
        const uncompletedTasks = week.tasks.filter((t) => !t.completed);
        const keepCount =
          uncompletedTasks.length <= 1
            ? uncompletedTasks.length
            : Math.max(1, Math.ceil(uncompletedTasks.length / 2));

        const keptUncompleted = uncompletedTasks.slice(0, keepCount).map((t) => ({
          ...t,
          estimatedHours: Math.max(1, Math.round(t.estimatedHours * 0.7)),
        }));

        const targetHours = Math.max(2, Math.round(week.estimatedHours * 0.5));
        return {
          ...week,
          estimatedHours: targetHours,
          focusOutcome: `Exam-adjusted focus (~${targetHours} hrs): keep momentum without impacting school/college exam prep.`,
          tasks: [...completedTasks, ...keptUncompleted],
        };
      });

    return {
      reply: `I cut upcoming tasks from Week ${currentWeek} onward by ~50% (down to ~${Math.max(2, Math.round(hours * 0.5))} hrs/week) so your ${isSchool ? 'board/school exams' : 'mid-sem exams'} come first.\n\nEvery task you already completed stays checked off, and each upcoming week keeps only the single highest-value step so you keep momentum stress-free.`,
      proposedPatch: {
        summaryNote: `Reduced Week ${currentWeek}–4 workload by ~50% around exams while preserving completed tasks`,
        updatedWeeks,
      },
    };
  }

  // 4. Suggest mini-project for Week N
  if (
    roadmap &&
    /project|mini-project|portfolio|weekend/.test(lower)
  ) {
    const weekMatch = lower.match(/week\s*([1-4])/);
    const targetWeekNum = (weekMatch ? Number(weekMatch[1]) : Math.min(4, Math.max(2, currentWeek))) as 1 | 2 | 3 | 4;
    const targetWeek = roadmap.weeks.find((w) => w.weekNumber === targetWeekNum);
    if (targetWeek && !targetWeek.miniProject.completed) {
      const skillHint = profile?.knownSkills[0] || 'Core Logic';
      const newProjectTitle = isSchool
        ? `Weekend ${skillHint} Interactive Challenge App`
        : `${activeTrack.replace(/\s+Intern$/i, '')} Live Diagnostics & Filter Utility`;
      const updatedWeek: RoadmapWeek = {
        ...targetWeek,
        miniProject: {
          ...targetWeek.miniProject,
          title: newProjectTitle,
          summary: isSchool
            ? `A crisp 2-hour weekend build using ${skillHint} with instant visual feedback.`
            : `A scoped portfolio module showcasing input validation, clean state updates, and ${skillHint} integration.`,
          deliverable: isSchool
            ? 'Working browser demo + 3-bullet reflection.'
            : 'GitHub repo + live preview screenshot + README test notes.',
        },
      };
      return {
        reply: `Updated Week ${targetWeekNum}'s mini-project to "${newProjectTitle}" so it fits cleanly inside ${targetWeek.estimatedHours} hours and showcases ${skillHint} without adding extra clutter.`,
        proposedPatch: {
          summaryNote: `Refreshed Week ${targetWeekNum} mini-project to "${newProjectTitle}"`,
          updatedWeeks: [updatedWeek],
        },
      };
    }
  }

  // 5. Completed milestone early / stretch adaptation
  if (roadmap && /early|ahead|faster|stretch/.test(lower)) {
    const targetWeek = roadmap.weeks.find((w) => w.weekNumber === currentWeek) || roadmap.weeks[0];
    if (targetWeek) {
      const stretchTask = {
        id: `w${targetWeek.weekNumber}-stretch-${Date.now().toString().slice(-4)}`,
        title: isSchool
          ? 'Add a custom challenge mode to your weekly build'
          : 'Write 3 unit/integration assertions for edge-case handling',
        description: isSchool
          ? 'Test how much you enjoy extending your own idea independently.'
          : 'Strengthens portfolio quality for technical interview walkthroughs.',
        estimatedHours: 1,
        completed: false,
      };
      return {
        reply: `Nice pace at ${completionPercentage}% completion! I added a 1-hour stretch task to Week ${targetWeek.weekNumber} while preserving all of your completed checkboxes.`,
        proposedPatch: {
          summaryNote: `Added a 1h stretch milestone to Week ${targetWeek.weekNumber} based on your faster pace`,
          updatedWeeks: [
            {
              ...targetWeek,
              tasks: [...targetWeek.tasks, stretchTask],
            },
          ],
        },
      };
    }
  }

  // 6. Default helpful guidance
  if (!roadmap) {
    return {
      reply: `You are currently in the ${stage === 'class_10' ? 'Class 10' : stage === 'class_11_12' ? 'Class 11–12' : 'College'} Discover step. Finish the 4 diagnostic questions on the left (or click "Demo: Class 10" / "Demo: College" in the top bar) and I will tailor advice to your exact 4-week plan.`,
      proposedPatch: null,
    };
  }

  const activeWeekObj = roadmap.weeks.find((w) => w.weekNumber === currentWeek);
  const nextTask = activeWeekObj?.tasks.find((t) => !t.completed);
  return {
    reply: `You are at ${completionPercentage}% overall on ${activeTrack} (Week ${currentWeek} of 4).${
      nextTask
        ? ` Next highest-leverage step: "${nextTask.title}" (~${nextTask.estimatedHours}h) toward "${activeWeekObj?.miniProject.title}".`
        : ` All tasks in Week ${currentWeek} are checked off—mark your Week ${currentWeek} mini-project as Shipped or jump ahead to Week ${Math.min(4, currentWeek + 1)}.`
    }\n\nLet me know if you want to trim tasks for exams, swap a mini-project, or summarize progress.`,
    proposedPatch: null,
  };
}
