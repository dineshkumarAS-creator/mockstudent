# CURRENT PROJECT DOCUMENTATION: IrisAI Medical Diagnostics

This document provides a descriptive technical overview of the current implementation of the IrisAI project as found in the codebase.

---

## 1. Project Title
**IrisAI Medical Diagnostics**

## 2. Project Description
IrisAI is a full-stack web application designed for the autonomous screening of iris images. The system provides a workflow for users to register, upload macro ocular photographs, receive AI-generated pathology predictions for specific conditions (Normal, Neuro-Iris, Wilson's Disease), and download generated clinical reports in PDF format. All historical predictions are stored and accessible via a dedicated history interface.

## 3. Tech Stack
### Frontend
- **Framework**: React 19 (Vite-based)
- **Routing**: React Router v6
- **Styling**: Tailwind CSS v4, Vanilla CSS Custom Properties
- **API Communication**: Axios
- **Form Handling**: React Hook Form

### Backend
- **Framework**: Flask (Python)
- **Database**: PostgreSQL / SQLAlchemy ORM
- **Authentication**: JWT (Flask-JWT-Extended)
- **Image Processing**: Pillow (PIL)
- **PDF Generation**: ReportLab
- **AI/ML**: PyTorch (MobileNetV2), Torchvision

### AI Integration
- **Classification Model**: MobileNetV2 (PyTorch)
- **Natural Language Generation**: Ollama (Meditron:7b) via local API

---

## 4. Folder Structure
- `/backend`: Contains the Flask application logic.
    - `/app`: Application core.
        - `/models`: Database schema definitions (User, Prediction, Report, PredictionScore).
        - `/routes`: API endpoints grouped by functionality (Auth, History, Prediction, Report).
        - `/services`: Business logic for AI inference and LLM integration.
        - `/utils`: Validation logic and response helpers.
    - `/tests`: Pytest-based backend tests.
- `/frontend`: Contains the React application.
    - `/src`:
        - `/api`: Axios configuration and interceptors.
        - `/components`: Reusable UI components.
        - `/context`: Global state management providers.
        - `/pages`: View components for different routes.
        - `/utils`: Formatting and validation helpers.
- `/dl_cnn`: Contains scripts for training, dataset management, and model evaluation for the CNN.

---

## 5. Component Breakdown
### Global Components
- **Navbar**: Main navigation bar with branding and session-based logout functionality.
- **Logo**: SVG-based branding element.
- **ProtectedRoute**: Wrapper for routes requiring valid JWT authentication.
- **StarsBackground**: Canvas-based interactive background animation.

### Feature Components
- **UploadCard**: Handles file selection, drag-and-drop interactions, and local image previewing.
- **ProgressBar**: Visual indicator for probability scores and loading states.
- **ResultCard**: Displays the primary diagnosis, confidence level, probability distribution, and clinical recommendations.
- **HistoryTable**: Tabular display of previous analysis records with links to reports.
- **CountingNumber**: Animates numeric transitions (e.g., confidence percentages).
- **Logo**: Renders the IrisAI branding.

---

## 6. Routing Structure
- `/`: **Home** - Landing page with project introduction and feature highlights.
- `/login`: **Login** - User authentication interface.
- `/register`: **Register** - New user account creation.
- `/upload`: **Upload** (Protected) - Interface for submitting iris samples for analysis.
- `/results`: **Results** (Protected) - Dashboard showing the outcome of the most recent analysis.
- `/history`: **History** (Protected) - List of all previous analyses performed by the user.

---

## 7. UI Behavior
- **Animations**: Implemented via CSS keyframes in `index.css` (e.g., `slide-in`, `fade-in`, `shimmer`, `bounce-slow`).
- **Motion Logic**: 
    - `slide-in`: Triggered on component mount/render for page transitions.
    - `shimmer`: Constant linear animation for placeholder states.
    - `StarsBackground`: Animates 150 stars on a 2D canvas with variable opacity and position, updated via `requestAnimationFrame`.
- **Interactivity**: Hover effects on glass panels and button scaling transforms are handled via Tailwind/CSS transition properties.

---

## 8. API Integration
### Authentication (`/auth_routes.py`)
- `POST /register`: Accepts `full_name`, `email`, `password`, `role`. Returns user profile.
- `POST /login`: Accepts `email`, `password`. Returns JWT `access_token` and user profile.
- `GET /me`: Verifies token and returns current user data.

### Prediction (`/prediction_routes.py`)
- `POST /predict`: Accepts a multipart form with an `image` file. Saves file, runs PyTorch inference, stores result in DB, and returns JSON prediction data.

### History (`/history_routes.py`)
- `GET /predictions`: Returns a list of all prediction records belonging to the authenticated user.

### Reporting (`/report_routes.py`)
- `GET /report/<prediction_id>`: Generates or retrieves a PDF report. Triggers `ollama_service` for clinical insights during generation. Returns the PDF file as a blob/attachment.

---

## 9. State Management
- **AuthContext**: Manages user session state, JWT storage (via local storage persistence implemented in components), and login/logout logic.
- **PredictionContext**: Stores the result of the current/most recent analysis to facilitate data persistence across navigation from `/upload` to `/results`.
- **Local State**: `useState` is used within individual components (e.g., `Upload.jsx`) to manage temporary UI states like `selectedFile`, `error` messages, and `loading` flags.

---

## 10. Data Flow
1. **User Action**: User selects an image in `Upload.jsx`.
2. **State Update**: `selectedFile` is updated.
3. **Execution**: User clicks "Finalize Submission".
4. **API Call**: `axiosInstance.post('/api/v1/predict', formData)` is triggered.
5. **Backend Processing**: Flask saves the image, runs `predictor.py` (MobileNetV2), saves to DB.
6. **Response**: Backend returns JSON with classification and scores.
7. **Global State**: `storePrediction(data)` updates `PredictionContext`.
8. **Navigation**: `navigate('/results')` redirect occurs.
9. **UI Update**: `Results.jsx` reads `PredictionContext` and renders the findings.

---

## 11. AI / Model Integration
- **Inference Pipeline**: 
    - Image is preprocessed (Resized to 224x224, Normalized).
    - Passed through a MobileNetV2 architecture with a custom 3-class linear head.
    - Softmax is applied to generate a probability map for `normal`, `neuro-iris`, and `wilson`.
- **NLP Integration**: `ollama_service.py` sends the prediction data to a local Ollama instance (model: `meditron:7b`) to generate clinical insights for the PDF report.
- **Persistence**: Results (`top_disease`, `confidence`, `risk_level`, `recommendation`) and raw scores are stored in the `predictions` and `prediction_scores` database tables respectively.

---

## 12. Styling System
- **Design Framework**: Tailwind CSS v4.
- **Architecture**:
    - **Global CSS**: `index.css` defines the "Clinical Glass" design system, design tokens (`--color-primary`, `--color-bg`, etc.), and utility classes like `.glass-panel`.
    - **Layout**: CSS Flexbox and Grid are used for responsive layouts.
    - **Theming**: Dark mode theme centered around `#0B0F1A` background and semi-transparent surface layers (`backdrop-filter`).

---

## 13. Environment Configuration
- **Backend**: Uses `.env` for `SECRET_KEY`, `DATABASE_URL`, `JWT_SECRET_KEY`, and Ollama configuration (`OLLAMA_BASE_URL`).
- **Frontend**: Uses `axios` instance configured with `baseURL` (defaulting to port 5000 for the API).

---

## 14. Build System
- **Frontend**: Vite (React Plugin).
- **Backend Distribution**: Standard Python `requirements.txt` for environment management.
- **Database Migrations**: Flask-Migrate (Alembic) for schema versioning.
