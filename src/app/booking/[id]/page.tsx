
"use client"

import { useParams } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { useDoc, useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, addDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { Send, MapPin, ShieldCheck, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function BookingDetailPage() {
  const { id } = useParams();
  const { user } = useUser();
  const db = useFirestore();
  const bookingRef = useMemoFirebase(() => id ? doc(db, 'bookings', id as string) : null, [db, id]);
  const { data: booking, isLoading: isBookingLoading } = useDoc(bookingRef);

  const messagesQuery = useMemoFirebase(() => id ? collection(db, 'chats', id as string, 'messages') : null, [db, id]);
  const { data: messages } = useCollection(messagesQuery);

  const [newMessage, setNewMessage] = useState('');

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
  };

  if (isBookingLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  if (!booking) return <div className="min-h-screen pt-32 text-center">Booking not found.</div>;

  const isExpert = user?.uid === booking.expertId;

  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      <div className="pt-32 px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
        
        {/* Left Column: Job Status & Details */}
        <div className="md:col-span-1 space-y-6">
          <Card className="glass neumorphic border-none">
            <CardHeader>
              <div className="flex justify-between items-center">
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  {booking.status.toUpperCase()}
                </Badge>
                <div className="text-xs text-muted-foreground">OTP: <span className="font-bold text-foreground">{booking.otp}</span></div>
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
              
              <div className="pt-4 border-t space-y-2">
                {isExpert && booking.status === 'accepted' && (
                  <Button className="w-full rounded-full" onClick={() => handleUpdateStatus('enroute')}>Start En-Route</Button>
                )}
                {isExpert && booking.status === 'enroute' && (
                  <Button className="w-full rounded-full" onClick={() => handleUpdateStatus('started')}>Arrived & Start Job</Button>
                )}
                {isExpert && booking.status === 'started' && (
                  <Button className="w-full rounded-full bg-green-500 hover:bg-green-600" onClick={() => handleUpdateStatus('completed')}>Complete Job</Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="glass neumorphic border-none">
            <CardContent className="p-6">
              <h3 className="font-bold text-sm uppercase tracking-widest mb-4">Location Tracking</h3>
              <div className="h-48 bg-muted rounded-2xl flex items-center justify-center text-muted-foreground relative overflow-hidden">
                <MapPin className="w-8 h-8 text-primary animate-bounce" />
                <span className="text-xs absolute bottom-4">Real-time GPS Active</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Chat Interface */}
        <div className="md:col-span-2">
          <Card className="glass neumorphic border-none h-[600px] flex flex-col">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-green-500" /> 
                Secure Job Chat
              </CardTitle>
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
                        {msg.senderRole === 'expert' ? 'Expert' : 'Customer'} • {new Date(msg.createdAt?.seconds * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              
              <div className="p-4 border-t border-white/10 glass flex gap-2">
                <Input 
                  placeholder="Type a message..." 
                  className="glass border-none neumorphic-inset"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <Button size="icon" className="rounded-full shrink-0" onClick={handleSendMessage}>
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
