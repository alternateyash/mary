import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  imageUrl?: string;
  isNew?: boolean;
}

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  isTyping: boolean;
  lastInteraction: number;
  _storeVersion: number; // for migration

  addMessage: (msg: Omit<Message, 'id' | 'createdAt'> & Partial<Pick<Message, 'id' | 'createdAt'>>) => void;
  setLoading: (loading: boolean) => void;
  setTyping: (typing: boolean) => void;
  clearChat: () => void;
}

function makeWelcome(): Message {
  return {
    id: 'welcome-msg',
    role: 'assistant',
    content: "hey!! i'm mary, your bestie 💗 how are you doing today?",
    createdAt: 0,
    isNew: false,
  };
}

const STORE_VERSION = 2;

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: [makeWelcome()],
      isLoading: false,
      isTyping: false,
      lastInteraction: 0,
      _storeVersion: STORE_VERSION,

      addMessage: (msg) => {
        const fullMsg: Message = {
          ...msg,
          id: msg.id || crypto.randomUUID?.() || Math.random().toString(36).substring(2, 11),
          createdAt: msg.createdAt || Date.now(),
        };
        if (fullMsg.id.startsWith('proactive') && get().messages.some(m => m.id === fullMsg.id)) return;

        set((state) => ({
          messages: [...state.messages, fullMsg],
          lastInteraction: msg.role === 'user' ? Date.now() : state.lastInteraction,
        }));
      },

      setLoading: (isLoading) => set({ isLoading }),
      setTyping: (isTyping) => set({ isTyping }),

      clearChat: () => {
        set({ messages: [makeWelcome()], isTyping: false, isLoading: false });
      },
    }),
    {
      name: 'mary-chat-storage',
      version: STORE_VERSION,
      migrate: (persisted: any, version: number) => {
        // If old version or corrupt data, reset entirely
        if (version < STORE_VERSION || !persisted || !Array.isArray(persisted.messages)) {
          return {
            messages: [makeWelcome()],
            isLoading: false,
            isTyping: false,
            lastInteraction: 0,
            _storeVersion: STORE_VERSION,
          };
        }
        // Strip old messages missing id field
        const cleaned = persisted.messages.filter((m: any) => m && m.id && m.role && m.content);
        return {
          ...persisted,
          messages: cleaned.length > 0 ? cleaned : [makeWelcome()],
          isLoading: false,
          isTyping: false,
          _storeVersion: STORE_VERSION,
        };
      },
      partialize: (state) => ({
        messages: state.messages.map(m => ({ ...m, isNew: false })),
        lastInteraction: state.lastInteraction,
        _storeVersion: state._storeVersion,
      }),
    }
  )
);
