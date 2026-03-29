
'use client';

import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import MapContactView from '@/components/maps/MapContactView';
import { Mail, Phone, MessageSquare, ArrowRight, ShieldCheck } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';

export default function ContactPage() {
  return (
    <div className="min-h-screen pb-20 bg-indigo-50/30 dark:bg-slate-950">
      <Navbar />
      <div className="pt-32 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Hero Header */}
          <header className="mb-16 animate-in fade-in slide-in-from-top-4 duration-1000">
            <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white/50 backdrop-blur-md border border-indigo-100 text-[10px] font-black tracking-[0.2em] text-indigo-600 mb-6 shadow-sm uppercase">
               <ShieldCheck className="w-3 h-3" /> Secure HQ Channel
            </div>
            <h1 className="text-5xl md:text-7xl font-black mb-4 tracking-tighter text-[#0a1128] dark:text-white">Visit Our HQ</h1>
            <p className="text-muted-foreground text-xl font-medium max-w-2xl leading-relaxed">
              Connect with our core team at Rooma Hathipur, Kanpur. We're active 24/7 to support our community.
            </p>
          </header>

          <div className="grid lg:grid-cols-3 gap-12">
            {/* Contact Details */}
            <div className="lg:col-span-1 space-y-6">
              <ContactMethodCard 
                icon={Phone} 
                title="Direct Line" 
                value="+91 (512) 888-9999" 
                description="Expert support available 24/7"
              />
              <ContactMethodCard 
                icon={Mail} 
                title="Neural Mail" 
                value="hq@quickserve.com" 
                description="Average response time: 12 mins"
              />
              <ContactMethodCard 
                icon={MessageSquare} 
                title="Neural Chat" 
                value="Active Session" 
                description="Start a secure room now"
                isAction
              />
            </div>

            {/* Map Integration */}
            <div className="lg:col-span-2">
              <MapContactView />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactMethodCard({ icon: Icon, title, value, description, isAction }: any) {
  return (
    <GlassCard className="p-8 border-none shadow-neumorphic hover:scale-[1.02] transition-all">
      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 shadow-neumorphic-sm">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground mb-1">{title}</h3>
      <div className="text-2xl font-black text-[#0a1128] dark:text-white mb-2">{value}</div>
      <p className="text-sm font-medium opacity-60 mb-6">{description}</p>
      
      {isAction ? (
        <button className="w-full flex items-center justify-between px-6 py-4 rounded-2xl bg-premium-gradient text-white text-sm font-black uppercase tracking-widest shadow-xl group">
          Open Room <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      ) : (
        <div className="h-1 w-12 bg-primary/20 rounded-full" />
      )}
    </GlassCard>
  );
}
