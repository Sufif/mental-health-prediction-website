
# 🧠 MindClay — Mental Health Score Prediction

A React + Vite + Tailwind claymorphism frontend for the supplied FastAPI regression model.
The website sends the form to the real `/predict` endpoint; it does not create mock scores.

## Project files used to configure this build

- `main.py` from your Library (FastAPI source).
- `Student Social Media And Mental Health Impact.csv` (5,000 rows × 13 columns).
- `Health_Score(1).ipynb` (the model-training/preprocessing notebook).

The frontend metadata has been generated from those files. The supplied model artifact
`Mental_Health_Model.pkl` was not present in the Library or website ZIP, so it must be placed
beside `backend/main.py` before starting the API.

## 1. Start the backend

Copy your trained `Mental_Health_Model.pkl` into `backend/`, then run:

```bash
cd backend
python -m pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The API loads the model relative to `backend/main.py` (or from `MODEL_PATH`).
Open `http://127.0.0.1:8000/` to check the home endpoint and `/docs` for the API schema.

### Important model compatibility fix

Your training notebook uses an `OrdinalEncoder` with the category order
`['Low', 'Medium', 'High', 'Very High']` for `Stress_Level`. The original `main.py`
incorrectly declared `Stress_Level: int`. The corrected `backend/main.py` declares it as
`str`, so the trained pipeline receives the original labels and performs its own encoding.
Do not encode `Stress_Level` a second time in the frontend or API.

The corrected backend also enables CORS for local Vite origins. For deployment, set
`FRONTEND_ORIGINS` to a comma-separated list of your real frontend origins.

## 2. Start the frontend

From the project root:

```bash
npm install
cp .env.example .env
npm run dev
```

Default API base URL: `http://localhost:8000`.

For a deployed backend, set `VITE_API_BASE_URL` in `.env` to its public base URL and rebuild.

## 3. Dataset-derived form configuration

The form uses the exact field names from the Pydantic request model and the dataset.

- Prediction route: `POST /predict`.
- Response key: `Predicted_Mental_Health_Score`.
- The 10 most frequent Country values are extracted from the CSV in the same way as the
  notebook's `value_counts().index[:10]` feature-engineering step.
- Numeric bounds come from the dataset; `Physical_Activity_Hours` has a lower bound of 0
  because the notebook explicitly clips this feature at 0 before training.
- Categorical values retain their original strings, including `Stress_Level`.

To regenerate `src/config/projectMeta.json` after changing the backend or CSV:

```bash
python scripts/sync_from_project.py --main backend/main.py --csv "path/to/Student Social Media And Mental Health Impact.csv"
```

## 4. Build

```bash
npm run build
npm run preview
```

The build output is written to `dist/`.

## 5. API payload

The frontend submits the following structure (numeric values are JSON numbers):

```json
{
  "Age": 21,
  "Gender": "Female",
  "Country": "India",
  "Academic_Level": "Undergraduate",
  "Most_Used_Platform": "Instagram",
  "Purpose_Of_Use": "Entertainment",
  "Avg_Daily_Usage_Hours": 4.5,
  "Daily_Unlocks": 60,
  "Study_Hours": 3,
  "Physical_Activity_Hours": 1,
  "Sleep_Hours_Per_Night": 7.5,
  "Stress_Level": "Medium"
}
```

The backend adds `group_country` using the same top-country grouping used during model training.

## 6. Important limitations

- The `.pkl` model file is not included in this ZIP because it was not found among the available
  Library files. A real end-to-end prediction cannot be tested until you place that exact trained
  artifact in `backend/`.
- Do not retrain or replace the model as part of a frontend change.
- A model prediction is an estimate, not a medical diagnosis.

# mental-health-prediction-website

