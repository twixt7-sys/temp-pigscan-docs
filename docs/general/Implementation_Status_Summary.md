# PigHealth — Implementation Status Summary

**Last updated:** June 2026 · aligned with repository codebase

---

## Stack overview

| Layer | Technology | Status |
|-------|------------|--------|
| Web admin | Laravel 13, Inertia.js v3, React 19, Vite 8, Tailwind 4 | Implemented |
| Mobile field app | Expo SDK 54, expo-router, React Native 0.81 | Implemented |
| REST API | Laravel Sanctum `/api/v1` | Implemented |
| Web auth | Laravel Fortify (admin only) | Implemented |
| ML inference | FastAPI + YOLOv8 (`PigHealthMLAPI`) | Implemented (training ongoing) |
| Database | MySQL / SQLite | Implemented |
| GIS | Leaflet + heatmap (web admin) | Implemented |
| Real-time | Laravel Reverb configured | Infrastructure present |

---

## Module completion matrix

| Module | Web | Mobile API | ML | Notes |
|--------|-----|------------|-----|-------|
| Authentication & 2FA | ✅ Admin session | ✅ Sanctum tokens | — | Farmers blocked from web login |
| Farmer registration review | ✅ | ✅ pending gate | — | `profile.approved` middleware |
| Farm registry + GPS | ✅ CRUD | ✅ CRUD | — | Unique name per farmer |
| Pig registry | ✅ CRUD | ✅ CRUD | — | Tag number unique per farm |
| Disease scan | ✅ upload | ✅ camera scan | ✅ `/v1/predict` | ML fallback when API down |
| Detection history | ✅ | ✅ records tab | — | Status workflow |
| GIS map + heatmap | ✅ | — | — | Infectious cases weighted |
| Reports & export | ✅ PDF/CSV | — | — | Barangay filters |
| Notifications | ✅ | ✅ | — | Detection + profile events |
| User management | ✅ | — | — | Soft delete / restore |

---

## Quick start commands

```bash
# Web
cd PigHealthWeb && composer install && cp .env.example .env && php artisan key:generate
php artisan migrate --seed && npm install && npm run dev
php artisan serve

# ML API (separate terminal)
cd PigHealthMLAPI && pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8001 --reload

# Mobile
cd PigHealthMobile && npm install && npm start
```

Set `ML_API_URL=http://127.0.0.1:8001` in `PigHealthWeb/.env`.

---

## Default test account

- **Admin:** `admin@pighealth.test` / `password` (from seeder)

---

## Smoke checks

| Check | URL / command |
|-------|----------------|
| Laravel health | `GET /up` |
| ML health | `GET http://127.0.0.1:8001/` |
| Admin dashboard | Login → `/dashboard` |
| GIS map | `/map` |
| API login | `POST /api/v1/auth/login` |
| Run tests | `cd PigHealthWeb && php artisan test` |

---

## Documentation index

| Document | Path |
|----------|------|
| Chapter I — Introduction | [chapter1/index.html](chapter1/index.html) |
| Chapter II — Analysis & Design | [chapter2/index.html](chapter2/index.html) |
| Architecture reference | [architecture/index.html](architecture/index.html) |
| Graph viewer | [architecture/graph-viewer.html](architecture/graph-viewer.html) |
| Project manifest | [general/Project.json](general/Project.json) |
| Deployment guide | [deployment.md](deployment.md) |
| ML dataset plan | [ML-DATASET-PLAN.md](ML-DATASET-PLAN.md) |
| Capstone PDF | [../PigHealthMLAPI/docs/PigHealth-A-Computer-Vision-and-GIS-Based-Pig-Disease-Detection-and-Farm-Monitoring.pdf](../PigHealthMLAPI/docs/PigHealth-A-Computer-Vision-and-GIS-Based-Pig-Disease-Detection-and-Farm-Monitoring.pdf) |

---

## Remaining work

- [ ] Complete ML training to 1,000+ images per disease class (see ML-DATASET-PLAN.md)
- [ ] Production deployment on VPS with Nginx + MySQL
- [ ] Expo EAS production build for farmer distribution
- [ ] UTAUT field study with local farmers
- [ ] IEEE system test execution and document generation
