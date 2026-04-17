# Mary — Personal Emotional & Health Companion

A full production-ready PWA, built specially for teenage girls. It features a soft pastel aesthetic, smooth Framer Motion animations, a 0-100 slider mood tracker, cycle tracking, a journal, and a personalized AI assistant.

## Tech Stack
* **Frontend:** Next.js 15 (App Router), Tailwind CSS, Framer Motion, Zustand, Recharts, Axios
* **Backend:** Node.js (Express), Multer, Sharp
* **Database & Storage:** Supabase (PostgreSQL)
* **AI:** OpenAI GPT-4o-mini

## Features
- **Daily Check-in:** Log mood, energy, and stress on 0-100 sliders.
- **AI Chat Assistant ("Mary"):** Empathetic companion with image context support and typing indicators.
- **Journal:** Secure personal journal.
- **Period Tracker:** Cycle phase analysis and visualization.
- **Trends:** Weekly mood charting.
- **Settings:** Pastel themes (Rose, Lavender, Mint, Peach, Sky), Dark Mode, and PIN Lock.

## Setup Instructions

### 1. Environment Configuration

**Backend (`backend/.env`):**
```env
PORT=3001
CORS_ORIGIN=http://localhost:3000
SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_KEY=YOUR_SUPABASE_SERVICE_KEY
AI_API_KEY=YOUR_OPENAI_API_KEY
```

**Frontend (`frontend/.env`):**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 2. Install Dependencies

In a terminal, open `backend`:
\`\`\`bash
cd backend
npm install
\`\`\`

In another terminal, open `frontend`:
\`\`\`bash
cd frontend
npm install
\`\`\`

### 3. Run Locally

Start the backend:
\`\`\`bash
cd backend
node src/index.js
\`\`\`

Start the frontend:
\`\`\`bash
cd frontend
npm run dev
\`\`\`
Visit `http://localhost:3000` to interact with Mary.

## Deployment Strategy
1. **Database:** Supabase is fully managed. Keep it on the `ap-southeast-1` region.
2. **Backend (Express):** Deploy via Render or Railway using the GitHub repository. Ensure the build command `npm install` and start command `node src/index.js` are set. Add the `.env` variables to the Render/Railway dashboard.
3. **Frontend (Next.js):** Deploy seamlessly via Vercel. Connect your repository, set the build framework to Next.js, and inject the `NEXT_PUBLIC_API_URL` environment variable pointing to the production backend URL.
4. **Mobile App:** Use Capacitor (`npx cap init`) inside the frontend directory, build the next.js app, and `npx cap sync android` to convert it into a native Android app!
