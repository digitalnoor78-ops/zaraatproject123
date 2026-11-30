# ZARAA – AI Agriculture & Farming Assistant

**Tagline:** *Smart Farming. Smarter Future.*

ZARAA is a full-stack smart agriculture platform built with **React**, **Vite**, **Tailwind CSS**, **Express**, **Firebase (Authentication, Cloud Firestore, Firebase Storage)**, and **Google Gemini AI** (server-side).

---

## Key Features

### Public Farming Platform (14 Pages)
- **Home**: Hero banner, rotating 3-message top announcement bar (4-second auto-cycle), AI Farming Assistant preview, featured crops, gallery preview, disease detection overview, video guides, voice guide intro, seasonal calendar, water/fertilizer/crop management highlights, contact section, and footer.
- **About ZARAA**: Platform mission, vision, and agricultural technology pillars.
- **Crop Library & 5 Detailed Crop Pages**: *Wheat – Gandum*, *Rice – Chawal*, *Cotton – Kapas*, *Maize – Makai*, and *Sugarcane – Ganna* with search, category filtering, climate, soil, sowing season, seed selection, land preparation, irrigation schedule, fertilizer doses, pests & diseases, prevention, harvesting, duration, and farmer tips.
- **Crop Gallery**: Category-filtered agricultural photography with full-screen lightbox preview.
- **AI Crop Disease Detection**: Leaf/crop image upload analyzed by Gemini Vision AI with structured symptoms, causes, prevention, treatment guidance, and uncertainty warnings for unclear/non-plant images.
- **AI Farming Assistant**: Bilingual English and Urdu (`اردو`) farming advisor with saved chat history for signed-in farmers.
- **Farming Videos**: Categorized educational video library with responsive players.
- **Voice Guide**: Microphone recording + Gemini audio transcription, AI agricultural response, and Gemini Text-to-Speech audio playback (with Web Speech fallback).
- **Knowledge Center**: 12 bilingual Urdu/English agricultural articles with search and detail views.
- **Crop Calendar, Water Management, Fertilizer Management, Crop Management, Contact Us**: Complete seasonal and resource management portals plus live Firestore inquiry/request submission.

### Farmer Portal & Authentication
- **Sign Up** (`/signup`), **Login** (`/login`), **Forgot Password** (`/forgot-password`)
- **Farmer Dashboard** (`/dashboard`): Saved crops, AI chat history, disease scan history, farming advisory requests, and feedback submission.
- **User Profile** (`/profile`): Edit farmer profile, location, farm size, primary crop, and notification preferences.

### WordPress-Style Admin Dashboard (`/admin/login` & `/admin`)
- Separate protected admin login linked as **Admin Sign In** in the public footer (no public admin sign-up).
- 28-item sidebar covering Dashboard Overview, Crops Management, Add New Crop, Crop Categories, Crop Gallery, Disease Library, Disease Detection Records, Media Library, Pages Management, Farming Videos, Voice Guide Settings, Knowledge Base, AI Assistant Settings, Crop Calendar, Water/Fertilizer/Crop Management, Farmer Management, Farming Requests, Farmer Feedback, Website Customization, Logo Management, Banner Management, Announcement Management, Analytics & Reports, Admin Profile, Settings, and Logout.
- Non-destructive Firestore seeding (`Seed Missing Default Data` adds only missing default records without overwriting existing entries).

---

## Local Development Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and set your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   - `GEMINI_API_KEY`: Server-side Gemini API key (never exposed to browser clients).
   - `APP_URL`: Local or deployed application URL.

3. **Run the full-stack server (Vite + Express API on port 3000)**
   ```bash
   npm run dev
   ```

4. **Type check and production build**
   ```bash
   npm run lint
   npm run build
   ```

---

## Firebase Console Configuration Checklist

The Firestore database (`ai-studio-0fce4fbc-f305-4f99-96f5-b5a4e9d35e6d`) and rules (`firestore.rules`) are provisioned for project `shining-vehicle-jbpf3`. Complete these two items in the [Firebase Console](https://console.firebase.google.com/project/shining-vehicle-jbpf3):

1. **Enable Email/Password Authentication**
   - Go to **Authentication > Sign-in method**.
   - Enable **Email/Password** alongside **Google** so farmers and admins can sign up and log in with email & password.
2. **Deploy Firebase Storage Rules**
   - Go to **Storage** in Firebase Console (ensure the bucket `shining-vehicle-jbpf3.firebasestorage.app` is initialized).
   - Apply the rules from `storage.rules` (enforces public reads on `/zaraa/public/**`, admin-only writes with file type/size limits, and per-farmer private uploads on `/zaraa/farmers/{userId}/**`).
3. **Administrator Access**
   - The bootstrapped project owner email (`digitalnoor78@gmail.com` with verified email) is authorized in `firestore.rules`, `storage.rules`, and `/api/auth/verify-admin`.
   - Additional administrators can be added inside **Admin Dashboard > Admin Profile**, which registers verified UIDs in the Firestore `/admins/{uid}` collection.

---

## GitHub & Netlify Deployment

- `netlify.toml` and `public/_redirects` are included for clean React Router SPA routing (`/* -> /index.html 200`).
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Important Note on AI Endpoints:** In AI Studio / Node hosting, `server.ts` serves both the Express `/api/ai/*` proxy routes (keeping `GEMINI_API_KEY` server-side) and the compiled `dist` bundle via `npm start`. If deploying strictly as a static frontend on Netlify without the Express Node server, add Netlify Functions under `netlify/functions/` mirroring `/api/ai/*` and `/api/auth/verify-admin`, and set `GEMINI_API_KEY` in **Netlify Site Settings > Environment variables** (never expose `GEMINI_API_KEY` as a `VITE_` variable).
