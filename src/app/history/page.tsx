"use client"

import { Navbar } from '@/components/layout/Navbar';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, ArrowRight, CheckCircle2, XCircle, Search, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function BookingHistoryPage() {
  const { user } = useUser();
  const db = useFirestore();

  // Explicitly filtered by customerId to satisfy security rules
  const customerHistoryQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(db, 'bookings'), 
      where('customerId', '==', user.uid), 
      orderBy('createdAt', 'desc'),
      limit(50)
    );
  }, [db, user]);

  const { data: customerHistory, isLoading: isCustomerLoading } = useCollection(customerHistoryQuery);

  // Explicitly filtered by expertId to satisfy security rules
  const expertHistoryQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(db, 'bookings'), 
      where('expertId', '==', user.uid), 
      orderBy('createdAt', 'desc'),
      limit(50)
    );
  }, [db, user]);

  const { data: expertHistory, isLoading: isExpertLoading } = useCollection(expertHistoryQuery);

  // Merge and sort client-side to provide a unified view without triggering list permissions on the whole collection
  const allHistory = [...(customerHistory || []), ...(expertHistory || [])].sort((a, b) => {
    const timeA = a.createdAt?.seconds || 0;
    const timeB = b.createdAt?.seconds || 0;
    return timeB - timeA;
  });

  if (!user) return <div className="min-h-screen pt-32 text-center">Please login to view history.</div>;

  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      <div className="pt-32 px-6 max-w-4xl mx-auto">
        <header className="mb-12">
          <h1 className="text-3xl font-bold">Your History</h1>
          <p className="text-muted-foreground">Manage your past service requests and expert work.</p>
        </header>

        {(isCustomerLoading || isExpertLoading) ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : allHistory.length > 0 ? (
          <div className="space-y-4">
            {allHistory.map((booking) => (
              <Link key={booking.id} href={`/booking/${booking.id}`}>
                <Card className="glass neumorphic border-none hover:scale-[1.01] transition-transform">
                  <CardContent className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center",
                        booking.status === 'completed' ? "bg-green-500/10 text-green-500" : "bg-primary/10 text-primary"
                      )}>
                        {booking.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                      </div>
                      <div>
                        <div className="font-bold text-lg">{booking.serviceCategory}</div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{booking.createdAt ? new Date(booking.createdAt?.seconds * 1000).toLocaleDateString() : '...'}</span>
                          <span>•</span>
                          <span className="uppercase font-bold tracking-widest">{booking.status}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="text-right hidden sm:block">
                          <div className="font-bold text-lg">${booking.aiSummary?.estimatedTotal || '150'}</div>
                          <div className="text-[10px] text-muted-foreground uppercase">Total Amount</div>
                       </div>
                       <ArrowRight className="w-5 h-5 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card className="glass neumorphic border-none p-20 text-center">
            <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">No history found</h3>
            <p className="text-muted-foreground mb-8">You haven't made or accepted any bookings yet.</p>
            <Button asChild className="rounded-full px-8">
              <Link href="/booking/create">Book First Service</Link>
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}