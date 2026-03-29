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
import { Send, MapPin, ShieldCheck, CheckCircle2, Clock, Loader2, KeyRound, Star, MessageCircle, Mic, PhoneCall, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { GlassCard } from '@/components/ui/glass-card';
import { ChatBubble } from '@/components/ui/chat-bubble';
import { chatWithAI } from '@/ai/flows/ai-chat-flow';

export default function BookingDetailPage() {
  const { id } = useParams();
  const router = useRouter();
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
  const [isAiThinking, setIsAiThinking] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user || !id) return;
    const msg = newMessage;
    setNewMessage('');

    // Save User Message
    await addDoc(collection(db, 'chats', id as string, 'messages'), {
      text: msg,
      senderId: user.uid,
      senderRole: user.uid === booking?.customerId ? 'customer' : 'expert',
      createdAt: serverTimestamp()
    });

    // If customer, trigger AI interaction
    if (user.uid === booking?.customerId) {
      triggerAiAgent(msg);
    }
  };

  const triggerAiAgent = async (userText: string) => {
    setIsAiThinking(true);
    try {
      const history = messages?.map(m => ({
        role: m.senderRole === 'customer' ? 'user' : 'assistant',
        content: m.text
      })) || [];

      const { reply, extractedDetails } = await chatWithAI({
        messages: [...history.slice(-5), { role: 'user', content: userText }]
      });

      await addDoc(collection(db, 'chats', id as string, 'messages'), {
        text: reply,
        senderId: 'ai-agent',
        senderRole: 'ai',
        createdAt: serverTimestamp()
      });

      // Update booking with extracted details if any
      if (extractedDetails && Object.keys(extractedDetails).length > 0 && bookingRef) {
        updateDoc(bookingRef, {
          aiExtractedDetails: extractedDetails,
          updatedAt: serverTimestamp()
        });
      }
    } catch (err) {
      console.error("AI Error:", err);
    } finally {
      setIsAiThinking(false);
    }
  };

  const handleUpdateStatus = async (status: string) => {
    if (!bookingRef) return;
    await updateDoc(bookingRef, { status, updatedAt: serverTimestamp() });
    toast({ title: `Status updated to ${status}` });
  };

  const verifyOtp = async (targetStatus: 'started' | 'completed') => {
    if (otpInput === booking?.otp) {
      setIsVerifying(true);
      if (bookingRef) {
        await updateDoc(bookingRef, { status: targetStatus, updatedAt: serverTimestamp() });
        toast({ title: targetStatus === 'started' ? "Service Started" : "Job Completed Successfully" });
        setOtpInput('');
      }
      setIsVerifying(false);
    } else {
      toast({ title: "Invalid OTP", variant: "destructive" });
    }
  };

  if (isBookingLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;
  if (!booking) return <div className="min-h-screen pt-32 text-center text-xl font-black">Booking not found.</div>;

  const isExpert = user?.uid === booking.expertId;
  const isCustomer = user?.uid === booking.customerId;

  return (
    <div className="min-h-screen pb-24 md:pb-20">
      <Navbar />
      <div className="pt-32 px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-8 h-[calc(100vh-140px)]">
        
        {/* Left Column: Job Status & Details */}
        <div className="md:col-span-1 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
          <GlassCard className="border-none shadow-2xl">
            <CardHeader className="p-0 mb-6">
              <div className="flex justify-between items-center">
                <Badge variant="secondary" className={cn(
                  "px-4 py-1 rounded-full font-black text-[10px] uppercase tracking-widest",
                  booking.status === 'completed' ? "bg-green-500/20 text-green-500" : "bg-primary/20 text-primary"
                )}>
                  {booking.status}
                </Badge>
                {isCustomer && booking.status !== 'completed' && (
                  <div className="flex items-center gap-2 glass px-3 py-1 rounded-full text-[10px] font-black shadow-neumorphic-sm">
                    <KeyRound className="w-3 h-3" /> OTP: <span className="text-primary">{booking.otp}</span>
                  </div>
                )}
              </div>
              <CardTitle className="text-3xl font-black mt-4">{booking.serviceCategory}</CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                <Clock className="w-4 h-4" /> Booked {booking.createdAt ? new Date(booking.createdAt?.seconds * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '...'}
              </div>
              <div className="p-6 glass rounded-[2rem] bg-primary/5 neumorphic-inset">
                <p className="text-lg font-medium italic text-foreground/80 leading-relaxed">"{booking.description}"</p>
              </div>

              {/* Action Area */}
              <div className="pt-6 border-t border-white/10 space-y-6">
                {isExpert && booking.status === 'accepted' && (
                  <Button className="w-full h-16 rounded-[1.5rem] font-black bg-premium-gradient shadow-2xl hover:scale-105 transition-all" onClick={() => handleUpdateStatus('enroute')}>Start En-Route</Button>
                )}
                
                {isExpert && (booking.status === 'enroute' || booking.status === 'started') && (
                  <div className="space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-center opacity-50">Mutual OTP Verification</p>
                    <div className="flex gap-2">
                      <Input placeholder="Enter OTP" value={otpInput} onChange={(e) => setOtpInput(e.target.value)} className="glass h-14 rounded-2xl text-center text-xl font-bold tracking-[0.5em] focus:ring-primary/30" />
                      <Button onClick={() => verifyOtp(booking.status === 'enroute' ? 'started' : 'completed')} disabled={isVerifying} className="h-14 px-8 rounded-2xl bg-premium-gradient shadow-lg font-black active:scale-95">Verify</Button>
                    </div>
                  </div>
                )}

                {booking.status === 'completed' && (
                  <div className="text-center p-8 bg-green-500/10 rounded-[2rem] border border-green-500/20 shadow-inner">
                    <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <div className="font-black text-2xl mb-1">Job Complete</div>
                    <p className="text-sm font-medium text-green-700/60">Invoice sent via neural mail.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </GlassCard>

          <GlassCard className="p-8 shadow-xl">
            <h3 className="font-black text-xs uppercase tracking-[0.2em] mb-6 opacity-50">Live Pulse</h3>
            <div className="h-48 bg-muted/30 rounded-[2rem] flex flex-col items-center justify-center relative overflow-hidden shadow-neumorphic-sm">
                <div className="absolute inset-0 shimmer opacity-20" />
                {booking.status === 'enroute' || booking.status === 'started' ? (
                  <>
                    <MapPin className="w-10 h-10 text-primary animate-bounce relative z-10" />
                    <span className="text-[10px] font-black uppercase tracking-widest mt-4 relative z-10">Neural Tracker Active</span>
                  </>
                ) : (
                  <span className="text-xs font-bold text-center px-10 opacity-30">Tracking will activate when expert begins journey.</span>
                )}
            </div>
          </GlassCard>
        </div>

        {/* Right Column: Chat Interface */}
        <div className="md:col-span-2 h-full">
          <GlassCard className="h-full flex flex-col p-0 shadow-2xl border-none">
            <CardHeader className="p-8 border-b border-white/10 flex flex-row items-center justify-between bg-white/5 dark:bg-black/5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-premium-gradient flex items-center justify-center text-white shadow-xl">
                    <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                    <CardTitle className="text-xl font-black uppercase tracking-widest">Secure Room</CardTitle>
                    <div className="text-[10px] font-bold text-green-500 flex items-center gap-1">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> Neural Guard Active
                    </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                 <Button variant="ghost" size="icon" className="rounded-full glass hover:bg-primary/20 transition-colors"><PhoneCall className="w-4 h-4" /></Button>
                 {isAiThinking && <Sparkles className="w-5 h-5 text-primary animate-pulse" />}
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-0 overflow-hidden relative">
              <ScrollArea className="flex-1 p-8">
                <div className="space-y-4">
                  {messages?.sort((a,b) => a.createdAt?.seconds - b.createdAt?.seconds).map((msg: any) => (
                    <ChatBubble 
                        key={msg.id}
                        text={msg.text}
                        senderRole={msg.senderRole}
                        isMe={msg.senderId === user?.uid}
                        timestamp={msg.createdAt ? new Date(msg.createdAt.seconds * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Sending...'}
                    />
                  ))}
                  <div ref={scrollRef} />
                  {(!messages || messages.length === 0) && (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20 opacity-20">
                       <MessageCircle className="w-24 h-24 mb-6" />
                       <p className="text-xl font-black uppercase tracking-widest">Private Session</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
              
              <div className="p-8 glass dark:bg-black/20 border-t border-white/10 flex gap-4">
                <div className="relative flex-1">
                    <Input 
                      placeholder="Type a neural message..." 
                      className="h-16 rounded-[2rem] glass border-none neumorphic-inset px-8 text-lg pr-16 shadow-inner focus:ring-primary/20"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      disabled={booking.status === 'completed' || isAiThinking}
                    />
                    <button className="absolute right-4 top-1/2 -translate-y-1/2 text-primary hover:scale-110 active:scale-90 transition-all">
                        <Mic className="w-6 h-6" />
                    </button>
                </div>
                <Button size="icon" className="w-16 h-16 rounded-full shrink-0 bg-premium-gradient shadow-xl hover:rotate-12 transition-transform active:scale-95" onClick={handleSendMessage} disabled={booking.status === 'completed' || isAiThinking}>
                  {isAiThinking ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6" />}
                </Button>
              </div>
            </CardContent>
          </GlassCard>
        </div>

      </div>
    </div>
  );
}
