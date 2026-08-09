export interface Mission {
  day: number;
  title: string;
  passed?: boolean;
  skipped?: boolean;
  attempts?: number;
}

export interface CandidateMember {
  id: string;
  name: string;
  jobRole: string;
  yearsExperience: number;
  education: string;
  status: string;
}

export interface CandidateSignals {
  commitDays: number;
  missionsCompleted: number;
  missionsFirstTry: number;
}

export interface Candidate {
  id?: string;
  name?: string;
  jobRole?: string;
  experience?: number;
  education?: string;
  readinessScore?: number;
  completedCount?: number;
  skippedCount?: number;
  strengthTopics?: string[];
  weakTopics?: string[];
  priorityTopics?: string[];

  member: CandidateMember;
  missions?: Mission[];
  signals?: CandidateSignals;
}

export interface CurriculumDay {
  day: number;
  title: string;
  type: string;
  tools: string[];
  objectives: string[];
}

export interface CurriculumModule {
  n: number;
  title: string;
  days: number[];
}

export interface Curriculum {
  cohort: string;
  modules: CurriculumModule[];
  days: CurriculumDay[];
}

export type CorrectnessType = 'correct' | 'mostly_correct' | 'partially_correct' | 'incorrect' | 'unknown';
export type TechnicalDepthType = 'beginner' | 'intermediate' | 'advanced';
export type DifficultyRecommendationType = 'increase' | 'maintain' | 'decrease';
export type DecisionType = 'FOLLOW_UP' | 'DEEPEN' | 'INCREASE_DIFFICULTY' | 'DECREASE_DIFFICULTY' | 'CHANGE_TOPIC' | 'CLARIFY';
export type DifficultyLevelType = 'beginner' | 'intermediate' | 'advanced';
export type QuestionTypeEnum = 'follow_up' | 'deep_dive' | 'scenario' | 'system_design' | 'conceptual' | 'troubleshooting' | 'tradeoff';

export type InterviewStageType =
  | 'GREETING'
  | 'WAITING_FOR_READY'
  | 'ASKING_QUESTION'
  | 'WAITING_FOR_ANSWER'
  | 'EVALUATING_ANSWER'
  | 'GENERATING_FOLLOWUP'
  | 'COMPLETED';

export type UserIntentType =
  | 'GREETING'
  | 'READY_CONFIRMATION'
  | 'FAREWELL'
  | 'THANK_YOU'
  | 'TECHNICAL_ANSWER'
  | 'TECHNICAL_QUESTION'
  | 'CLARIFICATION_REQUEST'
  | 'REPEAT_REQUEST'
  | 'DON\'T_KNOW'
  | 'CONFUSION'
  | 'HINT_REQUEST'
  | 'OFF_TOPIC'
  | 'TOPIC_REQUEST'
  | 'TECHNICAL_EXPLANATION_REQUEST'
  | 'GENERAL_CONVERSATION'
  | 'INTERVIEW_CONTROL';

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  intent?: UserIntentType;
  timestamp: string;
  messageId?: string;
}

export interface AnswerEvaluation {
  score: number;
  correctness: CorrectnessType;
  technicalDepth: TechnicalDepthType;
  accuracy?: number;
  depth?: number;
  reasoning?: number;
  communication?: number;
  conceptsMentioned: string[];
  demonstratedConcepts?: string[];
  missingConcepts: string[];
  misconceptions: string[];
  strengths: string[];
  weaknesses: string[];
  difficultyRecommendation: DifficultyRecommendationType;
  followUpRequired: boolean;
  recommendedFocus: string;
  decision: DecisionType;
  difficultyDelta?: number;
  needsFollowUp?: boolean;
  suggestedFollowUpFocus?: string;
  relevanceAnalogy?: string;
  feedbackPrefix?: string;
}

export interface QuestionFingerprint {
  topic: string;
  concept: string;
  subConcept: string;
  purpose: string;
}

export interface QuestionMetadata {
  questionId: string;
  question: string;
  prefix?: string;
  topic: string;
  concept?: string;
  subConcept?: string;
  difficulty: DifficultyLevelType;
  questionType: string;
  focusConcepts: string[];
  purpose?: string;
  reason: string;
}

export interface InterviewTurn {
  turnId: string;
  topic: string;
  concept?: string;
  difficulty: number | DifficultyLevelType;
  prefix?: string;
  question: string;
  answer?: string;
  timestamp: string;
  evaluation?: AnswerEvaluation;
  questionMetadata?: QuestionMetadata;
  intent?: UserIntentType;
}

export interface QuestionEvaluationDetail {
  topic: string;
  question: string;
  candidateAnswer: string;
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

export interface FinalReport {
  summary: string;
  overallScore: number;
  technicalKnowledge: number;
  problemSolving: number;
  practicalUnderstanding: number;
  communication: number;
  technicalDepth: number;
  confidenceClarity: number;
  strengths: string[];
  gaps: string[];
  next: string[];
  questionEvaluations?: QuestionEvaluationDetail[];
}

export interface InterviewState {
  sessionId: string;
  interviewId?: string;
  candidateId?: string;
  candidate: Candidate;
  stage: InterviewStageType;
  priorityTopics: string[];
  strengthTopics: string[];
  weakTopics: string[];
  currentTopic: string;
  currentConcept?: string;
  currentQuestion?: string;
  coveredTopics: string[];
  topicsCovered?: string[];
  conceptsCovered?: string[];
  testedConcepts?: string[];
  questionFingerprints?: QuestionFingerprint[];
  difficulty: number | DifficultyLevelType;
  currentDifficulty?: string;
  questionsAsked: number;
  questionCount: number;
  history: InterviewTurn[];
  conversationHistory?: ConversationMessage[];
  lastUserIntent?: UserIntentType;
  lastAIMessage?: string;
  lastTechnicalAnswer?: string;
  lastProcessedMessageId?: string;
  questions?: QuestionMetadata[];
  answers?: string[];
  evaluations?: AnswerEvaluation[];
  answerEvaluations?: AnswerEvaluation[];
  missingConcepts?: string[];
  strengths?: string[];
  candidateStrengths?: string[];
  weaknesses?: string[];
  candidateWeaknesses?: string[];
  interviewStartedAt: string;
  status: 'active' | 'completed';
  interviewStatus?: 'active' | 'completed';
  feedback?: FinalReport;
}

export interface StandardApiResponse<T = any> {
  success?: boolean;
  reply?: string;
  done?: boolean;
  intent?: UserIntentType;
  stage?: InterviewStageType;
  feedback?: {
    summary: string;
    strengths: string[];
    gaps: string[];
    next: string[];
  };
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}
