import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth.js';
import { prisma } from '@/lib/db.js';
import { generateRecommendations } from '@/lib/recommender.js';
import { 
  ClipboardCheck, 
  BookOpen, 
  Heart, 
  Compass, 
  ArrowRight,
  Smile,
  AlertCircle,
  TrendingUp,
  Award
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      assessments: {
        orderBy: { completedAt: 'desc' },
        take: 1,
      },
      journals: {
        orderBy: { createdAt: 'desc' },
      },
      recommendations: {
        include: { exercise: true },
        orderBy: { score: 'desc' },
        take: 1,
      },
    },
  });

  if (!user) {
    redirect('/login');
  }

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const journalsThisWeek = user.journals.filter(j => j.createdAt >= sevenDaysAgo).length;

  let topRecommendation = user.recommendations[0];
  if (!topRecommendation) {
    const generated = await generateRecommendations(user.id);
    topRecommendation = generated[0];
  }

  // Wellbeing status colors & descriptions
  let statusTitle = "Balanced";
  let statusColor = "bg-emerald-500/10 text-emerald-700 border-emerald-500/20";
  let statusDesc = "Your reflection patterns show a steady emotional state. Great job keeping up with your routine!";

  const latestJournal = user.journals[0];
  const latestAssessment = user.assessments[0];

  if (latestJournal) {
    const mood = latestJournal.mood.toLowerCase();
    if (['stressed', 'anxious', 'overwhelmed', 'worried'].includes(mood)) {
      statusTitle = "Overwhelmed";
      statusColor = "bg-amber-500/10 text-amber-700 border-amber-500/20";
      statusDesc = "Stress signals detected. Take 5 minutes to reset your mind with box breathing.";
    } else if (['sad', 'lonely', 'unhappy', 'down'].includes(mood)) {
      statusTitle = "Feeling Down";
      statusColor = "bg-sky-500/10 text-sky-700 border-sky-500/20";
      statusDesc = "Be gentle with yourself today. Try a short walk outside to get fresh air.";
    } else if (['happy', 'calm', 'good', 'excited', 'relaxed'].includes(mood)) {
      statusTitle = "Thriving";
      statusColor = "bg-indigo-500/10 text-indigo-700 border-indigo-500/20";
      statusDesc = "Positive energy detected! Keep nurturing these calm and happy mental spaces.";
    }
  } else if (latestAssessment) {
    if (latestAssessment.score >= 10) {
      statusTitle = "Needs Support";
      statusColor = "bg-rose-500/10 text-rose-700 border-rose-500/20";
      statusDesc = "Your scores suggest elevated stress. Try out the grounding exercise or talk to someone.";
    }
  } else {
    statusTitle = "Fresh Start";
    statusColor = "bg-indigo-500/10 text-indigo-700 border-indigo-500/20";
    statusDesc = "Welcome to MindTrack. Let's begin by writing a journal entry or taking a self-check.";
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Premium Gradient Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-8 text-white shadow-xl shadow-indigo-100/50">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-15 pointer-events-none bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        <div className="relative z-10 max-w-xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
            🎓 Student Space
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome back, {user.name}
          </h1>
          <p className="text-indigo-50/90 text-sm leading-relaxed">
            &quot;Wellbeing means finding a balance that feels right for you.&quot; Check your status, write down your thoughts, or take a quick breathing reset below.
          </p>
        </div>
      </div>

      {/* Snapshot Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Wellbeing Card */}
        <div className="bg-white rounded-3xl border border-slate-100/80 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between h-48">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Current Status</span>
            <div className={`flex items-center justify-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusColor} mt-3 w-fit`}>
              <Smile className="w-4 h-4 shrink-0" />
              {statusTitle}
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed mt-2.5 line-clamp-2">
            {statusDesc}
          </p>
        </div>

        {/* Assessment Card */}
        <div className="bg-white rounded-3xl border border-slate-100/80 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between h-48">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Last Assessment</span>
            {latestAssessment ? (
              <div className="mt-3.5">
                <p className="text-xl font-bold text-slate-800 tracking-tight">{latestAssessment.assessmentType}</p>
                <div className="flex items-center gap-1.5 mt-1 text-slate-500 text-xs">
                  <span className="font-extrabold text-indigo-600 text-sm">{latestAssessment.score}</span>
                  <span className="text-slate-300">|</span>
                  <span className="font-medium truncate">{latestAssessment.category}</span>
                </div>
              </div>
            ) : (
              <p className="text-slate-400 text-xs mt-4.5 italic">No assessments logged yet</p>
            )}
          </div>
          <Link href="/assessments" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 hover:underline mt-2">
            View history <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Journals Card */}
        <div className="bg-white rounded-3xl border border-slate-100/80 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between h-48">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Journals Written</span>
            <div className="mt-3.5 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-800">{journalsThisWeek}</span>
              <span className="text-xs text-slate-400 font-semibold">this week</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 font-medium">Reflecting builds emotional awareness</p>
          </div>
          <Link href="/journal" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 hover:underline mt-2">
            Open journal <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Top Recommendation Card */}
        <div className="bg-white rounded-3xl border border-slate-100/80 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between h-48">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Suggested Next</span>
            {topRecommendation ? (
              <div className="mt-3.5">
                <p className="text-sm font-bold text-slate-800 truncate leading-snug">{topRecommendation.exercise.title}</p>
                <p className="text-[10px] text-indigo-500 font-bold mt-1 bg-indigo-50/50 border border-indigo-100/20 px-2 py-0.5 rounded-md w-fit">
                  {topRecommendation.exercise.duration} mins • {topRecommendation.exercise.difficulty}
                </p>
              </div>
            ) : (
              <p className="text-slate-400 text-xs mt-4.5 italic">Computing recommendations...</p>
            )}
          </div>
          <Link href="/recommendations" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 hover:underline mt-2">
            Explore active plan <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

      </div>

      {/* Quick Actions & Tips Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Quick Actions Panel */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-100/80 p-8 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-500" />
            Quick Actions
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <Link 
              href="/assessments" 
              className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 hover:bg-blue-50/20 hover:border-blue-200/50 hover:shadow-md hover:shadow-blue-50/10 transition-all duration-300 group"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-all">
                <ClipboardCheck className="w-5.5 h-5.5" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-700">Self-Assessment</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Check PHQ-9, GAD-7, or WHO-5</p>
              </div>
            </Link>

            <Link 
              href="/journal" 
              className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 hover:bg-purple-50/20 hover:border-purple-200/50 hover:shadow-md hover:shadow-purple-50/10 transition-all duration-300 group"
            >
              <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-all">
                <BookOpen className="w-5.5 h-5.5" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-700">Private Journal</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Write and analyze moods</p>
              </div>
            </Link>

            <Link 
              href="/exercises" 
              className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 hover:bg-rose-50/20 hover:border-rose-200/50 hover:shadow-md hover:shadow-rose-50/10 transition-all duration-300 group"
            >
              <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-105 transition-all">
                <Heart className="w-5.5 h-5.5" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-700">Try an Exercise</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Relaxing box breathing timer</p>
              </div>
            </Link>

            <Link 
              href="/recommendations" 
              className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 hover:bg-amber-50/20 hover:border-amber-200/50 hover:shadow-md hover:shadow-amber-50/10 transition-all duration-300 group"
            >
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-all">
                <Compass className="w-5.5 h-5.5" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-700">Suggested Plan</p>
                <p className="text-[11px] text-slate-400 mt-0.5">See suggested wellness exercises</p>
              </div>
            </Link>

          </div>
        </div>

        {/* Dynamic tips card */}
        <div className="lg:col-span-5 bg-gradient-to-tr from-slate-900 to-indigo-950 text-white rounded-3xl p-8 shadow-md flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
              <Heart className="w-4.5 h-4.5 text-rose-400 shrink-0 animate-pulse" />
              Daily Focus
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed font-medium">
              &quot;One small positive thought in the morning can change your whole day.&quot; Remind yourself that assignments and exams are tasks, not metrics of your value.
            </p>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-indigo-200 leading-relaxed">
              <span className="font-bold text-white">Focus Action:</span> Feeling tense about upcoming tests? Take 5 minutes to complete the <span className="font-semibold text-white underline">5-4-3-2-1 Grounding</span> mindfulness session in Exercises.
            </div>
          </div>
          
          <div className="text-slate-400 text-[10px] mt-8 border-t border-slate-800 pt-4 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-slate-500 mt-0.5" />
            <span className="leading-normal">
              <strong>Disclaimer:</strong> MindTrack is a self-care tool and does not replace medical diagnostics or therapies. Please seek qualified counseling services if needed.
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
