
"use client"

import { cn } from "@/lib/utils";
import React from "react";

interface ChatBubbleProps {
  text: string;
  senderRole: 'customer' | 'expert' | 'ai';
  isMe: boolean;
  timestamp?: string;
}

export function ChatBubble({ text, senderRole, isMe, timestamp }: ChatBubbleProps) {
  return (
    <div className={cn(
      "flex flex-col max-w-[85%] mb-6 group animate-in fade-in slide-in-from-bottom-2 duration-300",
      isMe ? "ml-auto items-end" : "mr-auto items-start"
    )}>
      <div className={cn(
        "px-6 py-4 rounded-[2rem] text-lg font-medium shadow-xl",
        isMe 
          ? "bg-premium-gradient text-white rounded-tr-none" 
          : "glass dark:bg-white/10 text-foreground rounded-tl-none border-white/10",
        senderRole === 'ai' && "bg-secondary text-white border-none italic"
      )}>
        {text}
      </div>
      <div className="flex items-center gap-2 mt-2 px-2">
        <span className="text-[10px] font-black uppercase tracking-widest opacity-40">
          {senderRole === 'ai' ? 'Neural AI Agent' : senderRole} • {timestamp}
        </span>
      </div>
    </div>
  );
}
