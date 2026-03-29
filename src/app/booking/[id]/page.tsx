"use client"

import { useParams, useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { useDoc, useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, addDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useState, useRef, useEffect } from 'react';
import { Send, ShieldCheck, CheckCircle2, Clock, Loader2, KeyRound, MessageCircle, Mic, PhoneCall, Sparkles, Navigation, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { GlassCard } from '@/components/ui/glass-card';
import { ChatBubble } from '@/components/ui/chat-bubble';
import dynamic from 'next/dynamic';
import { JOB_STATUS } from '@/lib/constants';
import { Label } from '@/components/ui/label';

const LiveTrackingMap = dynamic(() => import('@/components/booking/LiveTrackingMap'), { 
  ssr: false,
  loading: () => <div className="h-full w-full bg-muted animate-pulse rounded-3xl" />
});

const STATUS_STEPS = [
  { id: JOB_STATUS.ACCEPTED, label: 'Accepted', icon: CheckCircle2 },
  { id: JOB_STATUS.EN_ROUTE, label: 'En Route', icon: Navigation },
  { id: JOB_STATUS.ARRIVED, label: 'Arrived', icon: MapPin },
  { id: JOB_STATUS.STARTED, label: 'Started', icon: Clock },
  { id: JOB_STATUS.COMPLETED, label: 'Completed', icon: ShieldCheck },
];

export default function BookingDetailPage() {
  const [mounted, setMounted] = useState(false);
  const { id } = useParams();
  const { user } = useUser();
  const db = useFirestore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const bookingRef = useMemoFirebase(() => id ? doc(db, 'bookings', id as string) : null, [db, id]);
  const { data: booking, isLoading: isBookingLoading } = useDoc(bookingRef);

  const messagesQuery = useMemoFirebase(() => id ? collection(db, 'chats', id as string, 'messages') : null, [db, id]);
  const { data: messages } = useCollection(messagesQuery);

  const [newMessage, setNewMessage] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!mounted || isBookingLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;
  }

  if (!booking) return <div className="min-h-screen pt-32 text-center text-xl font-black">Booking not found.</div>;

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user || !id) return;
    const msg = newMessage;
    setNewMessage('');

    addDoc(collection(db, 'chats', id as string, 'messages'), {
      text: msg,
      senderId: user.uid,
      senderRole: user.uid === booking?.customerId ? 'customer' : 'expert',
      createdAt: serverTimestamp()
    });
  };

  const handleUpdateStatus = async (status: string) => {
    if (!bookingRef) return;
    updateDoc(bookingRef, { status, updatedAt: serverTimestamp() });
    toast({ title: `Status: ${status.toUpperCase()}` });
  };

  const verifyOtp = async () => {
    if (otpInput === booking?.otp) {
      setIsVerifying(true);
      if (bookingRef) {
        const nextStatus = booking.status === JOB_STATUS.ARRIVED ? JOB_STATUS.STARTED : JOB_STATUS.COMPLETED;
        updateDoc(bookingRef, { status: nextStatus, updatedAt: serverTimestamp() });
        toast({ title: "OTP Verified" });
        setOtpInput('');
      }
      setIsVerifying(false);
    } else {
      toast({ title: "Invalid OTP", variant: "destructive" });
    }
  };

  const isExpert = user?.uid === booking.expertId;
  const isCustomer = user?.uid === booking.customerId;
  const currentStepIndex = STATUS_STEPS.findIndex(s => s.id === booking.status);

  return (
    <div className="min-h-screen pb-24 md:pb-20">
      <Navbar />
      <div className="pt-32 px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
        
        {/* Left: Job Pulse */}
        <div className="md:col-span-1 space-y-6">
          <GlassCard className="border-none shadow-2xl">
            <CardHeader className="p-0 mb-6">
              <div className="flex justify-between items-center">
                <Badge className="bg-primary/20 text-primary uppercase text-[10px] font-black">{booking.status}</Badge>
                {isCustomer && <div className="flex items-center gap-2 glass px-3 py-1 rounded-full text-[10px] font-black">OTP: {booking.otp}</div>}
              </div>
              <CardTitle className="text-2xl font-black mt-4">{booking.serviceCategory}</CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-8">
              {/* Stepper */}
              <div className="space-y-4">
                {STATUS_STEPS.map((step, idx) => (
                  <div key={step.id} className={cn(
                    "flex items-center gap-4 transition-all",
                    idx <= currentStepIndex ? "opacity-100" : "opacity-30"
                  )}>
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center transition-all",
                      idx <= currentStepIndex ? "bg-primary text-white" : "bg-muted"
                    )}>
                      <step.icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-black uppercase tracking-widest">{step.label}</span>
                  </div>
                ))}
              </div>

              {/* Expert Controls */}
              {isExpert && (
                <div className="space-y-4 pt-6 border-t">
                  {booking.status === JOB_STATUS.ACCEPTED && <Button className="w-full rounded-xl" onClick={() => handleUpdateStatus(JOB_STATUS.EN_ROUTE)}>Start Trip</Button>}
                  {booking.status === JOB_STATUS.EN_ROUTE && <Button className="w-full rounded-xl" onClick={() => handleUpdateStatus(JOB_STATUS.ARRIVED)}>Mark Arrived</Button>}
                  
                  {(booking.status === JOB_STATUS.ARRIVED || booking.status === JOB_STATUS.STARTED) && (
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black">CUSTOMER OTP</Label>
                       <div className="flex gap-2">
                         <Input value={otpInput} onChange={e => setOtpInput(e.target.value)} placeholder="0000" className="text-center font-bold" />
                         <Button onClick={verifyOtp} disabled={isVerifying}>Verify</Button>
                       </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </GlassCard>

          <div className="h-64">
            <LiveTrackingMap bookingId={id as string} />
          </div>
        </div>

        {/* Right: Neural Chat */}
        <div className="md:col-span-2 h-[calc(100vh-140px)]">
          <GlassCard className="h-full flex flex-col p-0 shadow-2xl">
            <CardHeader className="p-8 border-b">
                <CardTitle className="text-xl font-black uppercase tracking-widest flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-primary" /> Private Neural Channel
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
              <ScrollArea className="flex-1 p-8">
                <div className="space-y-4">
                  {messages?.sort((a,b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0)).map((msg: any) => (
                    <ChatBubble 
                        key={msg.id}
                        text={msg.text}
                        senderRole={msg.senderRole}
                        isMe={msg.senderId === user?.uid}
                        timestamp={msg.createdAt ? new Date(msg.createdAt.seconds * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '...'}
                    />
                  ))}
                  <div ref={scrollRef} />
                </div>
              </ScrollArea>
              
              <div className="p-8 glass border-t flex gap-4">
                <Input 
                  placeholder="Neural message..." 
                  className="h-14 rounded-2xl glass"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <Button size="icon" className="h-14 w-14 rounded-full bg-premium-gradient shadow-xl" onClick={handleSendMessage}>
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </CardContent>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}