"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from 'next/link';

// Mock journal entries initially
const MOCK_ENTRIES = [
  { id: 1, title: 'Morning thoughts', preview: 'Had a weird dream today about...', date: 'Today, 8:00 AM' },
  { id: 2, title: 'Feeling overwhelmed', preview: 'Too much homework is making me...', date: 'Yesterday, 9:20 PM' }
];

export default function JournalPage() {
  const [entries, setEntries] = useState(MOCK_ENTRIES);
  const [isComposing, setIsComposing] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleSave = () => {
    if (!title && !content) {
      setIsComposing(false);
      return;
    }
    const newEntry = {
      id: Date.now(),
      title: title || 'Untitled',
      preview: content.slice(0, 40) + '...',
      date: 'Just now'
    };
    setEntries([newEntry, ...entries]);
    setIsComposing(false);
    setTitle('');
    setContent('');
  };

  return (
    <div className="min-h-screen bg-background pb-24 pt-safe flex flex-col relative px-4">
      <header className="pt-6 pb-4 bg-background/80 backdrop-blur-md sticky top-0 z-10">
        <Link href="/">
          <button className="text-muted-foreground hover:text-foreground mb-4">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
        </Link>
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Journal</h1>
            <p className="text-muted-foreground mt-1 text-sm">Your private space.</p>
          </div>
          <button 
            onClick={() => setIsComposing(true)}
            className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white shadow-lg active:scale-95 transition-transform"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          </button>
        </div>
      </header>

      <main className="flex-1 mt-4 space-y-4">
        {entries.map((entry, idx) => (
          <motion.div 
            key={entry.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-card border border-border p-5 rounded-3xl shadow-sm"
          >
            <h3 className="font-semibold text-lg">{entry.title}</h3>
            <p className="text-muted-foreground text-[15px] mt-1 line-clamp-2">{entry.preview}</p>
            <p className="text-xs text-muted-foreground mt-4 font-medium opacity-70">{entry.date}</p>
          </motion.div>
        ))}
      </main>

      {/* Composer Full Screen Modal */}
      <AnimatePresence>
        {isComposing && (
          <motion.div 
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed inset-0 z-50 bg-background flex flex-col pt-safe"
          >
            <header className="flex justify-between items-center p-4 border-b border-border/50">
              <button 
                onClick={() => setIsComposing(false)}
                className="text-muted-foreground font-medium px-2 py-1"
              >
                Cancel
              </button>
              <span className="font-semibold text-sm opacity-50">Today, {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
              <button 
                onClick={handleSave}
                className="text-primary font-bold px-2 py-1 active:scale-95"
              >
                Save
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-6 flex flex-col">
              <input 
                type="text" 
                placeholder="Title..." 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-2xl font-bold bg-transparent border-none outline-none mb-4"
              />
              <textarea 
                placeholder="Write your thoughts..." 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="flex-1 w-full bg-transparent border-none outline-none resize-none text-[17px] leading-relaxed"
                autoFocus
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
