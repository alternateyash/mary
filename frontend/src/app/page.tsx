"use client";

import { useEffect, useState } from "react";
import { useUserStore } from "@/stores/user";
import { useMoodStore } from "@/stores/mood";
import api from "@/lib/api";
import { motion } from "framer-motion";
import Link from "next/link";
import { formatGreeting, formatDate } from "@/lib/utils";

export default function Dashboard() {
  const { name, userId } = useUserStore();
  const { todayMood, setTodayMood } = useMoodStore();
  const [summary, setSummary] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch past day's moods to see if checked in today
        const [moodRes] = await Promise.all([
          api.get(`/mood?userId=${userId}&days=1`),
        ]);
        
        const moods = moodRes.data;
        if (moods && moods.length > 0) {
          const latest = moods[moods.length - 1];
          const isToday = new Date(latest.created_at).toDateString() === new Date().toDateString();
          if (isToday) {
            setTodayMood(latest);
          }
        }
      } catch (err) {
        console.error("Dashboard fetch error", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [userId, setTodayMood]);

  return (
    <div className="min-h-screen bg-background pb-32 pt-safe px-6">
      <header className="py-8 flex justify-between items-center">
        <div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-muted-foreground font-medium">
            {formatDate()}
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold tracking-tight mt-1">
            {formatGreeting()}, {name}.
          </motion.h1>
        </div>
        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-xl overflow-hidden">
           <img src="https://api.dicebear.com/8.x/notionists/svg?seed=Mary" alt="Avatar" className="w-full h-full object-cover" />
        </div>
      </header>

      <main className="space-y-6 flex-col">
        {/* Check-in Card layout */}
        {!todayMood ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border rounded-3xl p-6 shadow-sm relative overflow-hidden"
          >
            <div className="absolute -right-6 -top-6 w-32 h-32 bg-primary/10 rounded-full blur-2xl"></div>
            <h2 className="text-xl font-bold mb-2">How are you feeling?</h2>
            <p className="text-muted-foreground text-sm mb-6 max-w-[200px]">Take a moment to check in with yourself.</p>
            <Link href="/check-in">
              <button className="bg-primary text-primary-foreground px-6 py-3 rounded-full font-semibold shadow-md active:scale-95 transition-transform flex items-center gap-2">
                Check In Now
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </button>
            </Link>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-primary/10 border border-primary/20 rounded-3xl p-6 shadow-sm"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-bold text-primary">Daily Overview</h2>
                <p className="text-sm font-medium opacity-80 mix-blend-multiply">Checked in today {todayMood.mood_score > 70 ? '🌞' : (todayMood.mood_score < 40 ? '😔' : '🌿')}</p>
              </div>
            </div>
            {/* simple bars */}
            <div className="space-y-3 mt-4">
              {[
                { label: 'Mood', val: todayMood.mood_score, color: 'bg-rose-400' },
                { label: 'Energy', val: todayMood.energy_score, color: 'bg-sky-400' },
                { label: 'Stress', val: todayMood.stress_score, color: 'bg-purple-400' }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="w-14 text-xs font-medium text-muted-foreground">{item.label}</span>
                  <div className="flex-1 h-3 bg-card rounded-full overflow-hidden border border-white/50">
                    <motion.div 
                      initial={{ width: 0 }} 
                      animate={{ width: `${item.val}%` }} 
                      transition={{ delay: 0.3, duration: 0.8, type: 'spring' }}
                      className={`h-full ${item.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Quick Links */}
        <div className="grid grid-cols-2 gap-4">
          <Link href="/period">
            <motion.div whileTap={{ scale: 0.95 }} className="bg-card border border-border rounded-3xl p-5 shadow-sm h-32 flex flex-col justify-between">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-500 flex items-center justify-center">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </div>
              <div>
                <h3 className="font-semibold text-sm">Cycle</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Day 14 • Follicular</p>
              </div>
            </motion.div>
          </Link>
          <Link href="/trends">
            <motion.div whileTap={{ scale: 0.95 }} className="bg-card border border-border rounded-3xl p-5 shadow-sm h-32 flex flex-col justify-between">
               <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-500 flex items-center justify-center">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>
              </div>
              <div>
                <h3 className="font-semibold text-sm">Trends</h3>
                <p className="text-xs text-muted-foreground mt-0.5">View patterns</p>
              </div>
            </motion.div>
          </Link>
        </div>

        {/* Comfort Card / Meme - Dynamic feel */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-lavender-100 dark:bg-lavender-900 border border-lavender-200 dark:border-lavender-800 rounded-3xl p-6 relative overflow-hidden"
        >
          <div className="relative z-10 w-2/3">
            <h3 className="font-bold text-lavender-700 dark:text-lavender-300 text-lg mb-2">Remember...</h3>
            <p className="text-sm font-medium text-lavender-600 dark:text-lavender-400">
              You are doing the best you can, and that is enough. Take a deep breath. 🌿
            </p>
          </div>
          <div className="absolute right-[-20px] bottom-[-20px] text-8xl opacity-20">
            🌷
          </div>
        </motion.div>

      </main>
    </div>
  );
}
