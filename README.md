# CareerOS — From Career Confusion to Career Clarity

**Live Demo:** <https://careeros-8ctd.onrender.com>

An AI-powered career operating system built for the **PromptWars x InTheLoop** challenge using **Google AI Studio** and **Gemini**. CareerOS guides students seamlessly from **Class 10 stream selection** through **Class 11–12 foundations** and **college internship readiness** via an adaptive, stateful AI loop.

## Core Architecture (Building Blocks)
- **Block 1 — Discover (Explainable Diagnostic):** Maps a student's academic stage, favorite subjects, energy drains, weekly time budget, and preferred work style into 3 ranked career/stream paths with match scores, skill-gap breakdowns, and Class 11 stream recommendations.
- **Block 2 — Roadmap (4-Week Execution Sprints):** Converts chosen paths into scoped 4-week *"Try Before You Choose"* or *"Internship Readiness"* sprints, ending every week with a concrete mini-project.
- **Block 8 — Personal AI Career Agent:** A persistent right-hand mentor that tracks `localStorage` progress, awards Clarity XP and milestone badges, generates parent-friendly path summaries, and dynamically rebalances upcoming weeks when school or mid-sem exams hit.

## Key Features
- **Zero Login Walls:** Works immediately in any incognito browser using local state persistence.
- **1-Click Judge Demo Presets:** Instant presets for both **Class 10** and **College** student journeys.
- **Live Exam Rebalancing:** Cuts pending tasks in Weeks 2–4 by 50% while preserving completed tasks, displaying a **"Rebalanced for Exams"** status banner on the active roadmap.
- **Progress Gamification:** Tracks a live **Clarity Score (0–100 XP)** and unlocks 4 persistent milestone badges (`Direction Found`, `First Step`, `Adaptable`, and `Sprint Finisher`).
- **Fail-Safe Server & Fallback Pipeline:** Keeps `GEMINI_API_KEY` strictly server-side with timeout protection and multi-tier fallback handling (live Gemini -> model fallback -> stage-aware local/server synthesis) so the app never stalls on network, quota, or regional API limits.

## Tech Stack
- **Frontend:** React, TypeScript, Tailwind CSS
- **Backend & AI:** Node.js / Express, Google Gemini API
- **Prototyping & Hosting:** Google AI Studio, Render

## Local Setup
1. Clone this repository and enter the project folder.
2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Create a `.env` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Impact & Vision
Career confusion rarely comes from a lack of information—it comes from too many unguided choices and static advice that breaks the moment real life intervenes. By pairing explainable discovery with a stateful Career Agent that adapts week by week, CareerOS turns high-stress academic crossroads into small, confidence-building wins from Class 10 through college.
