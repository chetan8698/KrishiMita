# KrishiMitra AI - Smart Farming Advisory Platform

**KrishiMitra AI** is a production-ready, AI-powered smart farming advisory web application built for national-level hackathons. It is specifically designed to help farmers in rural India make data-driven agricultural decisions using soil parameters, weather intelligence, voice assistance, crop disease diagnostics, and personalized smart schedules.

---

## 🌟 Key Capabilities

1. **Smart Crop Advisory Engine (Core)**: Evaluates 8 soil/farm inputs (Soil Type, pH, Moisture, Temperature, Area, Water Source, Season, and Crop Rotation history) using a weighted algorithm to recommend the top 5 crops.
2. **Detailed Crop Report**: Generates deep cultivation insights (suitability, proyected yield, costs, and revenues) with print layouts to save reports as PDF files.
3. **Smart Farming Calendar**: Automatically maps key tasks (sowing, irrigations, fertilization, leaf inspection, and harvesting) with checklist states and notification reminders.
4. **Weather Intelligence**: Logs weather forecasts, triggers warnings (heavy rain, heatwaves), and updates irrigation advisories dynamically.
5. **Crop Disease scanner**: Diagnoses crop leaf photo uploads using Gemini Vision API (or mock rule-based diagnostic fallbacks) to output cures and prevention guides.
6. **Voice-Based AI Assistant**: Interacts in English, Hindi, or Marathi using browser-based Speech-to-Text and Text-to-Speech (native Web Speech API) connected to Gemini AI.
7. **Farmer Profile & Authentication**: Secure JWT-based registration and login preserving soil history and selected crops.
8. **Historical Farm Analytics**: Interactive trends charts of soil parameters (pH, moisture, temperature) and crop selection counts using Recharts, highlighting rotation warning notifications.

---

## 🛠️ Technology Stack

- **Frontend**: React.js (Vite), Tailwind CSS, React Router, Framer Motion, Recharts, Lucide Icons.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB with Mongoose ODM.
- **AI Core**: Gemini 1.5 Flash (via `@google/generative-ai`) & native browser Web Speech API.

---

## 📂 Project Directory Structure

```
krishimitra/
├── client/                     # React.js Frontend
│   ├── src/
│   │   ├── assets/             # Logo/Branding assets
│   │   ├── components/         # Navbar, Sidebar components
│   │   ├── context/            # Auth, Language, and Theme contexts
│   │   ├── pages/              # 12 required views
│   │   ├── utils/              # API fetch helper and translations dict
│   │   ├── App.jsx             # Routes mounting and layout shell
│   │   ├── main.jsx            # Context injection
│   │   └── index.css           # Styling base and utilities
│   ├── index.html              # Core template and Google Fonts
│   ├── tailwind.config.js      # Theme colors (Green/Amber/Earth)
│   └── package.json            # Client dependencies
│
└── server/                     # Node.js/Express Backend
    ├── config/                 # MongoDB database connector
    ├── data/                   # Crops base dataset
    ├── middleware/             # JWT auth interceptors
    ├── models/                 # 10 Mongoose schemas
    ├── routes/                 # Express API routes
    ├── utils/                  # Recommendation scores and Gemini wrappers
    ├── server.js               # Entry point with auto-seeding
    └── package.json            # Server dependencies
```

---

## 🚀 Setup & Execution Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MongoDB](https://www.mongodb.com/) (running locally on port 27017 or a MongoDB Atlas URI)

---

### Step 1: Configure Backend Server

1. Open a terminal and navigate to the server folder:
   ```bash
   cd server
   ```
2. Install Node.js packages:
   ```bash
   npm install
   ```
3. Open `server/.env` and enter your configurations:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/krishimitra
   JWT_SECRET=krishimitra_secret_jwt_key_2026_hackathon
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *Note: If no `GEMINI_API_KEY` is provided, the backend will gracefully use high-quality local mock advisory responses so the system remains fully operational and demoable.*

4. Launch the backend server:
   ```bash
   npm run dev
   ```
   *Note: The server will connect to MongoDB and automatically seed 10+ major Indian crops from `server/data/crops_dataset.json` on startup.*

---

### Step 2: Configure Frontend Client

1. Open a new terminal window and navigate to the client folder:
   ```bash
   cd client
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Boot the Vite React development server:
   ```bash
   npm run dev
   ```
4. Open the displayed local URL (typically `http://localhost:5173`) in your browser to access **KrishiMitra AI**.

---

## 🧪 Testing and Verification

To verify that the recommendation scoring algorithm executes and complies with weight specifications, run the script included in the server codebase:
```bash
cd server
node scratch/verify_recommendations.js
```
This script runs simulation tests (ideal crop setups vs. crops with repeat crop rotation penalties) and prints individual scoring parameter breakdowns to ensure mathematical correctness.
