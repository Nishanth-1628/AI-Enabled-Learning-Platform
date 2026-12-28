# SkillPulse AI — AI Enabled Learning Platform

An AI-based educational web application built with **Next.js 16 (App Router + TypeScript)**, **Supabase Auth & Postgres (with RLS)**, **Gemini API (`@google/genai`)**, real **Code Execution**, **Web Speech API (Speech Recognition & TTS)**, and **Email Reminders**.

## Modules Implemented

1. **Authentication** (`/login`, `/signup`, `/forgot-password`, `/auth/confirm`, `/auth/callback`)
2. **Initial Evaluation & Student Profile** (`/onboarding`, `/profile`)
3. **Student Dashboard** (`/dashboard`)
4. **Daily Tasks** (`/daily-tasks`)
5. **Coding Assessment & Live Code Editor** (`/coding`, `/api/code/execute`, `/api/assessments/coding`)
6. **Communication Test (Voice + TTS)** (`/communication`, `/api/assessments/communication`)
7. **Reading Assessment** (`/reading`, `/api/assessments/reading`)
8. **AI Student Assistant** (`/assistant`, `/api/assistant`)
9. **Personalized Learning Path** (`/learning-path`, `/api/learning-path/generate`)
10. **AI Feedback, Performance Analysis & Progress Tracking** (`/analytics`)
11. **History Management** (`/history`)
12. **Email Reminders** (`/reminders`, `/api/reminders/send`)

## Supabase Auth & Protected Routes Architecture

- **`src/proxy.ts` + `src/lib/supabase/proxy.ts`**: Refreshes Supabase SSR session cookies via `supabase.auth.getClaims()` with CDN-safe cache headers, redirects unauthenticated visitors on protected routes to `/login?next=...`, protects `/api/*` endpoints with `401`, and redirects signed-in users away from `/login` and `/signup` to `/dashboard`.
- **`src/app/(protected)/layout.tsx` + `src/lib/auth/require-user.ts`**: Server-side defense-in-depth calling `supabase.auth.getUser()` before rendering any protected page.
- **`supabase/migrations/0001_init_learning_platform.sql`**: Creates all tables with Row-Level Security (`TO authenticated`, `(select auth.uid()) = user_id`), indexes, and an automatic `handle_new_user()` profile trigger.

## Quick Start

1. Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```
2. Run `supabase/migrations/0001_init_learning_platform.sql` in your Supabase SQL Editor.
3. In **Supabase Dashboard → Authentication → URL Configuration**, add:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/auth/callback` and `http://localhost:3000/auth/confirm`
4. Start the development server:
   ```bash
   npm run dev
   ```
