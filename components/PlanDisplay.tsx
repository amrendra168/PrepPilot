
import React, { useMemo, useState } from 'react';
import { StudyPlanResponse, StudySession, PracticeTest } from '../types';
import { generatePracticeTest } from '../services/geminiService';

interface Props {
  plan: StudyPlanResponse;
}

export const PlanDisplay: React.FC<Props> = ({ plan }) => {
  const [activeTest, setActiveTest] = useState<PracticeTest | null>(null);
  // Track which specific test is being generated using a unique key
  const [generatingKey, setGeneratingKey] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<{ [key: string]: number } | null>(null);
  const [showResults, setShowResults] = useState(false);

  const groupedSchedule = useMemo(() => {
    return plan.weeklySchedule.reduce((acc, session) => {
      const key = session.day;
      if (!acc[key]) acc[key] = [];
      acc[key].push(session);
      return acc;
    }, {} as Record<string, StudySession[]>);
  }, [plan.weeklySchedule]);

  const sortedDateKeys = useMemo(() => {
    return Object.keys(groupedSchedule).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
  }, [groupedSchedule]);

  const uniqueSubjects = useMemo(() => {
    const subs = new Set<string>();
    plan.weeklySchedule.forEach(s => s.subject && s.subject !== "All Subjects" && subs.add(s.subject));
    return Array.from(subs).join(", ");
  }, [plan.weeklySchedule]);

  // Helper to create a unique key for a study session
  const getSessionKey = (session: StudySession) => {
    return `${session.day}-${session.timeSlot}-${session.subject}`;
  };

  const handleTest = async (session: StudySession, count: number, customKey?: string) => {
    const key = customKey || getSessionKey(session);
    setGeneratingKey(key);
    try {
      const test = await generatePracticeTest(session.subject, session.topic, count);
      setActiveTest(test);
      setTestResults(null);
      setShowResults(false);
    } catch (e) {
      alert("Test generation failed. Please try again.");
    } finally {
      setGeneratingKey(null);
    }
  };

  const calculateScore = () => {
    if (!testResults || !activeTest) return 0;
    let correct = 0;
    activeTest.questions.forEach(q => { if (testResults[q.id] === q.correctAnswerIndex) correct++; });
    return (correct / activeTest.questions.length) * 100;
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-4">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Daily Execution Plan</h2>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-orange-500 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-full border border-orange-100 dark:border-orange-900/30">TEST DAY (15 Qs)</span>
              <span className="text-[10px] font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded-full border border-indigo-100 dark:border-indigo-900/30">STUDY DAY</span>
            </div>
          </div>

          <div className="space-y-4">
            {sortedDateKeys.map((dayKey) => {
              const sessions = groupedSchedule[dayKey];
              const isTestDay = sessions.some(s => s.isTest);
              return (
                <div key={dayKey} className={`group bg-white dark:bg-gray-900 rounded-3xl border transition-all hover:shadow-xl ${isTestDay ? 'border-orange-200 dark:border-orange-900/40 shadow-orange-50/50' : 'border-gray-100 dark:border-gray-800 shadow-sm'}`}>
                  <div className="flex flex-col md:flex-row p-6 gap-6">
                    <div className="md:w-32 shrink-0 border-b md:border-b-0 md:border-r border-gray-100 dark:border-gray-800 pb-4 md:pb-0 md:pr-6">
                      <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">Date</p>
                      <h3 className="text-lg font-black text-gray-900 dark:text-white">
                        {new Date(dayKey).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </h3>
                      {isTestDay && <div className="mt-3 bg-orange-500 text-white text-[9px] font-black px-2 py-1 rounded-md uppercase tracking-tighter">Assessment</div>}
                    </div>
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {sessions.map((session, idx) => {
                        const sKey = getSessionKey(session);
                        const isThisGenerating = generatingKey === sKey;
                        const isAnythingGenerating = generatingKey !== null;

                        return (
                          <div key={idx} className={`p-4 rounded-2xl border ${session.isTest ? 'bg-orange-50/30 dark:bg-orange-900/10 border-orange-100' : 'bg-gray-50/50 dark:bg-gray-800/40 border-gray-100'}`}>
                            <div className="flex items-center justify-between mb-2">
                              <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg ${session.isTest ? 'bg-orange-500 text-white' : 'bg-white dark:bg-gray-800 text-indigo-600'}`}>{session.timeSlot}</span>
                              <span className="text-[10px] font-bold text-gray-400">{session.durationHours}h</span>
                            </div>
                            <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-1">{session.subject}</h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400 italic line-clamp-2">"{session.topic}"</p>
                            {session.isTest && (
                              <button 
                                onClick={() => handleTest(session, 15)} 
                                disabled={isAnythingGenerating} 
                                className="mt-3 w-full py-2 bg-orange-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-600 transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
                              >
                                {isThisGenerating && (
                                  <svg className="animate-spin h-3 w-3 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                )}
                                {isThisGenerating ? 'Generating (15 Qs)...' : 'Attempt Test'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:w-96 shrink-0 space-y-8">
          <section className="bg-white dark:bg-gray-900 border-2 border-indigo-600 rounded-[2.5rem] p-8 shadow-xl">
            <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-widest mb-4">Final Challenge</h2>
            <p className="text-xs text-gray-500 mb-6 leading-relaxed">Prepare for the big day with a 30-question full-syllabus mock exam generated by Gemini.</p>
            <button 
              onClick={() => handleTest({ subject: "Mock Exam", topic: uniqueSubjects, day: "", durationHours: 0, timeSlot: "" }, 30, 'MOCK_EXAM_GLOBAL')} 
              disabled={generatingKey !== null} 
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {generatingKey === 'MOCK_EXAM_GLOBAL' && (
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              {generatingKey === 'MOCK_EXAM_GLOBAL' ? 'Generating (30 Qs)...' : 'Full Syllabus Mock'}
            </button>
          </section>

          <section className="bg-indigo-600 rounded-[2.5rem] p-8 text-white shadow-xl group">
            <h2 className="text-xl font-black uppercase tracking-widest mb-4 opacity-90">Retention Strategy</h2>
            <p className="text-sm leading-relaxed mb-8">{plan.revisionStrategy}</p>
            <div className="space-y-4">
              {plan.personalizedTips.map((tip, idx) => (
                <div key={idx} className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                  <h4 className="font-bold text-sm mb-1">{tip.title}</h4>
                  <p className="text-xs text-indigo-100">{tip.content}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {activeTest && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-950/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 w-full max-w-4xl max-h-[90vh] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col border border-gray-200 dark:border-gray-800 animate-in zoom-in duration-300">
            <div className={`p-8 border-b ${showResults ? 'bg-indigo-600 text-white' : 'bg-gray-50 dark:bg-gray-800/50 dark:text-white'}`}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest opacity-70 mb-1">{activeTest.questions.length === 30 ? "Mock Exam" : "Topic Quiz"}</h3>
                  <h2 className="text-2xl font-black">{activeTest.subject}</h2>
                </div>
                <button onClick={() => setActiveTest(null)} className="p-2 hover:bg-black/5 rounded-full"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-8 space-y-12">
              {showResults && (
                <div className="bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-200 dark:border-indigo-800 rounded-3xl p-8 text-center">
                  <h4 className="text-5xl font-black text-indigo-600 mb-2">{Math.round(calculateScore())}%</h4>
                  <p className="text-indigo-900 dark:text-indigo-200 font-bold uppercase tracking-widest text-xs">Score</p>
                </div>
              )}
              {activeTest.questions.map((q, qIdx) => (
                <div key={q.id} className="space-y-6">
                  <div className="flex gap-4">
                    <span className="w-8 h-8 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-sm font-black text-gray-500 shrink-0">{qIdx + 1}</span>
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white leading-relaxed">{q.question}</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-12">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = testResults?.[q.id] === optIdx;
                      const isCorrect = q.correctAnswerIndex === optIdx;
                      let styles = "border-gray-100 dark:border-gray-800 hover:border-indigo-300 hover:bg-gray-50 dark:hover:bg-gray-800";
                      if (showResults) {
                        if (isCorrect) styles = "bg-green-50 dark:bg-green-900/20 border-green-500 text-green-700";
                        else if (isSelected) styles = "bg-red-50 dark:bg-red-900/20 border-red-500 text-red-700";
                        else styles = "opacity-50 border-gray-100";
                      } else if (isSelected) styles = "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500 text-indigo-700";
                      return (
                        <button key={optIdx} disabled={showResults} onClick={() => setTestResults({ ...testResults, [q.id]: optIdx })} className={`p-4 rounded-2xl border-2 text-left text-sm font-medium transition-all ${styles}`}>
                          <span className="inline-block w-6 font-black opacity-50">{['A', 'B', 'C', 'D'][optIdx]}.</span>{opt}
                        </button>
                      );
                    })}
                  </div>
                  {showResults && (
                    <div className="pl-12">
                      <div className="bg-gray-50 dark:bg-gray-800/60 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 leading-relaxed italic">
                        <p className="text-[10px] font-black uppercase text-indigo-500 mb-2">Explanation</p>"{q.explanation}"
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="p-8 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-4">
              {!showResults ? (
                <button onClick={() => setShowResults(true)} disabled={!testResults || Object.keys(testResults).length < activeTest.questions.length} className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-50">
                  Submit & Grade ({activeTest.questions.length} Qs)
                </button>
              ) : (
                <button onClick={() => setActiveTest(null)} className="px-8 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-black text-sm uppercase tracking-widest">Return to Planner</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
