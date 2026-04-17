"use client";

import { useState } from "react";
import { useUserStore } from "@/stores/user";
import { motion, AnimatePresence } from "framer-motion";

export function PinLock() {
  const { isLocked, pin, unlock } = useUserStore();
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);

  // If no pin is set or it isn't locked, don't show the locker.
  if (!isLocked || !pin) return null;

  const handleInput = (val: string) => {
    if (input.length < 4) {
      const newVal = input + val;
      setInput(newVal);
      
      if (newVal.length === 4) {
        if (newVal === pin) {
          setError(false);
          unlock();
        } else {
          setError(true);
          setTimeout(() => {
            setInput("");
            setError(false);
          }, 500);
        }
      }
    }
  };

  const handleDelete = () => {
    setInput((prev) => prev.slice(0, -1));
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-xl"
      >
        <div className="flex flex-col items-center max-w-xs w-full p-6">
          <motion.div 
            animate={error ? { x: [-10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
            className="flex gap-4 mb-12"
          >
            {[0, 1, 2, 3].map((i) => (
              <div 
                key={i} 
                className={`w-4 h-4 rounded-full border-2 ${
                  input.length > i 
                    ? error ? 'bg-red-500 border-red-500' : 'bg-primary border-primary' 
                    : 'border-muted-foreground bg-transparent'
                }`}
              />
            ))}
          </motion.div>

          <div className="grid grid-cols-3 gap-6 w-full max-w-[240px]">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => handleInput(num.toString())}
                className="w-16 h-16 rounded-full bg-card shadow-sm border border-border flex items-center justify-center text-2xl font-medium active:scale-95 transition-transform"
              >
                {num}
              </button>
            ))}
            <div />
            <button
              onClick={() => handleInput("0")}
              className="w-16 h-16 rounded-full bg-card shadow-sm border border-border flex items-center justify-center text-2xl font-medium active:scale-95 transition-transform"
            >
              0
            </button>
            <button
              onClick={handleDelete}
              className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-medium active:scale-95 transition-transform opacity-70"
            >
              ⌫
            </button>
          </div>
          {error && <p className="mt-8 text-red-500 font-medium">Incorrect PIN</p>}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
