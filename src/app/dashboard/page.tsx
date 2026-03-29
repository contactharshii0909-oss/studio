"use client"

import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Search, ClipboardList, MapPin, Loader2, ArrowRight, CheckCircle2, Clock, History, SlidersHorizontal, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useUser, useDoc, useFirestore, useMemoFirebase, useCollection } from '@/firebase';
import { doc, updateDoc, serverTimestamp, collection, query, where, limit, orderBy } from 'firebase/firestore';
import { useState, useEffect, useMemo } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const userProfileRef = useMemoFirebase(() => user ? doc(db, 'users', user.uid) : null, [db, user]);
  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isUserLoading || isProfileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return <div className="min-h-screen pt-32 text-center">Please log in.</div>;

  const role = profile?.role || 'customer';

  return (
    <div className="min-h-screen pb-24 md:pb-20">
      <Navbar />
      <div className="pt-32 px-6 max-w-7xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-black tracking-tight">Welcome, {profile?.name || user.email}!</h1>
          <p className="text-muted-foreground text-lg font-medium">Your QuickServe {role} center.</p>
        </header>

        {role === 'customer' ? <CustomerDashboard userId={user.uid} /> : <ExpertDashboard userId={user.uid} />}
      </div>
    </div>
  );
}

function CustomerDashboard({ userId }: { userId: string }) {
  const db = useFirestore();
  const bookingsQuery = useMemoFirebase(() => {
    if (!userId) return null;
    return query(
      collection(db, 'bookings'), 
      where('customerId', '==', userId), 
      orderBy('createdAt', 'desc'),
      limit(10)
    );
  }, [db, userId]);
  const { data: allBookings } = useCollection(bookingsQuery);

  const activeBookings = allBookings?.filter(b => b.status !== 'completed' && b.status !== 'cancelled') || [];

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2 space-y-12">
        <GlassCard className="p-10 bg-premium-gradient text-white overflow-hidden relative border-none">
            <h2 className="text-3xl font-black mb-3">Need help?</h2>
            <p className="text-white/80 mb-8 text-lg">AI will dispatch the best expert to your door in seconds.</p>
            <Button asChild variant="secondary" className="rounded-full h-14 px-10 font-bold bg-white text-primary">
              <Link href="/booking/create"><PlusCircle className="w-5 h-5 mr-2" /> New Request</Link>
            </Button>
        </GlassCard>

        <section>
          <h3 className="text-2xl font-black mb-6 flex items-center gap-3">
             <div className="w-2 h-8 bg-primary rounded-full" />
             Active Bookings
          </h3>
          <div className="grid gap-6">
            {activeBookings.map(booking => (
              <Link key={booking.id} href={`/booking/${booking.id}`}>
                <GlassCard className="p-8 hover:scale-[1.02]">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-black text-xl">{booking.serviceCategory}</div>
                      <div className="text-[10px] font-black uppercase text-primary mt-1">{booking.status}</div>
                    </div>
                    <ArrowRight className="w-6 h-6" />
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <div className="space-y-8">
        <GlassCard className="p-8">
            <h3 className="font-black text-xs uppercase tracking-[0.2em] mb-6 text-muted-foreground">Quick Actions</h3>
            <Button asChild variant="outline" className="w-full h-14 rounded-xl justify-start">
               <Link href="/history"><History className="w-5 h-5 mr-3" /> History</Link>
            </Button>
        </GlassCard>
      </div>
    </div>
  );
}

function ExpertDashboard({ userId }: { userId: string }) {
  const db = useFirestore();
  const expertRef = useMemoFirebase(() => userId ? doc(db, 'experts', userId) : null, [db, userId]);
  const { data: expertProfile } = useDoc(expertRef);
  const [sortBy, setSortBy] = useState<'urgency' | 'newest'>('newest');

  const pendingJobsQuery = useMemoFirebase(() => 
    query(collection(db, 'bookings'), where('status', '==', 'pending'), limit(20))
  , [db]);
  const { data: jobRequests } = useCollection(pendingJobsQuery);

  const sortedJobs = useMemo(() => {
    if (!jobRequests) return [];
    let jobs = [...jobRequests];
    if (sortBy === 'urgency') {
       jobs.sort((a, b) => (a.urgency === 'urgent' ? -1 : 1));
    }
    return jobs;
  }, [jobRequests, sortBy]);

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2 space-y-12">
        <GlassCard className="p-10 flex flex-col md:flex-row items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                 <h2 className="text-3xl font-black">Expert Status</h2>
                 {expertProfile?.isVerified && <ShieldCheck className="w-6 h-6 text-green-500" />}
              </div>
              <p className="text-muted-foreground text-lg">Toggle availability to start earning.</p>
            </div>
            <Button 
              className={cn("rounded-full h-16 px-12 text-lg font-black", expertProfile?.isAvailable ? "bg-destructive" : "bg-premium-gradient")}
              onClick={() => updateDoc(expertRef!, { isAvailable: !expertProfile?.isAvailable })}
            >
              {expertProfile?.isAvailable ? 'Go Offline' : 'Go Online'}
            </Button>
        </GlassCard>

        <section>
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-black">Opportunities</h3>
            <div className="flex gap-2">
               <Button variant="ghost" size="sm" onClick={() => setSortBy('newest')} className={cn(sortBy === 'newest' && "bg-primary/10 text-primary")}>Newest</Button>
               <Button variant="ghost" size="sm" onClick={() => setSortBy('urgency')} className={cn(sortBy === 'urgency' && "bg-primary/10 text-primary")}>Urgency</Button>
            </div>
          </div>
          <div className="grid gap-6">
            {sortedJobs.map(job => (
              <GlassCard key={job.id} className="p-8">
                <div className="flex justify-between items-start mb-4">
                   <div>
                      <div className="flex items-center gap-2">
                         <div className="font-black text-2xl">{job.serviceCategory}</div>
                         {job.urgency === 'urgent' && <Badge variant="destructive" className="animate-pulse">URGENT</Badge>}
                      </div>
                      <div className="text-xs opacity-50 font-bold mt-1">{job.location}</div>
                   </div>
                   <div className="text-right">
                      <div className="font-black text-xl text-primary">$150-250</div>
                   </div>
                </div>
                <p className="text-sm italic opacity-70 mb-6">{job.aiAnalysis?.professionalSummary || job.description}</p>
                <div className="flex gap-4">
                   <Button className="flex-1 bg-premium-gradient rounded-xl" onClick={() => updateDoc(doc(db, 'bookings', job.id), {
                     expertId: userId,
                     status: 'accepted',
                     updatedAt: serverTimestamp()
                   })}>Accept Job</Button>
                   <Button variant="ghost" className="rounded-xl" asChild><Link href={`/booking/${job.id}`}>View Details</Link></Button>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      </div>

      <div className="space-y-8">
        <GlassCard className="p-8">
            <h3 className="font-black text-xs uppercase tracking-[0.2em] mb-8 text-muted-foreground">Expert Stats</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <span className="text-xs font-bold opacity-50">Rating</span>
                <span className="font-black text-xl">{expertProfile?.rating || '5.0'} ⭐</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-xs font-bold opacity-50">Response Time</span>
                <span className="font-black text-xl">{expertProfile?.avgResponseTime || '15'}m</span>
              </div>
            </div>
        </GlassCard>
      </div>
    </div>
  );
}