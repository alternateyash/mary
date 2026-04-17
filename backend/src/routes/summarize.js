import express from 'express';
import { openai, SUMMARY_SYSTEM_PROMPT } from '../services/ai.js';
import { supabase } from '../services/supabase.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { userId = '00000000-0000-0000-0000-000000000001', date } = req.body;
    
    const summaryDate = date || new Date().toISOString().split('T')[0];

    // Get today's mood data
    const { data: moods, error } = await supabase
      .from('moods')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', `${summaryDate}T00:00:00Z`)
      .lt('created_at', `${summaryDate}T23:59:59Z`)
      .order('created_at', { ascending: false });
      
    if (error) throw error;
    
    if (!moods || moods.length === 0) {
       return res.status(400).json({ error: 'No mood data found for today to summarize.' });
    }

    // Average the scores or just take the most recent
    const latestMood = moods[0];

    // Call OpenAI to generate summary
    const promptParams = `
User's data for today:
Mood Score: ${latestMood.mood_score}/100
Energy Score: ${latestMood.energy_score}/100
Stress Score: ${latestMood.stress_score}/100
Note: ${latestMood.note || 'None'}
`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SUMMARY_SYSTEM_PROMPT },
        { role: 'user', content: promptParams }
      ],
      response_format: { type: "json_object" }
    });

    const summaryContent = JSON.parse(completion.choices[0]?.message?.content || '{}');

    // Save or update summary in DB
    const { data: existingSummary } = await supabase
      .from('daily_summaries')
      .select('id')
      .eq('user_id', userId)
      .eq('summary_date', summaryDate)
      .single();

    if (existingSummary) {
      await supabase
        .from('daily_summaries')
        .update({
          overall_mood: summaryContent.overall_mood,
          insight: summaryContent.insight,
          tags: summaryContent.tags
        })
        .eq('id', existingSummary.id);
    } else {
      await supabase
        .from('daily_summaries')
        .insert({
          user_id: userId,
          summary_date: summaryDate,
          overall_mood: summaryContent.overall_mood,
          insight: summaryContent.insight,
          tags: summaryContent.tags
        });
    }

    res.json(summaryContent);

  } catch (error) {
    console.error('Summary error:', error);
    res.status(500).json({ error: 'Failed to generate summary' });
  }
});

export default router;
