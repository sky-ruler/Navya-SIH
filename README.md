# 🍃 Navya
**Post-Harvest AI & Supply Chain Intelligence**

Navya is an intelligent, full-stack post-harvest management system designed to minimize agricultural waste. Built for the **Smart India Hackathon (SIH) 2026**, Navya combines real-time IoT sensor telemetry with advanced computer vision models to predict crop deterioration, optimize shelf life, and streamline the supply chain between farmers and aggregators.

---

## 🌟 Key Features

*   **👥 Role-Based Authentication:** Unified, secure access for both **Farmers** (producers) and **Aggregators** (buyers). Uses privacy-first authentication (hashing 12-digit Aadhaar numbers).
*   **📊 IoT Sensor Telemetry:** Tracks environmental conditions (Temperature, Humidity, eCO2, VOC) during storage and transit.
*   **🧠 AI-Powered Deterioration Prediction:** A hybrid AI engine (PyTorch/XGBoost) that fuses environmental sensor data with visual assessments to predict exact shelf-life and spoilage risks.
*   **📷 Computer Vision Assessment:** Aggregators can snap photos of produce (e.g., Tomatoes) to automatically grade ripeness, bruising, and visual quality.
*   **📱 QR Code Traceability:** Seamless batch tracking via built-in QR generation and scanning, ensuring end-to-end provenance.
*   **💻 Modern, Earthy UI:** A beautiful, responsive interface designed with a cohesive "Modern Earthy" aesthetic, optimized for both desktop and mobile users.

---

## 🏗️ Architecture & Tech Stack

Navya is structured as a dual-service architecture:

### 1. Frontend & Core Backend (Next.js)
Handles the dashboard, authentication, database management, and UI rendering.
*   **Framework:** Next.js 16 (App Router, Turbopack)
*   **Database:** SQLite via Prisma ORM
*   **Auth:** NextAuth (Auth.js) with bcrypt credential hashing
*   **Styling:** Tailwind CSS + Vanilla CSS Tokens
*   **State & Charts:** Zustand, Recharts

### 2. AI Inference Engine (Python)
A dedicated microservice for running heavy machine learning models.
*   **API Framework:** FastAPI
*   **ML Models:** PyTorch, XGBoost, Scikit-learn
*   **Computer Vision:** OpenCV, TIMM
*   **Deployment Integration:** Automatically linked via `ML_SERVER_URL`

---

## 🚀 Local Development Setup

### Prerequisites
*   Node.js (v20+)
*   Python (3.10+)

### Step 1: Start the Next.js Web App
1. Clone the repository and navigate to the root directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Initialize the database and seed it with mock sensor data:
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   *The web app will be available at http://localhost:3000.*

### Step 2: Start the Python ML Server
1. Navigate to the `ml/` directory:
   ```bash
   cd ml
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Start the FastAPI server:
   ```bash
   uvicorn api.model_server:app --host 0.0.0.0 --port 8000 --reload
   ```
   *The ML server will be available at http://localhost:8000.*

---

## ☁️ Deployment

Navya is pre-configured for automated 1-click deployments using **Render Blueprints**.

1. Push your repository to GitHub.
2. Log into [Render](https://render.com) and create a new **Blueprint**.
3. Connect your repository. Render will automatically read the `render.yaml` file.
4. Render will simultaneously provision the Node.js Next.js app and the Python FastAPI ML service, securely networking them together.

Alternative deployment configs (`vercel.json`, `Dockerfile`, `docker-compose.yml`) are also included in the repository.

---

## 🛡️ Security & Privacy
*   **Aadhaar Security:** Aadhaar numbers are **never** stored in plain text. They are one-way hashed using `bcrypt` to ensure absolute compliance with data privacy regulations.
*   **Role Isolation:** Farmers can only access their own crop batches and devices, while Aggregators have elevated views for scanning and assessment.

---
*Built with ❤️ for Smart India Hackathon 2026.*
