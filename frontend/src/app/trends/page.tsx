"use client";

import { useMoodStore } from "@/stores/mood";
import { useUserStore } from "@/stores/user";
import api from "@/lib/api";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from 'next/link';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function TrendsPage() {
  const { history, setHistory } = useMoodStore();
  const { userId } = useUserStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await api.get(`/mood?userId=${userId}&days=7`);
        // Format dates for chart
        const formatted = data.map((d: any) => ({
          ...d,
          day: new Date(d.created_at).toLocaleDateString('en-US', { weekday: 'short' }),
        }));
        setHistory(formatted);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, [userId, setHistory]);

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
          Trends
        </motion.h1>
      </header>

      <main className="flex-1 mt-6 space-y-8">
        
        {/* Chart Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card p-5 rounded-3xl border border-border shadow-sm"
        >
          <div className="mb-6 flex justify-between items-center">
            <h3 className="font-semibold">Weekly Overview</h3>
            <span className="text-xs font-medium px-2 py-1 bg-muted rounded-md text-muted-foreground">Past 7 days</span>
          </div>

          <div className="h-64 w-full relative">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : history.length < 2 ? (
              <div className="absolute inset-0 flex items-center justify-center flex-col text-muted-foreground">
                <svg className="w-10 h-10 mb-2 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>
                <p className="text-sm">Need more data points to show trends.</p>
              </div>
            ) : (
               <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="opacity-10" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} className="text-xs font-medium text-muted-foreground" />
                  <YAxis axisLine={false} tickLine={false} domain={[0, 100]} className="text-xs font-medium text-muted-foreground" />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 600 }}
                  />
                  <Line type="monotone" dataKey="mood_score" name="Mood" stroke="var(--color-rose-400)" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="energy_score" name="Energy" stroke="var(--color-sky-400)" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} />
                  <Line type="monotone" dataKey="stress_score" name="Stress" stroke="var(--color-purple-400)" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Legend / Info */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card p-5 rounded-3xl border border-border shadow-sm flex flex-col gap-3"
        >
           <div className="flex items-center gap-3">
             <div className="w-3 h-3 rounded-full bg-rose-400" />
             <span className="text-sm font-medium">Mood</span>
           </div>
           <div className="flex items-center gap-3">
             <div className="w-3 h-3 rounded-full bg-sky-400" />
             <span className="text-sm font-medium">Energy</span>
           </div>
           <div className="flex items-center gap-3">
             <div className="w-3 h-3 rounded-full bg-purple-400" />
             <span className="text-sm font-medium">Stress</span>
           </div>
        </motion.div>

      </main>
    </div>
  );
}
