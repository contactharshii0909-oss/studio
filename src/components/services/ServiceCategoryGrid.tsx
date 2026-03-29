
'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

/**
 * ServiceCategoryGrid component
 * Displays a grid of service categories fetched from Firestore.
 * Features Framer Motion hover animations and Lavender Premium styling.
 */
export function ServiceCategoryGrid() {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const db = useFirestore();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Memoized query to fetch service categories
  const categoriesQuery = useMemoFirebase(() => {
    return query(collection(db, 'service_categories'), orderBy('title', 'asc'));
  }, [db]);

  const { data: categories, isLoading } = useCollection(categoriesQuery);

  if (!mounted) return null;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[...Array(6)].map((_, i) => (
          <div 
            key={i} 
            className="h-64 rounded-[2rem] bg-indigo-50/50 dark:bg-slate-900/50 animate-pulse border border-indigo-100/20" 
          />
        ))}
      </div>
    );
  }

  if (!categories || categories.length === 0) {
    return (
      <div className="text-center py-20 bg-white/50 backdrop-blur-md rounded-[2rem] border border-indigo-100/20">
        <Icons.Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
        <p className="text-muted-foreground font-medium">No service categories found in Firestore.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {categories.map((category: any) => {
        // Dynamically get the icon component from lucide-react
        const Icon = (Icons as any)[category.icon] || Icons.Wrench;
        
        return (
          <motion.div
            key={category.id}
            whileHover={{ y: -10 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            onClick={() => router.push(`/services/${category.title.toLowerCase().replace(/\s+/g, '-')}`)}
            className="cursor-pointer bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-xl border border-white/20 relative overflow-hidden group transition-all"
          >
            {/* Soft blurred glow behind the icon */}
            <div 
              className={cn(
                "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 blur-3xl opacity-20 rounded-full -z-10",
                category.glowColor || "bg-indigo-400"
              )} 
            />

            <div className="flex flex-col items-center text-center relative z-10">
              <div className="w-20 h-20 rounded-2xl bg-indigo-50/50 dark:bg-slate-800/50 backdrop-blur-md flex items-center justify-center mb-6 shadow-neumorphic-sm group-hover:scale-110 transition-transform duration-500 border border-white/20">
                <Icon className="w-10 h-10 text-primary" />
              </div>
              
              <h3 className="text-2xl font-black text-[#0a1128] dark:text-white mb-3 tracking-tight">
                {category.title}
              </h3>
              
              <p className="text-muted-foreground font-medium leading-relaxed">
                {category.description}
              </p>
            </div>
            
            {/* Subtle bottom accent line */}
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-premium-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </motion.div>
        );
      })}
    </div>
  );
}
