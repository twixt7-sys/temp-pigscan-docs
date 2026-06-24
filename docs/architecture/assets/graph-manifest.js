window.PIGHEALTH_GRAPHS = {
  "ai-pipeline-component.json": {
    "diagram_id": "Fig-2.3",
    "title": "AI / Computer Vision Pipeline",
    "section": "2.1.2.3",
    "format": "component_diagram",
    "integration_boundary": "Laravel DiseaseClassifier \u2192 HTTP POST PigHealthMLAPI /v1/predict",
    "nodes": [
      {
        "id": "upload",
        "label": "Image Upload",
        "stage": "input",
        "description": "JPEG/PNG from mobile camera or web form"
      },
      {
        "id": "decode",
        "label": "OpenCV Decode",
        "stage": "preprocess",
        "description": "BGR numpy array from uploaded bytes"
      },
      {
        "id": "pig_detect",
        "label": "Pig Detector (optional)",
        "stage": "gate",
        "model": "pig-detect.pt",
        "description": "YOLO detection \u2014 confirms pig presence"
      },
      {
        "id": "negative_gate",
        "label": "COCO Negative Gate",
        "stage": "gate",
        "model": "yolov8n.pt",
        "description": "Rejects dominant person/vehicle/non-animal subjects"
      },
      {
        "id": "classify",
        "label": "Disease Classifier",
        "stage": "inference",
        "model": "best-cls.pt",
        "description": "YOLOv8s-cls top-5 probabilities"
      },
      {
        "id": "validate",
        "label": "Threshold Validator",
        "stage": "postprocess",
        "description": "MIN_CONFIDENCE \u2265 55%, MIN_MARGIN \u2265 12%"
      },
      {
        "id": "label_map",
        "label": "Label Normalizer",
        "stage": "postprocess",
        "description": "Maps training aliases to asf/mange/swine_pox/healthy"
      },
      {
        "id": "response",
        "label": "JSON Response",
        "stage": "output",
        "description": "status: success | rejected | error"
      }
    ],
    "edges": [
      {
        "from": "upload",
        "to": "decode"
      },
      {
        "from": "decode",
        "to": "pig_detect"
      },
      {
        "from": "pig_detect",
        "to": "negative_gate",
        "condition": "no pig box"
      },
      {
        "from": "pig_detect",
        "to": "classify",
        "condition": "pig confirmed"
      },
      {
        "from": "negative_gate",
        "to": "classify",
        "condition": "passed gate"
      },
      {
        "from": "classify",
        "to": "validate"
      },
      {
        "from": "validate",
        "to": "label_map"
      },
      {
        "from": "label_map",
        "to": "response"
      }
    ],
    "models_and_libraries": [
      {
        "name": "YOLOv8s-cls",
        "file": "best-cls.pt",
        "task": "classification",
        "classes": [
          "asf",
          "mange",
          "swine_pox",
          "healthy",
          "not_pig"
        ]
      },
      {
        "name": "YOLOv8 detect",
        "file": "pig-detect.pt",
        "task": "detection",
        "classes": [
          "pig"
        ]
      },
      {
        "name": "YOLOv8n COCO",
        "file": "yolov8n.pt",
        "task": "negative gate",
        "classes": "COCO 80 classes"
      }
    ],
    "output_schema": {
      "status": "success | rejected | error",
      "disease": "asf | mange | swine_pox | healthy",
      "confidence": "float 0-100",
      "margin": "float top1-top2 gap",
      "reason": "string when rejected"
    },
    "training_pipeline": [
      "dataset_raw/ \u2192 prepare_dataset.py \u2192 dataset_cls/",
      "train.py \u2192 best-cls.pt",
      "build_detector_dataset.py \u2192 dataset_det/",
      "train_detector.py \u2192 pig-detect.pt"
    ]
  },
  "backend-layers.json": {
    "diagram_id": "Fig-2.2",
    "title": "Laravel Backend Layered Architecture",
    "section": "2.1.2",
    "format": "component",
    "description": "PigHealthWeb follows Repository \u2192 Service \u2192 Controller with API and web route groups.",
    "layers": [
      {
        "name": "HTTP Layer",
        "components": [
          {
            "id": "api_controllers",
            "label": "Api Controllers",
            "path": "app/Http/Controllers/Api/",
            "items": [
              "AuthController",
              "FarmController",
              "PigController",
              "DetectionController",
              "DashboardController",
              "ProfileController",
              "NotificationController",
              "SecurityController"
            ]
          },
          {
            "id": "web_controllers",
            "label": "Web Controllers",
            "path": "app/Http/Controllers/",
            "items": [
              "FarmerController",
              "FarmController",
              "MapController",
              "ReportController",
              "ProfileReviewController",
              "UserManagementController"
            ]
          },
          {
            "id": "middleware",
            "label": "Middleware",
            "items": [
              "auth:sanctum",
              "farmer.scope",
              "profile.approved",
              "web.admin"
            ]
          },
          {
            "id": "requests",
            "label": "Form Requests",
            "path": "app/Http/Requests/"
          }
        ]
      },
      {
        "name": "Service Layer",
        "components": [
          {
            "id": "services",
            "label": "Services",
            "path": "app/Services/",
            "items": [
              "DetectionService",
              "FarmService",
              "PigService",
              "FarmerService",
              "ReportService",
              "DetectionNotificationService"
            ]
          },
          {
            "id": "ml",
            "label": "ML Client",
            "path": "app/Services/Ml/",
            "items": [
              "DiseaseClassifier"
            ]
          }
        ]
      },
      {
        "name": "Repository Layer",
        "components": [
          {
            "id": "repos",
            "label": "Repositories",
            "path": "app/Repositories/",
            "items": [
              "FarmRepository",
              "PigRepository",
              "FarmerRepository",
              "DetectionRepository"
            ]
          }
        ]
      },
      {
        "name": "Domain Layer",
        "components": [
          {
            "id": "models",
            "label": "Eloquent Models",
            "items": [
              "User",
              "Farmer",
              "Farm",
              "Pig",
              "Detection"
            ]
          },
          {
            "id": "enums",
            "label": "Enums",
            "items": [
              "Disease",
              "DetectionStatus",
              "UserRole",
              "ProfileStatus"
            ]
          },
          {
            "id": "notifications",
            "label": "Notifications",
            "items": [
              "DetectionRecorded",
              "ProfileReview"
            ]
          }
        ]
      }
    ]
  },
  "data-flow-gis.json": {
    "diagram_id": "Fig-3.2",
    "title": "GIS Monitoring Data Flow",
    "section": "3.2",
    "format": "data_flow_diagram",
    "description": "How farm coordinates and detection records feed the admin GIS map and heatmap visualization.",
    "levels": [
      {
        "level": 0,
        "name": "Context",
        "summary": "Administrator requests map view; system aggregates spatial detection data"
      },
      {
        "level": 1,
        "name": "Map aggregation",
        "processes": [
          "Fetch farms with lat/lng",
          "Fetch infectious detections (asf, mange, swine_pox)",
          "Compute heatmap intensity weights",
          "Render Leaflet markers + heat layer"
        ]
      }
    ],
    "pipeline_stages": [
      {
        "stage": "source",
        "label": "farms.latitude, farms.longitude",
        "store": "D2 Farms"
      },
      {
        "stage": "source",
        "label": "detections.disease, detections.farm_id",
        "store": "D3 Detections"
      },
      {
        "stage": "transform",
        "label": "Filter infectious + join farm coordinates"
      },
      {
        "stage": "transform",
        "label": "Barangay filter (optional query param)"
      },
      {
        "stage": "output",
        "label": "GeoJSON-like marker array + heat points",
        "consumer": "map/index.tsx Leaflet"
      },
      {
        "stage": "output",
        "label": "Analytics drill-down JSON",
        "consumer": "analytics/drill-down"
      }
    ],
    "technologies": [
      "Leaflet",
      "react-leaflet",
      "heatmap layer plugin",
      "Laravel MapController"
    ]
  },
  "deployment-topology.json": {
    "diagram_id": "Fig-2.4",
    "title": "Deployment Topology",
    "section": "2.1.4",
    "format": "deployment_topology",
    "environments": {
      "development": {
        "description": "Local Windows/Linux dev with separate terminals for Laravel, Vite, ML API, and Expo",
        "services": [
          {
            "name": "php artisan serve",
            "port": 8000,
            "role": "Laravel web + API"
          },
          {
            "name": "npm run dev",
            "port": 5173,
            "role": "Vite HMR for Inertia"
          },
          {
            "name": "uvicorn main:app",
            "port": 8001,
            "role": "PigHealthMLAPI (ML_API_URL)"
          },
          {
            "name": "expo start",
            "port": 8081,
            "role": "Mobile dev server"
          },
          {
            "name": "SQLite or XAMPP MySQL",
            "port": 3306,
            "role": "Database"
          }
        ]
      },
      "production": {
        "description": "Recommended multi-service deployment with TLS edge proxy",
        "services": [
          {
            "name": "Nginx",
            "port": 443,
            "role": "TLS, static assets, PHP-FPM proxy"
          },
          {
            "name": "PHP-FPM + Laravel",
            "port": 9000,
            "role": "Web + REST API"
          },
          {
            "name": "Uvicorn (ML)",
            "port": 8001,
            "role": "Internal ML inference only"
          },
          {
            "name": "MySQL 8",
            "port": 3306,
            "role": "db_pig_health"
          },
          {
            "name": "Redis (optional)",
            "port": 6379,
            "role": "Queue, cache, Reverb"
          },
          {
            "name": "Expo EAS Build",
            "role": "Mobile APK/IPA distribution"
          }
        ]
      }
    },
    "nodes": [
      {
        "id": "admin_pc",
        "label": "Admin Browser",
        "tier": "client"
      },
      {
        "id": "farmer_phone",
        "label": "Farmer Smartphone",
        "tier": "client"
      },
      {
        "id": "nginx",
        "label": "Nginx",
        "tier": "edge"
      },
      {
        "id": "laravel",
        "label": "Laravel (PHP-FPM)",
        "tier": "compute"
      },
      {
        "id": "ml_api",
        "label": "PigHealthMLAPI",
        "tier": "compute"
      },
      {
        "id": "mysql",
        "label": "MySQL",
        "tier": "database"
      },
      {
        "id": "storage",
        "label": "storage/app/public",
        "tier": "storage"
      }
    ],
    "edges": [
      {
        "from": "admin_pc",
        "to": "nginx",
        "protocol": "HTTPS"
      },
      {
        "from": "farmer_phone",
        "to": "nginx",
        "protocol": "HTTPS /api/v1"
      },
      {
        "from": "nginx",
        "to": "laravel",
        "protocol": "FastCGI"
      },
      {
        "from": "laravel",
        "to": "ml_api",
        "protocol": "HTTP internal"
      },
      {
        "from": "laravel",
        "to": "mysql",
        "protocol": "TCP 3306"
      },
      {
        "from": "laravel",
        "to": "storage",
        "protocol": "filesystem"
      }
    ],
    "cloud_options_within_scope": [
      "VPS (DigitalOcean, Linode, AWS EC2)",
      "Managed MySQL (RDS, PlanetScale)",
      "Object storage for detection images (S3-compatible)",
      "GPU instance optional for ML training (not required for inference CPU)"
    ]
  },
  "frontend-component.json": {
    "diagram_id": "Fig-2.5",
    "title": "Client Application Architecture",
    "section": "2.1.2",
    "format": "component",
    "description": "Dual-client architecture: Inertia React admin web and Expo mobile field app sharing the same Laravel API.",
    "clients": [
      {
        "id": "web_admin",
        "label": "PigHealthWeb (Admin)",
        "technology": "Laravel Inertia + React 19 + Vite + Tailwind 4",
        "structure": {
          "pages": [
            "dashboard",
            "detections",
            "farmers",
            "farms",
            "pigs",
            "map",
            "reports",
            "profile-reviews",
            "users",
            "settings"
          ],
          "components": [
            "enterprise shell",
            "data tables",
            "forms",
            "Leaflet map",
            "charts"
          ],
          "hooks": [
            "useAppearance",
            "useSearch",
            "usePagination"
          ],
          "config": [
            "app-navigation.ts",
            "disease labels"
          ]
        }
      },
      {
        "id": "mobile_farmer",
        "label": "PigHealthMobile (Farmer)",
        "technology": "Expo SDK 54 + expo-router + React Native",
        "structure": {
          "screens": [
            "index (home)",
            "scan",
            "records",
            "farms",
            "pigs",
            "notifications",
            "profile"
          ],
          "contexts": [
            "auth-context",
            "appearance-context",
            "app-sync"
          ],
          "lib": [
            "api.ts REST client",
            "media.ts camera helpers"
          ],
          "components": [
            "auth-screen",
            "scan-camera",
            "farm-sheet",
            "pig-sheet"
          ]
        }
      }
    ],
    "shared_contracts": [
      "Disease enum: asf, mange, swine_pox, healthy",
      "DetectionStatus: pending, confirmed, monitored, dismissed",
      "REST API /api/v1 JSON responses",
      "Sanctum bearer token (mobile) / session cookie (web admin)"
    ]
  },
  "rest-api-catalog.json": {
    "diagram_id": "Fig-3.3",
    "title": "REST API Surface Map",
    "section": "3.3",
    "format": "api_catalog",
    "base_url": "/api/v1",
    "auth": "Laravel Sanctum Bearer token (mobile); Fortify session (web admin routes separate)",
    "modules": [
      {
        "name": "Authentication",
        "base": "/api/v1/auth",
        "endpoints": [
          {
            "method": "GET",
            "path": "/barangays",
            "auth": false,
            "description": "List barangays for registration"
          },
          {
            "method": "POST",
            "path": "/login",
            "auth": false,
            "description": "Login; returns token or 2FA challenge"
          },
          {
            "method": "POST",
            "path": "/two-factor-challenge",
            "auth": false,
            "description": "Complete 2FA login"
          },
          {
            "method": "POST",
            "path": "/register",
            "auth": false,
            "description": "Farmer self-registration with avatar"
          },
          {
            "method": "POST",
            "path": "/forgot-password",
            "auth": false,
            "description": "Request password reset email"
          },
          {
            "method": "POST",
            "path": "/logout",
            "auth": true,
            "description": "Revoke current Sanctum token"
          },
          {
            "method": "GET",
            "path": "/me",
            "auth": true,
            "description": "Current user summary"
          }
        ]
      },
      {
        "name": "Profile",
        "base": "/api/v1",
        "endpoints": [
          {
            "method": "GET",
            "path": "/profile",
            "auth": true,
            "description": "Full profile with farmer and farms"
          },
          {
            "method": "PATCH",
            "path": "/profile",
            "auth": true,
            "description": "Update profile fields"
          },
          {
            "method": "POST",
            "path": "/profile/avatar",
            "auth": true,
            "description": "Upload avatar image"
          },
          {
            "method": "GET",
            "path": "/profile/scan-farm",
            "auth": "farmer+approved",
            "description": "Default farm for scanning"
          }
        ]
      },
      {
        "name": "Dashboard",
        "base": "/api/v1",
        "endpoints": [
          {
            "method": "GET",
            "path": "/dashboard",
            "auth": "farmer+approved",
            "description": "Metrics, disease breakdown, recent detections"
          }
        ]
      },
      {
        "name": "Farms",
        "base": "/api/v1",
        "endpoints": [
          {
            "method": "GET",
            "path": "/farms",
            "auth": "farmer+approved",
            "description": "Paginated farm list"
          },
          {
            "method": "POST",
            "path": "/farms",
            "auth": "farmer+approved",
            "description": "Create farm with GPS"
          },
          {
            "method": "PATCH",
            "path": "/farms/{id}",
            "auth": "farmer+approved",
            "description": "Update farm"
          },
          {
            "method": "GET",
            "path": "/farms/suggestions",
            "auth": "farmer+approved",
            "description": "Autocomplete search"
          }
        ]
      },
      {
        "name": "Pigs",
        "base": "/api/v1",
        "endpoints": [
          {
            "method": "GET",
            "path": "/pigs",
            "auth": "farmer+approved",
            "description": "Paginated pig list (farm_id filter)"
          },
          {
            "method": "POST",
            "path": "/pigs",
            "auth": "farmer+approved",
            "description": "Create pig record"
          },
          {
            "method": "PATCH",
            "path": "/pigs/{id}",
            "auth": "farmer+approved",
            "description": "Update pig"
          },
          {
            "method": "GET",
            "path": "/pigs/suggestions",
            "auth": "farmer+approved",
            "description": "Autocomplete (requires farm_id)"
          }
        ]
      },
      {
        "name": "Detections",
        "base": "/api/v1",
        "endpoints": [
          {
            "method": "GET",
            "path": "/detections",
            "auth": "farmer+approved",
            "description": "Paginated detection history"
          },
          {
            "method": "GET",
            "path": "/detections/{id}",
            "auth": "farmer+approved",
            "description": "Detection detail"
          },
          {
            "method": "POST",
            "path": "/detections",
            "auth": "farmer+approved",
            "description": "Upload image \u2192 ML classify \u2192 store"
          }
        ]
      },
      {
        "name": "Notifications",
        "base": "/api/v1",
        "endpoints": [
          {
            "method": "GET",
            "path": "/notifications",
            "auth": "farmer+approved",
            "description": "Inbox with unread count"
          },
          {
            "method": "POST",
            "path": "/notifications/read-all",
            "auth": "farmer+approved",
            "description": "Mark all read"
          },
          {
            "method": "DELETE",
            "path": "/notifications/all",
            "auth": "farmer+approved",
            "description": "Delete all"
          },
          {
            "method": "POST",
            "path": "/notifications/{id}/read",
            "auth": "farmer+approved",
            "description": "Mark one read"
          },
          {
            "method": "DELETE",
            "path": "/notifications/{id}",
            "auth": "farmer+approved",
            "description": "Delete one"
          }
        ]
      },
      {
        "name": "Security",
        "base": "/api/v1",
        "endpoints": [
          {
            "method": "GET",
            "path": "/security",
            "auth": "farmer+approved",
            "description": "2FA and session status"
          },
          {
            "method": "PUT",
            "path": "/security/password",
            "auth": "farmer+approved",
            "description": "Change password"
          },
          {
            "method": "POST",
            "path": "/security/two-factor/enable",
            "auth": "farmer+approved",
            "description": "Start 2FA setup"
          },
          {
            "method": "GET",
            "path": "/security/two-factor/setup",
            "auth": "farmer+approved",
            "description": "QR code / secret"
          },
          {
            "method": "POST",
            "path": "/security/two-factor/confirm",
            "auth": "farmer+approved",
            "description": "Confirm TOTP"
          },
          {
            "method": "GET",
            "path": "/security/two-factor/recovery-codes",
            "auth": "farmer+approved",
            "description": "List recovery codes"
          },
          {
            "method": "POST",
            "path": "/security/two-factor/recovery-codes",
            "auth": "farmer+approved",
            "description": "Regenerate codes"
          },
          {
            "method": "DELETE",
            "path": "/security/two-factor",
            "auth": "farmer+approved",
            "description": "Disable 2FA"
          }
        ]
      },
      {
        "name": "ML Inference (separate service)",
        "base": "PigHealthMLAPI",
        "endpoints": [
          {
            "method": "GET",
            "path": "/",
            "auth": false,
            "description": "Health: model task, thresholds"
          },
          {
            "method": "POST",
            "path": "/v1/predict",
            "auth": false,
            "description": "Multipart image \u2192 classification JSON"
          }
        ]
      }
    ],
    "web_admin_routes": [
      {
        "group": "Registry",
        "routes": [
          "/farmers",
          "/farms",
          "/pigs",
          "/detections"
        ]
      },
      {
        "group": "Insights",
        "routes": [
          "/map",
          "/reports",
          "/analytics/drill-down"
        ]
      },
      {
        "group": "Administration",
        "routes": [
          "/users",
          "/profile-reviews",
          "/dashboard"
        ]
      },
      {
        "group": "Export",
        "routes": [
          "/export/farmers",
          "/export/farms",
          "/export/detections",
          "/reports/pdf",
          "/reports/csv"
        ]
      }
    ]
  },
  "sequence-scan-flow.json": {
    "diagram_id": "Fig-3.1",
    "title": "Disease Scan Sequence Flow",
    "section": "3.1",
    "format": "sequence_diagram",
    "description": "End-to-end flow when a farmer captures a pig image and receives a classification result.",
    "participants": [
      {
        "id": "farmer",
        "label": "Farmer (Mobile)"
      },
      {
        "id": "mobile",
        "label": "PigHealthMobile"
      },
      {
        "id": "laravel",
        "label": "Laravel API"
      },
      {
        "id": "ml",
        "label": "PigHealthMLAPI"
      },
      {
        "id": "db",
        "label": "Database"
      },
      {
        "id": "storage",
        "label": "File Storage"
      }
    ],
    "messages": [
      {
        "order": 1,
        "from": "farmer",
        "to": "mobile",
        "label": "Capture image + select farm/pig"
      },
      {
        "order": 2,
        "from": "mobile",
        "to": "laravel",
        "method": "POST",
        "path": "/api/v1/detections",
        "label": "multipart image + metadata (Bearer token)"
      },
      {
        "order": 3,
        "from": "laravel",
        "to": "ml",
        "method": "POST",
        "path": "/v1/predict",
        "label": "Forward image bytes"
      },
      {
        "order": 4,
        "from": "ml",
        "to": "laravel",
        "label": "JSON: disease, confidence, status"
      },
      {
        "order": 5,
        "from": "laravel",
        "to": "storage",
        "label": "Store image in public/detections/"
      },
      {
        "order": 6,
        "from": "laravel",
        "to": "db",
        "label": "INSERT detection (farm_id, pig_id, disease, confidence, status)"
      },
      {
        "order": 7,
        "from": "laravel",
        "to": "mobile",
        "label": "201 Created + detection payload"
      },
      {
        "order": 8,
        "from": "laravel",
        "to": "db",
        "label": "INSERT notification for infectious cases"
      },
      {
        "order": 9,
        "from": "mobile",
        "to": "farmer",
        "label": "Display result card (disease + confidence)"
      }
    ],
    "alternate_paths": [
      {
        "condition": "ML rejected (not_pig or low confidence)",
        "from": "ml",
        "to": "laravel",
        "label": "status: rejected"
      },
      {
        "condition": "ML unavailable",
        "from": "laravel",
        "label": "Placeholder random classification (dev fallback)"
      }
    ]
  },
  "system-architecture.json": {
    "diagram_id": "Fig-2.1",
    "title": "High-Level System Architecture",
    "section": "2.1.1 / 2.1.2",
    "description": "Three-tier distributed architecture: mobile and web clients, Laravel monolith (REST API + Inertia admin), FastAPI ML service, and MySQL/SQLite persistence with GIS visualization.",
    "format": "directed_graph",
    "render_hints": {
      "tools": [
        "draw.io",
        "Lucidchart",
        "Mermaid"
      ],
      "mermaid_template": "flowchart TB\n  subgraph Clients[\"Client Tier\"]\n    WEB[PigHealthWeb Admin]\n    MOB[PigHealthMobile]\n  end\n  subgraph App[\"Application Tier\"]\n    API[Laravel 13 API + Web]\n  end\n  subgraph ML[\"ML Tier\"]\n    MLAPI[PigHealthMLAPI FastAPI]\n    YOLO[YOLOv8 best-cls.pt]\n  end\n  subgraph Data[\"Data Tier\"]\n    DB[(MySQL / SQLite)]\n    STORE[(Detection Images)]\n  end\n  WEB -->|HTTPS Inertia| API\n  MOB -->|HTTPS REST /api/v1| API\n  API -->|HTTP POST /v1/predict| MLAPI\n  MLAPI --> YOLO\n  API --> DB\n  API --> STORE"
    },
    "nodes": [
      {
        "id": "admin_browser",
        "label": "Administrator Browser",
        "tier": "client",
        "technology": "Chrome/Edge/Firefox",
        "responsibilities": [
          "Admin dashboard",
          "GIS map",
          "Reports",
          "Registry CRUD"
        ]
      },
      {
        "id": "farmer_mobile",
        "label": "Farmer Mobile App",
        "tier": "client",
        "technology": "Expo SDK 54, React Native",
        "responsibilities": [
          "Camera scan",
          "Farm/pig management",
          "Detection history",
          "Notifications"
        ]
      },
      {
        "id": "inertia_spa",
        "label": "Inertia React Admin",
        "tier": "client",
        "technology": "React 19, Vite, TypeScript, Tailwind 4",
        "responsibilities": [
          "Server-driven pages",
          "Leaflet GIS map",
          "Enterprise UI shell"
        ]
      },
      {
        "id": "nginx",
        "label": "Reverse Proxy",
        "tier": "edge",
        "technology": "Nginx (production)",
        "responsibilities": [
          "TLS termination",
          "Static assets",
          "PHP-FPM proxy"
        ]
      },
      {
        "id": "laravel",
        "label": "Laravel Application",
        "tier": "application",
        "technology": "Laravel 13, PHP 8.3",
        "responsibilities": [
          "REST API",
          "Inertia web",
          "Business logic",
          "Auth"
        ]
      },
      {
        "id": "fortify",
        "label": "Fortify (Web Auth)",
        "tier": "application",
        "technology": "Laravel Fortify",
        "responsibilities": [
          "Admin session login",
          "2FA",
          "Password reset"
        ]
      },
      {
        "id": "sanctum",
        "label": "Sanctum (API Auth)",
        "tier": "application",
        "technology": "Laravel Sanctum",
        "responsibilities": [
          "Bearer tokens for mobile",
          "Token revocation"
        ]
      },
      {
        "id": "services",
        "label": "Service Layer",
        "tier": "application",
        "technology": "Repository \u2192 Service \u2192 Controller",
        "responsibilities": [
          "Detections",
          "Farms",
          "Reports",
          "ML client"
        ]
      },
      {
        "id": "ml_api",
        "label": "PigHealthMLAPI",
        "tier": "ai",
        "technology": "FastAPI, Uvicorn",
        "responsibilities": [
          "POST /v1/predict",
          "Image decode",
          "Classification gating"
        ]
      },
      {
        "id": "yolo_cls",
        "label": "YOLOv8 Classifier",
        "tier": "ai",
        "technology": "Ultralytics, best-cls.pt",
        "responsibilities": [
          "ASF, mange, swine_pox, healthy classification"
        ]
      },
      {
        "id": "mysql",
        "label": "MySQL / SQLite",
        "tier": "data",
        "technology": "MySQL 8+ or SQLite",
        "responsibilities": [
          "Users",
          "Farms",
          "Pigs",
          "Detections",
          "Notifications"
        ]
      },
      {
        "id": "storage",
        "label": "File Storage",
        "tier": "data",
        "technology": "Laravel public disk",
        "responsibilities": [
          "Detection images",
          "Avatars"
        ]
      }
    ],
    "edges": [
      {
        "from": "admin_browser",
        "to": "inertia_spa",
        "protocol": "local",
        "label": "renders"
      },
      {
        "from": "inertia_spa",
        "to": "nginx",
        "protocol": "HTTPS",
        "label": "Inertia requests"
      },
      {
        "from": "farmer_mobile",
        "to": "nginx",
        "protocol": "HTTPS",
        "label": "REST /api/v1"
      },
      {
        "from": "nginx",
        "to": "laravel",
        "protocol": "HTTP",
        "label": "proxy_pass"
      },
      {
        "from": "laravel",
        "to": "fortify",
        "protocol": "internal",
        "label": "web auth"
      },
      {
        "from": "laravel",
        "to": "sanctum",
        "protocol": "internal",
        "label": "API auth"
      },
      {
        "from": "laravel",
        "to": "services",
        "protocol": "internal",
        "label": "controllers"
      },
      {
        "from": "services",
        "to": "ml_api",
        "protocol": "HTTP",
        "label": "DiseaseClassifier"
      },
      {
        "from": "ml_api",
        "to": "yolo_cls",
        "protocol": "Python",
        "label": "inference"
      },
      {
        "from": "services",
        "to": "mysql",
        "protocol": "SQL/ORM",
        "label": "Eloquent"
      },
      {
        "from": "services",
        "to": "storage",
        "protocol": "filesystem",
        "label": "store images"
      }
    ],
    "layers": [
      {
        "name": "Presentation",
        "nodes": [
          "admin_browser",
          "farmer_mobile",
          "inertia_spa"
        ]
      },
      {
        "name": "Edge / Delivery",
        "nodes": [
          "nginx"
        ]
      },
      {
        "name": "Application",
        "nodes": [
          "laravel",
          "fortify",
          "sanctum",
          "services"
        ]
      },
      {
        "name": "AI / ML",
        "nodes": [
          "ml_api",
          "yolo_cls"
        ]
      },
      {
        "name": "Persistence",
        "nodes": [
          "mysql",
          "storage"
        ]
      }
    ]
  }
};
window.PIGHEALTH_DBML = "// PigHealth \u2014 Entity-Relationship Diagram (DBML)\n// Source: Laravel migrations in PigHealthWeb/database/migrations/\n// Render at: https://dbdiagram.io  |  Export PNG/SVG for paper figures\n// Figure ID: Fig-4.1\n\nProject PigHealth {\n  database_type: 'MySQL'\n  Note: '''\n    Production: MySQL 8+ (db_pig_health)\n    Development: SQLite or XAMPP MySQL\n    Naming: snake_case Laravel conventions\n  '''\n}\n\nTable users {\n  id bigint [pk, increment]\n  name varchar [not null]\n  email varchar [unique, not null]\n  email_verified_at datetime [null]\n  password varchar [not null]\n  role varchar [not null, default: 'farmer', note: 'admin | farmer']\n  farmer_id bigint [null, ref: > farmers.id]\n  preferences json [null]\n  avatar_path varchar [null]\n  profile_status varchar [default: 'pending', note: 'pending | accepted | rejected']\n  profile_reviewed_at datetime [null]\n  profile_reviewed_by bigint [null, ref: > users.id]\n  profile_rejection_reason text [null]\n  two_factor_secret text [null]\n  two_factor_recovery_codes text [null]\n  two_factor_confirmed_at datetime [null]\n  last_login_at datetime [null]\n  remember_token varchar [null]\n  deleted_at datetime [null]\n  created_at datetime\n  updated_at datetime\n\n  indexes {\n    email\n    role\n    farmer_id\n  }\n}\n\nTable farmers {\n  id bigint [pk, increment]\n  name varchar [not null]\n  contact_number varchar [null]\n  barangay varchar [null]\n  address varchar [null]\n  latitude decimal(10,7) [null]\n  longitude decimal(10,7) [null]\n  notes text [null]\n  deleted_at datetime [null]\n  created_at datetime\n  updated_at datetime\n\n  indexes {\n    barangay\n  }\n}\n\nTable farms {\n  id bigint [pk, increment]\n  farmer_id bigint [not null, ref: > farmers.id]\n  name varchar [not null]\n  barangay varchar [null]\n  address varchar [null]\n  latitude decimal(10,7) [null]\n  longitude decimal(10,7) [null]\n  created_at datetime\n  updated_at datetime\n\n  indexes {\n    (farmer_id, name) [unique]\n    farmer_id\n  }\n}\n\nTable pigs {\n  id bigint [pk, increment]\n  farm_id bigint [not null, ref: > farms.id]\n  tag_number varchar [not null]\n  breed varchar [null]\n  sex varchar [null]\n  birth_date date [null]\n  notes text [null]\n  created_at datetime\n  updated_at datetime\n\n  indexes {\n    (farm_id, tag_number) [unique]\n    farm_id\n  }\n}\n\nTable detections {\n  id bigint [pk, increment]\n  farm_id bigint [not null, ref: > farms.id]\n  pig_id bigint [null, ref: > pigs.id]\n  image_path varchar [null, note: 'storage/app/public/detections/']\n  disease varchar [not null, note: 'asf | mange | swine_pox | healthy']\n  confidence decimal(5,2) [default: 0]\n  status varchar [default: 'pending', note: 'pending | confirmed | monitored | dismissed']\n  notes text [null]\n  detected_at datetime [null]\n  created_at datetime\n  updated_at datetime\n\n  indexes {\n    farm_id\n    pig_id\n    disease\n    status\n    detected_at\n  }\n}\n\nTable notifications {\n  id uuid [pk]\n  type varchar [not null]\n  notifiable_type varchar [not null]\n  notifiable_id bigint [not null]\n  data json [not null]\n  read_at datetime [null]\n  created_at datetime\n  updated_at datetime\n\n  indexes {\n    (notifiable_type, notifiable_id)\n  }\n}\n\nTable personal_access_tokens {\n  id bigint [pk, increment]\n  tokenable_type varchar [not null]\n  tokenable_id bigint [not null]\n  name varchar [not null]\n  token varchar(64) [unique, not null]\n  abilities text [null]\n  last_used_at datetime [null]\n  expires_at datetime [null]\n  created_at datetime\n  updated_at datetime\n}\n\n// Relationship summary\n// farmers 1\u2500\u2500* farms\n// farms 1\u2500\u2500* pigs\n// farms 1\u2500\u2500* detections\n// pigs 1\u2500\u2500* detections (optional)\n// farmers 1\u2500\u2500* users\n// users 1\u2500\u2500* personal_access_tokens\n";
