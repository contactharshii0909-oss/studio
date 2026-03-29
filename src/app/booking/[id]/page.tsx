"use client"

import { useParams, useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { useDoc, useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, addDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { Send, MapPin, ShieldCheck, CheckCircle2, Clock, Loader2, KeyRound, Star, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function BookingDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const bookingRef = useMemoFirebase(() => id ? doc(db, 'bookings', id as string) : null, [db, id]);
  const { data: booking, isLoading: isBookingLoading } = useDoc(bookingRef);

  const messagesQuery = useMemoFirebase(() => id ? collection(db, 'chats', id as string, 'messages') : null, [db, id]);
  const { data: messages } = useCollection(messagesQuery);

  const [newMessage, setNewMessage] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user || !id) return;
    const msg = newMessage;
    setNewMessage('');
    await addDoc(collection(db, 'chats', id as string, 'messages'), {
      text: msg,
      senderId: user.uid,
      senderRole: user.uid === booking?.customerId ? 'customer' : 'expert',
      createdAt: serverTimestamp()
    });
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

  if (isBookingLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  if (!booking) return <div className="min-h-screen pt-32 text-center">Booking not found.</div>;

  const isExpert = user?.uid === booking.expertId;
  const isCustomer = user?.uid === booking.customerId;

  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      <div className="pt-32 px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
        
        {/* Left Column: Job Status & Details */}
        <div className="md:col-span-1 space-y-6">
          <Card className="glass neumorphic border-none">
            <CardHeader>
              <div className="flex justify-between items-center">
                <Badge variant="secondary" className={cn(
                  "bg-primary/10 text-primary",
                  booking.status === 'completed' && "bg-green-500/10 text-green-500",
                  booking.status === 'enroute' && "bg-blue-500/10 text-blue-500"
                )}>
                  {booking.status.toUpperCase()}
                </Badge>
                {isCustomer && booking.status !== 'completed' && (
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <KeyRound className="w-3 h-3" /> OTP: <span className="font-bold text-foreground">{booking.otp}</span>
                  </div>
                )}
              </div>
              <CardTitle className="text-xl mt-4">{booking.serviceCategory}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" /> Created {new Date(booking.createdAt?.seconds * 1000).toLocaleTimeString()}
              </div>
              <div className="p-4 glass rounded-xl bg-primary/5">
                <p className="text-sm italic">"{booking.description}"</p>
              </div>

              {/* Expert Actions */}
              <div className="pt-4 border-t space-y-4">
                {isExpert && booking.status === 'accepted' && (
                  <Button className="w-full rounded-full" onClick={() => handleUpdateStatus('enroute')}>Start En-Route</Button>
                )}
                
                {isExpert && booking.status === 'enroute' && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase text-muted-foreground">Arrived? Enter Customer OTP</p>
                    <div className="flex gap-2">
                      <Input placeholder="Enter OTP" value={otpInput} onChange={(e) => setOtpInput(e.target.value)} className="glass" />
                      <Button onClick={() => verifyOtp('started')} disabled={isVerifying}>Verify</Button>
                    </div>
                  </div>
                )}

                {isExpert && booking.status === 'started' && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase text-muted-foreground">Job Finished? Enter OTP again</p>
                    <div className="flex gap-2">
                      <Input placeholder="Enter OTP" value={otpInput} onChange={(e) => setOtpInput(e.target.value)} className="glass" />
                      <Button onClick={() => verifyOtp('completed')} disabled={isVerifying} className="bg-green-500 hover:bg-green-600">Finish</Button>
                    </div>
                  </div>
                )}

                {booking.status === 'completed' && (
                  <div className="text-center p-4 bg-green-500/10 rounded-xl">
                    <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-2" />
                    <div className="font-bold text-green-700">Job Completed</div>
                    <div className="text-xs text-green-600">A digital invoice has been sent to the customer.</div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="glass neumorphic border-none">
            <CardContent className="p-6">
              <h3 className="font-bold text-sm uppercase tracking-widest mb-4">Location Tracking</h3>
              <div className="h-48 bg-muted rounded-2xl flex items-center justify-center text-muted-foreground relative overflow-hidden">
                {booking.status === 'enroute' || booking.status === 'started' ? (
                  <>
                    <MapPin className="w-8 h-8 text-primary animate-bounce" />
                    <span className="text-xs absolute bottom-4">Expert is on-site / en route</span>
                  </>
                ) : (
                  <span className="text-xs text-center px-4">Tracking will be active when the expert is en route.</span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Chat Interface */}
        <div className="md:col-span-2">
          <Card className="glass neumorphic border-none h-[600px] flex flex-col">
            <CardHeader className="border-b border-white/10 flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-green-500" /> 
                Secure Job Chat
              </CardTitle>
              {booking.status === 'completed' && (
                 <Button variant="outline" size="sm" className="rounded-full glass h-8 text-xs">
                    <Star className="w-3 h-3 mr-1" /> Rate Experience
                 </Button>
              )}
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-0">
              <ScrollArea className="flex-1 p-6">
                <div className="space-y-4">
                  {messages?.sort((a,b) => a.createdAt?.seconds - b.createdAt?.seconds).map((msg: any) => (
                    <div key={msg.id} className={cn(
                      "flex flex-col max-w-[80%]",
                      msg.senderId === user?.uid ? "ml-auto items-end" : "mr-auto items-start"
                    )}>
                      <div className={cn(
                        "px-4 py-2 rounded-2xl text-sm",
                        msg.senderId === user?.uid 
                          ? "bg-primary text-white rounded-tr-none" 
                          : "glass text-foreground rounded-tl-none"
                      )}>
                        {msg.text}
                      </div>
                      <span className="text-[10px] text-muted-foreground mt-1">
                        {msg.senderRole === 'expert' ? 'Expert' : 'Customer'} • {msg.createdAt ? new Date(msg.createdAt.seconds * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Sending...'}
                      </span>
                    </div>
                  ))}
                  {(!messages || messages.length === 0) && (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
                       <MessageCircle className="w-12 h-12 mb-2 opacity-20" />
                       <p className="text-sm">Start a conversation with your expert.</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
              
              <div className="p-4 border-t border-white/10 glass flex gap-2">
                <Input 
                  placeholder="Type a message..." 
                  className="glass border-none neumorphic-inset"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  disabled={booking.status === 'completed'}
                />
                <Button size="icon" className="rounded-full shrink-0" onClick={handleSendMessage} disabled={booking.status === 'completed'}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
