
"use client"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { SERVICE_CATEGORIES, ServiceCategory } from '@/lib/constants';
import { aiJobDescriptionProcessing } from '@/ai/flows/ai-job-description-processing';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { LucideIcon, Sparkles, Wand2, ArrowLeft, ArrowRight, Loader2, Mic, Brain, Search, CheckCircle } from 'lucide-react';
import * as Icons from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { GlassCard } from '@/components/ui/glass-card';

type Step = 'category' | 'description' | 'summary' | 'confirming';

export function BookingWizard() {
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

  const handleProcessAI = async () => {
    if (!description.trim()) {
      toast({ title: "Please enter a description" });
      return;
    }
    
    setIsProcessing(true);
    setAiStatus('converting');
    try {
      setTimeout(() => setAiStatus('detecting'), 1000);
      setTimeout(() => setAiStatus('thinking'), 2000);
      
      const result = await aiJobDescriptionProcessing({ jobDescription: description });
      
      setTimeout(() => {
        setAiResult(result);
        setStep('summary');
        setAiStatus('done');
      }, 3000);
    } catch (error) {
      toast({ title: "AI Processing failed", variant: "destructive" });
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
      const bookingDoc = await addDoc(collection(db, 'bookings'), {
        customerId: user.uid,
        expertId: 'pending',
        status: 'pending',
        serviceCategory: category,
        description: description,
        otp: Math.floor(1000 + Math.random() * 9000).toString(),
        aiSummary: aiResult || null,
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

      <GlassCard className="overflow-hidden border-none p-0">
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
                  <Wand2 className={cn("w-4 h-4", useAI ? "text-primary animate-pulse" : "text-muted-foreground")} />
                  <Label htmlFor="ai-mode" className="text-xs font-black uppercase tracking-widest cursor-pointer">AI Neural Mode</Label>
                  <Switch id="ai-mode" checked={useAI} onCheckedChange={setUseAI} />
                </div>
              </div>
              
              <h2 className="text-3xl font-black mb-2">Details</h2>
              <p className="text-muted-foreground mb-8 text-sm font-medium">Describe the issue or use voice for AI processing.</p>
              
              <div className="relative">
                <Textarea
                  placeholder="Ex: My kitchen faucet is leaking heavily..."
                  className="min-h-[200px] glass neumorphic-inset text-xl p-8 rounded-[2rem] focus-visible:ring-primary/30 border-none transition-all"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <button className="absolute bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-90 transition-all group">
                   <div className="absolute inset-0 rounded-full bg-primary animate-ripple group-hover:hidden" />
                   <Mic className="w-6 h-6 relative z-10" />
                </button>
              </div>

              {isProcessing && (
                <div className="mt-8 space-y-4">
                  <div className="flex justify-between items-center px-2">
                    {['listening', 'converting', 'detecting', 'thinking'].map((status, i) => (
                      <div key={status} className={cn(
                        "flex flex-col items-center gap-1 transition-all duration-500",
                        aiStatus === status ? "scale-110 text-primary opacity-100" : "opacity-30 scale-90"
                      )}>
                        {status === 'listening' && <Mic className="w-5 h-5" />}
                        {status === 'converting' && <Wand2 className="w-5 h-5" />}
                        {status === 'detecting' && <Brain className="w-5 h-5" />}
                        {status === 'thinking' && <Sparkles className="w-5 h-5" />}
                        <span className="text-[8px] font-black uppercase tracking-widest">{status}</span>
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
                  disabled={isProcessing || !description.trim()} 
                  onClick={useAI ? handleProcessAI : () => setStep('summary')} 
                  className="rounded-full h-16 px-10 text-lg font-bold bg-premium-gradient shadow-2xl"
                >
                  {isProcessing ? "Processing..." : useAI ? "Analyze & Review" : "Manual Review"} <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {step === 'summary' && (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-500">
              <Button variant="ghost" onClick={() => setStep('description')} className="mb-8 font-bold hover:bg-transparent"><ArrowLeft className="w-5 h-5 mr-2" /> Back</Button>
              <h2 className="text-3xl font-black mb-8">Review Request</h2>
              
              {aiResult ? (
                <div className="space-y-8">
                  <GlassCard className="p-8 bg-primary/5 border-primary/20 neumorphic-inset">
                    <div className="flex items-center gap-2 text-primary font-black text-xs mb-4 uppercase tracking-[0.2em]"><Sparkles className="w-4 h-4" /> Neural Analysis</div>
                    <p className="text-lg font-medium leading-relaxed italic">"{aiResult.structuredSummary}"</p>
                  </GlassCard>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-6 glass rounded-[2rem] shadow-neumorphic">
                      <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Complexity</span>
                      <div className="flex items-center gap-2 mt-2 font-bold text-xl">{aiResult.jobComplexity}</div>
                    </div>
                    <div className="p-6 glass rounded-[2rem] shadow-neumorphic">
                      <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Category</span>
                      <div className="mt-2 font-bold text-xl">{aiResult.serviceCategory}</div>
                    </div>
                  </div>
                </div>
              ) : (
                <GlassCard className="p-8 neumorphic-inset">
                  <div className="font-black text-xs uppercase tracking-widest mb-4">Manual Job Details</div>
                  <p className="text-lg font-medium text-muted-foreground">{description}</p>
                </GlassCard>
              )}
              
              <div className="mt-12 pt-8 border-t border-white/10">
                <Button className="w-full h-18 rounded-[2rem] text-xl font-black shadow-2xl bg-premium-gradient active:scale-95 transition-all" onClick={handleConfirmBooking}>
                  Confirm & Find Expert
                </Button>
              </div>
            </div>
          )}

          {step === 'confirming' && (
            <div className="py-20 flex flex-col items-center text-center animate-in zoom-in-95 duration-700">
              <div className="relative w-32 h-32 mb-12">
                <div className="absolute inset-0 rounded-full border-8 border-primary/10" />
                <div className="absolute inset-0 rounded-full border-8 border-primary border-t-transparent animate-spin" />
                <Search className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 text-primary animate-pulse" />
              </div>
              <h2 className="text-4xl font-black mb-6">Dispatching...</h2>
              <p className="text-muted-foreground text-lg font-medium max-w-sm">Our AI is locating the closest verified {category} expert for your location.</p>
            </div>
          )}
        </CardContent>
      </GlassCard>
    </div>
  );
}
