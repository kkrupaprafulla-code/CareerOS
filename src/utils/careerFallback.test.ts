import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFallbackAgentResponse,
  buildFallbackRoadmap,
  buildFallbackTracks,
} from './careerFallback';
import type { DiagnosticProfile } from '../types/career';

test('buildFallbackTracks adapts tracks and recommendedStream for Class 10, Class 11-12, and College', () => {
  const c10Profile: DiagnosticProfile = {
    stage: 'class_10',
    academicYear: 'CBSE',
    branch: 'Enjoys Math & Computers, dislikes rote memorization',
    knownSkills: ['Mathematics', 'Computer Applications / Coding'],
    weeklyHours: 5,
    workStyle: 'building_ui',
  };
  const c10Tracks = buildFallbackTracks(c10Profile);
  assert.equal(c10Tracks.length, 3);
  assert.ok(c10Tracks[0].recommendedStream?.includes('MPC'));

  const collegeProfile: DiagnosticProfile = {
    stage: 'college',
    academicYear: '2nd Year',
    branch: 'Computer Science',
    knownSkills: ['Python', 'HTML / CSS'],
    weeklyHours: 6,
    workStyle: 'backend_systems',
  };
  const collegeTracks = buildFallbackTracks(collegeProfile);
  assert.equal(collegeTracks.length, 3);
  assert.equal(collegeTracks[0].recommendedStream, undefined);
  assert.match(collegeTracks[0].title, /Backend/i);
});

test('buildFallbackRoadmap generates 4 stage-calibrated weeks with selected track title and stream', () => {
  const profile: DiagnosticProfile = {
    stage: 'class_11_12',
    academicYear: 'Class 11',
    branch: 'Commerce + Applied Math',
    knownSkills: ['Economics', 'Mathematics'],
    weeklyHours: 5,
    workStyle: 'analyzing_data',
  };
  const tracks = buildFallbackTracks(profile);
  const roadmap = buildFallbackRoadmap(profile, tracks[0]);

  assert.equal(roadmap.stage, 'class_11_12');
  assert.equal(roadmap.roadmapModeLabel, '4-Week Try Before You Choose Exploration');
  assert.equal(roadmap.weeks.length, 4);
  assert.ok(roadmap.recommendedStream?.includes('Commerce'));
  assert.equal(roadmap.weeks[0].miniProject.title, tracks[0].firstProjectIdea);
});

test('buildFallbackAgentResponse cuts exam workload by ~50% while preserving completed tasks', () => {
  const profile: DiagnosticProfile = {
    stage: 'class_10',
    academicYear: 'CBSE',
    branch: 'Enjoys Math',
    knownSkills: ['Mathematics'],
    weeklyHours: 6,
    workStyle: 'backend_systems',
  };
  const roadmap = buildFallbackRoadmap(profile);
  roadmap.weeks[0].tasks[0].completed = true;

  const examResp = buildFallbackAgentResponse({
    message: 'Board/School exams next week — cut my tasks by 50%',
    stage: 'class_10',
    profile,
    roadmap,
    currentWeek: 1,
    completionPercentage: 10,
  });

  assert.ok(examResp.proposedPatch);
  assert.equal(examResp.proposedPatch.isExamRebalance, true);
  assert.equal(examResp.proposedPatch.updatedWeeks.length, 4);
  assert.equal(examResp.proposedPatch.updatedWeeks[0].tasks[0].completed, true);
  assert.equal(examResp.proposedPatch.updatedWeeks[1].tasks.filter((t) => !t.completed).length, 1);
  assert.equal(examResp.proposedPatch.updatedWeeks[2].tasks.filter((t) => !t.completed).length, 1);
  assert.equal(examResp.proposedPatch.updatedWeeks[3].tasks.filter((t) => !t.completed).length, 1);
  assert.ok(examResp.proposedPatch.updatedWeeks[0].estimatedHours <= 3);

  const parentResp = buildFallbackAgentResponse({
    message: 'Summarize this path for my parents',
    stage: 'class_10',
    profile,
    roadmap,
  });
  assert.equal(parentResp.proposedPatch, null);
  assert.match(parentResp.reply, /Recommended Stream/i);
});
