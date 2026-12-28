export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';
export type AssessmentType = 'coding' | 'communication' | 'reading' | 'initial';
export type TaskCategory = 'coding' | 'communication' | 'reading' | 'concept';

export interface StudentProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  education_level: string;
  target_role: string;
  preferred_language: string;
  skill_level: SkillLevel;
  coding_score: number;
  communication_score: number;
  reading_score: number;
  overall_score: number;
  streak_days: number;
  xp_points: number;
  onboarding_completed: boolean;
  weak_areas: string[];
  strengths: string[];
  reminder_enabled: boolean;
  reminder_time: string;
  reminder_timezone: string;
  last_reminded_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DailyTask {
  id: string;
  user_id: string;
  task_date: string;
  title: string;
  description: string;
  category: TaskCategory;
  difficulty: 'easy' | 'medium' | 'hard';
  estimated_minutes: number;
  status: 'pending' | 'completed';
  xp_reward: number;
  ai_generated: boolean;
  created_at: string;
  completed_at: string | null;
}

export interface AIFeedbackPayload {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  subscores?: Record<string, number>;
  improvedExample?: string;
}

export interface AssessmentRecord {
  id: string;
  user_id: string;
  type: AssessmentType;
  title: string;
  prompt: string;
  submission: Record<string, unknown>;
  score: number;
  ai_feedback: AIFeedbackPayload;
  duration_seconds: number;
  created_at: string;
}

export interface LearningModule {
  id: string;
  week: number;
  title: string;
  focusArea: 'coding' | 'communication' | 'reading' | 'mixed';
  description: string;
  skills: string[];
  actionItems: string[];
  completed: boolean;
}

export interface LearningPath {
  id: string;
  user_id: string;
  title: string;
  goal: string;
  current_week: number;
  modules: LearningModule[];
  created_at: string;
  updated_at: string;
}

export interface AssistantMessage {
  id: string;
  user_id: string;
  topic: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface ReminderLog {
  id: string;
  user_id: string;
  recipient_email: string;
  subject: string;
  body: string;
  status: 'sent' | 'preview' | 'failed';
  sent_at: string;
}
