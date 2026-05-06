from __future__ import annotations

import os
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parents[2]
DATASET_PATH = Path(
    os.environ.get("AIRLINE_DATASET_PATH", ROOT_DIR / "airlines_delay.csv")
).resolve()
ARTIFACTS_DIR = ROOT_DIR / "artifacts"
MODEL_PATH = ARTIFACTS_DIR / "model.json"
SUMMARY_PATH = ARTIFACTS_DIR / "summary.json"
REPORT_PATH = ARTIFACTS_DIR / "project_report.md"
WEB_DIR = ROOT_DIR / "web"
