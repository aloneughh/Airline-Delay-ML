from __future__ import annotations

import json
import math
from pathlib import Path


def extract_features(row: dict[str, object]) -> dict[str, str]:
    feats = {
        "A": str(row["Airline"]),
        "O": str(row["AirportFrom"]),
        "D": str(row["AirportTo"]),
        "W": str(row["DayOfWeek"]),
        "T": str(int(float(row["Time"])) // 60),
        "L": str(int(float(row["Length"])) // 60),
        "F": str(int(float(row["Flight"]))),
    }

    interactions = [
        ("A", "O"),
        ("A", "D"),
        ("O", "D"),
        ("A", "W"),
        ("O", "W"),
        ("D", "W"),
    ]
    for first, second in interactions:
        feats[f"{first}{second}"] = f"{feats[first]}|{feats[second]}"

    return feats


def sigmoid(value: float) -> float:
    if value >= 0:
        return 1.0 / (1.0 + math.exp(-value))
    return math.exp(value) / (1.0 + math.exp(value))


def logit(value: float) -> float:
    clipped = min(max(value, 1e-6), 1 - 1e-6)
    return math.log(clipped / (1 - clipped))


class DelayPredictor:
    def __init__(self, stats: dict, prior: float, weights: dict, threshold: float = 0.5):
        self.stats = stats
        self.prior = prior
        self.weights = weights
        self.threshold = threshold

    def _get_features(self, row: dict[str, object], row_idx: int | None = None) -> dict[str, str]:
        return extract_features(row)

    def _feature_contributions(
        self,
        row: dict[str, object],
        row_idx: int | None = None,
    ) -> list[dict[str, object]]:
        contributions: list[dict[str, object]] = []
        feats = self._get_features(row, row_idx)

        for name, val in feats.items():
            weight = float(self.weights.get(name, 0.0))
            if weight == 0.0:
                continue

            stat = self.stats.get(name, {}).get(val)
            if not stat:
                continue

            smoothed_rate = (stat["delayed"] + self.prior) / (stat["total"] + 1.0)
            contribution = weight * (logit(smoothed_rate) - logit(self.prior))
            contributions.append(
                {
                    "name": name,
                    "value": val,
                    "rate": smoothed_rate,
                    "contribution": contribution,
                }
            )

        return contributions

    def predict_proba(self, row: dict[str, object], row_idx: int | None = None) -> float:
        l = logit(self.prior)
        for item in self._feature_contributions(row, row_idx):
            l += float(item["contribution"])
        return sigmoid(l)

    def predict(self, row: dict[str, object], row_idx: int | None = None) -> dict[str, object]:
        contributions = self._feature_contributions(row, row_idx)
        logit_score = logit(self.prior) + sum(float(item["contribution"]) for item in contributions)
        prob = sigmoid(logit_score)
        prediction = 1 if prob >= self.threshold else 0
        top_factors = sorted(
            contributions,
            key=lambda item: abs(float(item["contribution"])),
            reverse=True,
        )[:4]

        return {
            "probability": prob,
            "prediction": prediction,
            "risk_band": "High" if prob >= 0.65 else "Medium" if prob >= 0.4 else "Low",
            "top_factors": [
                {
                    "name": str(item["name"]),
                    "contribution": round(float(item["contribution"]), 4),
                }
                for item in top_factors
            ],
        }

    def to_artifact(self) -> dict[str, object]:
        return {
            "stats": self.stats,
            "prior": self.prior,
            "weights": self.weights,
            "threshold": self.threshold,
            "model_type": "route_aware_bayes_v3",
        }

    @classmethod
    def from_artifact(cls, payload: dict[str, object]) -> "DelayPredictor":
        return cls(
            stats=payload["stats"],
            prior=float(payload["prior"]),
            weights=payload["weights"],
            threshold=float(payload["threshold"]),
        )

    @classmethod
    def load(cls, model_path: Path) -> "DelayPredictor":
        with model_path.open("r", encoding="utf-8") as handle:
            return cls.from_artifact(json.load(handle))
