'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, 
  Mail, 
  Calendar, 
  GraduationCap, 
  School, 
  CalendarRange,
  Edit2, 
  Check, 
  LogOut,
  ClipboardCheck,
  BookOpen,
  Heart
} from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    course: '',
    college: '',
    year: '',
  });
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/profile');
      if (res.ok) {
        const data = await res.json();
        setProfile(data.user);
        setFormData({
          name: data.user.name,
          age: data.user.age.toString(),
          course: data.user.course,
          college: data.user.college,
          year: data.user.year,
        });
      }
    } catch (e) {
      console.error('Failed to load profile:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update profile');
      }

      setProfile({
        ...profile,
        ...data.user
      });
      setSuccess('Profile updated successfully.');
      setIsEditing(false);
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (response.ok) {
        router.refresh();
        router.push('/');
      }
    } catch (e) {
      console.error('Logout failed:', e);
    }
  };

  if (loading) {
    return <p className="text-slate-400 text-sm italic py-4">Loading your profile...</p>;
  }

  if (!profile) {
    return <p className="text-red-500 text-sm py-4">Failed to load profile. Please sign in again.</p>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Student Profile</h1>
        <p className="text-slate-500 mt-1">Manage your account information and view your activity summary.</p>
      </div>

      {/* Encouraging Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-800">{profile._count?.assessments || 0}</p>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">Assessments Taken</p>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-800">{profile._count?.journals || 0}</p>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">Reflections Written</p>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-800">{profile._count?.completions || 0}</p>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">Exercises Completed</p>
          </div>
        </div>

      </div>

      {/* Profile Details Card */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden max-w-2xl">
        <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Student Details</h2>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl transition-all shadow-sm"
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit Profile
            </button>
          )}
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-sm text-red-600 font-medium">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-sm text-emerald-600 font-medium">
              {success}
            </div>
          )}

          {isEditing ? (
            /* Editing Form */
            <form onSubmit={handleUpdate} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-50/20 focus:border-indigo-500 bg-slate-50/50 text-slate-700 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="age">Age</label>
                  <input
                    id="age"
                    type="number"
                    required
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-50/20 focus:border-indigo-500 bg-slate-50/50 text-slate-700 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="college">College / University</label>
                <input
                  id="college"
                  type="text"
                  required
                  value={formData.college}
                  onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-50/20 focus:border-indigo-500 bg-slate-50/50 text-slate-700 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="course">Course / major</label>
                  <input
                    id="course"
                    type="text"
                    required
                    value={formData.course}
                    onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-50/20 focus:border-indigo-500 bg-slate-50/50 text-slate-700 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="year">Year / Semester</label>
                  <input
                    id="year"
                    type="text"
                    required
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-50/20 focus:border-indigo-500 bg-slate-50/50 text-slate-700 font-medium"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => { setIsEditing(false); setError(''); }}
                  className="px-4 py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="flex items-center gap-1 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
                >
                  <Check className="w-4.5 h-4.5" />
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            /* Information Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-12">
              
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Student Name</span>
                  <p className="text-sm font-bold text-slate-700 mt-0.5">{profile.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Email Address</span>
                  <p className="text-sm font-bold text-slate-700 mt-0.5 truncate max-w-xs">{profile.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Age</span>
                  <p className="text-sm font-bold text-slate-700 mt-0.5">{profile.age} years old</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <School className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">College / University</span>
                  <p className="text-sm font-bold text-slate-700 mt-0.5">{profile.college}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <GraduationCap className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Course / Major</span>
                  <p className="text-sm font-bold text-slate-700 mt-0.5">{profile.course}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarRange className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Year / Semester</span>
                  <p className="text-sm font-bold text-slate-700 mt-0.5">{profile.year}</p>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>

      {/* Danger Zone / Logout */}
      <div className="bg-red-50/20 rounded-3xl border border-red-100/50 p-6 max-w-2xl flex items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-slate-800">Ready to sign out?</h4>
          <p className="text-xs text-slate-400 mt-0.5">Securely clear your session from this browser.</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-5 py-3 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-2xl shadow-sm transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

    </div>
  );
}
