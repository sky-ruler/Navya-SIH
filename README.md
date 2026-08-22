# NAVYA

**AI-powered post-harvest quality monitoring for small-scale tomato farmers.**

NAVYA is an IoT + AI system that continuously tracks the freshness of harvested tomatoes in storage using a low-cost ESP32 sensor unit and computer vision. It tells farmers and aggregators exactly when to sell, move, or process a batch — before spoilage hits.

Built for **Smart India Hackathon 2026**.

---

## The Problem

30–40% of harvested produce in India is lost post-harvest. Small farmers storing tomatoes have no reliable way to know how fast their batch is deteriorating. By the time visible spoilage appears, market value is already gone.

## Our Solution

A small hardware unit (ESP32 + sensors) sits inside a storage chamber and reads temperature, humidity, and VOC gas levels every few hours. Combined with camera snapshots of the produce, two AI models assess the current deterioration stage and output a specific action recommendation — in real time, on a web dashboard the farmer can open on any phone or laptop.

---

## How It Works

```
ESP32 Unit (in storage chamber)
  ├── DHT22       →  Temperature + Humidity
  ├── MQ-135      →  VOC / Gas (ethylene proxy)
  └── ESP32-CAM   →  Produce image

         │  POST every 4 hours
         ▼

Next.js API  →  Saves to SQLite  →  Calls FastAPI ML Server
                                           │
                              ┌────────────┴────────────┐
                              │                         │
                       XGBoost Model           EfficientNetB0
                       (sensor signals)        (produce image)
                              │                         │
                              └────────────┬────────────┘
                                           │
                                    Fusion Prediction
                                           │
                          Risk Level · Stage · Recommendation
                                           │
                                    Dashboard UI
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router), TypeScript |
| State | Zustand |
| Charts | Recharts |
| Database | SQLite via Prisma 7 + better-sqlite3 |
| Sensor AI | XGBoost — risk classification + deterioration staging |
| Vision AI | EfficientNetB0 — 6-head produce quality scoring |
| Inference API | FastAPI + Uvicorn |
| Hardware | ESP32 (DHT22 + MQ-135 + OV2640 camera) |

---

## AI Models

### 1. Sensor Model — XGBoost

Takes environmental readings and outputs deterioration predictions.

**Inputs:** temperature, humidity, VOC raw value, VOC % change from baseline, days since harvest, derived stress features

**Outputs:**
- Risk Level → LOW / MEDIUM / HIGH / VERY_HIGH
- Deterioration Stage → stage_1_fresh → stage_5_severe
- Condition Score → 0–100

**Why XGBoost:** Best-in-class for tabular/time-series sensor data. Fast inference, highly interpretable, no GPU required.

---

### 2. Vision Model — EfficientNetB0

Takes a produce image and scores its visual quality across 6 dimensions.

**Architecture:**
```
Input Image (224×224)
        ↓
EfficientNetB0 Backbone (pretrained on ImageNet)
        ↓
Shared Neck: Linear(1280→512) → BatchNorm → ReLU → Dropout
        ↓
┌── head_ripeness   →  5-class (fresh / ripening / ripe / overripe / deteriorating)
├── head_quality    →  Visual quality score  (0–100)
├── head_defect     →  Defect probability    (0–1)
├── head_color      →  Color health          (0–1)
├── head_shrivel    →  Shriveling score      (0–1)
└── head_bruise     →  Bruising score        (0–1)
```

**Why EfficientNetB0:** Lightweight enough to run on CPU, pretrained on 14M images so it understands textures, color, and surface defects out of the box.

**Two-phase training:**
- Phase 1 — backbone frozen, only train the new heads
- Phase 2 — unfreeze last 2 backbone blocks, fine-tune on produce images

---

### 3. Fusion

Not a trained model — a weighted combination of sensor and visual outputs:

| Signal | Weight |
|--------|--------|
| Sensor model | ~45% |
| Vision model | ~35% |
| Trend / rate of change | ~20% |

**Recommendation mapping:**

| Risk Level | Recommended Action |
|-----------|-------------------|
| LOW | Monitor. Next check in 24h. |
| MEDIUM | Increase monitoring frequency. |
| HIGH | Prioritize for immediate sale. |
| VERY_HIGH | Process or inspect immediately. |

---

## Project Structure

```
navya/
├── src/
│   ├── app/
│   │   ├── page.tsx                   # Landing page
│   │   ├── signin/                    # Login
│   │   ├── register/                  # Registration
│   │   └── (app)/                     # Authenticated pages
│   │       ├── dashboard/             # Main dashboard
│   │       ├── batches/               # Batch list
│   │       │   └── [id]/              # Batch detail
│   │       │       ├── page.tsx       # Assessment view
│   │       │       ├── story/         # Deterioration timeline + charts
│   │       │       └── passport/      # Printable quality passport
│   │       ├── analytics/             # Cross-batch trend charts
│   │       ├── scan/                  # QR batch scanner
│   │       └── settings/             # Alert thresholds
│   ├── app/api/
│   │   ├── batches/                   # GET list, POST create, GET [id]
│   │   ├── sensor-readings/           # GET history, POST from ESP32
│   │   ├── devices/                   # Device registration
│   │   └── ai-predictions/            # Manual prediction trigger
│   ├── lib/
│   │   ├── prisma.ts                  # Prisma client singleton
│   │   ├── types.ts                   # TypeScript types
│   │   └── utils.ts                   # Shared helpers
│   └── store/
│       └── navya-store.ts             # Zustand global store
├── prisma/
│   ├── schema.prisma                  # DB schema
│   └── seed.ts                        # Demo seed (3 batches, 2 devices)
├── ml/
│   ├── train.py                       # Training entrypoint
│   ├── requirements.txt
│   ├── data/
│   │   ├── generate_sensor_data.py    # Synthetic sensor dataset generator
│   │   └── generate_vision_data.py    # Vision label manifest generator
│   ├── training/
│   │   ├── train_sensor_model.py      # XGBoost training pipeline
│   │   └── train_vision_model.py      # EfficientNetB0 training pipeline
│   ├── inference/
│   │   ├── sensor_inference.py        # SensorPredictor class
│   │   └── vision_inference.py        # VisionPredictor class
│   └── api/
│       └── model_server.py            # FastAPI inference server
└── prisma.config.ts                   # Prisma 7 datasource config
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- Python 3.10+

