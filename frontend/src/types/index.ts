export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface SpeakerSegment {
  speaker: string;
  text: string;
  start: number;
  end: number;
}

export interface Transcript {
  full_text: string | null;
  language: string | null;
  speaker_segments: SpeakerSegment[] | null;
}

export interface Summary {
  summary: string | null;
  key_points: string[] | null;
  decisions: string[] | null;
  risks: string[] | null;
  next_steps: string[] | null;
}

export interface Meeting {
  id: string;
  title: string;
  audio_url?: string;
  duration?: number;
  status: "pending" | "processing" | "transcribed" | "done" | "failed";
  created_at: string;
  transcript?: Transcript;
  summary?: Summary;
}

export interface Task {
  id: string;
  meeting_id?: string;
  assigned_to?: string;
  description: string;
  deadline?: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "done";
  created_at: string;
}

export interface Reminder {
  id: string;
  task_id: string;
  remind_at: string;
  sent: string;
  channel: string;
}

export interface AnalyticsSummary {
  total_meetings: number;
  transcribed: number;
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  completion_rate: number;
  total_duration_min: number;
  meetings_this_week: number;
}

export interface SearchResult {
  answer: string;
  sources: string[];
}
