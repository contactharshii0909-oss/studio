
"use client"

import { cn } from "@/lib/utils";
import React from "react";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverable?: boolean;
}

export function GlassCard({ children, className, hoverable = true, ...props }: GlassCardProps) {
  return (
    <div 
      className={cn(
        "glass rounded-3xl p-6 transition-all duration-300",
        hoverable && "hover:scale-[1.02] hover:shadow-2xl hover:border-white/40",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
