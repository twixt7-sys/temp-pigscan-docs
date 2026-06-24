# PigHealth — Study Objectives (IPO Format)

**Project:** PigHealth: A Computer Vision and GIS-Based Pig Disease Detection and Farm Monitoring  
**Institution:** Legacy College of Compostela, Institute of Information Technology

---

## General Objective

| Objective | Input | Process | Output |
|-----------|-------|---------|--------|
| Develop PigHealth, a mobile and web-based system that utilizes computer vision to detect selected pig diseases and GIS technology to monitor and visualize farm conditions. | Pig images, farm location data, farmer and farm profile information, disease taxonomy (ASF, mange, swine pox), GIS map requirements | Requirements analysis, system design, ML model training, Laravel API development, mobile and web UI implementation, GIS integration, testing and validation | Deployable PigHealth system with disease detection, farm registry, GIS visualization, and reporting |

---

## Specific Objectives

### 1. Data capture and registry management

| Objective | Input | Process | Output |
|-----------|-------|---------|--------|
| 1.1 Capture and manage pig images, farmer profiles, and farm data through the system | User credentials, farmer biodata, farm GPS coordinates, pig tag numbers, camera/gallery images | Mobile and web forms, Laravel validation, repository persistence, file storage for avatars and scan images | Organized farmer, farm, and pig records; stored scan images linked to detections |

### 2. Computer vision disease detection

| Objective | Input | Process | Output |
|-----------|-------|---------|--------|
| 2.1 Analyze pig images using computer vision to detect selected diseases (ASF, mange, swine pox) | Uploaded JPEG/PNG pig images | FastAPI inference, YOLOv8 classification, pig detector and negative gates, confidence/margin validation | Disease label (`asf`, `mange`, `swine_pox`, `healthy`) with confidence score; rejected non-pig or low-confidence submissions |

### 3. GIS farm monitoring

| Objective | Input | Process | Output |
|-----------|-------|---------|--------|
| 3.1 Map farm locations and link them with detected disease cases using GIS technology | Farm/farmer latitude and longitude, detection records with farm_id | Leaflet map rendering, marker placement, heatmap layer for infectious cases, barangay filtering | Interactive farm map with disease markers and hotspot heatmap |

### 3.2 Visualize disease occurrences through mapping and heatmap representation | Detection history with disease and coordinates | Aggregate infectious detections by location, apply heat intensity weighting | Heatmap overlay identifying areas with higher disease concentration |

### 4. Reporting and decision support

| Objective | Input | Process | Output |
|-----------|-------|---------|--------|
| 4.1 Generate reports and summaries based on collected data and detection results | Detections, farms, farmers, date/barangay filters | Dashboard aggregation, report queries, PDF/CSV export | Disease breakdown reports, farm status summaries, exportable datasets |

---

## Plain-text copy block (for manuscript)

**General Objective.** This study aims to develop PigHealth, a mobile and web-based system that utilizes computer vision to detect selected pig diseases and GIS technology to monitor and visualize farm conditions.

**Specific Objectives (IPO).**

- **Input:** Pig images uploaded by users; farm location data; farmer and farm profile information.  
  **Process:** Capture and manage records through the system; analyze images with computer vision; map farms and link disease cases with GIS; visualize occurrences via heatmaps; generate reports.  
  **Output:** Detected diseases (ASF, mange, or swine pox); farm maps with markers and heatmaps; generated reports; organized farmer and pig profile records.
