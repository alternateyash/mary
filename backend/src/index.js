import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Routes
import chatRoutes from './routes/chat.js';
import summarizeRoutes from './routes/summarize.js';
import uploadRoutes from './routes/upload.js';
import moodRoutes from './routes/mood.js';

app.use('/api/chat', chatRoutes);
app.use('/api/summarize', summarizeRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/mood', moodRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});
