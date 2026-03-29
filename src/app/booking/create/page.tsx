"use client"

import { Navbar } from '@/components/layout/Navbar';
import { ServiceBookingForm } from '@/components/booking/ServiceBookingForm';
import { Sparkles } from 'lucide-react';

export default function CreateBookingPage() {
  return (
    <div className="min-h-screen pb-20 bg-[#f8f9fb] dark:bg-slate-950">
      <Navbar />
      <div className="pt-32 px-6">
        <div className="max-w-7xl mx-auto">
          <header className="text-center mb-16 animate-in fade-in slide-in-from-top-6 duration-1000">
            <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white/50 backdrop-blur-md border border-indigo-100 text-[10px] font-black tracking-[0.2em] text-indigo-600 mb-6 shadow-sm uppercase">
               <Sparkles className="w-3 h-3 animate-pulse" /> Neural Dispatch Active
            </div>
            <h1 className="text-5xl md:text-7xl font-black mb-4 tracking-tighter text-[#0a1128] dark:text-white">New Request</h1>
            <p className="text-muted-foreground text-xl font-medium max-w-2xl mx-auto leading-relaxed">
              Find the most qualified expert in seconds with our premium booking engine.
            </p>
          </header>
          
          <ServiceBookingForm />
        </div>
      </div>
    </div>
  );
}
