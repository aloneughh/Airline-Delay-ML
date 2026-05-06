from __future__ import annotations

import sys
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parent
SRC_DIR = ROOT_DIR / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from airline_delay_project.train import train_project


if __name__ == "__main__":
    summary = train_project()
    metrics = summary["metrics"]
    print("Training finished successfully.")
    print(
        f"Accuracy: {metrics['accuracy_pct']}% | Precision: {metrics['precision_pct']}% | "
        f"Recall: {metrics['recall_pct']}% | F1: {metrics['f1_score_pct']}%"
    )
