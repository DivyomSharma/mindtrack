'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  ArrowRight, 
  RefreshCw,
  HelpCircle,
  AlertCircle,
  Award
} from 'lucide-react';

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/recommendations');
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data.recommendations || []);
      }
    } catch (e) {
      console.error('Failed to fetch recommendations:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/recommendations', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data.recommendations || []);
      }
    } catch (e) {
      console.error('Failed to regenerate recommendations:', e);
    } finally {
      setRefreshing(false);
    }
  };

  const getRankBadgeColor = (index) => {
    switch (index) {
      case 0: return 'bg-gradient-to-tr from-indigo-500 to-purple-500 text-white shadow-md shadow-indigo-100';
      case 1: return 'bg-gradient-to-tr from-purple-500 to-pink-500 text-white shadow-md shadow-purple-100';
      case 2: return 'bg-gradient-to-tr from-pink-500 to-rose-500 text-white shadow-md shadow-pink-100';
      default: return 'bg-slate-200 text-slate-700';
    }
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'Breathing': return 'bg-blue-50 text-blue-700 border-blue-100/60';
      case 'Mindfulness': return 'bg-purple-50 text-purple-700 border-purple-100/60';
      case 'Study & Stress': return 'bg-amber-50 text-amber-700 border-amber-100/60';
      case 'Lifestyle': return 'bg-emerald-50 text-emerald-700 border-emerald-100/60';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Your Recommendations</h1>
          <p className="text-slate-500 mt-1">Personalized sessions tailored to your mood, journal signals, and self-checks.</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing || loading}
          className="flex items-center justify-center gap-1.5 px-4.5 py-2.5 bg-white hover:bg-slate-50 disabled:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition-all shadow-sm self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Plan
        </button>
      </div>

      {/* Main content grid */}
      {loading ? (
        <p className="text-slate-400 text-sm italic py-4">Loading your recommendations...</p>
      ) : recommendations.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-3xl p-8 text-center space-y-4 shadow-sm">
          <HelpCircle className="w-12 h-12 text-slate-350 mx-auto" />
          <p className="text-slate-500 text-sm font-semibold">No recommendations generated yet.</p>
          <button 
            onClick={handleRefresh} 
            className="px-5 py-3 bg-indigo-600 text-white font-extrabold rounded-2xl text-xs shadow-sm hover:bg-indigo-700 transition-all"
          >
            Generate Recommendations
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Top 3 List */}
          <div className="grid grid-cols-1 gap-6">
            {recommendations.map((rec, index) => {
              const ex = rec.exercise;
              return (
                <div 
                  key={rec.id}
                  className="bg-white border border-slate-100/80 rounded-3xl p-6.5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-4 max-w-xl">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl font-black flex items-center justify-center text-sm shrink-0 ${getRankBadgeColor(index)}`}>
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800 leading-snug">{ex.title}</h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${getCategoryColor(ex.category)}`}>
                            {ex.category}
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold">{ex.duration} mins • {ex.difficulty}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed font-medium">{ex.description}</p>
                    
                    {/* Explain Reason */}
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50/50 border border-indigo-100/20 text-indigo-700 text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5 shrink-0 text-indigo-500" />
                      <span>{rec.reason}</span>
                    </div>
                  </div>

                  <Link
                    href={`/exercises?start=${ex.id}`}
                    className="flex items-center justify-center gap-1.5 px-5 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-md shadow-indigo-100 transition-all md:w-auto w-full text-center shrink-0 self-center hover:-translate-y-0.5 active:scale-95"
                  >
                    Start Session
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Explanation Footer */}
          <div className="p-6 bg-slate-50 border border-slate-100/80 rounded-3xl flex items-start gap-3.5">
            <AlertCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div className="text-[11px] text-slate-500 leading-relaxed font-medium">
              <strong>Recommendation Logic:</strong> The suggestion engine processes GAD-7, PHQ-9, and WHO-5 scores, detects mood patterns and signals (e.g. academic stress, sleep issues) in your journals, and reviews your recently completed sessions to give you the most relevant exercises today. It automatically rotates exercises so you can build a diverse, healthy coping routine.
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
