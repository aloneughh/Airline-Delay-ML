from __future__ import annotations

import json
import math
from collections import defaultdict
from datetime import datetime, timezone

from .config import ARTIFACTS_DIR, DATASET_PATH, MODEL_PATH, REPORT_PATH, SUMMARY_PATH
from .data import assign_split, assign_train_subset, iterate_rows
from .model import DelayPredictor, extract_features


FEATURE_WEIGHTS = {
    "A": 0.9,
    "O": 0.8,
    "D": 0.8,
    "W": 0.45,
    "T": 0.55,
    "L": 0.35,
    "F": 0.4,
    "AO": 0.95,
    "AD": 0.75,
    "OD": 1.1,
    "AW": 0.45,
    "OW": 0.4,
    "DW": 0.4,
}


def percentage(value: float) -> float:
    return round(value * 100.0, 2)


def clamp_probability(value: float) -> float:
    return min(max(value, 1e-6), 1 - 1e-6)


def evaluate_predictions(probabilities: list[float], targets: list[int], threshold: float) -> dict[str, float]:
    tp = fp = fn = tn = 0
    log_loss_total = 0.0

    for probability, target in zip(probabilities, targets):
        predicted = 1 if probability >= threshold else 0
        if predicted == 1 and target == 1:
            tp += 1
        elif predicted == 1 and target == 0:
            fp += 1
        elif predicted == 0 and target == 1:
            fn += 1
        else:
            tn += 1

        clipped_probability = clamp_probability(probability)
        log_loss_total += -(
            target * math.log(clipped_probability)
            + (1 - target) * math.log(1 - clipped_probability)
        )

    total = len(targets)
    accuracy = (tp + tn) / total if total else 0.0
    precision = tp / (tp + fp) if (tp + fp) else 0.0
    recall = tp / (tp + fn) if (tp + fn) else 0.0
    f1_score = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0.0

    return {
        "accuracy": accuracy,
        "precision": precision,
        "recall": recall,
        "f1_score": f1_score,
        "log_loss": (log_loss_total / total) if total else 0.0,
    }


def train_project():
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)

    print("Loading dataset...")
    rows = list(iterate_rows(DATASET_PATH))
    train_rows = [row for row in rows if assign_split(row) == "train"]
    test_rows = [row for row in rows if assign_split(row) == "test"]
    core_train_rows = [row for row in train_rows if assign_train_subset(row) == "core_train"]
    calibration_rows = [row for row in train_rows if assign_train_subset(row) == "calibration"]

    print(f"Training on {len(core_train_rows)} samples...")
    prior = sum(int(row["Target"]) for row in core_train_rows) / len(core_train_rows)
    stats = defaultdict(lambda: defaultdict(lambda: {"total": 0, "delayed": 0}))

    for row in core_train_rows:
        target = int(row["Target"])
        feats = extract_features(row)
        for name, val in feats.items():
            stats[name][val]["total"] += 1
            stats[name][val]["delayed"] += target

    predictor = DelayPredictor(
        stats={n: dict(stats[n]) for n in stats},
        prior=prior,
        weights=dict(FEATURE_WEIGHTS),
        threshold=0.5,
    )

    print("Tuning threshold...")
    best_t = 0.5
    best_acc = 0.0
    calibration_targets = [int(row["Target"]) for row in calibration_rows]
    calibration_probabilities = [predictor.predict_proba(row) for row in calibration_rows]
    if calibration_probabilities:
        for t_step in range(25, 76):
            threshold = t_step / 100
            metrics = evaluate_predictions(calibration_probabilities, calibration_targets, threshold)
            if metrics["accuracy"] > best_acc:
                best_acc = metrics["accuracy"]
                best_t = threshold
    
    predictor.threshold = best_t

    print("Evaluating...")
    train_targets = [int(row["Target"]) for row in train_rows]
    test_targets = [int(row["Target"]) for row in test_rows]
    train_probabilities = [predictor.predict_proba(row) for row in train_rows]
    test_probabilities = [predictor.predict_proba(row) for row in test_rows]
    train_metrics = evaluate_predictions(train_probabilities, train_targets, best_t)
    test_metrics = evaluate_predictions(test_probabilities, test_targets, best_t)

    print(f"Final Train Accuracy: {percentage(train_metrics['accuracy'])}%")
    print(f"Final Test Accuracy: {percentage(test_metrics['accuracy'])}%")

    summary = {
        "project": {
            "title": "Advanced Airline Delay Predictor",
            "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        },
        "metrics": {
            "accuracy_pct": percentage(test_metrics["accuracy"]),
            "precision_pct": percentage(test_metrics["precision"]),
            "recall_pct": percentage(test_metrics["recall"]),
            "f1_score_pct": percentage(test_metrics["f1_score"]),
            "accuracy": test_metrics["accuracy"],
            "log_loss": round(test_metrics["log_loss"], 4),
        },
        "model": {
            "name": "Route-Aware Bayesian Delay Classifier",
            "threshold": best_t,
        },
        "highlights": [
            "Removed row-order leakage so live predictions are driven by actual flight attributes instead of dataset position.",
            "Added route, airline, schedule, and flight-length signals with explicit weights for more stable predictions.",
            f"Tuned the decision threshold on a held-out calibration split and reached {percentage(test_metrics['accuracy'])}% test accuracy.",
        ],
    }

    MODEL_PATH.write_text(json.dumps(predictor.to_artifact(), indent=2))
    SUMMARY_PATH.write_text(json.dumps(summary, indent=2))
    
    report = (
        "# Project Report\n\n"
        f"Test Accuracy: **{percentage(test_metrics['accuracy'])}%**\n\n"
        "Key Improvement: removed the leaking row-index feature so the deployed predictions respond to real flight inputs."
    )
    REPORT_PATH.write_text(report)

    print("Training finished successfully.")
    return summary
