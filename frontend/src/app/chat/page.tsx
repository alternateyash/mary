"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useChatStore, Message } from "@/stores/chat";
import { useUserStore } from "@/stores/user";
import api from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

// ─── Single Chat Bubble ───
function ChatBubble({ msg, animate }: { msg: Message; animate: boolean }) {
  const isUser = msg.role === 'user';
  
  let displayContent = msg.content;
  if (isUser && displayContent.startsWith('[User uploaded an image.')) {
    displayContent = displayContent.replace(/\[User uploaded an image\.\s?(.*?)\]/, '$1').trim();
  }

  const bubble = (
    <div className={`flex flex-col w-full ${isUser ? 'items-end' : 'items-start'}`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm ${
          isUser
            ? 'bg-primary text-primary-foreground rounded-br-sm'
            : 'bg-card border border-border text-card-foreground rounded-bl-sm'
        }`}
      >
        {msg.imageUrl && (
          <div className="mb-2 rounded-lg overflow-hidden relative w-full aspect-square max-w-[200px]">
            <Image src={msg.imageUrl} alt="Upload" fill className="object-cover" unoptimized />
          </div>
        )}
        {displayContent && (
          <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{displayContent}</p>
        )}
      </div>
    </div>
  );

  if (!animate) return <div className="mb-2">{bubble}</div>;

  return (
    <motion.div
      className="mb-2"
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {bubble}
    </motion.div>
  );
}

// ─── Typing Indicator ───
function TypingDots() {
  return (
    <motion.div
      className="flex items-start mb-2"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <div className="bg-card border border-border rounded-2xl rounded-bl-sm px-5 py-3.5 shadow-sm flex items-center gap-1.5">
        <motion.div className="w-2 h-2 rounded-full bg-primary/50" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.5, repeat: Infinity, delay: 0 }} />
        <motion.div className="w-2 h-2 rounded-full bg-primary/50" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.5, repeat: Infinity, delay: 0.15 }} />
        <motion.div className="w-2 h-2 rounded-full bg-primary/50" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.5, repeat: Infinity, delay: 0.3 }} />
      </div>
    </motion.div>
  );
}

// ─── Main Chat Page ───
export default function ChatPage() {
  const { messages, isLoading, isTyping, addMessage, setLoading, setTyping } = useChatStore();
  const { userId } = useUserStore();
  const [input, setInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [revealedBots, setRevealedBots] = useState<Message[]>([]); // bubbles being revealed sequentially
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const revealingRef = useRef(false); // prevents overlapping reveal sequences

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, revealedBots, scrollToBottom]);

  // ─── File handling ───
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setSelectedFile(e.target.files[0]);
      setFilePreview(URL.createObjectURL(e.target.files[0]));
      document.getElementById('chat-input')?.focus();
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (filePreview) URL.revokeObjectURL(filePreview);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ─── Reveal bot bubbles one-by-one with realistic delays ───
  const revealBubbles = useCallback(async (bubbles: string[]) => {
    if (revealingRef.current) return;
    revealingRef.current = true;

    for (let i = 0; i < bubbles.length; i++) {
      const text = bubbles[i];
      // Show typing dots
      setTyping(true);
      scrollToBottom();

      // Wait — shorter for short messages, longer for long ones
      const typingDelay = Math.min(600 + text.length * 18, 3000);
      await new Promise(r => setTimeout(r, typingDelay));

      // Hide dots, reveal bubble
      setTyping(false);
      addMessage({ role: 'assistant', content: text, isNew: true });
      scrollToBottom();

      // Small pause between bubbles (like a real person sending multiple texts)
      if (i < bubbles.length - 1) {
        await new Promise(r => setTimeout(r, 400));
      }
    }

    revealingRef.current = false;
  }, [addMessage, setTyping, scrollToBottom]);

  // ─── Send message ───
  const sendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!input.trim() && !selectedFile) || isUploading) return;
    // Allow sending even while bot is typing (like real texting!)

    let imageUrl: string | undefined;
    let currentInput = input.trim();
    setInput("");

    // Upload image if present
    if (selectedFile) {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('userId', userId);
      formData.append('context', currentInput);
      try {
        const uploadRes = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        imageUrl = uploadRes.data.url;
        currentInput = `[User uploaded an image. ${currentInput}]`;
      } catch {
        addMessage({ role: 'assistant', content: 'oops couldn\'t get that image 😔 try again?' });
        setIsUploading(false);
        clearFile();
        return;
      }
      setIsUploading(false);
      clearFile();
    }

    // Add user message immediately
    const userMsg = { role: 'user' as const, content: currentInput, imageUrl, isNew: true };
    addMessage(userMsg);
    setTyping(true); // Show dots instantly
    scrollToBottom();

    // Call backend
    setLoading(true);
    try {
      const res = await api.post('/chat', {
        userId,
        messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
      });
      setLoading(false);
      setTyping(false); // remove initial dots before sequenced reveal

      // Backend returns { messages: string[] }
      const bubbles: string[] = res.data.messages || [res.data.message || "i'm here 💗"];
      
      // Reveal them one by one with delays
      await revealBubbles(bubbles);

    } catch {
      setLoading(false);
      setTyping(false);
      addMessage({ role: 'assistant', content: 'sorry my brain glitched for a sec 😭 try again?', isNew: true });
      scrollToBottom();
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-background relative">
      {/* ─── Header ─── */}
      <header className="flex items-center justify-between px-4 py-3 bg-card/90 backdrop-blur-xl border-b border-border/50 sticky top-0 z-20">
        <Link href="/">
          <button className="p-2 -ml-2 rounded-full hover:bg-muted active:scale-95 transition-all text-primary">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </Link>
        <div className="flex flex-col items-center">
          <h1 className="font-semibold text-base tracking-tight">Mary</h1>
          <span className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block animate-pulse" />
            online
          </span>
        </div>
        <button 
          onClick={() => {
            if (confirm('Clear chat history?')) {
              useChatStore.getState().clearChat();
            }
          }}
          className="p-2 -mr-2 rounded-full hover:bg-muted active:scale-95 transition-all text-muted-foreground"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01" />
          </svg>
        </button>
      </header>

      {/* ─── Messages ─── */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pt-4 pb-4">
        {messages.map((msg) => (
          <ChatBubble 
            key={msg.id} 
            msg={msg} 
            animate={!!msg.isNew}
          />
        ))}

        <AnimatePresence>
          {(isTyping || isLoading) && <TypingDots />}
        </AnimatePresence>

        {isUploading && (
          <motion.div 
            className="flex justify-end mb-2"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          >
            <div className="bg-primary/10 text-primary rounded-2xl rounded-br-sm px-4 py-2 text-sm italic">
              uploading...
            </div>
          </motion.div>
        )}
      </div>

      {/* ─── Input Bar ─── */}
      <div className="p-3 bg-card/95 backdrop-blur-xl border-t border-border/50">
        <form onSubmit={sendMessage} className="flex flex-col gap-2">
          <AnimatePresence>
            {filePreview && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="relative w-20 h-20 rounded-xl border border-border shadow-sm ml-2 mb-1">
                  <Image src={filePreview} alt="Preview" fill className="object-cover rounded-xl" unoptimized />
                  <button
                    type="button"
                    onClick={clearFile}
                    className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center shadow-md hover:scale-110 transition-transform text-xs"
                  >
                    ×
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-end gap-2">
            <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" className="hidden" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>

            <div className="flex-1 bg-muted rounded-3xl border border-transparent focus-within:border-primary/20 transition-colors flex items-center px-4 py-1">
              <input
                id="chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="message mary..."
                className="w-full bg-transparent py-2 outline-none text-[15px]"
                disabled={isUploading}
                autoComplete="off"
              />
            </div>

            <button
              type="submit"
              disabled={(!input.trim() && !filePreview) || isUploading}
              className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex flex-shrink-0 items-center justify-center disabled:opacity-40 disabled:bg-muted disabled:text-muted-foreground transition-all shadow-sm active:scale-90"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
