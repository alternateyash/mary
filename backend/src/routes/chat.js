import express from 'express';
import { openai, supermemory, CHAT_SYSTEM_PROMPT } from '../services/ai.js';
import { supabase } from '../services/supabase.js';
import { chatRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/', chatRateLimiter, async (req, res) => {
  try {
    const { messages, userId = '00000000-0000-0000-0000-000000000001' } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    // Save ALL new user messages to DB (supports multi-message sending)
    const userMessages = messages.filter(m => m.role === 'user');
    const lastUserMsg = userMessages[userMessages.length - 1];
    const userContent = lastUserMsg?.content || '';

    if (lastUserMsg) {
      await supabase.from('chat_messages').insert({
        user_id: userId,
        role: 'user',
        content: userContent
      });

      // Save to Supermemory asynchronously
      supermemory.add({ content: userContent }).catch(e => console.error("Supermemory Add Error:", e));
    }

    // Retrieve memory context from Supermemory
    let memoryContext = '';
    try {
       const memResponse = await supermemory.search.documents({ q: userContent });
       if (memResponse && memResponse.results && memResponse.results.length > 0) {
          // Supermemory returns { chunks: [{ content: "..." }] } on each result document
          const topMemories = memResponse.results.slice(0, 3).map((r) => {
             const chunkContent = r.chunks && r.chunks[0] ? r.chunks[0].content : '';
             return chunkContent || r.title || '';
          }).filter(Boolean);

          if (topMemories.length > 0) {
            memoryContext = "Context about this user from past conversations: " + topMemories.join(" | ");
          }
       }
    } catch(e) {
       console.error("Supermemory Search Error:", e);
    }

    const enhancedSystemPrompt = memoryContext 
      ? CHAT_SYSTEM_PROMPT + "\n\n" + memoryContext 
      : CHAT_SYSTEM_PROMPT;

    // Build AI messages — only send last 20 messages for context window
    const recentMessages = messages.slice(-20);
    const aiMessages = [
      { role: 'system', content: enhancedSystemPrompt },
      ...recentMessages.map(m => ({
        role: m.role,
        content: m.content
      }))
    ];

    // Call OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: aiMessages,
      max_tokens: 400,
    });

    const rawResponse = completion.choices[0]?.message?.content?.trim() || "i'm here for you 💗";
    console.log("AI raw response:", rawResponse);

    // Split by ||| delimiter into separate text bubbles
    const bubbles = rawResponse
      .split('|||')
      .map(s => s.trim())
      .filter(Boolean);

    // Save full response to DB
    await supabase.from('chat_messages').insert({
      user_id: userId,
      role: 'assistant',
      content: rawResponse.replace(/\|\|\|/g, '\n')
    });

    // Return array of message bubbles
    res.json({ messages: bubbles });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

export default router;
