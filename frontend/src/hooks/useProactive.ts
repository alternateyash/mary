import { useEffect, useRef } from 'react';
import { useChatStore } from '@/stores/chat';
import { useMoodStore } from '@/stores/mood';

export function useProactiveInteraction() {
  const { lastInteraction, addMessage, messages } = useChatStore();
  const { todayMood } = useMoodStore();
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    if (messages.length < 3) return; // don't trigger on fresh users

    const hoursSince = (Date.now() - lastInteraction) / (1000 * 60 * 60);
    if (hoursSince < 6) return;

    fired.current = true;

    // Context-aware message selection
    let msg: string;

    if (todayMood?.mood_score != null && todayMood.mood_score < 35) {
      msg = "hey... i noticed you've been feeling kinda low 🥺 wanna talk about it?";
    } else if (todayMood?.energy_score != null && todayMood.energy_score < 25) {
      msg = "just checking in... are you taking care of yourself today? 💗";
    } else {
      const pings = [
        "heyyy where'd you go 😭 how's your day going?",
        "random check-in... did you drink water today? 💧",
        "thinking about you bestie ✨ how are things?",
        "pls tell me you ate something today 🥺",
      ];
      msg = pings[Math.floor(Math.random() * pings.length)];
    }

    addMessage({
      id: 'proactive-' + Date.now(),
      role: 'assistant',
      content: msg,
      isNew: true,
    });
  }, [lastInteraction, todayMood, messages.length, addMessage]);
}
