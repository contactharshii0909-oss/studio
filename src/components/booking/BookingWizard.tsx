"use client"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { SERVICE_CATEGORIES, ServiceCategory } from '@/lib/constants';
import { aiJobDescriptionProcessing } from '@/ai/flows/ai-job-description-processing';
import { LucideIcon, Sparkles, Wand2, ArrowLeft, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import * as Icons from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

type Step = 'category' | 'description' | 'summary' | 'confirming';

export function BookingWizard() {
  const [step, setStep] = useState<Step>('category');
  const [category, setCategory] = useState<ServiceCategory | null>(null);
  const [description, setDescription] = useState('');
  const [useAI, setUseAI] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);

  const handleProcessAI = async () => {
    if (!description.trim()) {
      toast({ title: "Please enter a description" });
      return;
    }
    
    setIsProcessing(true);
    try {
      const result = await aiJobDescriptionProcessing({ jobDescription: description });
      setAiResult(result);
      setStep('summary');
    } catch (error) {
      toast({ title: "AI Processing failed", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleNextManual = () => {
    if (!description.trim()) return;
    setStep('summary');
  };

  return (
    <div className="max-w-3xl mx-auto w-full">
      {/* Progress Bar */}
      <div className="flex gap-2 mb-10 px-4">
        {['Category', 'Details', 'Review'].map((s, i) => (
          <div 
            key={s} 
            className={cn(
              "h-1.5 flex-1 rounded-full transition-all duration-500",
              (i === 0 || (i === 1 && (step === 'description' || step === 'summary')) || (i === 2 && step === 'summary'))
                ? "bg-primary shadow-[0_0_10px_rgba(117,51,224,0.5)]" 
                : "bg-muted"
            )} 
          />
        ))}
      </div>

      <Card className="glass neumorphic overflow-hidden border-none">
        <CardContent className="p-8">
          {step === 'category' && (
            <div className="animate-in fade-in slide-in-from-bottom-4">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                What do you need help with?
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {SERVICE_CATEGORIES.map((cat) => {
                  const Icon = (Icons as any)[cat.icon] as LucideIcon;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setCategory(cat.id as ServiceCategory);
                        setStep('description');
                      }}
                      className={cn(
                        "flex flex-col items-center justify-center p-6 rounded-2xl transition-all duration-300 group",
                        "glass border-none hover:shadow-neumorphic hover:scale-105",
                        category === cat.id ? "bg-primary/10 text-primary shadow-neumorphic-sm scale-105" : "text-muted-foreground"
                      )}
                    >
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors",
                        category === cat.id ? "bg-primary text-white" : "bg-muted group-hover:bg-primary/20 group-hover:text-primary"
                      )}>
                        {Icon && <Icon className="w-6 h-6" />}
                      </div>
                      <span className="font-semibold text-sm">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'description' && (
            <div className="animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center justify-between mb-6">
                <Button variant="ghost" onClick={() => setStep('category')} className="px-0 hover:bg-transparent">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <div className="flex items-center gap-3 glass px-3 py-1.5 rounded-full neumorphic">
                  <Wand2 className={cn("w-4 h-4", useAI ? "text-primary animate-pulse" : "text-muted-foreground")} />
                  <Label htmlFor="ai-mode" className="text-xs font-bold uppercase tracking-wider cursor-pointer">AI Mode</Label>
                  <Switch id="ai-mode" checked={useAI} onCheckedChange={setUseAI} />
                </div>
              </div>
              
              <h2 className="text-2xl font-bold mb-2">Tell us more</h2>
              <p className="text-muted-foreground mb-6 text-sm">
                Describe the problem. Mention symptoms, location in house, and urgency.
              </p>

              <Textarea
                placeholder="Ex: My kitchen faucet is leaking heavily under the sink. Need immediate help before it floods the cabinet..."
                className="min-h-[160px] glass neumorphic-inset text-lg p-6 focus-visible:ring-primary/30"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <div className="mt-8 flex justify-end">
                <Button 
                  disabled={isProcessing || !description.trim()} 
                  onClick={useAI ? handleProcessAI : handleNextManual}
                  className="rounded-full h-12 px-8"
                >
                  {isProcessing ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>
                  ) : (
                    <>{useAI ? "Analyze with AI" : "Review Details"} <ArrowRight className="w-4 h-4 ml-2" /></>
                  )}
                </Button>
              </div>
            </div>
          )}

          {step === 'summary' && (
            <div className="animate-in fade-in slide-in-from-bottom-4">
              <Button variant="ghost" onClick={() => setStep('description')} className="mb-4 px-0 hover:bg-transparent">
                <ArrowLeft className="w-4 h-4 mr-2" /> Adjust Details
              </Button>

              <h2 className="text-2xl font-bold mb-6">Review Booking</h2>

              {aiResult ? (
                <div className="space-y-6">
                  <div className="p-6 glass rounded-2xl bg-primary/5 border-primary/20">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm mb-2 uppercase tracking-widest">
                      <Sparkles className="w-4 h-4" /> AI Summary
                    </div>
                    <p className="text-foreground leading-relaxed">
                      {aiResult.structuredSummary}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 glass rounded-xl">
                      <span className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">Complexity</span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn(
                          "w-3 h-3 rounded-full",
                          aiResult.jobComplexity === 'Urgent' ? "bg-destructive animate-pulse" : 
                          aiResult.jobComplexity === 'High' ? "bg-orange-500" : "bg-green-500"
                        )} />
                        <span className="font-bold">{aiResult.jobComplexity}</span>
                      </div>
                    </div>
                    <div className="p-4 glass rounded-xl">
                      <span className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">Category</span>
                      <div className="mt-1 font-bold">{aiResult.serviceCategory}</div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-bold text-sm uppercase text-muted-foreground tracking-widest">Predicted Requirements</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-primary">TOOLS</div>
                        <ul className="text-sm space-y-1">
                          {aiResult.estimatedTools.map((t: string) => (
                            <li key={t} className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-primary/50" /> {t}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-secondary">MATERIALS</div>
                        <ul className="text-sm space-y-1">
                          {aiResult.estimatedMaterials.map((m: string) => (
                            <li key={m} className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-secondary/50" /> {m}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 glass rounded-2xl">
                  <div className="font-bold mb-2">Job Description</div>
                  <p className="text-muted-foreground">{description}</p>
                  <div className="mt-4 pt-4 border-t flex justify-between">
                    <div>
                      <span className="text-xs font-bold text-muted-foreground">CATEGORY</span>
                      <div className="font-bold">{category?.toUpperCase()}</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-10 pt-6 border-t border-white/20">
                <Button className="w-full h-14 rounded-full text-lg font-bold shadow-lg" onClick={() => setStep('confirming')}>
                  Confirm & Find Expert
                </Button>
              </div>
            </div>
          )}

          {step === 'confirming' && (
            <div className="py-12 flex flex-col items-center text-center animate-in zoom-in-95 duration-500">
              <div className="relative w-24 h-24 mb-8">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 text-primary animate-pulse" />
              </div>
              <h2 className="text-3xl font-bold mb-4">Matching with Expert</h2>
              <p className="text-muted-foreground max-w-sm">
                We're locating the closest available expert for your {category} request...
              </p>
              <div className="mt-12 w-full max-w-xs space-y-3">
                <div className="h-2 w-full glass rounded-full overflow-hidden">
                  <div className="h-full bg-primary animate-[shimmer_2s_infinite] w-1/2" />
                </div>
                <div className="text-[10px] uppercase font-bold text-primary tracking-widest">
                  Scanning Proximity: 2.4 KM RADIUS
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}