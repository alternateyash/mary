import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

interface TypewriterBubbleProps {
  content: string;
  isUser: boolean;
  imageUrl?: string;
  isLast: boolean;
  onComplete?: () => void;
}

export function TypewriterBubble({ content, isUser, imageUrl, isLast, onComplete }: TypewriterBubbleProps) {
  const [displayedText, setDisplayedText] = useState(isUser ? content : "");
  const [isTypingIndicator, setIsTypingIndicator] = useState(!isUser);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isUser) {
      setDisplayedText(content);
      return;
    }

    // Dynamic Human-Like Delay
    const baseDelay = 1200;
    const factor = 20; // 20ms per character mapped thinking
    const delay = Math.min(baseDelay + (content.length * factor), 4500);

    let idx = 0;
    let typeInterval: NodeJS.Timeout;

    const startTyping = () => {
      setIsTypingIndicator(false);
      typeInterval = setInterval(() => {
        setDisplayedText((prev) => {
          const next = content.slice(0, idx + 1);
          idx++;
          if (idx >= content.length) {
            clearInterval(typeInterval);
            if (onComplete) onComplete();
          }
          return next;
        });
        
        // Auto-scroll logic strictly bounded
        if (isLast) {
          const container = document.getElementById('chat-scroll-container');
          if (container) container.scrollTop = container.scrollHeight;
        }

      }, 15); // Streaming speed
    };

    const delayTimeout = setTimeout(startTyping, delay);

    return () => {
      clearTimeout(delayTimeout);
      if (typeInterval) clearInterval(typeInterval);
    };
  }, [content, isUser, isLast]);

  let displayContent = displayedText;
  if (isUser && displayContent.startsWith('[User uploaded an image.')) {
    displayContent = displayContent.replace(/\[User uploaded an image\.\s?(.*?)\]/, '$1').trim();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex flex-col mb-6 w-full ${isUser ? 'items-end' : 'items-start'}`}
    >
      {/* Assistant Avatar Label */}
      {!isUser && (
        <span className="text-xs text-muted-foreground ml-2 mb-1">Mary 💗</span>
      )}
      
      {isTypingIndicator ? (
         <div className="bg-card border border-border rounded-2xl rounded-bl-sm px-4 py-4 shadow-sm flex items-center gap-1 w-fit">
            <motion.div className="w-1.5 h-1.5 rounded-full bg-primary/60" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
            <motion.div className="w-1.5 h-1.5 rounded-full bg-primary/60" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
            <motion.div className="w-1.5 h-1.5 rounded-full bg-primary/60" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} />
         </div>
      ) : (
        <div 
          className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${
            isUser 
              ? 'bg-primary text-primary-foreground rounded-br-sm' 
              : 'bg-card border border-border text-card-foreground rounded-bl-sm'
          }`}
        >
          {imageUrl && (
            <div className="mb-2 rounded-lg overflow-hidden relative w-full aspect-square max-w-[200px]">
              <Image 
                src={imageUrl} 
                alt="Upload" 
                fill 
                className="object-cover"
                unoptimized
              />
            </div>
          )}
          {displayContent && (
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{displayContent}</p>
          )}
        </div>
      )}
    </motion.div>
  );
}
