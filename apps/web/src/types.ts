export type Ambience = "mystery" | "embers" | "discovery" | "war";
export type PuzzleKind = "visual" | "rhythm";
export type ArchiveLayer = "hot-core" | "outer-orbit" | "deep-archive";

export interface Story {
  id: number;
  slug: string;
  title: string;
  era: string;
  category: string;
  cluster_key: string;
  teaser: string;
  summary: string;
  body_markdown: string;
  ambience: Ambience;
  puzzle_kind: PuzzleKind;
  orb_color: string;
  artifact_model: string;
  artifact_label: string;
  artifact_asset: string;
  backdrop_asset: string;
  space_x: number;
  space_y: number;
  space_z: number;
  theory_prompt: string;
  hint_prompt: string;
  discoverer_name?: string | null;
  estimated_minutes: number;
  is_published: boolean;
  created_at: string;
  puzzle_target?: number[];
}

export interface StoryInsight {
  story_slug: string;
  title: string;
  dwell_minutes: number;
  average_unlock_seconds: number;
  completion_rate: number;
  active_readers: number;
}

export interface PublishPreview {
  story_slug: string;
  caption: string;
  deep_link: string;
}

export interface Actor {
  id: number;
  username?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  role: "visitor" | "architect";
  telegram_status?: string | null;
  language_code?: string | null;
  is_premium?: boolean | null;
  photo_url?: string | null;
}

export interface GhostPresence {
  id: string;
  label: string;
  story_slug?: string | null;
  x: number;
  y: number;
  z: number;
}

export interface CommentPulse {
  id: number;
  author_label: string;
  role: "architect" | "archivist";
  body: string;
  intensity: number;
  created_at: string;
}

export interface IdeaThread {
  id: number;
  story_id?: number | null;
  author_label: string;
  body: string;
  category: string;
  is_accepted: boolean;
  created_at: string;
}

export interface CaseEvidence {
  id: string;
  label: string;
  detail: string;
  keywords: string[];
}

export interface CommunityAnalysis {
  id: string;
  author: string;
  hypothesisId: string;
  summary: string;
  votes: number;
}

export interface CaseHypothesis {
  id: string;
  label: string;
  angle: string;
}

export interface CaseFile {
  difficulty: "Beginner" | "Advanced" | "Expert";
  evidence: CaseEvidence[];
  hypotheses: CaseHypothesis[];
  community: CommunityAnalysis[];
}

export interface AnalysisBreakdown {
  evidence: number;
  logic: number;
  contradiction: number;
  timeline: number;
}

export interface AnalysisResult {
  score: number;
  breakdown: AnalysisBreakdown;
  feedback: string[];
  matchedEvidence: string[];
  hypothesisId: string;
  submittedText: string;
}

export interface UserProgress {
  completedCases: number;
  totalScore: number;
  averageScore: number;
  rank: "Analyst" | "Investigator" | "Mastermind";
  nextRankProgress: number;
}
