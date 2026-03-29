"use client"

import { Navbar } from '@/components/layout/Navbar';
import { BookingWizard } from '@/components/booking/BookingWizard';
import { Sparkles } from 'lucide-react';

export default function CreateBookingPage() {
  return (
    <div className="min-h-screen pb-20 bg-indigo-50/30 dark:bg-slate-950">
      <Navbar />
      <div className="pt-32 px-6">
        <div className="max-w-7xl mx-auto">
          <header className="text-center mb-16 animate-in fade-in slide-in-from-top-6 duration-1000">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass lavender-premium text-[10px] font-black tracking-widest text-primary mb-6 shadow-neumorphic uppercase">
               <Sparkles className="w-3 h-3 animate-pulse" /> Neural Dispatch Active
            </div>
            <h1 className="text-5xl md:text-7xl font-black mb-4 tracking-tighter">New Request</h1>
            <p className="text-muted-foreground text-xl font-medium max-w-2xl mx-auto leading-relaxed">
              Our Multi-AI engine will analyze your voice or text to find the most qualified expert in seconds.
            </p>
          </header>
          <BookingWizard />
        </div>
      </div>
    </div>
  );
}
