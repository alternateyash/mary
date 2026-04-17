"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MoodSlider } from "@/components/MoodSlider";
import { useUserStore } from "@/stores/user";
import { useMoodStore } from "@/stores/mood";
import api from "@/lib/api";
import { motion } from "framer-motion";
import Link from "next/link";

export default function CheckInPage() {
  const router = useRouter();
  const { userId } = useUserStore();
  const { setTodayMood } = useMoodStore();
  
  const [mood, setMood] = useState(50);
  const [energy, setEnergy] = useState(50);
  const [stress, setStress] = useState(50);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { data } = await api.post('/mood', {
        userId,
        moodScore: mood,
        energyScore: energy,
        stressScore: stress,
        note
      });
      
      setTodayMood(data);
      
      // Auto-trigger summarize in background
      api.post('/summarize', { userId }).catch(e => console.error("Summary error", e));

      router.push("/");
    } catch (err) {
      console.error("Failed to check in", err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24 pt-safe flex flex-col">
      <header className="px-6 pt-6 pb-2">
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
          Daily Check-in
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-muted-foreground mt-1"
        >
          How are you really feeling today?
        </motion.p>
      </header>

      <main className="flex-1 px-6 mt-6">
        <form onSubmit={handleSubmit} className="space-y-8 max-w-sm mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card p-6 rounded-3xl shadow-sm border border-border">
            <MoodSlider 
              label="Mood" 
              value={mood} 
              onChange={setMood} 
              color="bg-rose-400"
              leftLabel="Very Low 😔" 
              rightLabel="Very Good 🌞"
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-card p-6 rounded-3xl shadow-sm border border-border">
            <MoodSlider 
              label="Energy" 
              value={energy} 
              onChange={setEnergy} 
              color="bg-sky-400"
              leftLabel="Exhausted 💤" 
              rightLabel="Energetic ⚡"
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-card p-6 rounded-3xl shadow-sm border border-border">
            <MoodSlider 
              label="Stress" 
              value={stress} 
              onChange={setStress} 
              color="bg-purple-400"
              leftLabel="Calm 🌿" 
              rightLabel="Stressed 😩"
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <label className="block text-sm font-medium mb-2 pl-2">Optional Note</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What's on your mind today?"
              className="w-full h-32 p-4 bg-muted border-none rounded-3xl resize-none outline-none focus:ring-2 focus:ring-primary/50 transition-all text-[15px]"
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-primary text-primary-foreground font-semibold rounded-full shadow-lg shadow-primary/30 active:scale-95 transition-all text-lg flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Save Check-in</>
              )}
            </button>
          </motion.div>
        </form>
      </main>
    </div>
  );
}
