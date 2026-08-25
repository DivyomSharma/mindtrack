'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  BookOpen, 
  Search, 
  Calendar, 
  Trash2, 
  Edit3, 
  Plus, 
  Sparkles, 
  AlertCircle,
  FileText
} from 'lucide-react';

const MOODS = [
  { name: 'Calm', emoji: '🧘', color: 'border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100/50' },
  { name: 'Happy', emoji: '☀️', color: 'border-amber-300 text-amber-700 bg-amber-50 hover:bg-amber-100/50' },
  { name: 'Anxious', emoji: '😰', color: 'border-indigo-300 text-indigo-700 bg-indigo-50 hover:bg-indigo-100/50' },
  { name: 'Stressed', emoji: '🤯', color: 'border-rose-300 text-rose-700 bg-rose-50 hover:bg-rose-100/50' },
  { name: 'Sad', emoji: '🌧️', color: 'border-sky-300 text-sky-700 bg-sky-50 hover:bg-sky-100/50' },
  { name: 'Tired', emoji: '🥱', color: 'border-violet-300 text-violet-700 bg-violet-50 hover:bg-violet-100/50' },
  { name: 'Excited', emoji: '✨', color: 'border-pink-300 text-pink-700 bg-pink-50 hover:bg-pink-100/50' },
];

