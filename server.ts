import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  CareerRoadmap,
  DiagnosticProfile,
  DiscoveredTrack,
  RoadmapPatch,
  StudentStage,
  WorkStyle,
} from './src/types/career';
import {
  buildFallbackAgentResponse,
  buildFallbackRoadmap,
  buildFallbackTracks,
} from './src/utils/careerFallback';
import {
  applyRoadmapPatch,
  isRebalanceMessage,
  rebalanceRoadmapForExams,
} from './src/utils/careerLogic';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string; code?: number } };
    if (parsed?.error?.message) {
      return parsed.error.message;
    }
  } catch {
    // Not JSON; fall through
  }
  return raw;
}

function isNonRetryableGeminiError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    lower.includes('location is not supported') ||
    msg.includes('FAILED_PRECONDITION') ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED') ||
    lower.includes('not configured')
  );
}

function normalizeProfileForFallback(
  rawProfile: unknown,
  fallbackStage?: StudentStage
): DiagnosticProfile {
  const p = (rawProfile && typeof rawProfile === 'object'
    ? rawProfile
    : {}) as Partial<DiagnosticProfile>;
  const stage: StudentStage =
    p.stage === 'class_10' || p.stage === 'class_11_12' || p.stage === 'college'
      ? p.stage
      : fallbackStage === 'class_10' ||
        fallbackStage === 'class_11_12' ||
        fallbackStage === 'college'
      ? fallbackStage
      : 'college';
  const isSchool = stage === 'class_10' || stage === 'class_11_12';
  const workStyle: WorkStyle =
    p.workStyle === 'building_ui' ||
    p.workStyle === 'analyzing_data' ||
    p.workStyle === 'backend_systems' ||
    p.workStyle === 'hardware'
      ? p.workStyle
      : 'backend_systems';
  const knownSkills = Array.isArray(p.knownSkills)
    ? p.knownSkills.filter(
        (s): s is string => typeof s === 'string' && s.trim().length > 0
      )
    : [];
  const weeklyHoursNum = Number(p.weeklyHours);

  return {
    stage,
    academicYear:
      typeof p.academicYear === 'string' && p.academicYear.trim()
        ? p.academicYear.trim()
        : stage === 'class_10'
        ? 'CBSE Class 10'
        : stage === 'class_11_12'
        ? 'Class 11'
        : '2nd Year',
    branch:
      typeof p.branch === 'string' && p.branch.trim()
        ? p.branch.trim()
        : isSchool
        ? 'Hands-on problem solving & conceptual clarity'
        : 'Computer Science & Engineering',
    knownSkills:
      knownSkills.length > 0
        ? knownSkills
        : isSchool
        ? ['Mathematics', 'Computer Applications']
        : ['Python', 'HTML / CSS'],
    weeklyHours:
      Number.isFinite(weeklyHoursNum) && weeklyHoursNum > 0
        ? Math.min(40, Math.round(weeklyHoursNum))
        : isSchool
        ? 5
        : 6,
    workStyle,
  };
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`Gemini request timed out after ${Math.round(timeoutMs / 1000)}s`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  try {
    return await withTimeout(ai.models.generateContent(params), 28000);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);

    // Fail fast on regional blocks, permission, or key errors so HTTP 200 fallback responds immediately
    if (isNonRetryableGeminiError(msg)) {
      throw err;
    }

    const shouldTryFallback =
      params.model === 'gemini-4-hydrogen' &&
      (msg.includes('Quota exceeded') ||
        msg.includes('per day') ||
        msg.includes('429') ||
        msg.includes('503') ||
        msg.toLowerCase().includes('timed out') ||
        msg.toLowerCase().includes('unavailable') ||
        msg.toLowerCase().includes('high demand'));

    if (shouldTryFallback) {
      const fallbackConfig = params.config ? { ...params.config } : undefined;
      if (fallbackConfig && 'thinkingConfig' in fallbackConfig) {
        delete fallbackConfig.thinkingConfig;
      }
      return await withTimeout(
        ai.models.generateContent({
          ...params,
          model: 'gemini-3.1-flash-lite',
          config: fallbackConfig,
        }),
        30000
      );
    }

    const isTransient =
      msg.includes('503') ||
      msg.toLowerCase().includes('unavailable') ||
      msg.toLowerCase().includes('high demand');
    if (isTransient) {
      await new Promise((r) => setTimeout(r, 800));
      return await withTimeout(ai.models.generateContent(params), 28000);
    }
    throw err;
  }
}

