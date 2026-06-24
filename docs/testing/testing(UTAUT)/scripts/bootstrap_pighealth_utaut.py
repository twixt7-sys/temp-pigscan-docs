"""Generate PigHealth UTAUT survey content JSON.

Run from repo root:
  python docs/testing/testing(UTAUT)/scripts/bootstrap_pighealth_utaut.py
"""

from __future__ import annotations

import json
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
OUT = BASE / "document-data"

PROJECT = "PigHealth"
DATE = "2026-06-25"

ITEMS = [
    # Performance Expectancy (PE)
    {"id": "PE1", "construct": "PE", "statement": "Using PigHealth would improve early detection of pig diseases on my farm."},
    {"id": "PE2", "construct": "PE", "statement": "PigHealth would help me monitor pig health more effectively than manual observation alone."},
    {"id": "PE3", "construct": "PE", "statement": "The disease scan feature would make my farm management more efficient."},
    {"id": "PE4", "construct": "PE", "statement": "The GIS map would help me understand disease patterns in my area."},
    # Effort Expectancy (EE)
    {"id": "EE1", "construct": "EE", "statement": "Learning to use PigHealth would be easy for me."},
    {"id": "EE2", "construct": "EE", "statement": "Capturing a pig image and running a scan would be straightforward."},
    {"id": "EE3", "construct": "EE", "statement": "Managing my farms and pigs in the app would be clear and simple."},
    # Social Influence (SI)
    {"id": "SI1", "construct": "SI", "statement": "People who influence my farming decisions would approve of using PigHealth."},
    {"id": "SI2", "construct": "SI", "statement": "Agricultural technicians would recommend a system like PigHealth."},
    {"id": "SI3", "construct": "SI", "statement": "Other farmers in my community would view PigHealth positively."},
    # Facilitating Conditions (FC)
    {"id": "FC1", "construct": "FC", "statement": "I have a smartphone suitable for using PigHealth."},
    {"id": "FC2", "construct": "FC", "statement": "I have reliable enough internet to upload scan images when needed."},
    {"id": "FC3", "construct": "FC", "statement": "I would receive support if I had trouble using PigHealth."},
    {"id": "FC4", "construct": "FC", "statement": "I have the resources needed to adopt PigHealth on my farm."},
    # Behavioral Intention (BI)
    {"id": "BI1", "construct": "BI", "statement": "I intend to use PigHealth for pig health monitoring if it becomes available."},
    {"id": "BI2", "construct": "BI", "statement": "I would recommend PigHealth to other pig farmers."},
    {"id": "BI3", "construct": "BI", "statement": "I plan to use the disease scan feature regularly during farm operations."},
]

OUT.mkdir(parents=True, exist_ok=True)
(OUT / "utaut_survey.json").write_text(
    json.dumps(
        {
            "project": PROJECT,
            "instrument": "UTAUT (adapted for farm disease detection)",
            "date": DATE,
            "likert_scale": "1 = Strongly Disagree … 5 = Strongly Agree",
            "respondent_profile_fields": [
                "age", "sex", "years_farming", "farm_size", "barangay", "smartphone_experience"
            ],
            "items": ITEMS,
        },
        indent=2,
        ensure_ascii=False,
    )
    + "\n",
    encoding="utf-8",
)

print(f"OK: UTAUT survey JSON written to {OUT / 'utaut_survey.json'}")
