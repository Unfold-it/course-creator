// A ported subset of UnfoldIt's /api/v1/ext response shapes. Kept separate from
// the internal Course model on purpose: nothing here is imported by lib/course.ts.
// Translation between these and the Course model lives only in lib/mapping.ts.

export interface UnfoldStep {
  id: string;
  title: string;
  description?: string | null;
  order: number;
  status?: string;
  durationEstimate?: string | null;
  complexity?: string | null;
  priority?: string | null;
  isCriticalPath?: boolean;
  isQuickWin?: boolean;
  confidence?: number | null;
  substepCount?: number;
  // GET /goals/{id} may inline substeps; tolerate either presence or absence.
  substeps?: UnfoldStep[] | null;
}

export interface UnfoldGoalStatus {
  goalId: string;
  title: string;
  status: string;
  planGenerationStatus: string; // "generating" | "completed" | "failed" | "pending"
  description?: string | null;
  progress?: {
    overallPercent: number;
    totalSteps: number;
    completedSteps: number;
  } | null;
  metadata?: Record<string, string> | null;
  steps?: UnfoldStep[] | null;
}

export interface ClarificationQuestion {
  id: string;
  text: string;
  type: string; // "chips" | "text" | "toggle" | "range"
  options?: string[];
  multiSelect?: boolean;
  defaultAssumption?: string;
  agentAnswer?: string;
  agentConfidence?: string; // "high" | "medium" | "low"
}

export interface UnfoldUnfoldResponse {
  goalId: string;
  status: string; // "clarification_pending" | "generating"
  planGenerationStatus: string;
  questions?: ClarificationQuestion[];
}

export interface ClarifySubmitResponse {
  goalId: string;
  status: string;
  planGenerationStatus: string;
}

export interface ImportPlanResponse {
  goalId: string;
  status: string;
  planGenerationStatus: string;
}

// Context passed to POST /goals/unfold.
export interface UnfoldContext {
  techStack?: string[];
  timeline?: string;
  constraints?: string;
  resources?: string;
  successCriteria?: string;
  experienceLevel?: string;
  industry?: string;
  additionalNotes?: string;
}