### 1. Install dependencies

```bash
git clone https://github.com/Aribashakil20/navya.git
cd navya
npm install
```

### 2. Set up the database

```bash
# Create the database and run migrations
npx prisma migrate dev

# Seed with demo data (3 tomato batches + 2 ESP32 devices)
npx prisma db seed
```

### 3. Start the frontend

```bash
npm run dev
# → http://localhost:3000
```

The app runs fully on demo/seed data without the ML server.

### 4. Start the ML inference server (for real AI predictions)

```bash
cd ml
pip install -r requirements.txt

# Train models first (if not already trained)
python train.py --fast        # ~30 min on CPU
# or
python train.py               # full training, ~2 hrs on CPU

# Start inference server
uvicorn api.model_server:app --host 0.0.0.0 --port 8000
```

### 5. Connect ML server to the frontend

Create `.env.local` in the project root:
```
ML_SERVER_URL=http://localhost:8000
```

Restart `npm run dev`. The dashboard now uses live AI predictions.

---

## ESP32 Integration

Once your firmware is flashed, point it at this endpoint:

```
POST /api/sensor-readings
Content-Type: application/json

{
  "deviceId": "NAVYA-ESP32-001",
  "batchId":  "batch_001",
  "temperature": 24.5,
  "humidity":    68.2,
  "vocRaw":      445,
  "weightKg":    3.1
}
```

The server automatically:
1. Saves the reading to the database
2. Computes VOC % change from the batch's first reading (baseline)
3. Calls the ML server → saves the AI prediction
4. Updates the device `lastSeen` timestamp

### Register a new physical device

```bash
POST /api/devices
{
  "deviceId": "NAVYA-ESP32-003",
  "name": "Chamber Unit 3",
  "location": "Cold Storage B"
}
```

### Create a new batch via API

```bash
POST /api/batches
{
  "cropType":   "Tomatoes",
  "variety":    "Roma",
  "quantityKg": 4.5,
  "deviceId":   "NAVYA-ESP32-003"
}
```

---

## Key Pages

| Route | What you see |
|-------|-------------|
| `/dashboard` | Scan CTA, device status, attention alerts |
| `/batches` | All batches — condition score, risk level, days monitored |
| `/batches/[id]` | Full assessment — environment, visual quality, AI explanation |
| `/batches/[id]/story` | Deterioration trajectory chart + sensor trend graphs |
| `/batches/[id]/passport` | Printable quality certificate for buyers |
| `/analytics` | Side-by-side comparison of all batches over time |

---

## Database Schema

```
User
 └── Device
      └── Batch
           ├── SensorReading     (temperature, humidity, vocRaw, vocChange)
           ├── ImageAssessment   (visualQualityScore, ripenessStage, defectScore...)
           └── AIPrediction      (riskLevel, stage, confidence, recommendation)
```

---

## What's Done / What's Next

**Done**
- ESP32 sensor ingestion API
- XGBoost sensor model (risk + stage classification)
- EfficientNetB0 vision model (6-head quality scoring)
- FastAPI fusion inference server
- Full dashboard with live DB (no mock data)
- Batch journey, analytics, quality passport pages

**Still needed before production**
- `/api/image-assessments` route (camera upload → vision model)
- Real tomato sensor data → retrain models for accuracy
- Auth (JWT/session) for real multi-user access
- Auto-refresh dashboard when new readings arrive
- Mobile layout

---

## Team

**Team NAVYA** — Smart India Hackathon 2026
