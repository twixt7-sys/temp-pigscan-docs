"""Generate PigHealth IEEE testing documentation JSON.

Run from repo root:
  python docs/testing/testing(IEEE)/scripts/bootstrap_pighealth_content.py
"""

from __future__ import annotations

import json
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
DD = BASE / "document-data"
RD = BASE / "results-data"
REQ = BASE / "requirements-data"

PROJECT = "PigHealth"
PREFIX = "PH"
GROUP = "PigHealth Capstone Group"
DATE = "2026-06-25"


def w(path: Path, data: dict | list) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


MODULES = [
    ("AUTH", "Authentication & RBAC", ["PH-AUTH-001", "PH-AUTH-002", "PH-AUTH-003", "PH-AUTH-004"]),
    ("REG", "Farm & pig registry", ["PH-REG-001", "PH-REG-002", "PH-REG-003"]),
    ("SCAN", "Disease scan & ML", ["PH-SCAN-001", "PH-SCAN-002", "PH-SCAN-003"]),
    ("GIS", "GIS map & heatmap", ["PH-GIS-001", "PH-GIS-002"]),
    ("RPT", "Reports & export", ["PH-RPT-001", "PH-RPT-002"]),
    ("NOTIF", "Notifications", ["PH-NOTIF-001", "PH-NOTIF-002"]),
    ("PROF", "Profile review", ["PH-PROF-001", "PH-PROF-002"]),
    ("GEN", "Mobile UI & general", ["PH-GEN-001", "PH-GEN-002"]),
]


def build_test_cases() -> list[dict]:
    cases = []
    for _code, module, ids in MODULES:
        for tc_id in ids:
            cases.append(
                {
                    "test_case_id": tc_id,
                    "module": module,
                    "title": f"Verify {module.lower()} — {tc_id}",
                    "priority": "High",
                    "preconditions": "PigHealthWeb, PigHealthMLAPI running; seeded admin and farmer accounts.",
                    "steps": ["Execute API/UI flow per test plan.", "Record actual result."],
                    "expected_result": "Behavior matches acceptance criteria in docs/general/Project.json.",
                    "test_type": "System",
                }
            )
    return cases


w(
    REQ / "04_pighealth_project_context.json",
    {
        "source": "docs/general/Project.json + PigHealth capstone PDF",
        "project": {
            "name": "PigHealth",
            "subtitle": "Computer Vision and GIS-Based Pig Disease Detection and Farm Monitoring",
            "group": GROUP,
            "institution": "Legacy College of Compostela — Institute of Information Technology",
            "repositoryLayout": "monorepo (PigHealthWeb + PigHealthMobile + PigHealthMLAPI)",
            "packages": [
                {"name": "PigHealthWeb", "path": "PigHealthWeb/", "role": "Laravel 13 + Inertia/React admin + REST API"},
                {"name": "PigHealthMobile", "path": "PigHealthMobile/", "role": "Expo SDK 54 farmer field app"},
                {"name": "PigHealthMLAPI", "path": "PigHealthMLAPI/", "role": "FastAPI + YOLOv8 disease classification"},
            ],
        },
        "functional_requirements_for_traceability": [
            "Role-based login (admin web, farmer mobile)",
            "Farmer self-registration with admin profile review",
            "Farm and pig registry with GPS coordinates",
            "Pig image upload and ML disease classification",
            "Detection history and status workflow",
            "GIS map with heatmap for infectious cases",
            "Reports and CSV/PDF export",
            "In-app notifications",
        ],
        "non_functional_for_system_report": [
            {"nfr": "ML inference latency", "how_to_test_brief": "POST /v1/predict under typical image sizes"},
            {"nfr": "RBAC / farmer data isolation", "how_to_test_brief": "Farmer cannot access other farmer farms"},
            {"nfr": "Profile approval gate", "how_to_test_brief": "Pending farmer blocked from scan endpoints"},
        ],
        "demo_environment": {
            "api_base": "http://127.0.0.1:8000/api/v1",
            "ml_health": "http://127.0.0.1:8001/",
            "web_url": "http://127.0.0.1:8000",
            "note": "Use php artisan migrate --seed; admin@pighealth.test / password",
        },
        "key_routes_for_docs": {
            "auth": ["POST /api/v1/auth/login", "POST /api/v1/auth/register"],
            "farms": ["GET/POST /api/v1/farms"],
            "pigs": ["GET/POST /api/v1/pigs"],
            "detections": ["POST /api/v1/detections", "GET /api/v1/detections"],
            "ml": ["POST /v1/predict"],
            "reports": ["GET /reports", "GET /reports/pdf"],
            "map": ["GET /map"],
        },
    },
)

w(DD / "01_test_plan.json", {
    "document_id": "IEEE-TP-01",
    "project": PROJECT,
    "version": "1.0",
    "date": DATE,
    "scope": "System testing of PigHealth web admin, mobile API, and ML integration",
    "test_levels": ["Unit (Pest)", "Integration (API)", "System (E2E)", "UAT (farmers)"],
    "modules": [m[1] for m in MODULES],
})

w(DD / "02_test_cases.json", {"project": PROJECT, "test_cases": build_test_cases()})

w(RD / "01_execution_results_template.json", {
    "project": PROJECT,
    "executed_by": GROUP,
    "execution_date": DATE,
    "environment": "Development (SQLite/MySQL + local ML API)",
    "results": [],
    "note": "Populate after test execution; sync via sync script if added.",
})

print(f"OK: IEEE test JSON written under {BASE}")
