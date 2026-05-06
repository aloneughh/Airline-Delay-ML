# Airline Delay Intelligence

University-ready machine learning project for predicting flight delays from `airlines_delay.csv`, with:

- A trained delay prediction model
- An interactive web dashboard
- Arabic / English language toggle
- Dark mode / light mode
- Built-in prediction explainability
- Exported artifacts for demo and submission

## Current Model

The project now uses a `Hierarchical Smoothed Backoff Classifier` instead of the earlier flat logistic setup.

Main idea:

- Build smoothed delay history for strong combinations such as:
  - airline + route
  - route + day
  - route + time bucket
  - airline + airport
- Combine them in a hierarchical backoff score
- Tune the final decision threshold with leakage-safe out-of-fold validation

## Current Results

After retraining on the provided dataset:

- Accuracy: `65.25%`
- Precision: `64.61%`
- Recall: `48.37%`
- F1 Score: `55.32%`
- Baseline Accuracy: `55.51%`
- OOF Validation Accuracy: `64.98%`

## Run

1. Train the model:

```bash
python train_model.py
```

2. Start the web app:

```bash
python app.py
```

3. Open:

```text
http://127.0.0.1:8080
```

## Important Files

- `train_model.py`: retraining entry point
- `app.py`: local web server
- `src/airline_delay_project/train.py`: training and evaluation pipeline
- `src/airline_delay_project/model.py`: hierarchical backoff model
- `src/airline_delay_project/server.py`: API and static web serving
- `web/`: dashboard frontend
- `artifacts/model.json`: trained model artifact
- `artifacts/summary.json`: metrics and dashboard data
- `artifacts/project_report.md`: short project report

## Submission Notes

- `Class = 1` means the flight is delayed.
- The score is built from historical delay behavior across multiple grouped views of the data.
- The web app is designed to work well as a live demo during the university presentation.
