"use client";

import { useThemeStore } from "@/stores/theme";
import { useUserStore } from "@/stores/user";
import { motion } from "framer-motion";
import Link from 'next/link';

export default function SettingsPage() {
  const { theme, isDarkMode, setTheme, toggleDarkMode } = useThemeStore();
  const { pin, setPin, lock } = useUserStore();

  const themes = [
    { id: 'rose', name: 'Rose', color: 'bg-rose-400' },
    { id: 'lavender', name: 'Lavender', color: 'bg-lavender-400' },
    { id: 'mint', name: 'Mint', color: 'bg-mint-400' },
    { id: 'peach', name: 'Peach', color: 'bg-peach-400' },
    { id: 'sky', name: 'Sky', color: 'bg-sky-400' },
  ] as const;

  const handlePinSetup = () => {
    if (pin) {
      setPin(null); // remove pin
    } else {
      const newPin = window.prompt("Enter a 4 digit PIN:");
      if (newPin && newPin.length === 4 && /^\\d+$/.test(newPin)) {
        setPin(newPin);
      } else if (newPin) {
        alert("Invalid PIN. Must be 4 digits.");
      }
    }
  };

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
          Settings
        </motion.h1>
      </header>

      <main className="flex-1 mt-6 space-y-8">
        
        {/* Appearance */}
        <section>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 pl-2">Appearance</h3>
          <div className="bg-card border border-border rounded-3xl p-5 shadow-sm space-y-6">
            
            <div className="flex items-center justify-between">
              <span className="font-medium text-[15px]">Dark Mode</span>
              <button 
                onClick={toggleDarkMode}
                className={`w-12 h-7 rounded-full p-1 transition-colors ${isDarkMode ? 'bg-primary' : 'bg-muted'}`}
              >
                <motion.div 
                  layout
                  className="w-5 h-5 bg-white rounded-full shadow-sm"
                  animate={{ x: isDarkMode ? 20 : 0 }}
                />
              </button>
            </div>
            
            <div className="pt-2 border-t border-border">
              <span className="font-medium text-[15px] block mb-4">Theme Color</span>
              <div className="flex justify-between gap-2">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={`w-10 h-10 rounded-full ${t.color} flex items-center justify-center transition-transform active:scale-95 ${theme === t.id ? 'ring-2 ring-offset-2 ring-foreground ring-offset-background' : ''}`}
                  >
                    {theme === t.id && <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Security */}
        <section>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 pl-2">Security</h3>
          <div className="bg-card border border-border rounded-3xl p-5 shadow-sm space-y-6">
            
            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium text-[15px] block">App Lock</span>
                <span className="text-xs text-muted-foreground mt-0.5 block">Requires PIN on startup</span>
              </div>
              <button 
                onClick={handlePinSetup}
                className="px-4 py-1.5 bg-muted text-foreground text-sm font-medium rounded-full active:scale-95"
              >
                {pin ? 'Remove PIN' : 'Set PIN'}
              </button>
            </div>

            {pin && (
              <div className="pt-2 border-t border-border flex justify-end">
                <button 
                  onClick={lock}
                  className="px-4 py-1.5 border border-primary text-primary flex gap-2 items-center text-sm font-medium rounded-full active:scale-95"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  Lock Now
                </button>
              </div>
            )}
          </div>
        </section>

      </main>
    </div>
  );
}
