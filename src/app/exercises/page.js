'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
  Heart, 
  Clock, 
  Play, 
  CheckCircle,
  X,
  History,
  Timer,
  PlayCircle,
  HelpCircle
} from 'lucide-react';

const CATEGORIES = ['All', 'Breathing', 'Mindfulness', 'Study & Stress', 'Lifestyle'];

function ExercisesContent() {
  const [exercises, setExercises] = useState([]);
  const [completions, setCompletions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  
  // Session runner state
  const [activeExercise, setActiveExercise] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [doneScreen, setDoneScreen] = useState(false);
  const [completing, setCompleting] = useState(false);

  const searchParams = useSearchParams();
  const startId = searchParams.get('start');

  useEffect(() => {
    fetchExercises();
  }, []);

  useEffect(() => {
    if (startId && exercises.length > 0) {
      const ex = exercises.find(e => e.id === parseInt(startId, 10));
      if (ex) {
        startExercise(ex);
      }
    }
  }, [startId, exercises]);

  // Handle active exercise countdown timer
  useEffect(() => {
    let interval = null;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerRunning) {
      setTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft]);

  const fetchExercises = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/exercises');
      if (res.ok) {
        const data = await res.json();
        setExercises(data.exercises || []);
        setCompletions(data.completions || []);
      }
    } catch (e) {
      console.error('Failed to load exercises:', e);
    } finally {
      setLoading(false);
    }
  };

  const startExercise = (ex) => {
    setActiveExercise(ex);
    setTimeLeft(ex.duration * 60);
    setTimerRunning(true);
    setDoneScreen(false);
  };

  const toggleTimer = () => {
    setTimerRunning(!timerRunning);
  };

  const cancelExercise = () => {
    setActiveExercise(null);
    setTimerRunning(false);
  };

  const completeExercise = async () => {
    if (!activeExercise) return;
    setCompleting(true);

    try {
      const res = await fetch('/api/exercises', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exerciseId: activeExercise.id }),
      });

      if (res.ok) {
        setDoneScreen(true);
        setTimerRunning(false);
        fetchExercises();
        
        setTimeout(() => {
          setDoneScreen(false);
          setActiveExercise(null);
        }, 3000);
      }
    } catch (e) {
      console.error('Failed to complete exercise:', e);
    } finally {
      setCompleting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const filteredExercises = activeCategory === 'All' 
    ? exercises 
    : exercises.filter(ex => ex.category === activeCategory);

  const getCategoryDecoration = (cat) => {
    switch (cat) {
      case 'Breathing': return 'bg-blue-50 text-blue-700 border-blue-100/60';
      case 'Mindfulness': return 'bg-purple-50 text-purple-700 border-purple-100/60';
      case 'Study & Stress': return 'bg-amber-50 text-amber-700 border-amber-100/60';
      case 'Lifestyle': return 'bg-emerald-50 text-emerald-700 border-emerald-100/60';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  const getActiveBackground = (cat) => {
    switch (cat) {
      case 'Breathing': return 'from-blue-500 to-indigo-500 shadow-blue-100';
      case 'Mindfulness': return 'from-purple-500 to-indigo-500 shadow-purple-100';
      case 'Study & Stress': return 'from-amber-500 to-orange-500 shadow-amber-100';
      case 'Lifestyle': return 'from-emerald-500 to-teal-500 shadow-emerald-100';
      default: return 'from-slate-600 to-slate-800 shadow-slate-100';
    }
  };

  if (activeExercise) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-in slide-in-from-bottom duration-300">
        
        {/* Header card */}
        <div className="flex items-center justify-between bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
          <div>
            <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold border ${getCategoryDecoration(activeExercise.category)}`}>
              {activeExercise.category}
            </span>
            <h2 className="text-xl font-bold text-slate-800 mt-2">{activeExercise.title}</h2>
          </div>
          <button 
            onClick={cancelExercise}
            className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {doneScreen ? (
          /* Success Screen */
          <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center space-y-4 shadow-lg animate-in zoom-in duration-200">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600">
              <CheckCircle className="w-10 h-10 animate-bounce" />
            </div>
            <h3 className="text-2xl font-bold text-slate-855">Session Completed!</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto leading-relaxed">
              Wonderful! You completed {activeExercise.title}. Taking time to center yourself is a valuable step toward wellbeing.
            </p>
          </div>
        ) : (
          /* Active timer runner screen */
          <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm space-y-8 text-center">
            
            {/* Visual timer clock with animated ring */}
            <div className="w-48 h-48 rounded-full border-4 border-slate-100 bg-slate-50/50 flex flex-col items-center justify-center mx-auto relative shadow-inner ring-8 ring-indigo-50/30">
              <div className="absolute inset-0.5 rounded-full border border-indigo-100/50 animate-ping opacity-15 pointer-events-none"></div>
              <Timer className="w-5 h-5 text-indigo-400 absolute top-8" />
              <span className="text-4xl font-black text-slate-700 tracking-tight mt-3">{formatTime(timeLeft)}</span>
              <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest mt-1">minutes</span>
            </div>

            {/* Timer control buttons */}
            <div className="flex justify-center gap-3">
              <button
                onClick={toggleTimer}
                className="px-6 py-3 bg-slate-50 hover:bg-slate-100 active:bg-slate-200/50 border border-slate-200 text-slate-700 text-xs font-extrabold rounded-xl transition-all shadow-sm"
              >
                {timerRunning ? 'Pause Session' : 'Resume Session'}
              </button>
              <button
                onClick={completeExercise}
                disabled={completing}
                className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 active:scale-95 text-white text-xs font-extrabold rounded-xl shadow-md shadow-indigo-100 transition-all disabled:bg-slate-200"
              >
                {completing ? 'Completing...' : 'Complete Exercise'}
              </button>
            </div>

            {/* Instructions list */}
            <div className="border-t border-slate-150/40 pt-6 text-left space-y-4">
              <div>
                <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Exercise Goal</h4>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed font-medium">{activeExercise.description}</p>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Steps to Follow</h4>
                <div className="grid grid-cols-1 gap-2.5">
                  {activeExercise.instructions.split('\n').map((step, idx) => (
                    <div key={idx} className="flex gap-4.5 items-start bg-slate-50/70 border border-slate-100/50 p-4.5 rounded-2xl text-xs text-slate-655 leading-relaxed font-semibold">
                      <span className="w-6 h-6 rounded-lg bg-white border border-slate-100 text-indigo-500 font-black flex items-center justify-center shrink-0 shadow-sm text-xs">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Mindfulness Library</h1>
        <p className="text-slate-500 mt-1">Practice calming, student-oriented exercises to release stress, reset, or prepare for study sessions.</p>
      </div>

      {/* Categories Filter pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4.5 py-2.5 rounded-2xl text-xs font-bold transition-all border ${
              activeCategory === cat
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100'
                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Exercises */}
      {loading ? (
        <p className="text-slate-400 text-sm italic py-4">Loading exercises...</p>
      ) : filteredExercises.length === 0 ? (
        <p className="text-slate-400 text-sm italic py-4">No sessions found in this category.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredExercises.map((ex) => {
            const lastCompleted = completions.find(c => c.exerciseId === ex.id);
            return (
              <div 
                key={ex.id}
                className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getCategoryDecoration(ex.category)}`}>
                      {ex.category}
                    </span>
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                      {ex.difficulty}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-slate-800">{ex.title}</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed font-medium">
                    {ex.description}
                  </p>

                  <div className="flex items-center gap-4 text-slate-400 text-xs mt-4">
                    <span className="flex items-center gap-1 font-bold">
                      <Clock className="w-4 h-4 shrink-0 text-slate-350" />
                      {ex.duration} mins
                    </span>
                    {lastCompleted && (
                      <span className="flex items-center gap-1 text-indigo-600 font-extrabold">
                        <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                        Done recently
                      </span>
                    )}
                  </div>
                </div>

                <div className="border-t border-slate-50 pt-4 mt-6">
                  <button
                    onClick={() => startExercise(ex)}
                    className="w-full flex items-center justify-center gap-1.5 py-3 bg-slate-50 hover:bg-indigo-50/50 hover:text-indigo-600 border border-slate-100 hover:border-indigo-100 text-xs font-bold text-slate-700 rounded-xl transition-all"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Start Session
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Completion History Log */}
      <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <History className="w-5 h-5 text-indigo-500" />
          Mindfulness Log
        </h2>

        {loading ? (
          <p className="text-slate-400 text-sm italic">Loading...</p>
        ) : completions.length === 0 ? (
          <p className="text-slate-400 text-xs italic">No mindfulness history recorded. Start your first session above!</p>
        ) : (
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {completions.map((comp) => {
              const ex = exercises.find(e => e.id === comp.exerciseId);
              return (
                <div key={comp.id} className="flex justify-between items-center p-4 bg-slate-50/50 border border-slate-100/50 rounded-xl text-xs">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-4.5 h-4.5 text-indigo-500 shrink-0" />
                    <div>
                      <p className="font-extrabold text-slate-700">{ex ? ex.title : `Exercise #${comp.exerciseId}`}</p>
                      <p className="text-[9px] text-slate-400 font-extrabold uppercase mt-0.5">{ex ? ex.category : ''}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold bg-white border border-slate-100 px-2 py-0.5 rounded-md shadow-sm">
                    {new Date(comp.completedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}

export default function ExercisesPage() {
  return (
    <Suspense fallback={<div className="text-slate-400 text-sm italic py-4">Loading exercise suite...</div>}>
      <ExercisesContent />
    </Suspense>
  );
}
