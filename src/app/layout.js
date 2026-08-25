import './globals.css';
import { getSession } from '@/lib/auth.js';
import Navigation from '@/components/Navigation.js';

export const metadata = {
  title: 'MindTrack - Student Wellbeing Platform',
  description: 'Your space to understand, reflect, and reset.',
};

export default async function RootLayout({ children }) {
  const session = await getSession();

  return (
    <html lang="en" className="h-full">
      <body className="h-full antialiased bg-slate-50 text-slate-800">
        {session ? (
          <div className="min-h-full flex flex-col md:flex-row">
            {/* Navigation (Sidebar on desktop, Topbar on mobile) */}
            <Navigation session={session} />
            
            {/* Main Content Area */}
            <main className="flex-1 p-6 md:p-10 overflow-y-auto max-w-6xl mx-auto w-full">
              {children}
            </main>
          </div>
        ) : (
          <div className="min-h-full flex flex-col justify-center">
            {children}
          </div>
        )}
      </body>
    </html>
  );
}
