# IrisAI v2.0 — Complete Redesign Blueprint

## Executive Summary
Complete architectural overhaul of IrisAI: replacing MobileNetV2 with EfficientNetV2-S, adding mandatory iris segmentation via lightweight U-Net, building interactive iris cropper, and elevating the frontend to clinical-grade SaaS quality with Framer Motion + shadcn/ui.

---

## 1. New Folder Structure

```
cipher-student-main-main/
├── backend/
│   ├── app/
│   │   ├── __init__.py              # App factory (unchanged)
│   │   ├── config.py                # + MODEL_VERSION, SEGMENTATION_MODEL_PATH
│   │   ├── extensions.py
│   │   ├── models/                  # SQLAlchemy (unchanged)
│   │   ├── routes/
│   │   │   ├── prediction_routes.py # Updated: calls pipeline service
│   │   │   ├── report_routes.py
│   │   │   ├── auth_routes.py
│   │   │   └── history_routes.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── predictor.py         # REPLACED: EfficientNetV2-S classifier
│   │   │   ├── segmentor.py         # NEW: U-Net iris segmentation
│   │   │   ├── preprocessor.py      # NEW: CLAHE, reflection removal, normalization
│   │   │   ├── pipeline.py          # NEW: orchestrates segment → preprocess → classify
│   │   │   ├── file_service.py      # NEW: abstract storage (local/S3)
│   │   │   └── ollama_service.py    # UPGRADED: anti-hallucination prompt
│   │   └── utils/
│   ├── config.py
│   ├── run.py
│   └── requirements.txt             # + opencv-python, scikit-image, timm, segmentation-models-pytorch
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                  # NEW: shadcn/ui primitives
│   │   │   ├── IrisCropper.tsx      # NEW: interactive canvas cropper
│   │   │   ├── ResultsViz.tsx       # NEW: animated donut/radar charts
│   │   │   ├── ProcessingFeedback.tsx # NEW: shimmer → progress → reveal
│   │   │   ├── RiskBadge.tsx        # NEW: animated risk badges
│   │   │   ├── PageTransition.tsx   # NEW: Framer Motion wrapper
│   │   │   └── ...existing
│   │   ├── pages/
│   │   │   ├── Upload.tsx           # REWRITTEN with IrisCropper
│   │   │   ├── Results.tsx          # REWRITTEN with animations
│   │   │   └── ...existing
│   │   ├── hooks/
│   │   │   ├── useIrisCropper.ts    # NEW: canvas manipulation logic
│   │   │   └── useProcessingState.ts # NEW: multi-stage feedback
│   │   └── lib/
│   │       └── utils.ts             # shadcn cn() utility
│   ├── package.json                 # + framer-motion, react-konva, recharts, shadcn deps
│   └── tsconfig.json
└── dl_cnn/
    ├── train_efficientnet.py        # NEW: EfficientNetV2-S training
    ├── train_segmentor.py           # NEW: U-Net segmentation training
    └── models/
```

---

## 2. AI Pipeline Architecture (Critical Fix)

### Problem Analysis
The current MobileNetV2 receives raw, uncropped photos containing eyelids, sclera, lashes, and reflections. This is the PRIMARY cause of poor accuracy.

### Solution: 3-Stage Pipeline

```
Input Image → [Stage 1: Segmentation] → [Stage 2: Preprocessing] → [Stage 3: Classification]
                   U-Net mask              CLAHE + normalize          EfficientNetV2-S
```

**Stage 1 — Iris Segmentation (segmentor.py)**
- Lightweight U-Net with MobileNetV2 encoder (from `segmentation-models-pytorch`)
- Outputs binary mask isolating iris from sclera/eyelids/lashes
- Crops to bounding box of iris region + 10% padding
- Falls back to center-crop if segmentation confidence < 0.5

**Stage 2 — Preprocessing (preprocessor.py)**
- CLAHE contrast enhancement on LAB color space (enhances subtle KF rings)
- Specular reflection removal via thresholding + inpainting
- Histogram equalization per channel
- Resize to 384×384 (EfficientNetV2-S optimal input)
- ImageNet normalization

**Stage 3 — Classification (predictor.py)**
- EfficientNetV2-S (from `timm` library) — chosen for:
  - 2× better accuracy than MobileNetV2 on medical imaging benchmarks
  - Still fast enough for real-time inference (~50ms on CPU)
  - Progressive training support
  - Better feature extraction for subtle textures (Lisch nodules, KF rings)
- Custom head: GAP → Dropout(0.3) → Linear(1280, 512) → GELU → Dropout(0.2) → Linear(512, 3)
- Returns per-class probabilities + attention heatmap for explainability

---

## 3. Key Implementation Files

Files will be created in the following order:
1. `backend/app/services/preprocessor.py` — Image preprocessing pipeline
2. `backend/app/services/segmentor.py` — U-Net iris segmentation
3. `backend/app/services/predictor.py` — EfficientNetV2-S classifier (replace)
4. `backend/app/services/pipeline.py` — Orchestration service
5. `backend/app/services/file_service.py` — Abstract file storage
6. `dl_cnn/train_efficientnet.py` — New training script
7. `frontend/src/components/IrisCropper.tsx` — Interactive cropper
8. `frontend/src/components/ResultsViz.tsx` — Animated charts
9. `frontend/src/components/ProcessingFeedback.tsx` — Multi-stage loading
10. `frontend/src/components/PageTransition.tsx` — Framer Motion wrapper
11. Updated `frontend/src/pages/Upload.tsx`
12. Updated `frontend/src/pages/Results.tsx`

---

## 4. Frontend Tech Upgrades

### New Dependencies
```json
{
  "framer-motion": "^11.x",
  "react-konva": "^18.x",
  "konva": "^9.x",
  "recharts": "^2.x",
  "@radix-ui/react-dialog": "^1.x",
  "@radix-ui/react-tooltip": "^1.x",
  "@radix-ui/react-progress": "^1.x",
  "class-variance-authority": "^0.7.x",
  "clsx": "^2.x",
  "tailwind-merge": "^2.x",
  "lucide-react": "^0.x"
}
```

### Design System Upgrades
- Replace CSS-only animations with Framer Motion spring physics
- Add glassmorphic card variants with backdrop-blur
- Implement confidence-based color grading (green → amber → red gradient)
- Add radial animated background with floating particles
- Micro-animations on all interactive elements

---

## 5. Backend Dependency Upgrades

```
# Add to requirements.txt
timm==1.0.3                    # EfficientNetV2-S, modern vision models
segmentation-models-pytorch==0.3.3  # U-Net with pretrained encoders
opencv-python-headless==4.9.0  # CLAHE, reflection removal, morphology
scikit-image==0.22.0           # Additional image processing
albumentations==1.4.0          # Advanced augmentation for training
```
