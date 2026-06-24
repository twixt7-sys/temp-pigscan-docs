# PigHealth — IEEE Testing Pack

Structured testing artifacts for the **PigHealth** platform (Laravel + Expo + PigHealthMLAPI).

## Folder layout

| Path | Purpose |
|------|---------|
| `requirements-data/` | Project context, UAT scenarios |
| `document-data/` | Source JSON for test plan, cases, reports |
| `results-data/` | Execution results and evidence paths |
| `scripts/` | Bootstrap helpers |
| `documents/` | Generated `.docx` / `.xlsx` (after document generator) |

## Quick start

```bash
# 1. Generate PigHealth JSON
python docs/testing/testing(IEEE)/scripts/bootstrap_pighealth_content.py

# 2. Run Laravel tests
cd PigHealthWeb
php artisan test

# 3. Manual system tests per docs/chapter2/03-system-testing.html
```

## Test case ID prefixes

| Prefix | Module |
|--------|--------|
| `PH-AUTH` | Login, Sanctum, RBAC, 2FA |
| `PH-REG` | Farm & pig registry |
| `PH-SCAN` | Disease scan & ML integration |
| `PH-GIS` | Map & heatmap |
| `PH-RPT` | Reports & export |
| `PH-NOTIF` | Notifications |
| `PH-PROF` | Profile review workflow |
| `PH-GEN` | Mobile UI & general |

## Related docs

- [docs/general/Project.json](../../general/Project.json)
- [docs/chapter2/03-system-testing.html](../../chapter2/03-system-testing.html)
- [docs/general/Implementation_Status_Summary.md](../../general/Implementation_Status_Summary.md)
