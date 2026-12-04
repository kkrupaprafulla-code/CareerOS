import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyRoadmapPatch,
  buildClass10DemoBundle,
  buildCollegeDemoBundle,
  buildSeedProfile,
  buildSeedRoadmap,
  calculateCareerClarityXp,
  calculateCompletionStats,
  createInitialState,
  getAgentQuickActions,
  getCurrentActiveWeek,
  getMilestoneBadges,
  isRebalanceMessage,
  normalizeDiscoveredTracks,
  rebalanceRoadmapForExams,
  toggleMiniProjectInRoadmap,
  toggleTaskInRoadmap,
  validateDiagnosticProfile,
} from './careerLogic';

test('validateDiagnosticProfile adapts validation messages per student stage', () => {
  const schoolResult = validateDiagnosticProfile({
    stage: 'class_10',
    academicYear: '',
    branch: '',
    knownSkills: [],
    weeklyHours: 0,
  });

  assert.equal(schoolResult.valid, false);
  assert.match(schoolResult.errors.academicYear, /school board/i);
  assert.match(schoolResult.errors.knownSkills, /subject/i);

  const validCollege = validateDiagnosticProfile(buildSeedProfile());
  assert.equal(validCollege.valid, true);
});

test('dual demo bundles populate distinct Class 10 and College journeys', () => {
  const c10 = buildClass10DemoBundle();
  assert.equal(c10.profile.stage, 'class_10');
  assert.equal(c10.profile.weeklyHours, 5);
  assert.ok(c10.selectedTrack.recommendedStream?.includes('MPC'));
  assert.equal(c10.roadmap.roadmapModeLabel, '4-Week Try Before You Choose Exploration');

  const col = buildCollegeDemoBundle();
  assert.equal(col.profile.stage, 'college');
  assert.equal(col.profile.weeklyHours, 6);
  assert.equal(col.roadmap.roadmapModeLabel, '4-Week Portfolio & Internship Sprint');
});

test('getAgentQuickActions switches dynamically between school and college stages', () => {
  const schoolActions = getAgentQuickActions('class_10');
  assert.ok(schoolActions.some((a) => a.includes('cut my tasks by 50%')));
  assert.ok(schoolActions.some((a) => a.includes('parents')));

  const hsActions = getAgentQuickActions('class_11_12');
  assert.ok(hsActions.some((a) => a.includes('Board/School exams')));

  const collegeActions = getAgentQuickActions('college');
  assert.ok(collegeActions.some((a) => a.includes('Mid-sem exams')));
  assert.ok(collegeActions.some((a) => a.includes('resume bullet')));
});

test('normalizeDiscoveredTracks caps at 3 tracks and preserves recommendedStream for school stage', () => {
  const tracks = normalizeDiscoveredTracks(
    [
      {
        title: 'Software & Computational Problem Solving',
        recommendedStream: 'MPC + Computer Science',
        matchScore: 108,
        whyItFits: 'Fits Math + Computers',
        missingSkills: ['Python', 'Logic'],
        firstProjectIdea: 'Formula Visualizer',
      },
      {
        title: 'Quantitative Economics',
        recommendedStream: 'Commerce + Applied Math',
        matchScore: 86,
        whyItFits: 'Strong math reasoning',
        missingSkills: ['Excel'],
        firstProjectIdea: 'Budget Simulator',
      },
      {
        title: 'Robotics',
        recommendedStream: 'MPC + Electronics',
        matchScore: -5,
        whyItFits: 'Hands-on building',
        missingSkills: ['Circuits'],
        firstProjectIdea: 'Sensor Alert',
      },
      {
        title: 'Extra Track 4',
        matchScore: 70,
        whyItFits: 'Should be trimmed',
        missingSkills: [],
        firstProjectIdea: 'Ignored',
      },
    ],
    'class_10'
  );

  assert.equal(tracks.length, 3);
  assert.equal(tracks[0].matchScore, 100);
  assert.equal(tracks[0].recommendedStream, 'MPC + Computer Science');
  assert.equal(tracks[2].matchScore, 1);
});

test('calculateCompletionStats and getCurrentActiveWeek work on college roadmap', () => {
  let roadmap = buildSeedRoadmap(buildSeedProfile());
  const initialStats = calculateCompletionStats(roadmap);
  assert.equal(initialStats.completedItems, 1);
  assert.equal(getCurrentActiveWeek(roadmap), 1);

  roadmap = toggleTaskInRoadmap(roadmap, 1, 'col-w1-t2');
  roadmap = toggleMiniProjectInRoadmap(roadmap, 1);
  assert.equal(getCurrentActiveWeek(roadmap), 2);
});

test('applyRoadmapPatch preserves completed tasks even if rebalanced payload omits or unchecks them', () => {
  const roadmap = buildSeedRoadmap(buildSeedProfile());
  const week1 = roadmap.weeks[0];

  const patched = applyRoadmapPatch(roadmap, {
    summaryNote: 'Rebalanced Week 1 tasks',
    updatedWeeks: [
      {
        ...week1,
        focusTheme: 'Focused Foundations',
        tasks: [
          { ...week1.tasks[0], completed: false },
          {
            id: 'col-w1-t4',
            title: 'Trimmed Week 1 catch-up task',
            description: 'Focused catch-up step.',
            estimatedHours: 2,
            completed: false,
          },
        ],
      },
    ],
  });

  const preservedTask = patched.weeks[0].tasks.find((t) => t.id === 'col-w1-t1');
  assert.equal(preservedTask?.completed, true);
  assert.equal(patched.weeks[0].focusTheme, 'Focused Foundations');
});

