"use client"

import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Search, ClipboardList, MapPin, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useState } from 'react';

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
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-32 px-6 max-w-7xl mx-auto">
        <header className="mb-12">
          <h1 className="text-3xl font-bold">Welcome back, {profile?.name || user.email}!</h1>
          <p className="text-muted-foreground">Here's what's happening today.</p>
        </header>

        {role === 'customer' ? <CustomerDashboard /> : <ExpertDashboard />}
      </div>
    </div>
  );
}

function CustomerDashboard() {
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
          <h3 className="text-xl font-bold mb-4">Ongoing Bookings</h3>
          <Card className="glass neumorphic border-none p-8 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-muted-foreground/50" />
            </div>
            <p className="text-muted-foreground">You don't have any active bookings.</p>
          </Card>
        </section>
      </div>

      <div className="space-y-8">
        <Card className="glass neumorphic border-none">
          <CardContent className="p-6">
            <h3 className="font-bold mb-4 uppercase tracking-widest text-xs text-muted-foreground">Saved Addresses</h3>
            <div className="space-y-4">
              <AddressItem icon={MapPin} label="Home" address="123 Lavender Lane, Suite 402" />
              <Button variant="outline" className="w-full glass rounded-xl border-dashed">Add New Address</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ExpertDashboard() {
  const [online, setOnline] = useState(true);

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
                className="rounded-full px-6"
                onClick={() => setOnline(!online)}
              >
                {online ? 'Go Offline' : 'Go Online'}
              </Button>
            </div>
          </CardContent>
        </Card>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold">New Requests</h3>
            <span className="text-xs font-bold text-primary px-2 py-1 glass rounded-full">0 Requests</span>
          </div>
          <Card className="glass neumorphic border-none p-12 text-center">
            <p className="text-muted-foreground">Waiting for new job requests in your area...</p>
          </Card>
        </section>
      </div>

      <div className="space-y-8">
        <Card className="glass neumorphic border-none">
          <CardContent className="p-6">
            <h3 className="font-bold mb-4 uppercase tracking-widest text-xs text-muted-foreground">Performance</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-sm">Response Time</span>
                <span className="font-bold">12m</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Rating</span>
                <div className="flex items-center gap-1">
                   <span className="font-bold">4.8</span>
                   <Search className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AddressItem({ icon: Icon, label, address }: { icon: any, label: string, address: string }) {
  return (
    <div className="flex gap-4 p-4 rounded-xl glass hover:bg-white/60 transition-colors cursor-pointer group">
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform">
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="font-bold text-sm">{label}</div>
        <div className="text-xs text-muted-foreground truncate max-w-[180px]">{address}</div>
      </div>
    </div>
  );
}
