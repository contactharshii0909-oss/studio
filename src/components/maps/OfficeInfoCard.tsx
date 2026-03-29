
'use client';

import React from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { MapPin, Clock, Building2, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OfficeInfoCardProps {
  name: string;
  address: string;
  status: string;
  className?: string;
}

/**
 * A premium glassmorphic card displaying office information.
 * Designed to float over map views or stand alone in contact sections.
 */
export function OfficeInfoCard({ name, address, status, className }: OfficeInfoCardProps) {
  return (
    <GlassCard 
      className={cn(
        "p-6 max-w-sm border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-2xl animate-in fade-in slide-in-from-right-4 duration-700",
        className
      )}
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0 shadow-neumorphic-sm">
          <Building2 className="w-6 h-6" />
        </div>
        <div className="flex-1 space-y-1">
          <h3 className="text-xl font-black tracking-tight text-[#0a1128] dark:text-white">{name}</h3>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary">
            <Clock className="w-3 h-3" /> {status}
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 rounded-2xl bg-primary/5 border border-primary/10 space-y-3">
        <div className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-primary shrink-0 mt-1" />
          <p className="text-sm font-medium leading-relaxed opacity-80">{address}</p>
        </div>
        
        <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-premium-gradient text-white text-xs font-black uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-lg">
          Get Directions <ExternalLink className="w-3 h-3" />
        </button>
      </div>
    </GlassCard>
  );
}
