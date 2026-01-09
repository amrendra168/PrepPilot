
export interface Subject {
  id: string;
  name: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  confidence: number; // 1-100
  syllabus: string;
  fileData?: string; // Base64 encoded file content
  mimeType?: string; // IANA standard MIME type
  fileName?: string; // Display name of the file
}

export interface StudyPlanRequest {
  subjects: Subject[];
  examDate: string;
  dailyHours: number;
  studyStyle: 'Pomodoro' | 'Deep Work' | 'Balanced';
  includeTests: boolean;
}

export interface StudySession {
  day: string;
  subject: string;
  topic: string;
  durationHours: number;
  timeSlot: string;
  isTest?: boolean;
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface PracticeTest {
  subject: string;
  topics: string;
  questions: Question[];
}

export interface RevisionTip {
  title: string;
  content: string;
}

export interface StudyPlanResponse {
  weeklySchedule: StudySession[];
  revisionStrategy: string;
  personalizedTips: RevisionTip[];
  milestones: { date: string; goal: string }[];
}
