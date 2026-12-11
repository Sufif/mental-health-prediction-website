from __future__ import annotations

import os
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = Path(os.getenv("MODEL_PATH", str(BASE_DIR / "Mental_Health_Model.pkl")))

# The saved pipeline's OrdinalEncoder expects the original Stress_Level labels:
# Low -> 0, Medium -> 1, High -> 2, Very High -> 3.
# Do not convert these strings to integers before passing them to the pipeline.
class MentalHealthInput(BaseModel):
    Age: int
    Gender: str
    Country: str
    Academic_Level: str
    Most_Used_Platform: str
    Purpose_Of_Use: str
    Avg_Daily_Usage_Hours: float
    Daily_Unlocks: int
    Study_Hours: float
    Physical_Activity_Hours: float
    Sleep_Hours_Per_Night: float
    Stress_Level: str


app = FastAPI(title="Mental Health Score Prediction API")

# Configure deployed frontend origins with FRONTEND_ORIGINS, comma-separated.
# Local Vite development origins are allowed by default.
allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)

if not MODEL_PATH.is_file():
    raise FileNotFoundError(
        f"Model file not found: {MODEL_PATH}. Place Mental_Health_Model.pkl beside backend/main.py "
        "or set MODEL_PATH to its location."
    )

model = joblib.load(MODEL_PATH)

# Exact top-10 Country categories calculated from the supplied CSV and used by
# the training notebook's top_country = df['Country'].value_counts().index[:10].tolist().
TOP_COUNTRIES = [
    "Other",
    "India",
    "USA",
    "Canada",
    "Australia",
    "UK",
    "Germany",
    "Mexico",
    "Turkey",
    "France",
]


@app.get("/")
def home():
    return {"message": "Mental Health Prediction API is running!"}


@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": True}


@app.post("/predict")
def predict(data: MentalHealthInput):
    input_dict = data.model_dump()

    country = input_dict["Country"]
    input_dict["group_country"] = country if country in TOP_COUNTRIES else "Other"

    input_data = pd.DataFrame([input_dict])
    prediction = model.predict(input_data)

    return {"Predicted_Mental_Health_Score": float(prediction[0])}
