"use client"

import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Search, ClipboardList, MapPin, Loader2, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useUser, useDoc, useFirestore, useMemoFirebase, useCollection } from '@/firebase';
import { doc, updateDoc, serverTimestamp, collection, query, where, limit } from 'firebase/firestore';
import { useState, useEffect } from 'react';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const userProfileRef = useMemoFirebase(() => user ? doc(db, 'users', user.uid) : null, [db, user]);
  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-32 text-center px-6">
        <Card className="max-w-md mx-auto glass neumorphic border-none p-8">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">Please log in to view your dashboard and manage bookings.</p>
          <Button asChild className="rounded-full px-8">
            <Link href="/login">Go to Login</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const role = profile?.role || 'customer';

  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      <div className="pt-32 px-6 max-w-7xl mx-auto">
        <header className="mb-12">
          <h1 className="text-3xl font-bold">Welcome back, {profile?.name || user.email}!</h1>
          <p className="text-muted-foreground">Here's what's happening with your QuickServe account.</p>
        </header>

        {role === 'customer' ? <CustomerDashboard userId={user.uid} /> : <ExpertDashboard userId={user.uid} />}
      </div>
    </div>
  );
}

function CustomerDashboard({ userId }: { userId: string }) {
  const db = useFirestore();
  const bookingsQuery = useMemoFirebase(() => 
    query(collection(db, 'bookings'), where('customerId', '==', userId), where('status', '!=', 'completed'), limit(5))
  , [db, userId]);
  const { data: activeBookings } = useCollection(bookingsQuery);

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2 space-y-8">
        <Card className="glass neumorphic border-none p-1">
          <CardContent className="p-8 flex items-center justify-between bg-gradient-to-br from-primary to-secondary rounded-[inherit] text-white">
            <div className="max-w-md">
              <h2 className="text-2xl font-bold mb-2">Need an expert?</h2>
              <p className="text-white/80 mb-6">Our AI will find the best professional for your needs in seconds.</p>
              <Button asChild variant="secondary" className="rounded-full px-8 bg-white text-primary hover:bg-white/90">
                <Link href="/booking/create"><PlusCircle className="w-4 h-4 mr-2" /> New Request</Link>
              </Button>
            </div>
            <div className="hidden md:block">
               <ClipboardList className="w-32 h-32 text-white/20" />
            </div>
          </CardContent>
        </Card>

        <section>
          <h3 className="text-xl font-bold mb-4">Active Bookings</h3>
          {activeBookings && activeBookings.length > 0 ? (
            <div className="grid gap-4">
              {activeBookings.map(booking => (
                <Link key={booking.id} href={`/booking/${booking.id}`}>
                  <Card className="glass neumorphic border-none hover:scale-[1.01] transition-transform">
                    <CardContent className="p-6 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          <Clock className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="font-bold">{booking.serviceCategory}</div>
                          <div className="text-xs text-muted-foreground uppercase">{booking.status}</div>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-muted-foreground" />
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card className="glass neumorphic border-none p-8 text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-muted-foreground/50" />
              </div>
              <p className="text-muted-foreground">You don't have any active bookings.</p>
            </Card>
          )}
        </section>
      </div>

      <div className="space-y-8">
        <Card className="glass neumorphic border-none">
          <CardContent className="p-6">
            <h3 className="font-bold mb-4 uppercase tracking-widest text-xs text-muted-foreground">Quick Actions</h3>
            <div className="space-y-4">
               <Button asChild variant="outline" className="w-full glass rounded-xl justify-start h-12">
                  <Link href="/history"><Clock className="w-4 h-4 mr-2" /> View History</Link>
               </Button>
               <Button variant="outline" className="w-full glass rounded-xl justify-start h-12">
                  <MapPin className="w-4 h-4 mr-2" /> Manage Addresses
               </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ExpertDashboard({ userId }: { userId: string }) {
  const db = useFirestore();
  const expertRef = useMemoFirebase(() => doc(db, 'experts', userId), [db, userId]);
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
        // Simulating live location update on toggle
        location: { 
          lat: 40.7128 + (Math.random() - 0.5) * 0.01, 
          lng: -74.0060 + (Math.random() - 0.5) * 0.01 
        }
      });
    }
  };

  const pendingBookingsQuery = useMemoFirebase(() => 
    query(collection(db, 'bookings'), where('status', '==', 'pending'), limit(10))
  , [db]);
  const { data: jobRequests } = useCollection(pendingBookingsQuery);

  const activeJobsQuery = useMemoFirebase(() => 
    query(collection(db, 'bookings'), where('expertId', '==', userId), where('status', 'in', ['accepted', 'enroute', 'started']), limit(5))
  , [db, userId]);
  const { data: activeJobs } = useCollection(activeJobsQuery);

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2 space-y-8">
        <Card className="glass neumorphic border-none">
          <CardContent className="p-8 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Accepting Jobs</h2>
              <p className="text-muted-foreground">Toggle your availability to start receiving job requests.</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={cn(
                "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest border",
                online ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-muted text-muted-foreground border-border"
              )}>
                {online ? 'Online' : 'Offline'}
              </span>
              <Button 
                variant={online ? 'destructive' : 'default'} 
                className="rounded-full px-6 h-12"
                onClick={toggleOnline}
              >
                {online ? 'Go Offline' : 'Go Online'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {activeJobs && activeJobs.length > 0 && (
           <section>
              <h3 className="text-xl font-bold mb-4">Your Active Jobs</h3>
              <div className="grid gap-4">
                {activeJobs.map(job => (
                  <Link key={job.id} href={`/booking/${job.id}`}>
                    <Card className="glass neumorphic border-none hover:border-primary/50 transition-colors">
                      <CardContent className="p-6 flex items-center justify-between">
                         <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary">
                               <MapPin className="w-5 h-5" />
                            </div>
                            <div>
                               <div className="font-bold">{job.serviceCategory}</div>
                               <div className="text-xs text-muted-foreground uppercase">{job.status}</div>
                            </div>
                         </div>
                         <Button size="sm" className="rounded-full">Manage Job</Button>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
           </section>
        )}

        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold">New Requests Near You</h3>
            <span className="text-xs font-bold text-primary px-2 py-1 glass rounded-full">{jobRequests?.length || 0} Requests</span>
          </div>
          {jobRequests && jobRequests.length > 0 ? (
            <div className="grid gap-4">
              {jobRequests.map(job => (
                <Card key={job.id} className="glass neumorphic border-none overflow-hidden">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                       <div>
                          <div className="font-bold text-lg">{job.serviceCategory}</div>
                          <div className="text-xs text-muted-foreground">Posted {new Date(job.createdAt?.seconds * 1000).toLocaleTimeString()}</div>
                       </div>
                       <div className="text-right">
                          <div className="font-bold text-primary">${job.aiSummary?.estimatedTotal || '150-250'}</div>
                          <div className="text-[10px] text-muted-foreground uppercase">Estimated Pay</div>
                       </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-6">"{job.description}"</p>
                    <div className="flex gap-2">
                       <Button className="flex-1 rounded-full" onClick={() => {
                         updateDoc(doc(db, 'bookings', job.id), {
                           expertId: userId,
                           status: 'accepted',
                           updatedAt: serverTimestamp()
                         });
                       }}>Accept Job</Button>
                       <Button variant="ghost" className="rounded-full">Decline</Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="glass neumorphic border-none p-12 text-center">
              <p className="text-muted-foreground">Waiting for new job requests in your area...</p>
            </Card>
          )}
        </section>
      </div>

      <div className="space-y-8">
        <Card className="glass neumorphic border-none">
          <CardContent className="p-6">
            <h3 className="font-bold mb-4 uppercase tracking-widest text-xs text-muted-foreground">Expert Performance</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-sm">Response Time</span>
                <span className="font-bold">{expertProfile?.avgResponseTime || '12m'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Rating</span>
                <div className="flex items-center gap-1">
                   <span className="font-bold">{expertProfile?.rating || '5.0'}</span>
                   <Search className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Jobs Completed</span>
                <span className="font-bold">24</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button asChild variant="outline" className="w-full glass rounded-xl h-12">
            <Link href="/history"><History className="w-4 h-4 mr-2" /> View Work History</Link>
        </Button>
      </div>
    </div>
  );
}

function History({ className }: { className?: string }) {
  return <Clock className={className} />
}
