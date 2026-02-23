# PROJECT FULL ANALYSIS: IrisAI Medical Diagnostics

This document provides a comprehensive, professional-grade audit and architectural overview of the **IrisAI** project. It is designed to enable an AI model (like Grok) to fully understand, debug, and enhance the system.

---

## 1. Project Overview
**IrisAI** is a full-stack, AI-powered medical screening application specifically designed for ophthalmological iris analysis. It leverages deep learning to detect specific iris-related pathologies and generates detailed clinical reports with LLM-enhanced insights.

## 2. Core Purpose
The system serves as a clinical education and screening tool. Its mission is to provide non-invasive, preliminary screenings of iris images to detect early signs of systemic diseases like Wilson's Disease and Neurofibromatosis Type 1 (NF-1) via Lisch nodules.

## 3. Target Users
- **Medical Students/Educational Platforms**: Learning about iris-based disease indicators.
- **Ophthalmology Clinics**: Preliminary screening tool for patients.
- **General Practitioners**: Quick reference/referral guide for suspicious iris findings.

## 4. Problem Statement
Manual iris analysis requires high expertise and is prone to human error, especially in early stages of disease. There is a lack of accessible, AI-driven tools that combine objective image analysis with structured clinical reporting and actionable recommendations.

## 5. Current Architecture
The project follows a modern **Monolithic API + SPA** architecture:
- **Client**: React (Vite) Single Page Application.
- **Server**: Flask (Python) with a modular Blueprint architecture.
- **State**: Client-side React Context API; Server-side PostgreSQL (via SQLAlchemy).
- **AI Core**: PyTorch (MobileNetV2) for classification; Ollama (Meditron) for clinical NLP.

## 6. Tech Stack
### Frontend
- **Framework**: React 19 (Vite)
- **Styling**: Tailwind CSS v4 + Vanilla CSS Custom Properties
- **Routing**: React Router v6
- **Forms**: React Hook Form
- **API Client**: Axios

### Backend
- **Framework**: Flask (Python 3.10+)
- **ORM**: SQLAlchemy (Factory Pattern)
- **Database**: PostgreSQL (Production) / SQLite (Local)
- **Security**: Flask-JWT-Extended
- **Report Gen**: ReportLab
- **AI/ML**: PyTorch, Torchvision, PIL

### AI / External Services
- **Image Model**: MobileNetV2 (Trained on 3 classes: Normal, Neuro-Iris, Wilson)
- **NLP Model**: Ollama (meditron:7b) for clinical insight synthesis.

## 7. Folder Structure Explanation
```text
/
├── backend/                # Flask Backend Root
│   ├── app/                # Application Factory Core
│   │   ├── models/         # SQLAlchemy Models (User, Prediction, Report)
│   │   ├── routes/         # Blueprints (Auth, Predict, Report, History)
│   │   ├── services/       # Business Logic (Predictor, Ollama Integration)
│   │   └── utils/          # Helpers (Validators, Responses)
│   ├── tests/              # Backend Pytest Suite
│   └── run.py              # Application Entry Point
├── frontend/               # React Frontend Root
│   ├── src/
│   │   ├── components/     # Reusable UI (Navbar, GlassPanels, ProtectedRoutes)
│   │   ├── context/        # Global State (Auth, Prediction)
│   │   ├── pages/          # View Components (Home, Upload, Results, History)
│   │   ├── api/            # Axios Instance and Interceptors
│   │   └── index.css       # Design System & Design Tokens
├── dl_cnn/                 # Deep Learning Research & Training
│   ├── train.py            # Model Training Pipeline
│   ├── models/             # Trained Weights (.pth files)
│   └── augment.py          # Image Augmentation Logic
└── requirements.txt        # Global Dependencies
```

## 8. Feature Flow (Step-by-Step)
1. **Onboarding**: User registers and logs in via JWT-secured authentication.
2. **Clinical Input**: User enters the "Upload" section and provides a high-resolution iris image.
3. **AI Pipeline**:
   - Image is validated (format/size).
   - Saved locally and passed to the PyTorch `Predictor Service`.
   - `MobileNetV2` runs inference and returns probability distributions.
4. **Clinical Logic**: System maps the top prediction to pre-defined risk levels (Low/Med/High) and recommendations.
5. **Real-time Results**: User views a "Results" dashboard with probability charts and risk badges.
6. **Reporting**:
   - User requests a PDF report.
   - System calls **Ollama** locally to generate non-diagnostic clinical insights based on scores.
   - `ReportLab` generates a pixel-perfect medical PDF.
7. **Audit Trail**: Results are saved to the "History" tab for longitudinal tracking.

## 9. API Flow Diagram
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant AI_Model
    participant Ollama_LLM
    participant Database

    User->>Frontend: Uploads Iris Image
    Frontend->>Backend: POST /api/predict (Multipart) + JWT
    Backend->>AI_Model: Load MobileNetV2 -> Run Inference
    AI_Model-->>Backend: Probabilities (Normal/Neuro/Wilson)
    Backend->>Database: Save Prediction Record
    Backend-->>Frontend: 201 Created (JSON Results)
    
    User->>Frontend: Click "Generate Report"
    Frontend->>Backend: GET /api/report/<id>
    Backend->>Ollama_LLM: Prompt with Prediction Scores
    Ollama_LLM-->>Backend: Clinical Summary Text
    Backend->>Backend: Build PDF (ReportLab)
    Backend-->>Frontend: Stream PDF File
