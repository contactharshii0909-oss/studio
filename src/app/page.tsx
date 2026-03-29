
"use client"

import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { ArrowRight, Star, ShieldCheck, Zap, Clock } from 'lucide-react';
import Link from 'next/link';
import { GlassCard } from '@/components/ui/glass-card';

export default function Home() {
  return (
    <div className="relative min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center text-center overflow-hidden">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/10 rounded-full blur-[120px] -z-10 pointer-events-none" />
        
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass neumorphic text-xs font-bold text-primary mb-8 animate-fade-in uppercase tracking-widest">
          <Zap className="w-3 h-3 fill-primary" />
          <span>INSTANT BOOKING NOW AVAILABLE</span>
        </div>
        
        <h1 className="text-5xl md:text-8xl font-black tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-br from-primary via-secondary to-primary animate-gradient">
          Premium Expertise <br />On Demand
        </h1>
        
        <p className="max-w-2xl text-xl text-muted-foreground mb-12 leading-relaxed font-medium">
          Book verified plumbers, electricians, and technicians in seconds. <br className="hidden md:block" />
          Powered by AI-diagnostics for precise, fair, and fast service.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-6 mb-24">
          <Button asChild size="lg" className="rounded-full h-16 px-10 text-xl font-bold bg-premium-gradient shadow-2xl hover:scale-105 active:scale-95 transition-all">
            <Link href="/booking/create" className="flex items-center gap-3">
              Book Service <ArrowRight className="w-6 h-6" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" className="rounded-full h-16 px-10 text-xl font-bold glass hover:bg-white/10 transition-all">
            <Link href="/expert/register">Become an Expert</Link>
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 w-full">
          <StatCard icon={ShieldCheck} label="Verified Experts" value="500+" />
          <StatCard icon={Clock} label="Avg. Arrival" value="24 Mins" />
          <StatCard icon={Zap} label="Jobs Done" value="10k+" />
          <StatCard icon={Star} label="Rating" value="4.9/5" />
        </div>
      </section>

      {/* Background decoration */}
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-secondary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px]" />
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: any, label: string, value: string }) {
  return (
    <GlassCard className="flex flex-col items-center p-8 group">
      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-500 shadow-neumorphic-sm">
        <Icon className="w-8 h-8" />
      </div>
      <div className="text-3xl font-black mb-1">{value}</div>
      <div className="text-xs text-muted-foreground font-bold uppercase tracking-widest">{label}</div>
    </GlassCard>
  );
}
