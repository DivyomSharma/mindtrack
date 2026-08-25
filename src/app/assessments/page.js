'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ClipboardCheck, 
  ArrowLeft, 
  History, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';

const phq9Questions = [
  "Little interest or pleasure in doing things",
  "Feeling down, depressed, or hopeless",
  "Trouble falling or staying asleep, or sleeping too much",
  "Feeling tired or having little energy",
  "Poor appetite or overeating",
  "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
  "Trouble concentrating on things, such as reading the newspaper or watching television",
  "Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual",
  "Thoughts that you would be better off dead or of hurting yourself in some way"
];

const gad7Questions = [
  "Feeling nervous, anxious, or on edge",
  "Not being able to stop or control worrying",
  "Worrying too much about different things",
  "Trouble relaxing",
  "Being so restless that it is hard to sit still",
  "Becoming easily annoyed or irritable",
  "Feeling afraid as if something awful might happen"
];

const who5Questions = [
  "I have felt cheerful and in good spirits",
  "I have felt calm and relaxed",
  "I have felt active and vigorous",
  "I have felt fresh and rested",
  "My daily life has been filled with things that interest me"
];

const standardOptions = [
  { label: "Not at all", value: 0 },
  { label: "Several days", value: 1 },
  { label: "More than half the days", value: 2 },
  { label: "Nearly every day", value: 3 }
];

const who5Options = [
  { label: "At no time", value: 0 },
  { label: "Some of the time", value: 1 },
  { label: "Less than half of the time", value: 2 },
  { label: "More than half of the time", value: 3 },
  { label: "Most of the time", value: 4 },
  { label: "All of the time", value: 5 }
];

