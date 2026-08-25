import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center px-6 overflow-hidden bg-gradient-to-tr from-blue-50 via-white to-purple-50">
      {/* Visual background shapes */}
      <div className="absolute top-1/4 left-1/10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/10 w-80 h-80 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-25 animate-pulse duration-3000"></div>

      <div className="relative z-10 max-w-2xl text-center">
        {/* Logo */}
        <div className="inline-flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-indigo-200">
            M
          </div>
          <span className="text-3xl font-extrabold text-slate-800 tracking-tight">MindTrack</span>
        </div>

        {/* Tagline */}
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 tracking-tight leading-tight sm:leading-none">
          Your space to <span className="text-indigo-600">understand</span>, <span className="text-indigo-600">reflect</span>, and <span className="text-indigo-600">reset</span>.
        </h1>
        
        <p className="mt-6 text-lg text-slate-500 max-w-lg mx-auto leading-relaxed">
          MindTrack is a calm and private mental wellbeing platform designed specifically for students to complete standard self-reflection assessments, journal their thoughts, and discover stress-relief exercises.
        </p>

        {/* Actions */}
        <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-3.5 text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-2xl shadow-lg shadow-indigo-100 hover:shadow-indigo-200 transition-all duration-200 text-center"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-3.5 text-base font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 active:bg-slate-100 rounded-2xl shadow-sm transition-all duration-200 text-center"
          >
            Login
          </Link>
        </div>

        {/* Disclaimer footer */}
        <p className="mt-12 text-xs text-slate-400 max-w-md mx-auto">
          MindTrack is a self-reflection tool and does not provide medical diagnosis or treatment.
        </p>
      </div>
    </div>
  );
}
