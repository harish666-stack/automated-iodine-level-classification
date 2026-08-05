# 🧂 IodineAI: Automated Salt Iodine Level Classification System

[![React](https://img.shields.io/badge/Frontend-React_19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Build-Vite_5-646CFF?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Django REST](https://img.shields.io/badge/Backend-Django_REST_Framework-092E20?logo=django)](https://www.django-rest-framework.org/)
[![XGBoost](https://img.shields.io/badge/ML Engine-XGBoost-111111)](https://xgboost.readthedocs.io/)
[![OpenCV](https://img.shields.io/badge/Vision-OpenCV_CLAHE-5C3EE8?logo=opencv)](https://opencv.org/)

---

## 📌 Project Overview

**IodineAI** is an intelligent, full-stack medical computer vision platform that automates the classification of salt iodine concentration from colourimetric spot-test sample images. 

Traditional rapid iodine testing relies on chemical reagents (potassium iodide & starch) producing a purple inclusion complex. Manual visual assessment of purple intensity is subject to observer bias and variable ambient lighting. **IodineAI** standardizes and digitizes this diagnostic workflow by combining:
1. **CLAHE Illumination Correction** in LAB color space.
2. **16-Dimensional Feature Extraction** (RGB, HSV, 32-bin Color Histograms, and GLCM Texture properties).
3. **XGBoost Classifier Inference** achieving **94.67% accuracy** across three diagnostic categories:
   - **Low Iodine** (`< 15 PPM`)
   - **Adequate Iodine** (`15 – 30 PPM` - WHO Compliant)
   - **Excess Iodine** (`> 30 PPM`)

---

## 🏗️ System Architecture

```
                                  +-------------------------------------------------------+
                                  |                     REACT 19 FRONTEND                 |
                                  |  Vite + TypeScript + Tailwind CSS + Recharts + Query  |
                                  +---------------------------+---------------------------+
                                                              |
                                                    REST APIs (Axios + JWT)
                                                              |
                                  +---------------------------v---------------------------+
                                  |            DJANGO REST FRAMEWORK BACKEND              |
                                  |   (Auth / Serializers / Views / PDF Report Generator) |
                                  +---------------------------+---------------------------+
                                                              |
                                                              v
                                  +-------------------------------------------------------+
                                  |                  ML SERVICE PIPELINE                  |
                                  |                                                       |
                                  |  [Raw Image Upload]                                   |
                                  |           │                                           |
                                  |           ▼                                           |
                                  |  [Resize to 224x224 & 3x3 Median Blur]                |
                                  |           │                                           |
                                  |           ▼                                           |
                                  |  [LAB Color Conversion & CLAHE (clipLimit=1, 8x8)]   |
                                  |           │                                           |
                                  |           ▼                                           |
                                  |  [16-Feature Extract: RGB/HSV/Histograms/GLCM]        |
                                  |           │                                           |
                                  |           ▼                                           |
                                  |  [XGBoost Classifier Inference (model.pkl)]           |
                                  |           │                                           |
                                  |           ▼                                           |
                                  |  [Prediction: Class, Confidence & Probabilities]      |
                                  +-------------------------------------------------------+
```

---

## 📂 Project Structure

```
Iodine Level Classification App/
├── backend/                             # Django REST Framework Service
│   ├── api/
│   │   ├── ml_service.py                # Preserved OpenCV + CLAHE + XGBoost pipeline
│   │   ├── report_service.py            # ReportLab PDF generator
│   │   ├── models.py                    # PredictionRecord & UserProfile DB schema
│   │   ├── views.py                     # DRF Endpoint handlers
│   │   ├── serializers.py               # Serializer validation
│   │   ├── permissions.py               # Role-based access control (User/Researcher/Admin)
│   │   └── urls.py                      # API Routing
│   ├── core/                            # Django project settings & WSGI configuration
│   ├── media/                           # Persistent image storage
│   │   ├── uploads/                     # Raw sample images
│   │   └── processed/                   # CLAHE preprocessed visual outputs
│   ├── seed_data.py                     # Initial seed script for demo accounts
│   ├── model.pkl                        # Trained XGBoost classification model
│   └── manage.py
├── frontend/                            # Modern React 19 SPA
│   ├── src/
│   │   ├── components/                  # Navbar, Footer, GlassCard, FileUpload, Charts
│   │   ├── pages/                       # Landing, About, Predict, Results, Dashboard, ModelInfo, Contact, Admin
│   │   ├── services/                    # Axios API client & endpoints
│   │   ├── context/                     # ThemeContext (Dark/Light) & AuthContext (JWT)
│   │   ├── types/                       # TypeScript interfaces
│   │   ├── App.tsx                      # React Router with Lazy Loading
│   │   └── index.css                    # Tailwind & Glassmorphism styles
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── streamlit_legacy/                    # Legacy Streamlit UI backup
│   └── app.py
├── docker-compose.yml                   # Production container orchestration
├── .env.example                         # Environment configuration template
└── README.md
```

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS + Vanilla Glassmorphic CSS
- **Routing**: React Router v6
- **State & Data Fetching**: TanStack Query (React Query) + Axios
- **Form Handling & Validation**: React Hook Form + Zod
- **Visual Charts**: Recharts (Pie, Bar, Radar charts)
- **Icons**: Lucide React

### Backend
- **Framework**: Django REST Framework (DRF)
- **Authentication**: SimpleJWT (Access & Refresh tokens)
- **Report Generator**: ReportLab PDF Engine
- **Database**: SQLite3 (Production ready for PostgreSQL)
- **Image Storage**: Disk Storage (`media/uploads/` & `media/processed/`)

### ML & Computer Vision
- **Model**: XGBoost Classifier (`n_estimators=100`, `max_depth=5`)
- **Image Processing**: OpenCV (`cv2`) + Scikit-image (`skimage.feature.graycomatrix`)
- **Preprocessing Filters**: Median Blur (3x3), LAB CLAHE (clipLimit=1, grid=8x8)
- **Features (16)**: RGB Means & Stds, HSV Means, 32-Bin Color Histograms, GLCM Texture (Contrast, Correlation, Energy, Homogeneity)

---

## 🚀 Quick Start & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+ & npm
- Docker & Docker Compose (Optional for containerized deployment)

---

### Method 1: Local Development Setup

#### 1. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r ../requirements.txt
pip install djangorestframework-simplejwt django-cors-headers reportlab gunicorn

# Run Database Migrations
python manage.py makemigrations api
python manage.py migrate

# Seed Demo Users (admin/admin123, researcher/research123, user1/user123)
python seed_data.py

# Start Django REST API Server
python manage.py runserver 0.0.0.0:8000
```
*Backend API available at:* `http://127.0.0.1:8000/api/`

#### 2. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Start Vite Development Server
npm run dev
```
*Frontend web app available at:* `http://localhost:5173/`

---

### Method 2: Docker Compose Deployment

```bash
# Build and launch both backend and frontend containers
docker-compose up --build -d
```
- **Web App**: `http://localhost:80`
- **Django API**: `http://localhost:8000/api/`

---

## 🔑 Key Demo Accounts

| Role | Username | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` | Full system analytics, user management, record deletion, global CSV export |
| **Researcher** | `researcher` | `research123` | Analytics dashboard access, research statistics |
| **User** | `user1` | `user123` | Standard sample upload & personal history view |

---

## 🛰️ REST API Endpoints

### Authentication
- `POST /api/auth/register/` - Create new user account.
- `POST /api/auth/login/` - Obtain JWT Access & Refresh tokens.
- `POST /api/auth/refresh/` - Refresh expired access token.
- `GET /api/auth/me/` - Retrieve authenticated user profile.

### Machine Learning & Predictions
- `POST /api/predict/` - Upload sample image, execute ML pipeline, return prediction JSON.
- `GET /api/history/` - List prediction records (User-scoped or All for Admins).
- `GET /api/history/<id>/` - Get detailed prediction record by ID.
- `DELETE /api/history/<id>/` - Delete prediction record (Admin only).

### Analytics & Reports
- `GET /api/dashboard/` - Summary KPI metrics, class distributions, monthly trend.
- `GET /api/admin/stats/` - Administrative metrics & user counts.
- `GET /api/admin/export-csv/` - Download complete dataset as CSV.
- `GET /api/model-info/` - ML algorithm metadata, feature descriptions & confusion matrix.
- `GET /api/reports/<id>/pdf/` - Download generated PDF diagnostic report.

---

## 👨‍💻 Developer & Academic Credit

- **Author**: Harish
- **Project**: Master of Computer Applications (MCA) Capstone Project
- **Institution**: Dr. M.G.R. Educational and Research Institute, Chennai, Tamil Nadu, India
- **Repository**: [harish666-stack/automated-iodine-level-classification](https://github.com/harish666-stack/automated-iodine-level-classification)