export default function AssessmentsPage() {
  const [history, setHistory] = useState([]);
  const [activeTest, setActiveTest] = useState(null); // 'PHQ-9' | 'GAD-7' | 'WHO-5' | null
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Fetch assessment history
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch('/api/assessments');
      if (res.ok) {
        const data = await res.json();
        setHistory(data.assessments || []);
      }
    } catch (e) {
      console.error("Failed to load assessment history:", e);
    } finally {
      setLoadingHistory(false);
    }
  };

  const startTest = (type) => {
    setActiveTest(type);
    setAnswers({});
    setResult(null);
    setError('');
  };

  const handleSelectOption = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = async () => {
    const questions = activeTest === 'PHQ-9' ? phq9Questions : activeTest === 'GAD-7' ? gad7Questions : who5Questions;
    
    // Validate that all questions are answered
    if (Object.keys(answers).length < questions.length) {
      setError('Please answer all questions before submitting.');
      return;
    }

    setSubmitting(true);
    setError('');

    const formattedResponses = Object.entries(answers).map(([qId, val]) => ({
      questionId: qId,
      response: val
    }));

    try {
      const res = await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessmentType: activeTest,
          responses: formattedResponses
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit assessment');
      }

      setResult(data.assessment);
      fetchHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (activeTest) {
    const questions = activeTest === 'PHQ-9' ? phq9Questions : activeTest === 'GAD-7' ? gad7Questions : who5Questions;
    const options = activeTest === 'WHO-5' ? who5Options : standardOptions;
    
    return (
      <div className="space-y-6 max-w-3xl mx-auto animate-in slide-in-from-bottom duration-300">
        
        {/* Header */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setActiveTest(null)}
            className="p-2 bg-white border border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{activeTest} Assessment</h1>
            <p className="text-slate-400 text-sm mt-0.5">Please answer all questions based on the last 2 weeks.</p>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-sm text-red-600 font-medium">
            {error}
          </div>
        )}

        {/* Result Screen */}
        {result ? (
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-md text-center space-y-6 animate-in zoom-in duration-200">
            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto text-indigo-600">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-slate-800">Assessment Completed</h2>
              <p className="text-slate-400 text-sm">Thank you for taking the time to check in with yourself.</p>
            </div>

            <div className="p-6 bg-slate-50/70 border border-slate-100 rounded-2xl max-w-sm mx-auto">
              <span className="text-xs uppercase font-bold tracking-wider text-slate-400">Your Score</span>
              <p className="text-4xl font-black text-indigo-600 mt-1">{result.score}</p>
              <p className="text-sm font-semibold text-slate-700 mt-2">{result.category}</p>
            </div>

            <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
              {activeTest === 'GAD-7' && 'This screen measures general anxiety levels. A mild or moderate score suggests you might benefit from relaxation exercises like box breathing.'}
              {activeTest === 'PHQ-9' && 'This screen measures depressive signals. Try setting up a consistent sleeping routine and stepping outside for a walk.'}
              {activeTest === 'WHO-5' && 'This wellbeing index is a quick guide. A lower score advises taking brief breaks and scheduling personal self-care hours.'}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
              <Link 
                href="/recommendations"
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl shadow-md shadow-indigo-100 transition-all text-center"
              >
                View Recommendations
              </Link>
              <button 
                onClick={() => setActiveTest(null)}
                className="px-6 py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-2xl transition-all"
              >
                Back to Assessments
              </button>
            </div>

            <div className="text-[10px] text-slate-400 flex items-start gap-2 max-w-md mx-auto border-t border-slate-100 pt-4 text-left">
              <AlertCircle className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
              <span>
                <strong>Note:</strong> MindTrack is a self-assessment screening tool and does not provide an official clinical diagnosis. If symptoms persist or interfere with your life, please consult a healthcare professional.
              </span>
            </div>
          </div>
        ) : (
          /* Questionnaire */
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-8">
            <div className="space-y-6">
              {questions.map((question, index) => (
                <div key={index} className="pb-6 border-b border-slate-50 last:border-b-0 space-y-3">
                  <p className="text-slate-800 font-semibold leading-relaxed">
                    <span className="text-slate-400 text-sm font-bold mr-2">Q{index + 1}.</span>
                    {question}
                  </p>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {options.map((opt) => {
                      const isSelected = answers[`q_${index}`] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleSelectOption(`q_${index}`, opt.value)}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                            isSelected 
                              ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm shadow-indigo-50/50' 
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50/60 hover:text-slate-800'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 active:bg-indigo-800 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-100 transition-all"
            >
              {submitting ? 'Calculating Score...' : 'Submit Assessment'}
            </button>
          </div>
        )}

      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Standardized Assessments</h1>
        <p className="text-slate-500 mt-1">Select an index below to check in on your emotional health.</p>
      </div>

      {/* Available Assessments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* PHQ-9 Card */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between h-64 hover:shadow-md hover:border-slate-200/50 transition-all duration-200">
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">PHQ-9 Index</h3>
            <p className="text-xs text-slate-400 mt-1">Patient Health Questionnaire</p>
            <p className="text-xs text-slate-500 mt-3 leading-relaxed">
              Standardized 9-question scale used to self-monitor depressive symptoms and low mood.
            </p>
          </div>
          <button 
            onClick={() => startTest('PHQ-9')}
            className="w-full py-2.5 bg-blue-50 hover:bg-blue-100/80 text-blue-700 text-xs font-bold rounded-xl transition-all"
          >
            Start PHQ-9
          </button>
        </div>

        {/* GAD-7 Card */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between h-64 hover:shadow-md hover:border-slate-200/50 transition-all duration-200">
          <div>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">GAD-7 Index</h3>
            <p className="text-xs text-slate-400 mt-1">Generalized Anxiety Disorder</p>
            <p className="text-xs text-slate-500 mt-3 leading-relaxed">
              Standardized 7-question scale to check in on worry, restlessness, and anxiety symptoms.
            </p>
          </div>
          <button 
            onClick={() => startTest('GAD-7')}
            className="w-full py-2.5 bg-purple-50 hover:bg-purple-100/80 text-purple-700 text-xs font-bold rounded-xl transition-all"
          >
            Start GAD-7
          </button>
        </div>

        {/* WHO-5 Card */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between h-64 hover:shadow-md hover:border-slate-200/50 transition-all duration-200">
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">WHO-5 Index</h3>
            <p className="text-xs text-slate-400 mt-1">Well-Being Index</p>
            <p className="text-xs text-slate-500 mt-3 leading-relaxed">
              A brief 5-question scale monitoring cheerful spirits, activity, and fresh energy levels.
            </p>
          </div>
          <button 
            onClick={() => startTest('WHO-5')}
            className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100/80 text-emerald-700 text-xs font-bold rounded-xl transition-all"
          >
            Start WHO-5
          </button>
        </div>

      </div>

      {/* History Log */}
      <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <History className="w-5 h-5 text-indigo-500" />
          Previous Results
        </h2>

        {loadingHistory ? (
          <p className="text-slate-400 text-sm italic">Loading your history...</p>
        ) : history.length === 0 ? (
          <p className="text-slate-400 text-sm italic">You haven&apos;t completed any assessments yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-400 font-bold uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Assessment</th>
                  <th className="pb-3 font-semibold">Date Completed</th>
                  <th className="pb-3 font-semibold">Score</th>
                  <th className="pb-3 font-semibold">Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {history.map((h) => (
                  <tr key={h.id} className="text-slate-700">
                    <td className="py-4 font-bold text-slate-800">{h.assessmentType}</td>
                    <td className="py-4 text-slate-500">
                      {new Date(h.completedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="py-4 text-indigo-600 font-bold">
                      {h.score}
                      {h.assessmentType === 'WHO-5' && '%'}
                    </td>
                    <td className="py-4">
                      <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-50 border border-slate-100 text-slate-600">
                        {h.category}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  );
}
