import express from 'express';
import { supabase } from '../services/supabase.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { userId = '00000000-0000-0000-0000-000000000001', moodScore, energyScore, stressScore, note } = req.body;

    if (moodScore === undefined || energyScore === undefined || stressScore === undefined) {
      return res.status(400).json({ error: 'Scores are required' });
    }

    const { data, error } = await supabase
      .from('moods')
      .insert({
        user_id: userId,
        mood_score: moodScore,
        energy_score: energyScore,
        stress_score: stressScore,
        note: note
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);

  } catch (error) {
    console.error('Mood save error:', error);
    res.status(500).json({ error: 'Failed to save mood' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { userId = '00000000-0000-0000-0000-000000000001', days = 30 } = req.query;
    
    // We get past 'days' of moods
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - parseInt(days));

    const { data, error } = await supabase
      .from('moods')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', pastDate.toISOString())
      .order('created_at', { ascending: true });

    if (error) throw error;
    res.json(data);

  } catch (error) {
    console.error('Mood fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch moods' });
  }
});

export default router;
