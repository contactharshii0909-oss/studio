"use client"

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { SERVICE_CATEGORIES, ServiceCategory } from '@/lib/constants';
import { voiceToText } from '@/ai/flows/voice-to-text-flow';
import { detectServiceAndUrgency } from '@/ai/flows/service-detection-flow';
import { aiJobDescriptionProcessing } from '@/ai/flows/ai-job-description-processing';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { LucideIcon, Sparkles, Wand2, ArrowLeft, ArrowRight, Loader2, Mic, Brain, Search, StopCircle } from 'lucide-react';
import * as Icons from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { GlassCard } from '@/components/ui/glass-card';

type Step = 'category' | 'description' | 'summary' | 'confirming';

export function BookingWizard() {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const [step, setStep] = useState<Step>('category');
  const [category, setCategory] = useState<ServiceCategory | null>(null);
  const [description, setDescription] = useState('');
  const [useAI, setUseAI] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [aiStatus, setAiStatus] = useState<'listening' | 'converting' | 'detecting' | 'thinking' | 'done'>('done');

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];
      mediaRecorder.current.ondataavailable = (e) => audioChunks.current.push(e.data);
      mediaRecorder.current.onstop = handleAudioStop;
      mediaRecorder.current.start();
      setIsRecording(true);
      setAiStatus('listening');
    } catch (err) {
      toast({ title: "Microphone access denied", variant: "destructive" });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
    }
  };

  const handleAudioStop = async () => {
    const audioBlob = new Blob(audioChunks.current, { type: 'audio/webm' });
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64Audio = (reader.result as string).split(',')[1];
      setIsProcessing(true);
      setAiStatus('converting');
      try {
        const { text } = await voiceToText({ audioBase64: base64Audio, mimeType: 'audio/webm' });
        setDescription(text);
        handleProcessAI(text);
      } catch (err: any) {
        toast({ title: "Transcription failed", description: err.message, variant: "destructive" });
        setAiStatus('done');
        setIsProcessing(false);
      }
    };
  };

  const handleProcessAI = async (textToProcess?: string) => {
    const text = textToProcess || description;
    if (!text.trim()) {
      toast({ title: "Please enter a description" });
      return;
    }
    
    setIsProcessing(true);
    setAiStatus('detecting');
    try {
      const detection = await detectServiceAndUrgency({ text });
      setAiStatus('thinking');
      const result = await aiJobDescriptionProcessing({ jobDescription: text });
      
      setAiResult({
        ...result,
        urgency: detection.urgency,
        detectedCategory: detection.serviceCategory
      });
      setStep('summary');
      setAiStatus('done');
    } catch (error) {
      toast({ title: "AI Analysis failed", variant: "destructive" });
      setAiStatus('done');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!user) {
      toast({ title: "Please login to continue" });
      return;
    }

    setStep('confirming');
    try {
      const otp = Math.floor(1000 + Math.random() * 9000).toString();
      const bookingDoc = await addDoc(collection(db, 'bookings'), {
        customerId: user.uid,
        expertId: 'pending',
        status: 'pending',
        serviceCategory: category || aiResult?.serviceCategory || 'Other',
        description: description,
        otp: otp,
        aiSummary: aiResult || null,
        urgency: aiResult?.urgency || 'Medium',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      toast({ title: "Booking Requested!" });
      setTimeout(() => {
        router.push(`/booking/${bookingDoc.id}`);
      }, 2000);
    } catch (error: any) {
      toast({ title: "Booking Failed", description: error.message, variant: "destructive" });
      setStep('summary');
    }
  };

  if (!mounted) return null;

  return (
    <div className="max-w-3xl mx-auto w-full">
      {/* Progress Stepper */}
      <div className="flex gap-4 mb-12 px-4">
        {['Category', 'Details', 'Review'].map((s, i) => {
          const active = (i === 0 || (i === 1 && (step === 'description' || step === 'summary')) || (i === 2 && step === 'summary'));
          return (
            <div key={s} className="flex-1 space-y-2">
              <div className={cn(
                "h-2 rounded-full transition-all duration-700",
                active ? "bg-primary shadow-[0_0_15px_rgba(117,51,224,0.5)]" : "bg-muted"
              )} />
              <p className={cn("text-[10px] font-black uppercase tracking-widest text-center", active ? "text-primary" : "text-muted-foreground opacity-50")}>{s}</p>
            </div>
          );
        })}
      </div>

      <GlassCard className="overflow-hidden border-none p-0 shadow-2xl">
        <CardContent className="p-8">
          {step === 'category' && (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-500">
              <h2 className="text-3xl font-black mb-8">What do you need?</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {SERVICE_CATEGORIES.map((cat) => {
                  const Icon = (Icons as any)[cat.icon] as LucideIcon;
                  const isSelected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setCategory(cat.id as ServiceCategory);
                        setStep('description');
                      }}
                      className={cn(
                        "flex flex-col items-center justify-center p-8 rounded-[2.5rem] transition-all duration-500 group border-none shadow-neumorphic active:scale-95",
                        isSelected ? "bg-premium-gradient text-white scale-105" : "bg-white/50 dark:bg-black/20 hover:scale-105"
                      )}
                    >
                      <div className={cn(
                        "w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all duration-500",
                        isSelected ? "bg-white/20" : "bg-primary/5 group-hover:bg-primary/20 group-hover:rotate-12"
                      )}>
                        {Icon && <Icon className={cn("w-8 h-8", isSelected ? "text-white" : "text-primary")} />}
                      </div>
                      <span className="font-bold text-sm uppercase tracking-widest">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'description' && (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-500">
              <div className="flex items-center justify-between mb-8">
                <Button variant="ghost" onClick={() => setStep('category')} className="px-0 font-bold hover:bg-transparent"><ArrowLeft className="w-5 h-5 mr-2" /> Back</Button>
                <div className="flex items-center gap-3 glass px-4 py-2 rounded-full neumorphic shadow-inner">
                  <Sparkles className={cn("w-4 h-4", useAI ? "text-primary animate-pulse" : "text-muted-foreground")} />
                  <Label htmlFor="ai-mode" className="text-xs font-black uppercase tracking-widest cursor-pointer">Multi-AI Mode</Label>
                  <Switch id="ai-mode" checked={useAI} onCheckedChange={setUseAI} />
                </div>
              </div>
              
              <h2 className="text-3xl font-black mb-2">Description</h2>
              <p className="text-muted-foreground mb-8 text-sm font-medium">Record a voice memo or type your issue for AI analysis.</p>
              
              <div className="relative">
                <Textarea
                  placeholder="Ex: My kitchen faucet is leaking heavily and water is pooling on the floor..."
                  className="min-h-[220px] glass neumorphic-inset text-xl p-8 rounded-[2rem] focus-visible:ring-primary/30 border-none transition-all leading-relaxed"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isRecording}
                />
                <button 
                  onClick={isRecording ? stopRecording : startRecording}
                  className={cn(
                    "absolute bottom-6 right-6 w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all group",
                    isRecording ? "bg-destructive text-white scale-110" : "bg-primary text-white hover:scale-110"
                  )}
                >
                   {isRecording ? <StopCircle className="w-8 h-8 relative z-10" /> : <Mic className="w-8 h-8 relative z-10" />}
                   {isRecording && <div className="absolute inset-0 rounded-full bg-destructive animate-ripple" />}
                   {!isRecording && <div className="absolute inset-0 rounded-full bg-primary animate-ripple group-hover:hidden" />}
                </button>
              </div>

              {isProcessing && (
                <div className="mt-8 space-y-6">
                  <div className="flex justify-between items-center px-4">
                    {[
                      { id: 'listening', icon: Mic, label: 'Whisper' },
                      { id: 'converting', icon: Wand2, label: 'Converting' },
                      { id: 'detecting', icon: Brain, label: 'Classifying' },
                      { id: 'thinking', icon: Sparkles, label: 'OpenRouter' }
                    ].map((st) => (
                      <div key={st.id} className={cn(
                        "flex flex-col items-center gap-2 transition-all duration-500",
                        aiStatus === st.id ? "scale-110 text-primary opacity-100" : "opacity-30 scale-90"
                      )}>
                        <st.icon className={cn("w-6 h-6", aiStatus === st.id && "animate-pulse")} />
                        <span className="text-[10px] font-black uppercase tracking-widest">{st.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-premium-gradient shimmer w-full" />
                  </div>
                </div>
              )}

              <div className="mt-12 flex justify-end">
                <Button 
                  disabled={isProcessing || isRecording || !description.trim()} 
                  onClick={() => handleProcessAI()} 
                  className="rounded-full h-16 px-12 text-lg font-black bg-premium-gradient shadow-2xl active:scale-95 transition-all"
                >
                  {isProcessing ? "Analyzing..." : "Analyze Request"} <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {step === 'summary' && (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-500">
              <Button variant="ghost" onClick={() => setStep('description')} className="mb-8 font-bold hover:bg-transparent"><ArrowLeft className="w-5 h-5 mr-2" /> Back</Button>
              <h2 className="text-3xl font-black mb-8">AI Summary</h2>
              
              <div className="space-y-8">
                <GlassCard className="p-8 bg-primary/5 border-primary/20 neumorphic-inset">
                  <div className="flex items-center gap-2 text-primary font-black text-[10px] mb-4 uppercase tracking-[0.2em]"><Sparkles className="w-4 h-4" /> Multi-Model Synthesis</div>
                  <p className="text-xl font-medium leading-relaxed italic">"{aiResult?.structuredSummary || description}"</p>
                </GlassCard>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="p-8 glass rounded-[2.5rem] shadow-neumorphic flex flex-col items-center text-center">
                    <span className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em] mb-3">HF Urgency</span>
                    <div className={cn(
                      "font-black text-2xl uppercase",
                      aiResult?.urgency === 'Urgent' ? "text-destructive" : "text-primary"
                    )}>
                      {aiResult?.urgency || 'Normal'}
                    </div>
                  </div>
                  <div className="p-8 glass rounded-[2.5rem] shadow-neumorphic flex flex-col items-center text-center">
                    <span className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em] mb-3">Detected Category</span>
                    <div className="font-black text-2xl text-primary">
                      {aiResult?.serviceCategory || 'Other'}
                    </div>
                  </div>
                </div>

                <div className="p-8 glass rounded-[2.5rem] shadow-neumorphic">
                  <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-6 opacity-50">AI Estimated Tools</h4>
                  <div className="flex flex-wrap gap-3">
                    {aiResult?.estimatedTools?.map((tool: string) => (
                      <div key={tool} className="px-4 py-2 glass rounded-full text-xs font-bold border-primary/10">{tool}</div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="mt-12 pt-8 border-t border-white/10">
                <Button className="w-full h-20 rounded-[2.5rem] text-xl font-black shadow-2xl bg-premium-gradient active:scale-95 transition-all" onClick={handleConfirmBooking}>
                  Confirm & Dispatch Expert
                </Button>
              </div>
            </div>
          )}

          {step === 'confirming' && (
            <div className="py-20 flex flex-col items-center text-center animate-in zoom-in-95 duration-700">
              <div className="relative w-40 h-40 mb-12">
                <div className="absolute inset-0 rounded-full border-[10px] border-primary/10" />
                <div className="absolute inset-0 rounded-full border-[10px] border-primary border-t-transparent animate-spin" />
                <Search className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 text-primary animate-pulse" />
              </div>
              <h2 className="text-5xl font-black mb-6">Dispatching...</h2>
              <p className="text-muted-foreground text-xl font-medium max-w-sm">Our neural network is matching you with the highest rated {aiResult?.serviceCategory || category} expert.</p>
            </div>
          )}
        </CardContent>
      </GlassCard>
    </div>
  );
}