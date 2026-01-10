
import { GoogleGenAI, Type } from "@google/genai";
import { StudyPlanRequest, StudyPlanResponse, PracticeTest } from "../types";

// Note: We initialize the AI client inside functions to ensure process.env.API_KEY 
// is accessed at runtime, preventing top-level crashes in browser environments.

export const generateStudyPlan = async (data: StudyPlanRequest): Promise<StudyPlanResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const parts: any[] = [];
  const today = new Date().toLocaleDateString('en-CA');

  const textPrompt = `
    Generate a high-resolution, day-by-day study planner for a student preparing for exams.
    
    START DATE (Today): ${today}
    EXAM START DATE: ${data.examDate}
    DAILY STUDY CAPACITY: ${data.dailyHours} hours
    STUDY METHODOLOGY: ${data.studyStyle}
    
    STRICT RULES:
    1. CHRONOLOGICAL CONTINUITY: Provide an entry for EVERY SINGLE DATE from ${today} until ${data.examDate}.
    2. SEQUENTIAL TOPICS: Map syllabus chapters logically.
    3. WEEKLY ASSESSMENTS: ${data.includeTests ? "Every 7th day MUST be a 'Weekly Practice Test' (isTest: true). Summarize previous 6 days." : "Focus on revision loops."}
    4. BALANCE: Distribute workload based on difficulty.

    SUBJECTS DATA:
    ${data.subjects.map(s => `- ${s.name} (${s.difficulty}): ${s.syllabus || 'Content in attached file'}`).join('\n')}
  `;

  parts.push({ text: textPrompt });

  data.subjects.forEach(subject => {
    if (subject.fileData && subject.mimeType) {
      parts.push({
        inlineData: { data: subject.fileData, mimeType: subject.mimeType }
      });
    }
  });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          weeklySchedule: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING },
                subject: { type: Type.STRING },
                topic: { type: Type.STRING },
                durationHours: { type: Type.NUMBER },
                timeSlot: { type: Type.STRING },
                isTest: { type: Type.BOOLEAN }
              },
              required: ["day", "subject", "topic", "durationHours", "timeSlot"]
            }
          },
          revisionStrategy: { type: Type.STRING },
          personalizedTips: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING }
              },
              required: ["title", "content"]
            }
          },
          milestones: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING },
                goal: { type: Type.STRING }
              },
              required: ["date", "goal"]
            }
          }
        },
        required: ["weeklySchedule", "revisionStrategy", "personalizedTips", "milestones"]
      }
    }
  });

  if (!response.text) throw new Error("Generation failed");
  return JSON.parse(response.text) as StudyPlanResponse;
};

export const generatePracticeTest = async (subject: string, topics: string, questionCount: number = 15): Promise<PracticeTest> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const prompt = `Generate a rigorous practice test for "${subject}" on: "${topics}". 
  Provide EXACTLY ${questionCount} multiple choice questions.
  Include 4 options per question, the correct index (0-3), and a comprehensive pedagogical explanation.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          subject: { type: Type.STRING },
          topics: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswerIndex: { type: Type.NUMBER },
                explanation: { type: Type.STRING }
              },
              required: ["question", "options", "correctAnswerIndex", "explanation"]
            }
          }
        },
        required: ["subject", "topics", "questions"]
      }
    }
  });

  const result = JSON.parse(response.text || '{}');
  result.questions = result.questions.map((q: any, i: number) => ({ ...q, id: q.id || `q-${i}` }));
  return result as PracticeTest;
};
