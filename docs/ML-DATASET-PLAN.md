# PigHealth ML Dataset & Training Plan

This document is the working plan for building a **custom YOLOv8** model that classifies/detects four pig health categories used across the capstone system:

| Class | Folder | Laravel enum |
|-------|--------|----------------|
| African Swine Fever | `asf/` | `asf` |
| Mange | `mange/` | `mange` |
| Swine Pox | `swine_pox/` | `swine_pox` |
| Healthy | `healthy/` | `healthy` |

**Panel target:** 1,000+ labeled images **per class** (4,000+ total) for defensible accuracy claims.  
**Current baseline (approx.):** ~28 healthy, ~12 ASF, 0 mange, 0 swine pox in `PigHealthMLAPI/dataset_raw/`.

---

## 1. Repository layout

```
PigHealthMLAPI/
├── dataset_raw/          # Raw images before labeling (your collection)
│   ├── asf/
│   ├── mange/
│   ├── swine_pox/
│   └── healthy/
├── dataset_labeled/      # Export from Roboflow (YOLO format) — create when ready
├── runs/                 # Training outputs (gitignored)
├── best.pt               # Trained weights — deploy to production
├── main.py               # FastAPI inference (replace yolov8n.pt with best.pt)
├── pdf_extractor.py      # Pull images from veterinary PDFs into dataset_raw/asf/
└── yolov8n.pt            # Placeholder only (COCO pretrained — not pig diseases)
```

Laravel maps ML labels in `PigHealthWeb/app/Services/Ml/DiseaseClassifier.php`.

---

## 2. Data quality rules

Before counting images toward 1,000:

1. **Correct label** — symptom visible and matches class definition (document in Chapter 3 / methodology).
2. **Variety** — different lighting, distance, pen backgrounds, pig age/breed where possible.
3. **No leakage** — same photo must not appear in both train and test sets.
4. **License/ethics** — cite sources; get permission for farm photos; no misleading labels.
5. **Mobile-ready** — include phone-camera style images (matches field app scans).

**Augmentation** (Roboflow: flip, rotate, brightness, blur) can expand effective size 3–5× but **does not replace** collecting real diverse photos.

---

## 3. Data sources (priority order)

| Priority | Source | Classes | Notes |
|----------|--------|---------|-------|
| 1 | Partner farms / LGU / vet clinics | All | Best for defense — “local validation data” |
| 2 | Veterinary PDFs / manuals | ASF, mange, swine pox | Use `pdf_extractor.py`; cite publication |
| 3 | Roboflow Universe / academic datasets | All | Check license (CC, research-only) |
| 4 | Kaggle / Mendeley / research repos | All | Document URL + license in thesis |
| 5 | PigHealth mobile scans (curated) | All | Only vet-verified images added to training set |

Create folders as you go:

```bash
mkdir -p PigHealthMLAPI/dataset_raw/{mange,swine_pox}
```

---

## 4. Week-by-week checklist

Adjust dates to your defense schedule. Targets are **cumulative** images per class.

### Week 1 — Setup & baseline

- [ ] Create `dataset_raw/mange/` and `dataset_raw/swine_pox/`
- [ ] Inventory counts per folder (spreadsheet or `find` / PowerShell count)
- [ ] Open Roboflow project: **PigHealth-Disease-Detection** (4 classes)
- [ ] Define labeling guide (1 page): what counts as ASF vs healthy skin, etc.
- [ ] Run `pdf_extractor.py` on ASF reference PDFs → add to `dataset_raw/asf/`
- [ ] **Target:** 50+ images per class (minimum to start labeling)

### Week 2 — Collection sprint

- [ ] Collect 150+ new images per class (farms, PDFs, licensed datasets)
- [ ] Upload batches to Roboflow; begin bounding-box labels (pig or lesion region — pick one strategy and stick to it)
- [ ] Split strategy documented: 70% train / 15% val / 15% test
- [ ] **Target:** 200+ per class

### Week 3 — Labeling & balance

- [ ] Finish labeling all uploaded images
- [ ] Balance classes (if ASF has 400 but mange has 80, prioritize mange collection)
- [ ] Export **YOLOv8** dataset from Roboflow → `dataset_labeled/`
- [ ] **Target:** 500+ per class

