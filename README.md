# 🛸 Real-Time ISS & News Dashboard

A production-ready full-stack dashboard built with **React + Vite + TailwindCSS** that tracks the International Space Station live, displays the latest global news, and features an AI chatbot powered by Mistral-7B.

![Dashboard Preview](./preview.png)

---

## ✨ Features

### 🛸 ISS Live Tracking
- Real-time position updates every **15 seconds**
- Interactive **Leaflet.js** map with custom ISS marker
- **Trajectory path** of last 15 positions with tooltips
- Lat/Lon, altitude, and **speed in km/h** (Haversine formula)
- **Reverse geocoding** — city/ocean/country name display
- Manual refresh button
- **People in Space** — total count + astronaut names
- Positions persisted in `localStorage`

### 📰 News Dashboard
- Fetches live news with **3-tier fallback** (GNews → The Guardian → HackerNews)
- Shows **10+ articles** with title, image, source, author, date, description
- **Search** and **sort** by date/source
- **15-minute localStorage cache**
- Loading skeletons and error handling with retry
- Responsive card grid

### 🤖 AI Chatbot (Strict RAG)
- Powered by **Mistral-7B-Instruct** via HuggingFace Inference API
- **RAG mode** — only answers using live ISS data + current news
- Floating action button (bottom-right)
- Typing indicator, animated window
- Last 30 messages stored in `localStorage`
- Suggested questions on first open

### 📊 Data Visualizations
- **ISS Speed Line Chart** — last 30 readings, avg reference line (Recharts)
- **News Distribution Donut Chart** — grouped by source, clickable to filter
- **Interactive Leaflet Map** — live marker, path overlay, position tooltips

### 🎨 UI/UX
- **Dark / Light mode** toggle with `localStorage` persistence
- Glassmorphism card design
- Smooth animations and hover effects
- Fully responsive (mobile/tablet/desktop)
- Toast notifications
- Loading skeletons everywhere

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <repo-url>
cd ISS-Dashboard
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_NEWS_API_KEY=your_gnews_api_key_here
VITE_AI_TOKEN=your_huggingface_token_here
```

> **Note:** The app works without API keys using free fallback APIs (The Guardian + HackerNews). The AI chatbot requires a HuggingFace token.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔑 API Setup Guide

### HuggingFace Token (Required for AI Chatbot)
1. Go to [https://huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
2. Create a new token with **Read** permissions
3. Add to `.env` as `VITE_AI_TOKEN=hf_xxxx...`

### GNews API Key (Optional — free fallback exists)
1. Go to [https://gnews.io](https://gnews.io) and sign up for free
2. Free tier: 100 requests/day
3. Add to `.env` as `VITE_NEWS_API_KEY=your_key_here`

### ISS APIs (No key required)
- Primary: `https://api.wheretheiss.at/v1/satellites/25544`
- Fallback: `https://api.open-notify.org/iss-now.json`

---

## 🏗️ Project Structure

```
ISS-Dashboard/
├── src/
│   ├── components/
│   │   ├── Header.jsx              # Sticky header with theme toggle
│   │   ├── ISSMap.jsx              # Leaflet map with ISS marker + path
│   │   ├── ISSStats.jsx            # Stats grid cards
│   │   ├── PeopleInSpace.jsx       # Astronaut panel
│   │   ├── SpeedChart.jsx          # Recharts line chart
│   │   ├── NewsDistributionChart.jsx # Recharts donut chart
│   │   ├── NewsDashboard.jsx       # News grid with search/sort
│   │   └── ChatBot.jsx             # AI chatbot floating window
│   ├── context/
│   │   ├── ThemeContext.jsx        # Dark/light theme state
│   │   └── DashboardContext.jsx    # Shared ISS + news state
│   ├── hooks/
│   │   ├── useISS.js               # ISS polling + Haversine speed
│   │   ├── useNews.js              # News fetch + 15-min cache
│   │   └── useChat.js              # Mistral chat with RAG context
│   ├── services/
│   │   ├── issService.js           # ISS API calls + geocoding
│   │   ├── newsService.js          # Cascading news API fallback
│   │   └── aiService.js            # HuggingFace Mistral inference
│   ├── constants/
│   │   └── index.js                # All API URLs, keys, intervals
│   ├── utils/
│   │   └── helpers.js              # Haversine, formatting, localStorage
│   ├── App.jsx                     # Root component with layout
│   ├── main.jsx                    # React entry point
│   └── index.css                   # Global styles + Tailwind
├── index.html                      # HTML entry with SEO meta tags
├── vite.config.js                  # Vite + code splitting config
├── tailwind.config.js              # Tailwind dark mode + theme
├── .env                            # API keys (gitignored)
├── .gitignore
└── README.md
```

---

## 🚢 Deployment (Vercel)

### Option 1 — Vercel CLI

```bash
npm install -g vercel
vercel --prod
```

### Option 2 — Vercel Dashboard

1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project**
3. Import your repository
4. Set **Framework Preset** to `Vite`
5. Add environment variables:
   - `VITE_NEWS_API_KEY`
   - `VITE_AI_TOKEN`
6. Click **Deploy**

### Build Command
```bash
npm run build
```

### Output Directory
```
dist/
```

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | React 18 + Vite 5 |
| Styling | TailwindCSS 3 |
| Map | Leaflet.js + react-leaflet |
| Charts | Recharts |
| HTTP | Axios |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| AI | HuggingFace Inference (Mistral-7B) |
| Persistence | localStorage |

---

## 📝 Notes

- ISS APIs are free and require no authentication
- The Guardian "test" API key works for development (limited to non-commercial use)
- HackerNews Algolia API is completely free with no rate limits
- The AI chatbot enforces **strict RAG** — it cannot answer questions outside the live dashboard data
- All API keys are accessed via `import.meta.env.VITE_*` — never hardcoded

---

## 📄 License

MIT