```

## 10. State Management Logic
The frontend uses **React Context API** for lean global state management:
- **AuthContext**: Persists user session, profile, and JWT.
- **PredictionContext**: Transiently holds the current analysis result to ensure smooth transitions between `Upload` and `Results` pages without redundant API calls.

## 11. Animation & Motion Logic
- **Triggering**: Animations are triggered using **CSS Class Toggling** and **Lifecycle Hooks**.
- **Execution**: 
  - `slide-in`: Applied to page transitions for a clinical "app-like" feel.
  - `shimmer`: Used as a placeholder animation during image processing.
  - `animated-bg`: A subtle radial-gradient shift implemented via CSS keyframes in `index.css`.
  - **Logic**: There is no dedicated motion library (like Framer Motion); it relies on high-performance CSS transforms.

## 12. AI/Model Integration Logic
### Image Analysis (`predictor.py`)
- **Preprocessing**: Resizes to 224x224, Normalization matches ImageNet stats (MobileNet requirement).
- **Singleton Pattern**: The model is loaded into memory once (`_get_model()`) to avoid massive latency on subsequent requests.
- **Softmax Logic**: Logits are converted to probabilities for 3 distinct classes.

### Clinical Insights (`ollama_service.py`)
- **Temperature Control**: Set to `0.3` to ensure factual consistency and minimize hallucinations.
- **System Prompting**: Enforces a strict "Assistant" persona that avoids making definitive diagnoses, staying legally compliant.

## 13. Known Issues & Technical Debt
- **Hardcoded Model Paths**: Paths in `config.py` are absolute/relative but lack flexibility for containerized environments.
- **Local File Storage**: Uploaded images and generated reports are stored on the local disk (`/uploads`, `/reports`), which will fail in serverless or multi-instance deployments.
- **Synchronous LLM Calls**: Calling Ollama during PDF generation is synchronous; if the LLM is slow, the request might time out or hang.

## 14. UI/UX Weaknesses
- **Lack of Interactive Cropping**: Users can't crop/align the iris before analysis, which is critical for CNN performance.
- **No Progress Feedback for LLM**: When generating the report, there is no "Generating Insights..." state, just a standard download wait.
- **Accessibility**: High contrast "Ocular" theme is sleek but lacks full ARIA compliance for screen readers.

## 15. Performance Bottlenecks
- **Model Loading**: The first request after a cold start is slow due to PyTorch model deserialization.
- **Ollama Latency**: `meditron:7b` requires significant GPU/RAM; inference on CPU-only servers will be extremely slow (30s+ per report).

## 16. Code Smells / Bad Patterns
- **Database Logic in Routes**: Some routes (e.g., `report_routes.py`) contain complex business logic that should be refactored into a `ReportService`.
- **Error Handling**: Many `try-except` blocks are too generic, potentially masking specific hardware/OOM issues during inference.
- **Mixed Merge Conflicts**: Root `README.md` contains unresolved git markers (`<<<<<<< HEAD`).

## 17. Security Risks
- **JWT Storage**: Frontend uses standard context; ensure tokens are not leaked in log files or accessible via XSS.
- **Insecure File Uploads**: `validate_image_file` checks extensions, but not magic numbers or deep headers, leaving a small window for malicious file exploits.
- **Path Traversal**: UUID-based filenames mitigate this, but `os.path.join` usage should be strictly audited.

## 18. Scalability Concerns
- **Stateful Server**: The dependency on local storage for weights and reports prevents horizontal scaling.
- **Resource Contention**: Running Flask, PyTorch, and Ollama on the same machine leads to high memory pressure.

## 19. Suggested Improvements (Short-term)
1. **Framer Motion Integration**: Replace CSS-only animations with Framer Motion for better orchestration.
2. **Object Storage**: Move images/reports to AWS S3 or MinIO.
3. **Async Processing**: Offload PDF generation and LLM analysis to a Celery/Redis task queue.

## 20. Suggested Improvements (Long-term)
1. **Edge Deployment**: Convert the CNN model to ONNX/TensorFlow.js to run analysis on the client's device.
2. **Multi-Modal Analysis**: Integrate patient history (age, symptoms) into the LLM prompt for more personalized insights.
3. **DICOM Support**: Enable support for medical-grade image formats.

## 21. Refactoring Plan
1. **Service Layer Extraction**: Move all SQLAlchemy queries out of `routes/` and into `services/`.
2. **Configuration Management**: Implement a `BaseConfig` class with environment-specific overrides (Dev/Prod).
3. **Logging**: Replace `print` statements or basic `logger.warning` with a structured JSON logging system (structlog).

## 22. Missing Features
- **User Dashboard**: Analytics showing the history of risk levels over time.
- **Admin Panel**: For managing model versions and monitoring API usage.
- **Clinician Feedback Loop**: Allowing doctors to "Verify" or "Correct" AI predictions to improve the model (Active Learning).

## 23. Testing Gaps
- **Model Accuracy Tests**: Missing a test suite that runs inference on a "Golden Dataset" to prevent accuracy regressions.
- **LLM Integration Tests**: No tests for Ollama connectivity or response parsing consistency.
- **E2E Testing**: No Playwright/Cypress tests covering the full user journey from Upload to Report.

## 24. Production Readiness Score: 6/10
- **Explanation**: The core logic is extremely solid, and the AI integration (MobileNet + Ollama) is impressive for the scope. However, the reliance on local file storage, synchronous LLM calls, and lack of horizontal scalability are significant "Pre-Production" hurdles.

## 25. Final Engineering Summary
IrisAI is a sophisticated prototype with a high-quality clinical aesthetic. The backend is well-structured using the Factory Pattern, and the AI integration is technically sound. To reach a "9/10" or "10/10", the architecture must shift to a stateless model (using Cloud storage) and adopt asynchronous task patterns for its AI-heavy workflows.