test('calculateCareerClarityXp and getMilestoneBadges derive XP and milestones directly from state', () => {
  const empty = createInitialState(false);
  assert.equal(calculateCareerClarityXp(empty), 0);
  assert.equal(
    getMilestoneBadges(empty).every((b) => !b.unlocked),
    true
  );

  // Diagnostic completed (+30 XP), no track yet
  const diagOnly = {
    ...empty,
    profile: buildSeedProfile(),
  };
  assert.equal(calculateCareerClarityXp(diagOnly), 30);

  // Track locked in + 1 completed task from College demo bundle (30 + 20 + 10 = 60 XP)
  const col = buildCollegeDemoBundle();
  const demoState = {
    ...diagOnly,
    profile: col.profile,
    selectedTrack: col.selectedTrack,
    roadmap: col.roadmap,
    messages: [
      ...empty.messages,
      {
        id: 'u1',
        role: 'user' as const,
        content: 'Mid-sem exams next week — rebalance my sprint',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'a1',
        role: 'assistant' as const,
        content: 'Rebalanced.',
        createdAt: new Date().toISOString(),
        patchApplied: true,
      },
    ],
  };

  assert.equal(calculateCareerClarityXp(demoState), 60);

  // Complete remaining Week 1 task (col-w1-t2) to earn Sprint Finisher and reach 70 XP
  const week1DoneRoadmap = toggleTaskInRoadmap(demoState.roadmap, 1, 'col-w1-t2');
  const fullMilestoneState = { ...demoState, roadmap: week1DoneRoadmap };
  assert.equal(calculateCareerClarityXp(fullMilestoneState), 70);

  const badges = getMilestoneBadges(fullMilestoneState);
  assert.equal(badges.length, 4);
  assert.equal(
    badges.every((b) => b.unlocked),
    true
  );
});

test('rebalanceRoadmapForExams cuts pending tasks in Weeks 2-4 by 50%, preserves checked tasks, and unlocks Adaptable', () => {
  const c10 = buildClass10DemoBundle();
  // Check off one task in Week 2 as well to verify preservation across Weeks 1-4
  let roadmap = toggleTaskInRoadmap(c10.roadmap, 2, 'c10-w2-t1');
  // Add an extra pending task to Week 2 so Week 2 has 1 completed + 2 pending
  roadmap = {
    ...roadmap,
    weeks: roadmap.weeks.map((w) =>
      w.weekNumber === 2
        ? {
            ...w,
            tasks: [
              ...w.tasks,
              {
                id: 'c10-w2-t3',
                title: 'Extra simulation polish',
                description: 'Extra polish step.',
                estimatedHours: 2,
                completed: false,
              },
            ],
          }
        : w
    ),
  };

  assert.equal(isRebalanceMessage('Board/School exams next week — cut my tasks by 50%'), true);
  assert.equal(isRebalanceMessage('Summarize this path for my parents'), false);

  const { updatedRoadmap, patch } = rebalanceRoadmapForExams(roadmap, 1);
  assert.equal(updatedRoadmap.rebalancedForExams, true);
  assert.equal(patch.isExamRebalance, true);

  // Week 1 checked task preserved and pending tasks halved (2 -> 1)
  assert.equal(updatedRoadmap.weeks[0].tasks.filter((t) => t.completed).length, 1);
  assert.equal(updatedRoadmap.weeks[0].tasks.filter((t) => !t.completed).length, 1);

  // Week 2 checked task preserved and pending tasks halved (2 -> 1)
  assert.equal(updatedRoadmap.weeks[1].tasks.filter((t) => t.completed).length, 1);
  assert.equal(updatedRoadmap.weeks[1].tasks.filter((t) => !t.completed).length, 1);

  // Weeks 3 and 4 pending tasks halved (2 -> 1 each)
  assert.equal(updatedRoadmap.weeks[2].tasks.filter((t) => !t.completed).length, 1);
  assert.equal(updatedRoadmap.weeks[3].tasks.filter((t) => !t.completed).length, 1);

  // Applying a partial AI patch with isExamRebalance still guarantees Weeks 2-4 are halved
  const partialPatchApplied = applyRoadmapPatch(
    roadmap,
    {
      summaryNote: 'Reduced workload for exams',
      updatedWeeks: [roadmap.weeks[0]],
      isExamRebalance: true,
    },
    { isRebalance: true }
  );
  assert.equal(partialPatchApplied.rebalancedForExams, true);
  assert.equal(partialPatchApplied.weeks[2].tasks.filter((t) => !t.completed).length, 1);
  assert.equal(partialPatchApplied.weeks[3].tasks.filter((t) => !t.completed).length, 1);

  const badges = getMilestoneBadges({
    selectedTrack: c10.selectedTrack,
    roadmap: updatedRoadmap,
    messages: [],
  });
  assert.equal(badges.find((b) => b.id === 'adaptable')?.unlocked, true);
});
