"use client"

import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Search, ClipboardList, MapPin, Loader2, ArrowRight, CheckCircle2, Clock, History } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useUser, useDoc, useFirestore, useMemoFirebase, useCollection } from '@/firebase';
import { doc, updateDoc, serverTimestamp, collection, query, where, limit, orderBy } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui/glass-card';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const userProfileRef = useMemoFirebase(() => user ? doc(db, 'users', user.uid) : null, [db, user]);
  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-32 text-center px-6">
        <GlassCard className="max-w-md mx-auto p-12">
          <h1 className="text-3xl font-black mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-8">Please log in to view your dashboard and manage bookings.</p>
          <Button asChild className="rounded-full px-10 h-14 font-bold bg-premium-gradient">
            <Link href="/login">Go to Login</Link>
          </Button>
        </GlassCard>
      </div>
    );
  }

  const role = profile?.role || 'customer';

  return (
    <div className="min-h-screen pb-24 md:pb-20">
      <Navbar />
      <div className="pt-32 px-6 max-w-7xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-black tracking-tight">Welcome, {profile?.name || user.email}!</h1>
          <p className="text-muted-foreground text-lg font-medium">Your QuickServe {role} control center.</p>
        </header>

        {role === 'customer' ? <CustomerDashboard userId={user.uid} /> : <ExpertDashboard userId={user.uid} />}
      </div>
    </div>
  );
}

function CustomerDashboard({ userId }: { userId: string }) {
  const db = useFirestore();
  // Filtered by customerId to match security rules and ensure the query is authorized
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
        <GlassCard className="p-1 overflow-hidden hover:scale-100">
          <CardContent className="p-10 flex flex-col md:flex-row items-center justify-between bg-premium-gradient rounded-[inherit] text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32" />
            <div className="max-w-md relative z-10">
              <h2 className="text-3xl font-black mb-3">Need help?</h2>
              <p className="text-white/80 mb-8 text-lg">Our AI engine will dispatch the best expert to your door in minutes.</p>
              <Button asChild variant="secondary" className="rounded-full h-14 px-10 font-bold bg-white text-primary hover:bg-white/90 shadow-2xl">
                <Link href="/booking/create"><PlusCircle className="w-5 h-5 mr-2" /> New Request</Link>
              </Button>
            </div>
            <div className="hidden md:block relative z-10">
               <ClipboardList className="w-40 h-40 text-white/20" />
            </div>
          </CardContent>
        </GlassCard>

        <section>
          <h3 className="text-2xl font-black mb-6 flex items-center gap-3">
             <div className="w-2 h-8 bg-primary rounded-full" />
             Active Bookings
          </h3>
          {activeBookings.length > 0 ? (
            <div className="grid gap-6">
              {activeBookings.map(booking => (
                <Link key={booking.id} href={`/booking/${booking.id}`}>
                  <GlassCard className="hover:scale-[1.02] border-none shadow-neumorphic">
                    <CardContent className="p-8 flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center text-primary shadow-neumorphic-sm">
                          <Clock className="w-8 h-8" />
                        </div>
                        <div>
                          <div className="font-black text-xl">{booking.serviceCategory}</div>
                          <div className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-full w-fit mt-1">{booking.status}</div>
                        </div>
                      </div>
                      <ArrowRight className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                    </CardContent>
                  </GlassCard>
                </Link>
              ))}
            </div>
          ) : (
            <GlassCard className="p-20 text-center border-dashed border-2 border-primary/20 bg-transparent shadow-none hover:scale-100">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-6 shadow-neumorphic-sm">
                <Search className="w-10 h-10 text-muted-foreground/50" />
              </div>
              <p className="text-muted-foreground text-lg font-medium">You don't have any active bookings.</p>
              <Button asChild variant="link" className="mt-4 font-bold">
                 <Link href="/booking/create">Create your first request</Link>
              </Button>
            </GlassCard>
          )}
        </section>
      </div>

      <div className="space-y-8">
        <GlassCard className="p-8">
            <h3 className="font-black text-xs uppercase tracking-[0.2em] mb-6 text-muted-foreground">Quick Actions</h3>
            <div className="space-y-4">
               <Button asChild variant="outline" className="w-full glass rounded-[1.5rem] justify-start h-14 px-6 hover:bg-primary hover:text-white transition-all">
                  <Link href="/history"><History className="w-5 h-5 mr-3" /> View History</Link>
               </Button>
               <Button variant="outline" className="w-full glass rounded-[1.5rem] justify-start h-14 px-6 hover:bg-primary hover:text-white transition-all">
                  <MapPin className="w-5 h-5 mr-3" /> Manage Addresses
               </Button>
            </div>
        </GlassCard>
      </div>
    </div>
  );
}

