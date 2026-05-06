from __future__ import annotations

import json
import math
import mimetypes
from collections import Counter, defaultdict
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

from .config import DATASET_PATH, MODEL_PATH, SUMMARY_PATH, WEB_DIR
from .data import assign_split, day_name, iterate_rows, normalize_row
from .model import DelayPredictor


def load_summary() -> dict[str, object]:
    with SUMMARY_PATH.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def ensure_artifacts_exist() -> None:
    if not MODEL_PATH.exists() or not SUMMARY_PATH.exists():
        raise FileNotFoundError(
            "Training artifacts are missing. Run `python train_model.py` before starting the app."
        )


def build_prediction_input(payload: dict[str, object]) -> dict[str, object]:
    raw_row = {
        "Flight": str(payload["Flight"]),
        "Time": str(payload["Time"]),
        "Length": str(payload["Length"]),
        "Airline": str(payload["Airline"]),
        "AirportFrom": str(payload["AirportFrom"]),
        "AirportTo": str(payload["AirportTo"]),
        "DayOfWeek": str(payload["DayOfWeek"]),
        "Class": "0",
    }
    return normalize_row(raw_row)


def percentage(value: float) -> float:
    return round(value * 100.0, 2)


def clamp_probability(value: float) -> float:
    return min(max(value, 1e-6), 1 - 1e-6)


