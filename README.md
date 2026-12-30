# CodeBridge Academy

Full-stack academy management platform built with **React + Vite + Tailwind CSS** (`frontend/`) and **Django + Django REST Framework + SQLite** (`backend/`).

## Quick Start (Run Frontend & Backend Simultaneously)

From either the root folder (`E:\CodeBridge Academy`) or `frontend/`:

```powershell
npm run dev
```

This starts both servers simultaneously:
- **Frontend (React + Vite):** `http://localhost:5173/`
- **Backend (Django API):** `http://127.0.0.1:8000/`
- **Django Built-In Admin:** `http://127.0.0.1:8000/django-admin/`

## Creating an Administrator Account

Admin accounts cannot be registered publicly. Create one securely using Django's `createsuperuser` command:

```powershell
cd backend
.\venv\Scripts\python.exe manage.py createsuperuser
```

Then sign in to the custom React Admin Dashboard at `http://localhost:5173/admin` (or `/admin/login`).

## Key Portal Routes

- **Public Homepage:** `/`
- **Student Registration:** `/register` (verification links print in the Django terminal via console email backend)
- **Email Verification:** `/verify-email`
- **Student Login:** `/login`
- **Student Dashboard:** `/student/dashboard` (protected — verified students only)
- **Student Applications:** `/student/applications`
- **Admin Login / Portal Entry:** `/admin` & `/admin/login`
- **Admin Dashboard:** `/admin/dashboard` (protected — admin role only)
- **Admin Applications Review:** `/admin/applications`
- **Django Database Admin:** `http://127.0.0.1:8000/django-admin/`

## Running Tests & Checks

```powershell
# Backend Django test suite
npm run test:backend

# Frontend production build & linter
npm run build
npm run lint
```
