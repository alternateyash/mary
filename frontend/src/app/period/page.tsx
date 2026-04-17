"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from 'next/link';

export default function PeriodTrackerPage() {
  // Creating a simple mock 30-day grid
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const currentDay = 14; 
  
  return (
    <div className="min-h-screen bg-background pb-24 pt-safe flex flex-col px-6">
      <header className="pt-6 pb-2">
        <Link href="/">
          <button className="text-muted-foreground hover:text-foreground mb-4">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
        </Link>
        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold tracking-tight"
        >
          Cycle
        </motion.h1>
      </header>

      <main className="flex-1 mt-6 space-y-8">
        
        {/* Main Cycle Circle component */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative w-64 h-64 mx-auto my-8 flex items-center justify-center rounded-full"
          style={{
             background: 'conic-gradient(var(--color-rose-400) 0% 15%, var(--color-mint-300) 15% 45%, var(--color-peach-300) 45% 60%, var(--color-sky-300) 60% 100%)',
             padding: '12px'
          }}
        >
          <div className="w-full h-full bg-card rounded-full flex flex-col items-center justify-center shadow-inner relative z-10">
            <p className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-1">Day</p>
            <p className="text-6xl font-bold text-primary">{currentDay}</p>
            <p className="text-sm font-medium mt-2 py-1 px-3 bg-mint-100 text-mint-700 dark:bg-mint-900/30 dark:text-mint-300 rounded-full">Follicular Phase</p>
          </div>
          
          {/* Indicator dot */}
          <div className="absolute top-2 w-4 h-4 bg-white border-2 border-primary rounded-full shadow-md z-20" />
        </motion.div>

        {/* Action Button */}
        <button className="w-full py-4 bg-primary/10 text-primary font-semibold rounded-full border border-primary/20 active:scale-95 transition-all text-[15px]">
          Log Period Dates
        </button>

        {/* Phase Info */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card p-6 rounded-3xl border border-border shadow-sm space-y-3"
        >
          <h3 className="font-bold text-lg">Follicular Phase</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Your energy and mood are likely going up! Good time to tackle challenging tasks and be social.
          </p>
          <div className="pt-2 flex gap-2">
            <span className="px-3 py-1 bg-muted rounded-full text-xs font-medium">Energetic</span>
            <span className="px-3 py-1 bg-muted rounded-full text-xs font-medium">Creative</span>
          </div>
        </motion.div>

      </main>
    </div>
  );
}