def safe_float(value: object, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def build_top_weights(predictor: DelayPredictor, limit: int = 6) -> list[dict[str, object]]:
    ordered = sorted(
        predictor.weights.items(),
        key=lambda item: (abs(safe_float(item[1])), str(item[0])),
        reverse=True,
    )
    return [
        {"feature": str(feature), "weight": round(safe_float(weight), 2)}
        for feature, weight in ordered[:limit]
    ]


def normalize_top_factors(items: object) -> list[dict[str, object]]:
    normalized: list[dict[str, object]] = []
    if not isinstance(items, list):
        return normalized

    for item in items:
        if not isinstance(item, dict):
            continue
        name = item.get("name") or item.get("label") or "Signal"
        normalized.append(
            {
                "name": str(name),
                "contribution": round(safe_float(item.get("contribution"), 0.0), 4),
            }
        )
    return normalized


def build_dashboard_summary(
    predictor: DelayPredictor,
    raw_summary: dict[str, object],
) -> dict[str, object]:
    metrics_payload = raw_summary.get("metrics", {})
    if not isinstance(metrics_payload, dict):
        metrics_payload = {}

    model_payload = raw_summary.get("model", {})
    if not isinstance(model_payload, dict):
        model_payload = {}

    total_rows = 0
    delayed_rows = 0
    on_time_rows = 0

    airlines: set[str] = set()
    origins: set[str] = set()
    destinations: set[str] = set()

    day_stats: dict[int, dict[str, int]] = defaultdict(lambda: {"total": 0, "delayed": 0})
    airline_stats: dict[str, dict[str, int]] = defaultdict(lambda: {"total": 0, "delayed": 0})
    route_stats: dict[str, dict[str, int]] = defaultdict(lambda: {"total": 0, "delayed": 0})
    time_stats: dict[str, dict[str, int]] = defaultdict(lambda: {"total": 0, "delayed": 0})
    origin_counts: Counter[str] = Counter()

    train_total = 0
    train_correct = 0
    test_total = 0
    test_correct = 0
    tp = fp = fn = 0
    log_loss_total = 0.0
    examples: list[dict[str, object]] = []

    for row_index, row in enumerate(iterate_rows(DATASET_PATH)):
        total_rows += 1
        target = int(row["Target"])
        if target == 1:
            delayed_rows += 1
        else:
            on_time_rows += 1

        airline = str(row["Airline"])
        origin = str(row["AirportFrom"])
        destination = str(row["AirportTo"])
        route = str(row["Route"])
        day_value = int(row["DayOfWeek"])
        bucket = str(row["TimeBucket"])

        airlines.add(airline)
        origins.add(origin)
        destinations.add(destination)
        origin_counts[origin] += 1

        day_stats[day_value]["total"] += 1
        day_stats[day_value]["delayed"] += target
        airline_stats[airline]["total"] += 1
        airline_stats[airline]["delayed"] += target
        route_stats[route]["total"] += 1
        route_stats[route]["delayed"] += target
        time_stats[bucket]["total"] += 1
        time_stats[bucket]["delayed"] += target

        probability = predictor.predict_proba(row, row_index)
        prediction = 1 if probability >= predictor.threshold else 0
        split = assign_split(row)

        if split == "train":
            train_total += 1
            train_correct += int(prediction == target)
            continue

        test_total += 1
        test_correct += int(prediction == target)
        tp += int(prediction == 1 and target == 1)
        fp += int(prediction == 1 and target == 0)
        fn += int(prediction == 0 and target == 1)
        log_loss_total += -(
            target * math.log(clamp_probability(probability))
            + (1 - target) * math.log(clamp_probability(1 - probability))
        )

        if len(examples) < 6:
            examples.append(
                {
                    "route": route,
                    "airline": airline,
                    "probability": round(probability, 4),
                    "actual": target,
                    "predicted": prediction,
                }
            )

    train_accuracy = (train_correct / train_total) if train_total else 0.0
    test_accuracy = (test_correct / test_total) if test_total else safe_float(metrics_payload.get("accuracy"), 0.0)
    precision = tp / (tp + fp) if (tp + fp) else 0.0
    recall = tp / (tp + fn) if (tp + fn) else 0.0
    f1_score = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0.0
    baseline_accuracy = max(delayed_rows, on_time_rows) / total_rows if total_rows else 0.0
    delay_rate = delayed_rows / total_rows if total_rows else 0.0
    log_loss = (log_loss_total / test_total) if test_total else safe_float(metrics_payload.get("log_loss"), 0.0)

    def by_delay_rate(
        source: dict[str, dict[str, int]],
        *,
        limit: int,
        minimum_count: int,
    ) -> list[dict[str, object]]:
        items = []
        for label, counts in source.items():
            total = counts["total"]
            if total < minimum_count:
                continue
            items.append(
                {
                    "label": label,
                    "delay_rate": percentage(counts["delayed"] / total),
                    "flights": total,
                }
            )
        items.sort(key=lambda item: (item["delay_rate"], item["flights"], item["label"]), reverse=True)
        return items[:limit]

    bucket_order = {
        "Late Night": 0,
        "Morning Rush": 1,
        "Midday": 2,
        "Afternoon": 3,
        "Evening": 4,
        "Night": 5,
    }

    delay_by_time_bucket = [
        {
            "label": label,
            "delay_rate": percentage(counts["delayed"] / counts["total"]) if counts["total"] else 0.0,
            "flights": counts["total"],
        }
        for label, counts in sorted(time_stats.items(), key=lambda item: bucket_order.get(item[0], 99))
    ]

    project_payload = raw_summary.get("project", {})
    if not isinstance(project_payload, dict):
        project_payload = {}

    return {
        "project": {
            "title": str(project_payload.get("title", "Airline Delay Intelligence")),
            "generated_at_utc": str(project_payload.get("generated_at_utc", "")),
        },
        "dataset": {
            "rows": total_rows,
            "class_balance_pct": {
                "delayed": percentage(delay_rate),
                "on_time": percentage(1 - delay_rate),
            },
        },
        "metrics": {
            "accuracy_pct": percentage(test_accuracy),
            "precision_pct": percentage(precision),
            "recall_pct": percentage(recall),
            "f1_score_pct": percentage(f1_score),
            "baseline_accuracy_pct": percentage(baseline_accuracy),
            "log_loss": round(log_loss, 4),
            "accuracy": round(test_accuracy, 4),
            "training_history": [
                {
                    "label": "Training Split",
                    "accuracy": round(train_accuracy, 4),
                    "detail": f"{train_total:,} rows",
                },
                {
                    "label": "Test Split",
                    "accuracy": round(test_accuracy, 4),
                    "detail": f"{test_total:,} rows",
                },
                {
                    "label": "Decision Threshold",
                    "accuracy": round(test_accuracy, 4),
                    "detail": f"{safe_float(model_payload.get('threshold', predictor.threshold), predictor.threshold):.2f}",
                },
            ],
            "examples": examples,
        },
        "model": {
            "name": str(model_payload.get("name", "Trend-Optimized Bayesian Ensemble")),
            "threshold": round(safe_float(model_payload.get("threshold", predictor.threshold), predictor.threshold), 2),
            "top_weights": build_top_weights(predictor),
        },
        "highlights": raw_summary.get("highlights", []),
        "charts": {
            "class_distribution": [
                {"label": "On Time", "value": on_time_rows},
                {"label": "Delayed", "value": delayed_rows},
            ],
            "delay_by_day": [
                {
                    "label": day_name(day_value),
                    "delay_rate": percentage(counts["delayed"] / counts["total"]) if counts["total"] else 0.0,
                    "flights": counts["total"],
                }
                for day_value, counts in sorted(day_stats.items())
            ],
            "delay_by_airline": by_delay_rate(airline_stats, limit=6, minimum_count=100),
            "delay_by_time_bucket": delay_by_time_bucket,
            "busiest_origins": [
                {"label": label, "flights": flights}
                for label, flights in origin_counts.most_common(6)
            ],
            "riskiest_routes": by_delay_rate(route_stats, limit=6, minimum_count=75),
        },
        "options": {
            "airlines": sorted(airlines),
            "origins": sorted(origins),
            "destinations": sorted(destinations),
            "days": [{"value": value, "label": day_name(value)} for value in range(1, 8)],
        },
    }


class AirlineDelayHandler(BaseHTTPRequestHandler):
    predictor = None
    summary: dict[str, object] = {}

    def _send_json(self, payload: dict[str, object], status: HTTPStatus = HTTPStatus.OK) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _send_file(self, file_path: Path) -> None:
        if not file_path.exists() or not file_path.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "File not found")
            return
        mime_type, _ = mimetypes.guess_type(str(file_path))
        content = file_path.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", mime_type or "application/octet-stream")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def log_message(self, format: str, *args: object) -> None:
        return

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/summary":
            self._send_json(self.summary)
            return
        if parsed.path == "/" or parsed.path == "/index.html":
            self._send_file(WEB_DIR / "index.html")
            return

        safe_path = parsed.path.lstrip("/")
        requested = (WEB_DIR / safe_path).resolve()
        if WEB_DIR.resolve() not in requested.parents and requested != WEB_DIR.resolve():
            self.send_error(HTTPStatus.FORBIDDEN, "Forbidden")
            return
        self._send_file(requested)

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path != "/api/predict":
            self.send_error(HTTPStatus.NOT_FOUND, "Endpoint not found")
            return

        if self.predictor is None:
            self._send_json(
                {"error": "Model is not trained yet. Run python train_model.py first."},
                status=HTTPStatus.SERVICE_UNAVAILABLE,
            )
            return

        content_length = int(self.headers.get("Content-Length", "0"))
        try:
            raw_body = self.rfile.read(content_length).decode("utf-8")
            payload = json.loads(raw_body)
            row = build_prediction_input(payload)
            prediction = self.predictor.predict(row)
            probability = float(prediction["probability"])
            self._send_json(
                {
                    "probability": round(probability, 4),
                    "delay_percent": round(probability * 100, 2),
                    "prediction": "Delayed" if int(prediction["prediction"]) == 1 else "On Time",
                    "risk_band": prediction["risk_band"],
                    "top_factors": normalize_top_factors(prediction.get("top_factors")),
                }
            )
        except (KeyError, ValueError, json.JSONDecodeError) as exc:
            self._send_json(
                {"error": f"Invalid request payload: {exc}"},
                status=HTTPStatus.BAD_REQUEST,
            )


def run_server(port: int = 8080) -> None:
    ensure_artifacts_exist()
    AirlineDelayHandler.predictor = DelayPredictor.load(MODEL_PATH)
    AirlineDelayHandler.summary = build_dashboard_summary(
        AirlineDelayHandler.predictor,
        load_summary(),
    )
    server = ThreadingHTTPServer(("127.0.0.1", port), AirlineDelayHandler)
    print(f"Airline Delay app running on http://127.0.0.1:{port}")
    print("Press Ctrl+C to stop the server.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