function ExpertDashboard({ userId }: { userId: string }) {
  const db = useFirestore();
  const expertRef = useMemoFirebase(() => userId ? doc(db, 'experts', userId) : null, [db, userId]);
  const { data: expertProfile } = useDoc(expertRef);
  const [online, setOnline] = useState(false);

  useEffect(() => {
    if (expertProfile) {
      setOnline(expertProfile.isAvailable || false);
    }
  }, [expertProfile]);

  const toggleOnline = async () => {
    const newStatus = !online;
    setOnline(newStatus);
    if (expertRef) {
      updateDoc(expertRef, { 
        isAvailable: newStatus,
        updatedAt: serverTimestamp(),
        location: { 
          lat: 40.7128 + (Math.random() - 0.5) * 0.01, 
          lng: -74.0060 + (Math.random() - 0.5) * 0.01 
        }
      });
    }
  };

  // 1. Pending jobs query (allowed by rules: status == pending)
  const pendingJobsQuery = useMemoFirebase(() => 
    query(collection(db, 'bookings'), where('status', '==', 'pending'), limit(10))
  , [db]);
  const { data: jobRequests } = useCollection(pendingJobsQuery);

  // 2. Active jobs for this expert (allowed by rules: expertId == uid)
  const activeJobsQuery = useMemoFirebase(() => {
    if (!userId) return null;
    return query(
      collection(db, 'bookings'), 
      where('expertId', '==', userId), 
      limit(10)
    );
  }, [db, userId]);
  const { data: myActiveJobs } = useCollection(activeJobsQuery);

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2 space-y-12">
        <GlassCard className="p-10 flex flex-col md:flex-row items-center justify-between border-none shadow-neumorphic">
            <div>
              <h2 className="text-3xl font-black mb-2">Ready to work?</h2>
              <p className="text-muted-foreground text-lg font-medium">Toggle your status to start receiving jobs.</p>
            </div>
            <div className="flex flex-col items-center gap-4 mt-6 md:mt-0">
              <span className={cn(
                "px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest border transition-all duration-500",
                online ? "bg-green-500/10 text-green-500 border-green-500/20 shadow-[0_0_20px_rgba(34,197,94,0.3)]" : "bg-muted text-muted-foreground border-border"
              )}>
                {online ? 'Accepting Requests' : 'Currently Offline'}
              </span>
              <Button 
                variant={online ? 'destructive' : 'default'} 
                className={cn("rounded-full h-16 px-12 text-lg font-black transition-all", !online && "bg-premium-gradient shadow-2xl")}
                onClick={toggleOnline}
              >
                {online ? 'Go Offline' : 'Go Online'}
              </Button>
            </div>
        </GlassCard>

        {myActiveJobs && myActiveJobs.length > 0 && (
          <section>
            <h3 className="text-2xl font-black mb-8 px-2">Your Active Assignments</h3>
            <div className="grid gap-6">
              {myActiveJobs.map(job => (
                <Link key={job.id} href={`/booking/${job.id}`}>
                  <GlassCard className="p-8 hover:scale-[1.02]">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-black text-xl">{job.serviceCategory}</div>
                        <div className="text-[10px] font-black uppercase tracking-widest text-primary mt-1">{job.status}</div>
                      </div>
                      <ArrowRight className="w-6 h-6" />
                    </div>
                  </GlassCard>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex items-center justify-between mb-8 px-2">
            <h3 className="text-2xl font-black">Live Opportunities</h3>
            <span className="text-xs font-black text-primary px-4 py-2 glass rounded-full shadow-neumorphic-sm">{jobRequests?.length || 0} NEARBY</span>
          </div>
          {jobRequests && jobRequests.length > 0 ? (
            <div className="grid gap-6">
              {jobRequests.map(job => (
                <GlassCard key={job.id} className="p-0 overflow-hidden shadow-neumorphic">
                  <div className="p-8">
                    <div className="flex justify-between items-start mb-6">
                       <div>
                          <div className="font-black text-2xl">{job.serviceCategory}</div>
                          <div className="text-xs text-muted-foreground font-bold mt-1">Requested {job.createdAt ? new Date(job.createdAt?.seconds * 1000).toLocaleTimeString() : '...'}</div>
                       </div>
                       <div className="text-right glass px-4 py-2 rounded-2xl">
                          <div className="font-black text-2xl text-primary">${job.aiSummary?.estimatedTotal || '150-250'}</div>
                          <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Est. Payout</div>
                       </div>
                    </div>
                    <p className="text-lg font-medium text-muted-foreground line-clamp-2 mb-8 italic">"{job.description}"</p>
                    <div className="flex gap-4">
                       <Button className="flex-1 rounded-[1.5rem] h-14 font-black bg-premium-gradient shadow-lg" onClick={(e) => {
                         e.preventDefault();
                         updateDoc(doc(db, 'bookings', job.id), {
                           expertId: userId,
                           status: 'accepted',
                           updatedAt: serverTimestamp()
                         });
                       }}>Accept Job</Button>
                       <Button variant="ghost" className="rounded-[1.5rem] h-14 px-8 font-bold" asChild>
                         <Link href={`/booking/${job.id}`}>Details</Link>
                       </Button>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          ) : (
            <GlassCard className="p-20 text-center border-dashed border-2 border-primary/20 bg-transparent shadow-none hover:scale-100">
              <p className="text-muted-foreground text-lg font-medium">Waiting for new job requests in your area...</p>
            </GlassCard>
          )}
        </section>
      </div>

      <div className="space-y-8">
        <GlassCard className="p-8">
            <h3 className="font-black text-xs uppercase tracking-[0.2em] mb-8 text-muted-foreground">Stats Dashboard</h3>
            <div className="space-y-8">
              <div className="flex justify-between items-end">
                <span className="text-sm font-bold text-muted-foreground">Response Time</span>
                <span className="font-black text-2xl">{expertProfile?.avgResponseTime || '12m'}</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-sm font-bold text-muted-foreground">Rating</span>
                <div className="flex items-center gap-2">
                   <span className="font-black text-2xl">{expertProfile?.rating || '5.0'}</span>
                   <Search className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                </div>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-sm font-bold text-muted-foreground">Work Volume</span>
                <span className="font-black text-2xl">24 Jobs</span>
              </div>
            </div>
        </GlassCard>
        <Button asChild variant="outline" className="w-full glass rounded-[1.5rem] h-16 font-black shadow-neumorphic">
            <Link href="/history"><History className="w-5 h-5 mr-3" /> History</Link>
        </Button>
      </div>
    </div>
  );
}