export default function JournalPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState('');
  
  // Editor state
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [mood, setMood] = useState('Calm');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      let url = '/api/journal';
      const params = [];
      if (searchQuery) params.push(`search=${encodeURIComponent(searchQuery)}`);
      if (filterDate) params.push(`date=${encodeURIComponent(filterDate)}`);
      if (params.length > 0) url += `?${params.join('&')}`;

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setEntries(data.entries || []);
      }
    } catch (e) {
      console.error('Failed to load journals:', e);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filterDate]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSaving(true);
    try {
      const method = selectedEntry ? 'PUT' : 'POST';
      let url = '/api/journal';
      if (selectedEntry) url += `?id=${selectedEntry.id}`;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood, content }),
      });

      if (res.ok) {
        const data = await res.json();
        if (selectedEntry) {
          setEntries(entries.map(e => e.id === selectedEntry.id ? data.entry : e));
          setSelectedEntry(data.entry);
        } else {
          setEntries([data.entry, ...entries]);
          setSelectedEntry(data.entry);
        }
        fetchEntries();
      }
    } catch (error) {
      console.error('Failed to save journal:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this journal entry?')) return;
    
    setDeletingId(id);
    try {
      const res = await fetch(`/api/journal?id=${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setEntries(entries.filter(e => e.id !== id));
        if (selectedEntry && selectedEntry.id === id) {
          handleNewEntry();
        }
      }
    } catch (e) {
      console.error('Failed to delete journal:', e);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSelectEntry = (entry) => {
    setSelectedEntry(entry);
    setMood(entry.mood);
    setContent(entry.content);
  };

  const handleNewEntry = () => {
    setSelectedEntry(null);
    setMood('Calm');
    setContent('');
  };

  // Get nice colored border and background based on mood
  const getMoodDecoration = (entryMood) => {
    switch (entryMood.toLowerCase()) {
      case 'calm': return 'border-l-4 border-l-emerald-400 bg-emerald-50/10';
      case 'happy': return 'border-l-4 border-l-amber-400 bg-amber-50/10';
      case 'anxious': return 'border-l-4 border-l-indigo-400 bg-indigo-50/10';
      case 'stressed': return 'border-l-4 border-l-rose-400 bg-rose-50/10';
      case 'sad': return 'border-l-4 border-l-sky-400 bg-sky-50/10';
      case 'tired': return 'border-l-4 border-l-violet-400 bg-violet-50/10';
      case 'excited': return 'border-l-4 border-l-pink-400 bg-pink-50/10';
      default: return 'border-l-4 border-l-slate-400 bg-slate-50/10';
    }
  };

  const renderAIAnalysis = (aiJson) => {
    if (!aiJson) return null;
    try {
      const analysis = JSON.parse(aiJson);
      return (
        <div className="p-6 rounded-3xl bg-gradient-to-tr from-indigo-50 to-purple-50 border border-indigo-100/50 space-y-4 shadow-sm animate-in fade-in duration-300">
          <div className="flex items-center gap-2 text-indigo-700 font-extrabold text-sm">
            <Sparkles className="w-4.5 h-4.5 text-indigo-500 animate-pulse" />
            AI Reflection Assistant
          </div>
          
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">Emotional Signals</span>
            <div className="flex flex-wrap gap-1.5">
              {analysis.signals && analysis.signals.map((sig, i) => (
                <span 
                  key={i} 
                  className="px-2.5 py-0.5 rounded-lg bg-white border border-indigo-100/40 text-indigo-600 text-[10px] font-bold shadow-sm"
                >
                  {sig}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">Supportive Analysis</span>
            <p className="text-xs text-slate-650 leading-relaxed font-semibold">
              {analysis.summary}
            </p>
          </div>

          <div className="text-[9px] text-slate-400 flex items-start gap-1 mt-2 border-t border-indigo-200/20 pt-3">
            <AlertCircle className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>Reflections are for self-awareness support. This does not provide a diagnosis.</span>
          </div>
        </div>
      );
    } catch (e) {
      return null;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Private Reflections</h1>
          <p className="text-slate-500 mt-1">A private log to understand your emotional patterns and reflect on your days.</p>
        </div>
        <button
          onClick={handleNewEntry}
          className="flex items-center justify-center gap-1.5 px-5 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white text-xs font-bold rounded-2xl shadow-md shadow-indigo-100 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" />
          Write Reflection
        </button>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Filters and Log List */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Filters card */}
          <div className="bg-white rounded-3xl border border-slate-100/80 p-5 shadow-sm space-y-3.5">
            <div className="relative">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50 text-slate-700 font-semibold placeholder-slate-400"
              />
            </div>

            <div className="relative">
              <Calendar className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50 text-slate-700 font-semibold placeholder-slate-400"
              />
            </div>

            {(searchQuery || filterDate) && (
              <button 
                onClick={() => { setSearchQuery(''); setFilterDate(''); }}
                className="w-full text-center text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-all hover:underline"
              >
                Reset Search Filters
              </button>
            )}
          </div>

          {/* Entries list */}
          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {loading ? (
              <p className="text-slate-400 text-xs italic py-4 text-center">Loading reflections...</p>
            ) : entries.length === 0 ? (
              <div className="bg-white border border-slate-100 rounded-3xl p-8 text-center text-slate-400 text-xs italic shadow-sm">
                No logs recorded yet. Start writing on the right!
              </div>
            ) : (
              entries.map((entry) => {
                const isSelected = selectedEntry?.id === entry.id;
                const activeMoodObj = MOODS.find(m => m.name === entry.mood);
                const emoji = activeMoodObj?.emoji || '📝';
                
                return (
                  <div
                    key={entry.id}
                    onClick={() => handleSelectEntry(entry)}
                    className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 ${
                      isSelected 
                        ? 'bg-white border-indigo-200 shadow-md shadow-indigo-50/50' 
                        : 'bg-white border-slate-100/80 shadow-sm'
                    } ${getMoodDecoration(entry.mood)}`}
                  >
                    <div className="flex justify-between items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{emoji}</span>
                        <span className="text-xs font-bold text-slate-800">{entry.mood}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold bg-white px-2 py-0.5 rounded-md border border-slate-100 shadow-sm">
                        {new Date(entry.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-3 line-clamp-3 leading-relaxed font-medium">
                      {entry.content}
                    </p>

                    <div className="flex justify-end gap-2.5 mt-4.5 border-t border-slate-100/50 pt-3">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleSelectEntry(entry); }}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-white border border-transparent hover:border-slate-100 hover:shadow-sm transition-all"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(entry.id); }}
                        disabled={deletingId === entry.id}
                        className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 border border-transparent hover:border-rose-100/30 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Text Editor & AI Panel */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main writing card */}
          <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-100/80 p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-500" />
              <h2 className="text-lg font-bold text-slate-800">
                {selectedEntry ? 'Edit Reflection Log' : 'Record Reflection'}
              </h2>
            </div>

            {/* Mood selector */}
            <div className="space-y-2.5">
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Current Mood</label>
              <div className="flex flex-wrap gap-2 pt-1">
                {MOODS.map((m) => {
                  const isSelected = mood === m.name;
                  return (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => setMood(m.name)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all duration-200 ${
                        isSelected
                          ? `border-indigo-400 ring-2 ring-indigo-500/10 ${m.color} scale-105 shadow-sm`
                          : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                      }`}
                    >
                      <span>{m.emoji}</span>
                      <span>{m.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Textarea */}
            <div className="space-y-2.5">
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400" htmlFor="journal-text">Reflection Text</label>
              <textarea
                id="journal-text"
                rows={9}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                placeholder="How has your week been? How are you handling assignments or exams? Do you feel tired or rested? Write down your thoughts to check in on yourself."
                className="w-full px-5 py-4 text-sm rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50 text-slate-700 leading-relaxed font-medium placeholder-slate-400 shadow-inner"
              ></textarea>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3 pt-2">
              {selectedEntry && (
                <button
                  type="button"
                  onClick={handleNewEntry}
                  className="px-5 py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl transition-all"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={saving || !content.trim()}
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-100 transition-all disabled:bg-slate-200 disabled:cursor-not-allowed"
              >
                {saving ? 'Analyzing...' : selectedEntry ? 'Save Changes' : 'Save & Analyze'}
              </button>
            </div>
          </form>

          {/* AI Panel */}
          {selectedEntry && renderAIAnalysis(selectedEntry.aiAnalysis)}

        </div>

      </div>

    </div>
  );
}
