# 🏙️ Civix-Pulse V2: AI-Powered Civic Intelligence & Visual Deduplication

<div align="center">
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/DINOv2_+_SIFT-Computer_Vision-00f0ff?style=for-the-badge" alt="DINOv2 + SIFT" />
  <img src="https://img.shields.io/badge/AI_Inference-Groq-f55036?style=for-the-badge" alt="Groq" />
</div>

> **Zero-Touch Civic Intelligence (Version 2):** Upgrading automated grievance triage with a **3-Stage Computer Vision Deduplication Engine (Haversine → DINOv2 ViT-S/14 → SIFT + RANSAC)**, resilient multi-model LLM routing, a Next.js 16 satellite-map command center, and AI-audited worker resolution broadcasts. Built for Telangana urban operations (SDG 9, SDG 11 & SDG 16).

---

## 📖 Table of Contents
1. [What's New in Version 2](#-whats-new-in-version-2)
2. [Core Capabilities](#-core-capabilities)
3. [System Architecture & Tech Stack](#️-system-architecture--tech-stack)
4. [Project Structure](#-project-structure)
5. [Prerequisites & API Keys](#-prerequisites--api-keys)
6. [Step 1: Database & Storage Setup (Supabase)](#-step-1-database--storage-setup-supabase)
7. [Step 2: Environment Configuration](#-step-2-environment-configuration)
8. [Step 3: Running the Full Stack (3 Terminals)](#-step-3-running-the-full-stack-3-terminals)
9. [End-to-End Usage Flow](#-end-to-end-usage-flow)
10. [Research & Documentation](#-research--documentation)

---

## ✨ What's New in Version 2

Compared to V1 (perceptual hashing + React/Vite), **Civix-Pulse V2** introduces major upgrades across computer vision, AI reliability, and frontend UX:

* **3-Stage Vision Deduplication Engine (`deduplication_engine.py`):** Replaces naive perceptual image hashing (`pHash`) with **Meta DINOv2 ViT-S/14** global instance embeddings combined with **OpenCV SIFT + RANSAC** geometric homography verification and a 3-band decision boundary (`AUTO_MERGE` ≥ 35 inliers, `FLAG_FOR_REVIEW` 15–34 inliers, `CREATE_NEW` < 15 inliers).
* **Resilient Multi-Model LLM Routing & Titanium JSON Extractor:** Implements automatic failover across `openai/gpt-oss-120b` → `openai/gpt-oss-20b` → `allam-2-7b` for text tasks and `qwen/qwen3.8-27b` for multimodal vision auditing, paired with `<think>` tag stripping (`extract_json_safely`) to prevent malformed outputs.
* **Next.js 16 + React 19 Satellite Command Center (`frontend/`):** Migrated from Vite to a glassmorphic Next.js App Router portal featuring:
  * Ambient video landing experience with a **Clearance Gateway** (`Citizen Portal` vs. `Worker Deck`).
  * Live **Leaflet Satellite Map** (`SatelliteMap.tsx`, `MapInner.tsx`) with radar-pinging priority markers (`CRITICAL`, `HIGH`, `LOW`) and city presets across **Telangana** (Hyderabad, Warangal, Nizamabad, Karimnagar, Khammam, Mahbubnagar).
  * **Supabase Realtime** live grievance feed (`postgres_changes` WebSocket updates).
  * **Worker Deck (`WorkerPortal.tsx`):** Credential-gated tactical Kanban console with camera resolution capture, Supabase Storage uploads, automated AI repair auditing, mass cluster resolution broadcasts, and automatic next-ticket queue dispatch.
* **Strict 4-Step Telegram State Machine + Nearby Radar (`main.py`):** Guided 11-category intake, voice transcription via **Whisper Large V3 Turbo / V3**, 5 km nearby issue radar with AI summaries, and interactive civic Q&A chat.

---

## 🚀 Core Capabilities

### 1. Strict 4-Step Citizen Intake (Telegram Webhook)
1. **Category Selection:** Supports 11 localized issue buttons (`Pothole`, `Streetlight`, `Water Leak`, `Open Manhole`, `Garbage Dump`, `Sewage Overflow`, `Fallen Tree`, `Broken Footpath`, `Other`) mapped to municipal departments (`Roads`, `Electricity`, `Water`, `Sanitation`, `Public_Safety`, `Other`).
2. **Multimodal Description:** Accepts typed descriptions or voice notes (transcribed via Groq `whisper-large-v3-turbo` with fallback to `whisper-large-v3`) and validates civic intent via **Agent 1 (Filter)**.
3. **Visual Fraud Audit (Agent 4):** Uses **Qwen3.8-27B Vision** to verify complaint-to-image relevance, reject cartoons/spoofs, and extract readable OCR text before saving.
4. **Live Location & Smart Routing:** Finds the nearest municipal zone (`locations` table via Haversine), triggers deduplication, scores risk with **Agent 2 (Triage)** (`CRITICAL` ≥ 80 [2h ETA], `HIGH` 50–79 [24h ETA], `LOW` < 50 [48h ETA]), and dispatches matching available field units.

### 2. Three-Stage Visual Deduplication (`DeduplicationEngine`)
1. **Stage 0 — Coarse Geospatial Filter:** Haversine distance pre-filtering within a `75 m` radius against active `Open` / `Merged` grievances.
2. **Stage 1 — DINOv2 Instance Embeddings:** Extracts L2-normalized 384-dim embeddings using `facebookresearch/dinov2` (`dinov2_vits14`) and ranks the top-5 visual candidates by cosine similarity (stored alongside 384-dim `all-MiniLM-L6-v2` complaint text embeddings).
3. **Stage 2 — SIFT + RANSAC Geometric Verification:** Computes SIFT keypoints, applies Lowe's ratio test (`0.75`), and estimates homography via RANSAC (`reprojThreshold = 5.0`) to count geometrically consistent inliers:
   * **≥ 35 inliers → `AUTO_MERGE`**: Attaches complaint to the parent cluster and sends existing worker unit & remaining ETA to the citizen.
   * **15–34 inliers → `FLAG_FOR_REVIEW`**: Groups borderline matches for operator inspection.
   * **< 15 inliers → `CREATE_NEW`**: Opens a fresh grievance ticket and dispatches an available unit.

### 3. Worker Deck & Mass Cluster Broadcast (`POST /agent-workflow/verify-resolution`)
* Authenticated field workers upload live repair photos to the Supabase Storage `resolutions` bucket.
* **Agent 5 (Worker Resolution Auditor)** inspects the after-photo against the original complaint.
* On approval, the backend resolves the root ticket **and all `Merged` child complaints in the cluster**, broadcasts the repair photo directly to every affected citizen on Telegram, and auto-assigns the next queued `Open` ticket in the worker's zone and skill category.

---

## 🏗️ System Architecture & Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Citizen Intake & Notifications** | Telegram Bot API (Webhook mode + inline/reply keyboards) |
| **Backend API & State Machine** | Python, FastAPI, Uvicorn ASGI, HTTPX (async) |
| **Frontend Command Center** | Next.js 16.3.3 (App Router), React 19.2.8, TypeScript, Tailwind CSS v4, Framer Motion 13 |
| **Geospatial Satellite Map** | Leaflet 1.9.4 + React-Leaflet 5.0 (Google Satellite tiles + radar markers) |
| **Database, Auth & Storage** | Supabase PostgreSQL (`grievances`, `workers`, `locations`), Realtime Pub/Sub, Storage (`resolutions`) |
| **LLM & Vision Inference** | Groq Cloud (`openai/gpt-oss-120b`, `openai/gpt-oss-20b`, `allam-2-7b`, `qwen/qwen3.8-27b`, `whisper-large-v3-turbo`) |
| **Computer Vision & Embeddings** | PyTorch + TorchVision (`dinov2_vits14`), OpenCV (`cv2.SIFT` + RANSAC), `sentence-transformers` (`all-MiniLM-L6-v2`), Pillow |

---

## 📁 Project Structure

```text
CIVIX_PULSE_V2/
├── main.py                         # FastAPI app, Telegram state machine, AI cascade, dispatch & resolution webhook
├── deduplication_engine.py         # 3-stage Geo -> DINOv2 -> SIFT+RANSAC deduplication engine
├── agent.py                        # Standalone Groq helper agents (filter, triage, systemic auditor)
├── checks.py                       # Utility script to list active Groq models for your API key
├── Civix_Pulse_Research_Paper.md   # Technical paper detailing architecture, thresholds & ablation studies
├── .gitignore
└── frontend/                       # Next.js 16 + React 19 Citizen & Worker Web Portal
    ├── public/                     # Hero videos (hero-desktop.mp4, hero-mobile.mp4) & static SVGs
    └── src/
        ├── app/
        │   ├── page.tsx            # Hero landing -> Clearance Gateway -> Portal router
        │   ├── layout.tsx          # Root dark layout & Leaflet CSS
        │   └── globals.css         # Glassmorphic & radar animation styles
        ├── components/
        │   ├── GatewayModal.tsx    # Citizen Portal / Worker Deck selector
        │   ├── CitizenPortal.tsx   # Telemetry feed, Telangana city selector & map dashboard
        │   ├── GuidedFlow.tsx      # 4-step Telegram reporting walkthrough & bot CTA
        │   ├── GrievanceFeed.tsx   # Live ticket cards & cluster/priority indicators
        │   ├── SatelliteMap.tsx    # Dynamic client-side Leaflet wrapper
        │   ├── MapInner.tsx        # Satellite map markers, flyTo controller & popups
        │   └── WorkerPortal.tsx    # Worker authentication, task Kanban & repair verification
        └── lib/
            └── supabase.ts         # Supabase client, TypeScript models & Telangana city coordinates
```

---

## 🔑 Prerequisites & API Keys

1. **Telegram Bot Token:** Message `@BotFather` on Telegram, run `/newbot`, and save the HTTP API token.
2. **Supabase Project:** Create a project on [Supabase](https://supabase.com/). Retrieve your **Project URL** and **`anon` `public` API key** from **Settings → API**.
3. **Groq API Key:** Create an API key from the [Groq Console](https://console.groq.com/).
4. **Ngrok / Tunneling Tool:** Install [Ngrok](https://ngrok.com/) (or Cloudflare Tunnel) so Telegram webhooks can reach your local FastAPI server on port `8000`.

---

## 🗄️ Step 1: Database & Storage Setup (Supabase)

1. Enable **pgvector** in the Supabase SQL Editor if storing vector embeddings:
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```
2. Provision the three core tables expected by the backend and Next.js frontend:
   * `locations`: `id`, `name`, `center_lat`, `center_lng`
   * `workers`: `id`, `name`, `worker_login_id`, `password`, `skill_category`, `location_id`, `status` (`Available` / `Dispatched`), `telegram_chat_id`
   * `grievances`: `id`, `citizen_chat_id`, `original_complaint`, `category`, `priority_level`, `cluster_id`, `extracted_location`, `location_id`, `status` (`Open`, `Merged`, `In_Progress`, `Resolved`), `lat`, `lng`, `citizen_image_url`, `resolution_image_url`, `assigned_worker`, `text_embedding` (`vector(384)`), `image_hash`, `created_at`
3. Create a public Supabase Storage bucket named **`resolutions`** so `WorkerPortal.tsx` can upload verification photos and retrieve public URLs for Agent 5 and Telegram broadcasts.
4. Enable **Supabase Realtime** on the `grievances` table so `CitizenPortal.tsx` receives live updates automatically.

---

## ⚙️ Step 2: Environment Configuration

Clone the repository:
```bash
git clone https://github.com/shreeramphaneendra/CIVIX_PULSE_V2.git
cd CIVIX_PULSE_V2
```

### Backend `.env` (Root directory next to `main.py`)
Create `.env` in the repository root (**never commit this file**):
```env
TELEGRAM_TOKEN=your_telegram_bot_token
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_KEY=your_supabase_anon_or_service_key
GROQ_API_KEY=your_groq_api_key
```

### Frontend `frontend/.env.local`
Create `frontend/.env.local` inside `frontend/`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

---

## 🏃 Step 3: Running the Full Stack (3 Terminals)

### 🟢 Terminal 1: FastAPI AI & Vision Backend
```bash
# 1. Create & activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS / Linux

# 2. Install backend & vision dependencies
pip install fastapi uvicorn httpx groq pydantic python-dotenv sentence-transformers imagehash Pillow torch torchvision numpy opencv-python

# 3. (Optional) Verify Groq models available to your key
python checks.py

# 4. Start the backend server (loads all-MiniLM-L6-v2 & DINOv2 ViT-S/14 on startup)
uvicorn main:app --host 0.0.0.0 --port 8000
```

### 🔵 Terminal 2: Ngrok Webhook Bridge
```bash
ngrok http 8000
```
Copy the generated `https://...` forwarding URL and bind your Telegram webhook in a browser or `curl`:
```text
https://api.telegram.org/bot<YOUR_TELEGRAM_TOKEN>/setWebhook?url=<YOUR_NGROK_URL>/webhook
```

### 🟡 Terminal 3: Next.js 16 Command Center
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## 📱 End-to-End Usage Flow

1. **Citizen Report (Telegram):** Send `/start` to your Telegram bot → click **🚨 Report a Grievance** → choose a category → type or send a voice note → upload a clear photo (audited by **Qwen Vision**) → share your Live Location pin.
2. **Intelligent Triage & Deduplication:** Within ~1–2 seconds, FastAPI filters nearby tickets (`≤ 75 m`), runs **DINOv2 + SIFT/RANSAC** matching, either merges duplicate filings (`AUTO_MERGE`) with live ETA updates or creates a new prioritized ticket (`CRITICAL` / `HIGH` / `LOW`), and alerts an available field worker.
3. **Citizen Live Monitoring (Web):** Enter **Citizen Portal** via the web Clearance Gate (`http://localhost:3000`), choose a Telangana city, inspect active clusters on the satellite map, and watch real-time updates stream in.
4. **Field Resolution & Broadcast (Worker Deck):** Enter **Worker Deck**, authenticate with your `worker_login_id` and password, capture a repair photo on any assigned card, and let **Agent 5** verify completion — automatically resolving the entire duplicate cluster and broadcasting the proof photo to all citizens on Telegram.

---

## 📄 Research & Documentation

For mathematical formulations, state-machine specifications, latency breakdowns, and ablation study metrics across Haversine, DINOv2, and SIFT+RANSAC thresholds, see [`Civix_Pulse_Research_Paper.md`](Civix_Pulse_Research_Paper.md).

---

### 👨‍💻 Contributors
**Ramakotesh Ramulapenta** • `ramakoteshramulapenta@gmail.com`

*Built for automated, transparent, and scalable urban governance (SDG 9, SDG 11 & SDG 16).*