### Week 4 — First training run

- [ ] Install training env: `pip install ultralytics`
- [ ] Train baseline:

```bash
cd PigHealthMLAPI
yolo detect train data=dataset_labeled/data.yaml model=yolov8n.pt epochs=100 imgsz=640
```

- [ ] Record metrics: mAP50, precision, recall, confusion matrix
- [ ] Fix mislabels in Roboflow from confusion matrix; re-export
- [ ] **Target:** 750+ per class

### Week 5 — Scale to panel requirement

- [ ] Continue collection until **1,000+ per class**
- [ ] Retrain with `yolov8s.pt` if accuracy insufficient (slightly slower, more accurate)
- [ ] Hold-out test set never used during training tweaks
- [ ] **Target:** 1,000+ per class

### Week 6 — Deploy & integrate

- [ ] Copy best weights: `cp runs/detect/train/weights/best.pt ./best.pt`
- [ ] Update `main.py`: `model = YOLO("best.pt")`
- [ ] Set class names in `data.yaml` to match Laravel: `asf`, `mange`, `swine_pox`, `healthy`
- [ ] Configure `PigHealthWeb/.env`: `ML_API_URL=http://127.0.0.1:8000`
- [ ] End-to-end test: web upload + mobile scan → real prediction
- [ ] Document final metrics in thesis / defense slides

---

## 5. Roboflow workflow (summary)

1. **Create project** → Object Detection → 4 classes.  
2. **Upload** images from `dataset_raw/*`.  
3. **Annotate** — consistent boxes (whole pig or affected area).  
4. **Generate** — train/valid/test split + augmentation.  
5. **Export** → YOLOv8 → unzip to `dataset_labeled/`.  
6. Ensure `data.yaml` paths and class order match training script.

Example `data.yaml` structure:

```yaml
path: ../dataset_labeled
train: images/train
val: images/val
test: images/test
names:
  0: asf
  1: mange
  2: swine_pox
  3: healthy
```

---

## 6. Training commands

```bash
cd PigHealthMLAPI
python -m venv venv
# Windows: venv\Scripts\activate
pip install ultralytics opencv-python-headless fastapi uvicorn python-multipart

# Train
yolo detect train data=dataset_labeled/data.yaml model=yolov8n.pt epochs=100 imgsz=640 batch=16

# Evaluate on test split
yolo detect val data=dataset_labeled/data.yaml model=runs/detect/train/weights/best.pt

# Export for inference
cp runs/detect/train/weights/best.pt ./best.pt
```

Update `main.py` line 21:

```python
model = YOLO("best.pt")
```

---

## 7. Run the ML API

```bash
cd PigHealthMLAPI
# activate venv
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Test:

```bash
curl -X POST http://127.0.0.1:8000/v1/predict -F "file=@dataset_raw/healthy/01.png"
```

---

## 8. Metrics for panel / thesis

Report at minimum:

| Metric | Purpose |
|--------|---------|
| **Precision / recall per class** | Shows which disease is confused |
| **mAP@0.5** | Standard detection metric |
| **Confusion matrix** | Visual for defense slides |
| **Dataset table** | Count per class in train / val / test |
| **Sample predictions** | Success + failure cases (honest) |

If below 1,000/class at defense: present **current counts**, **collection plan**, **interim metrics**, and **timeline to full dataset**.

---

## 9. Defense talking points

- **System is complete** — web GIS dashboard, mobile scan, Laravel API, ML bridge (`DiseaseClassifier`).
- **Model slot is ready** — swapping `yolov8n.pt` → `best.pt` is a one-line change after training.
- **Dataset is the research deliverable** — 1,000+/class is the evidence base for accuracy claims.
- **Field validation** — partner farms + vet labeling protocol shows real-world intent.

---

## 10. Tracking spreadsheet (template)

| Class | Raw collected | Labeled | Train | Val | Test | Notes |
|-------|---------------|---------|-------|-----|------|-------|
| ASF | | | | | | |
| Mange | | | | | | |
| Swine Pox | | | | | | |
| Healthy | | | | | | |
| **Total** | | | | | | Goal: 4,000+ |

Update weekly during group meetings.
