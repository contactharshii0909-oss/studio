"use client"

import { Navbar } from '@/components/layout/Navbar';
import { AnalyticsHub } from '@/components/admin/AnalyticsHub';
import { ShieldAlert, Loader2, ArrowLeft } from 'lucide-react';
import { useUser } from '@/firebase';
import { OWNER_EMAILS } from '@/lib/constants';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  const isOwner = user?.email && OWNER_EMAILS.includes(user.email);

  useEffect(() => {
    if (!isUserLoading && !isOwner) {
      router.push('/403');
    }
  }, [user, isUserLoading, isOwner, router]);

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-indigo-50/50">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!isOwner) return null; // Component level guard

  return (
    <div className="min-h-screen pb-20 bg-indigo-50/30 dark:bg-slate-950">
      <Navbar />
      <div className="pt-32 px-6">
        <div className="max-w-7xl mx-auto">
          <header className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6 animate-in slide-in-from-top-4 duration-700">
            <div>
              <div className="flex items-center gap-3 mb-2">
                 <Link href="/dashboard" className="p-2 glass rounded-full hover:bg-white transition-all">
                    <ArrowLeft className="w-4 h-4" />
                 </Link>
                 <h1 className="text-4xl font-black tracking-tight">Admin Console</h1>
              </div>
              <p className="text-muted-foreground font-medium text-lg">System-wide performance monitoring & strategy engine.</p>
            </div>
            <div className="px-6 py-3 glass lavender-premium rounded-full flex items-center gap-3 text-sm font-black border border-indigo-200/50 shadow-neumorphic">
              <ShieldAlert className="w-5 h-5 text-primary animate-pulse" /> 
              <span className="uppercase tracking-[0.2em] text-[10px]">Owner Authenticated</span>
            </div>
          </header>
          
          <AnalyticsHub />
        </div>
      </div>
    </div>
  );
}
