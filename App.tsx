
import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { SubjectForm } from './components/SubjectForm';
import { PlanDisplay } from './components/PlanDisplay';
import { Subject, StudyPlanRequest, StudyPlanResponse } from './types';
import { generateStudyPlan } from './services/geminiService';

const App: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [examDate, setExamDate] = useState('');
  const [dailyHours, setDailyHours] = useState(4);
  const [studyStyle, setStudyStyle] = useState<StudyPlanRequest['studyStyle']>('Balanced');
  const [includeTests, setIncludeTests] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [plan, setPlan] = useState<StudyPlanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (subjects.length === 0) {
      setError("Please add at least one subject.");
      return;
    }
    if (!examDate) {
      setError("Please select an exam date.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    try {
      const result = await generateStudyPlan({
        subjects,
        examDate,
        dailyHours,
        studyStyle,
        includeTests
      });
      setPlan(result);
      setTimeout(() => {
        const element = document.getElementById('plan-section');
        if (element) {
          window.scrollTo({ top: element.offsetTop - 80, behavior: 'smooth' });
        }
      }, 100);
    } catch (err) {
      console.error(err);
      setError("Failed to generate plan. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-12">
        {!plan && (
          <div className="max-w-3xl mx-auto text-center mb-16 animate-in fade-in duration-700">
            <h1 className="text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
              Daily Perfection with <span className="text-indigo-600">PrepPilot.</span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 leading-relaxed">
              Generate a high-resolution daily roadmap including weekly assessments, tailored specifically to your syllabus and timeline.
            </p>
          </div>
        )}

        <div className={`grid grid-cols-1 ${plan ? 'mb-20' : 'lg:grid-cols-1 max-w-4xl mx-auto'}`}>
          <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden relative transition-colors duration-300">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 dark:bg-indigo-900/10 rounded-bl-full -mr-16 -mt-16 opacity-50"></div>
            
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-sm font-black">1</span>
              Configure Your Roadmap
            </h2>

            <div className="space-y-10">
              <SubjectForm subjects={subjects} setSubjects={setSubjects} />

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-2">Exam Start Date</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white bg-white dark:bg-gray-800 transition-colors shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-2">Daily Intensity</label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="1"
                      max="12"
                      value={dailyHours}
                      onChange={(e) => setDailyHours(parseInt(e.target.value))}
                      className="flex-1 accent-indigo-600"
                    />
                    <span className="font-black text-indigo-600 dark:text-indigo-400 w-10 text-center">{dailyHours}h</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-2">Learning Style</label>
                  <select
                    value={studyStyle}
                    onChange={(e) => setStudyStyle(e.target.value as StudyPlanRequest['studyStyle'])}
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white bg-white dark:bg-gray-800 transition-colors shadow-sm"
                  >
                    <option value="Balanced">Balanced Mix</option>
                    <option value="Pomodoro">Pomodoro (25/5)</option>
                    <option value="Deep Work">Deep Focus (90m)</option>
                  </select>
                </div>
                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-3 cursor-pointer group mb-2.5 p-1">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        className="sr-only" 
                        checked={includeTests}
                        onChange={(e) => setIncludeTests(e.target.checked)}
                      />
                      <div className={`w-10 h-6 rounded-full transition-colors ${includeTests ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-700'}`}></div>
                      <div className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform ${includeTests ? 'translate-x-4' : ''}`}></div>
                    </div>
                    <span className="text-xs font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      Weekly Tests
                    </span>
                  </label>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 text-red-700 dark:text-red-400 rounded-2xl text-xs font-bold flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {error}
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full py-5 bg-indigo-600 text-white rounded-[1.5rem] font-black text-lg hover:bg-indigo-700 transition-all shadow-xl hover:shadow-indigo-200 dark:hover:shadow-none disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 uppercase tracking-widest"
              >
                {isGenerating ? (
                  <>
                    <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Synthesizing Schedule...
                  </>
                ) : (
                  <>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Generate Daily Planner
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {isGenerating && (
          <div className="max-w-lg mx-auto mt-20 text-center animate-pulse">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-[2rem] flex items-center justify-center">
                <svg className="w-10 h-10 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            </div>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tight">Architecting Your Journey</h3>
            <p className="text-gray-500 dark:text-gray-400 italic">"Plan your work and work your plan."</p>
          </div>
        )}

        {plan && (
          <div id="plan-section" className="pt-20">
            <div className="flex flex-col items-center mb-12">
              <span className="px-5 py-1.5 bg-green-500 text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4 shadow-lg shadow-green-200 dark:shadow-none">Optimized</span>
              <h2 className="text-5xl font-black text-gray-900 dark:text-white text-center tracking-tight">Your Roadmap to Success</h2>
              <p className="mt-4 text-gray-500 dark:text-gray-400 font-medium">Every day mapped out until your first exam.</p>
            </div>
            <PlanDisplay plan={plan} />
          </div>
        )}
      </div>
    </Layout>
  );
};

export default App;