const WORK_STYLE_LABELS: Record<DiagnosticProfile['workStyle'], string> = {
  building_ui: 'Building UI / Interactive Apps',
  analyzing_data: 'Analyzing Data / Quantitative Exploration',
  backend_systems: 'Backend & AI Systems / Logic & Engineering',
  hardware: 'Hardware / Robotics & Circuits',
};

function getStageContextLabel(stage: StudentStage | undefined): string {
  if (stage === 'class_10') return 'Class 10 Student (Stream & Career Discovery)';
  if (stage === 'class_11_12') return 'Class 11–12 Student (Entrance & Skill Foundations)';
  return 'College Student (Projects & Internship Readiness)';
}

const weekSchema = {
  type: Type.OBJECT,
  properties: {
    weekNumber: { type: Type.INTEGER, description: 'Week number 1, 2, 3, or 4.' },
    focusTheme: { type: Type.STRING, description: 'Short descriptive focus theme for the week.' },
    focusOutcome: { type: Type.STRING, description: 'One concrete sentence describing what the student achieves this week.' },
    estimatedHours: { type: Type.INTEGER, description: 'Estimated total hours for this week matching student availability.' },
    tasks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: 'Unique short id like w1-t1.' },
          title: { type: Type.STRING, description: 'Actionable task title (max 10 words).' },
          description: { type: Type.STRING, description: 'Practical 1-sentence implementation guide.' },
          estimatedHours: { type: Type.INTEGER, description: 'Hours needed for this task.' },
          completed: { type: Type.BOOLEAN, description: 'Default false unless preserved.' },
        },
        required: ['id', 'title', 'description', 'estimatedHours', 'completed'],
      },
    },
    miniProject: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: 'Concrete portfolio mini-project title.' },
        summary: { type: Type.STRING, description: 'What the student builds in 1-2 sentences.' },
        deliverable: { type: Type.STRING, description: 'Exact tangible artifact to ship (e.g., GitHub repo + live URL).' },
        tools: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: '2 to 4 tools or frameworks used.',
        },
        completed: { type: Type.BOOLEAN, description: 'Default false.' },
      },
      required: ['title', 'summary', 'deliverable', 'tools', 'completed'],
    },
  },
  required: ['weekNumber', 'focusTheme', 'focusOutcome', 'estimatedHours', 'tasks', 'miniProject'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/tracks/discover', async (req, res) => {
    const safeProfile = normalizeProfileForFallback(req.body?.profile, req.body?.stage);
    try {
      const ai = getGeminiClient();
      const stage: StudentStage = safeProfile.stage;
      const workStyleDesc = WORK_STYLE_LABELS[safeProfile.workStyle] ?? safeProfile.workStyle;
      const isSchool = stage === 'class_10' || stage === 'class_11_12';

      const prompt = `Evaluate this student's diagnostic answers and recommend EXACTLY 3 distinct, realistic career paths:
- Stage: ${getStageContextLabel(stage)}
- ${isSchool ? 'Board / Grade' : 'Academic Year'}: ${safeProfile.academicYear}
- ${isSchool ? 'Stream / Learning Preferences' : 'Branch / Major'}: ${safeProfile.branch}
- ${isSchool ? 'Favorite Subjects & Interests' : 'Skills & Tools Known'}: ${safeProfile.knownSkills.join(', ')}
- Weekly Hours Available: ${safeProfile.weeklyHours} hours/week
- Preferred Work Style: ${workStyleDesc}

Requirements:
1. Return exactly 3 distinct paths ordered from highest matchScore to lowest (between 65 and 98).
2. For each path provide:
   - title: ${isSchool ? 'Clear long-term career direction (e.g., Software & AI Engineering, Quantitative Economics).' : 'Clear target internship role/track name.'}
   - recommendedStream: ${isSchool ? 'REQUIRED specific Class 11–12 subject combination (e.g., "MPC + Computer Science" or "Commerce + Applied Math").' : 'Empty string "".'}
   - matchScore: Integer percentage 1..100 reflecting realistic fit.
   - whyItFits: 1-2 crisp sentences explaining why this fits their answers and weekly hours.
   - missingSkills: 3 to 4 concrete skills/foundations to explore over the next 4 weeks.
   - firstProjectIdea: One concrete Week 1 mini-project tailored to their stage (${isSchool ? 'accessible weekend build for a school student' : 'portfolio-grade project for a college intern candidate'}).`;

      const response = await generateContentWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an experienced academic & career mentor serving Class 10, Class 11–12, and College students. Always return exactly 3 realistic, well-differentiated paths.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tracks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    recommendedStream: { type: Type.STRING },
                    matchScore: { type: Type.INTEGER },
                    whyItFits: { type: Type.STRING },
                    missingSkills: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    firstProjectIdea: { type: Type.STRING },
                  },
                  required: [
                    'title',
                    'recommendedStream',
                    'matchScore',
                    'whyItFits',
                    'missingSkills',
                    'firstProjectIdea',
                  ],
                },
              },
            },
            required: ['tracks'],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        throw new Error('Empty track discovery response from Gemini');
      }

      const parsed = JSON.parse(rawText) as { tracks?: Array<Omit<DiscoveredTrack, 'id'>> };
      const rawTracks = Array.isArray(parsed.tracks) ? parsed.tracks : [];
      if (rawTracks.length === 0) {
        throw new Error('Zero tracks returned from Gemini');
      }

      const tracks: DiscoveredTrack[] = rawTracks.slice(0, 3).map((t, idx) => ({
        id: `track-${idx + 1}`,
        title: t.title,
        recommendedStream: isSchool
          ? t.recommendedStream || 'MPC + Computer Science'
          : undefined,
        matchScore: Math.min(100, Math.max(1, Math.round(Number(t.matchScore) || 85 - idx * 5))),
        whyItFits: t.whyItFits,
        missingSkills: Array.isArray(t.missingSkills) ? t.missingSkills.slice(0, 5) : [],
        firstProjectIdea: t.firstProjectIdea,
      }));

      res.json({ tracks });
    } catch (err: unknown) {
      console.warn(
        'Using personalized fallback in /api/tracks/discover:',
        formatGeminiError(err)
      );
      res.status(200).json({ tracks: buildFallbackTracks(safeProfile) });
    }
  });

  app.post('/api/roadmap/generate', async (req, res) => {
    const selectedTrack = req.body?.selectedTrack as DiscoveredTrack | undefined;
    const safeProfile = normalizeProfileForFallback(req.body?.profile, req.body?.stage);
    try {
      const ai = getGeminiClient();
      const stage: StudentStage = safeProfile.stage;
      const isSchool = stage === 'class_10' || stage === 'class_11_12';
      const workStyleDesc = WORK_STYLE_LABELS[safeProfile.workStyle] ?? safeProfile.workStyle;
      const roadmapModeLabel = isSchool
        ? '4-Week Try Before You Choose Exploration'
        : '4-Week Portfolio & Internship Sprint';

      const trackContext = selectedTrack
        ? `
Locked-in Path: ${selectedTrack.title} (${selectedTrack.matchScore}% match)${
            selectedTrack.recommendedStream
              ? `\nRecommended Stream / Subject Combination: ${selectedTrack.recommendedStream}`
              : ''
          }
Why It Fits: ${selectedTrack.whyItFits}
Foundations / Gaps to Bridge: ${(selectedTrack.missingSkills ?? []).join(', ')}
Week 1 Starter Project Idea: ${selectedTrack.firstProjectIdea}`
        : '';

      const prompt = `Create a practical, concrete 4-week ${roadmapModeLabel} for this student:
- Stage: ${getStageContextLabel(stage)}
- ${isSchool ? 'Board / Grade' : 'Academic Year'}: ${safeProfile.academicYear}
- ${isSchool ? 'Stream / Learning Preferences' : 'Branch / Major'}: ${safeProfile.branch}
- ${isSchool ? 'Subjects & Interests' : 'Skills & Tools Known'}: ${safeProfile.knownSkills.join(', ')}
- Weekly Hours Available: ${safeProfile.weeklyHours} hours/week
- Preferred Work Style: ${workStyleDesc}
${trackContext}

Requirements:
1. ${selectedTrack ? `Use "${selectedTrack.title}" as trackTitle` : 'Pick one sharp track title'} and list 2 target ${isSchool ? 'streams or future degree directions' : 'internship roles'}.
2. ${isSchool ? 'Set recommendedStream to the exact subject combination (e.g., "MPC + Computer Science").' : 'Leave recommendedStream empty "".'}
3. Identify 4 readiness/skill gaps comparing their current background against this path (mark as "Known", "Partial", or "Gap" with targetWeek 1..4).
4. Produce exactly 4 weeks (weekNumber 1, 2, 3, 4). Each week must fit strictly within ~${safeProfile.weeklyHours} hours total, include focusTheme, focusOutcome, estimatedHours, 2 to 4 concrete checkable tasks (completed: false), and 1 specific miniProject${selectedTrack ? ` (building Week 1's miniProject around "${selectedTrack.firstProjectIdea}")` : ''} (completed: false).
5. Zero fluff, zero placeholder text, zero rote-heavy chores.`;

      const response = await generateContentWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: isSchool
            ? 'You are a supportive school career & stream exploration mentor. Design low-stress, hands-on "Try Before You Choose" mini-projects calibrated to school hours.'
            : 'You are an experienced engineering internship mentor. Produce crisp, realistic, actionable 4-week portfolio & internship sprints calibrated strictly to the student’s locked-in track and weekly hours.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              trackTitle: { type: Type.STRING },
              recommendedStream: { type: Type.STRING },
              targetRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
              summary: { type: Type.STRING },
              skillGaps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING },
                    currentLevel: { type: Type.STRING, description: 'One of Known, Partial, or Gap.' },
                    targetWeek: { type: Type.INTEGER, description: '1, 2, 3, or 4.' },
                    rationale: { type: Type.STRING },
                  },
                  required: ['skill', 'currentLevel', 'targetWeek', 'rationale'],
                },
              },
              weeks: {
                type: Type.ARRAY,
                items: weekSchema,
              },
            },
            required: ['trackTitle', 'recommendedStream', 'targetRoles', 'summary', 'skillGaps', 'weeks'],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        throw new Error('Empty roadmap response from Gemini');
      }

      const parsed = JSON.parse(rawText) as Omit<CareerRoadmap, 'generatedAt' | 'stage' | 'roadmapModeLabel'>;
      const normalizedWeeks = (parsed.weeks ?? [])
        .slice(0, 4)
        .map((w, idx) => ({
          ...w,
          weekNumber: ((idx + 1) as 1 | 2 | 3 | 4),
          focusTheme: w.focusTheme || `Week ${idx + 1} Focus`,
          tasks: (Array.isArray(w.tasks) ? w.tasks : []).map((t, tIdx) => ({
            ...t,
            id: t.id || `w${idx + 1}-t${tIdx + 1}`,
            completed: false,
          })),
          miniProject: {
            title: w.miniProject?.title || `Week ${idx + 1} Mini-Project`,
            summary: w.miniProject?.summary || 'Build a scoped hands-on deliverable for this week.',
            deliverable: w.miniProject?.deliverable || 'Working demo and brief reflection notes.',
            tools: Array.isArray(w.miniProject?.tools) ? w.miniProject.tools : [],
            completed: false,
          },
        }));

      if (normalizedWeeks.length === 0) {
        throw new Error('Gemini returned 0 roadmap weeks');
      }

      const normalizedGaps = (parsed.skillGaps ?? []).map((g) => {
        const level: 'Known' | 'Partial' | 'Gap' =
          g.currentLevel === 'Known'
            ? 'Known'
            : g.currentLevel === 'Partial'
            ? 'Partial'
            : 'Gap';
        return {
          ...g,
          currentLevel: level,
          targetWeek: Math.min(4, Math.max(1, Number(g.targetWeek) || 1)),
        };
      });

      const roadmap: CareerRoadmap = {
        stage,
        trackTitle: selectedTrack?.title || parsed.trackTitle,
        recommendedStream: isSchool
          ? selectedTrack?.recommendedStream || parsed.recommendedStream || 'MPC + Computer Science'
          : undefined,
        roadmapModeLabel,
        targetRoles: parsed.targetRoles?.slice(0, 3) ?? [],
        summary: parsed.summary,
        skillGaps: normalizedGaps,
        weeks: normalizedWeeks,
        generatedAt: new Date().toISOString(),
      };

      res.json({ roadmap });
    } catch (err: unknown) {
      console.warn(
        'Using personalized fallback in /api/roadmap/generate:',
        formatGeminiError(err)
      );
      res.status(200).json({ roadmap: buildFallbackRoadmap(safeProfile, selectedTrack) });
    }
  });

  app.post('/api/agent/chat', async (req, res) => {
    const {
      message = '',
      stage: bodyStage,
      profile,
      roadmap,
      currentWeek,
      completionPercentage,
      history,
    } = (req.body ?? {}) as {
      message?: string;
      stage?: StudentStage;
      profile?: DiagnosticProfile | null;
      roadmap?: CareerRoadmap | null;
      currentWeek?: number;
      completionPercentage?: number;
      history?: Array<{ role: 'user' | 'assistant'; content: string }>;
    };

    const resolvedStage: StudentStage =
      roadmap?.stage ?? profile?.stage ?? bodyStage ?? 'college';
    const safeProfile = profile ? normalizeProfileForFallback(profile, resolvedStage) : null;

    try {
      if (typeof message !== 'string' || !message.trim()) {
        throw new Error('Empty Career Agent message');
      }

      const ai = getGeminiClient();
      const stage: StudentStage = resolvedStage;
      const isSchool = stage === 'class_10' || stage === 'class_11_12';

      const recentHistory = (history ?? [])
        .slice(-6)
        .map((m) => `${m.role === 'user' ? 'Student' : 'Mentor'}: ${m.content}`)
        .join('\n');

      const contextBlock = roadmap
        ? `Student Stage: ${getStageContextLabel(stage)}
Student Profile: ${safeProfile ? `${safeProfile.academicYear} · ${safeProfile.branch}, ${safeProfile.weeklyHours} hrs/wk, subjects/skills: ${safeProfile.knownSkills.join(', ')}` : 'Not specified'}
Active Path: ${roadmap.trackTitle}${roadmap.recommendedStream ? ` (${roadmap.recommendedStream})` : ''}
Current Focus Week: Week ${currentWeek ?? 1} of 4
Overall Completion: ${completionPercentage ?? 0}%
Current 4-Week Plan JSON:
${JSON.stringify(roadmap.weeks)}`
        : `Student Stage: ${getStageContextLabel(stage)}. Student has not locked in a 4-week roadmap yet (still in Discover onboarding).`;

      const prompt = `${contextBlock}

Recent Conversation:
${recentHistory || 'None'}

Student Request:
${message.trim()}

Instructions:
- Respond as a direct, practical ${isSchool ? 'academic & stream exploration mentor' : 'college internship mentor'} in 2 to 4 concise paragraphs or bullet points (plain clear prose, no hype).
- When the student mentions exams, falling behind, cutting tasks by 50%, completing a milestone early, asks to rebalance their plan, OR asks for a new/updated mini-project for a specific week:
  1. Set "hasPatch" to true.
  2. In "updatedWeeks", return the updated week objects (weekNumber, focusTheme, focusOutcome, estimatedHours, tasks[], miniProject).
  3. CRITICAL: Preserve all already-completed tasks (keep their exact id, title, and completed: true) and completed mini-projects, while adapting upcoming uncompleted tasks and estimatedHours to match their real pace.
- If the student asks to summarize the path for parents or turn weeks into resume bullets, keep "hasPatch" false and deliver a crisp, ready-to-use summary/bullet list in "reply".`;

      const response = await generateContentWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are CareerOS Mentor, an actionable career & academic coach for Class 10, Class 11–12, and College students. Give concrete, time-realistic advice grounded in the student’s exact stage, active track, current week, and completion percentage.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Concise, actionable mentor response tailored to the student’s current roadmap.',
              },
              hasPatch: {
                type: Type.BOOLEAN,
                description: 'True when proposing concrete edits to one or more roadmap weeks (rebalance, milestone adaptation, or new mini-project).',
              },
              patchSummary: {
                type: Type.STRING,
                description: 'Short 1-line label describing what the update changed (e.g., "Rebalanced Weeks 2–4 while preserving completed tasks").',
              },
              updatedWeeks: {
                type: Type.ARRAY,
                items: weekSchema,
                description: 'Only the modified weeks when hasPatch is true; empty array otherwise.',
              },
            },
            required: ['reply', 'hasPatch', 'patchSummary', 'updatedWeeks'],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        throw new Error('Empty response from Career Agent');
      }

      const parsed = JSON.parse(rawText) as {
        reply: string;
        hasPatch: boolean;
        patchSummary: string;
        updatedWeeks: CareerRoadmap['weeks'];
      };

      // Server-side safeguard: preserve completed tasks & mini-projects from incoming roadmap
      const rebalanceRequested = isRebalanceMessage(message);
      let safeUpdatedWeeks =
        parsed.hasPatch && Array.isArray(parsed.updatedWeeks) && parsed.updatedWeeks.length > 0
          ? parsed.updatedWeeks.map((incoming) => {
              const existing = roadmap?.weeks.find(
                (w) => w.weekNumber === incoming.weekNumber
              );
              if (!existing) return incoming;

              const completedTasks = existing.tasks.filter((t) => t.completed);
              const completedIds = new Set(completedTasks.map((t) => t.id));
              const incomingTasks = (incoming.tasks ?? []).map((t, idx) => ({
                ...t,
                id: t.id || `w${incoming.weekNumber}-t${idx + 1}`,
                completed: completedIds.has(t.id) ? true : Boolean(t.completed),
              }));
              const incomingIds = new Set(incomingTasks.map((t) => t.id));
              const missingCompleted = completedTasks.filter(
                (t) => !incomingIds.has(t.id)
              );

              return {
                ...incoming,
                focusTheme: incoming.focusTheme || existing.focusTheme,
                tasks: [...missingCompleted, ...incomingTasks],
                miniProject: {
                  title: incoming.miniProject?.title || existing.miniProject.title,
                  summary: incoming.miniProject?.summary || existing.miniProject.summary,
                  deliverable: incoming.miniProject?.deliverable || existing.miniProject.deliverable,
                  tools: Array.isArray(incoming.miniProject?.tools)
                    ? incoming.miniProject.tools
                    : existing.miniProject.tools ?? [],
                  completed:
                    existing.miniProject.completed ||
                    Boolean(incoming.miniProject?.completed),
                },
              };
            })
          : [];

      let proposedPatch: RoadmapPatch | null =
        safeUpdatedWeeks.length > 0
          ? {
              summaryNote: parsed.patchSummary || 'Roadmap adapted to your current pace',
              updatedWeeks: safeUpdatedWeeks,
              isExamRebalance: rebalanceRequested,
            }
          : null;

      if (rebalanceRequested && roadmap) {
        if (!proposedPatch) {
          proposedPatch = rebalanceRoadmapForExams(roadmap, currentWeek ?? 1).patch;
        } else {
          const normalizedRoadmap = applyRoadmapPatch(roadmap, proposedPatch, {
            isRebalance: true,
          });
          safeUpdatedWeeks = normalizedRoadmap.weeks.filter(
            (w) => w.weekNumber >= 2 || w.weekNumber === (currentWeek ?? 1)
          );
          proposedPatch = {
            summaryNote:
              parsed.patchSummary ||
              'Rebalanced for Exams: reduced pending tasks across Weeks 2–4 by 50% while preserving completed tasks',
            updatedWeeks: safeUpdatedWeeks,
            isExamRebalance: true,
          };
        }
      }

      res.json({
        reply: parsed.reply,
        proposedPatch,
      });
    } catch (err: unknown) {
      console.warn(
        'Using personalized fallback in /api/agent/chat:',
        formatGeminiError(err)
      );
      res.status(200).json(
        buildFallbackAgentResponse({
          message: typeof message === 'string' ? message : '',
          stage: resolvedStage,
          profile: safeProfile,
          roadmap,
          currentWeek,
          completionPercentage,
        })
      );
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
