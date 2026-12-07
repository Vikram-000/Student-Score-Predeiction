"""
FastAPI backend for the Student Exam Score Prediction System.

Integrates directly with `predict.py` (`predict_exam_score` and `DEFAULT_FEATURES`)
without duplicating or modifying any machine learning logic.
"""

from pathlib import Path
from typing import Literal

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from predict import DEFAULT_FEATURES, predict_exam_score

BASE_DIR = Path(__file__).parent
STATIC_DIR = BASE_DIR / "static"
MODEL_METRICS_PATH = BASE_DIR / "outputs" / "model_results" / "model_comparison.csv"

app = FastAPI(
    title="Student Exam Score Prediction API",
    description="Web interface powered by Multiple Linear Regression (predict.py).",
    version="1.0.0",
)

app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


class StudentFeatures(BaseModel):
    """Validated input schema covering all 19 features expected by predict_exam_score()."""

    Hours_Studied: float = Field(DEFAULT_FEATURES["Hours_Studied"], ge=0, le=60)
    Attendance: float = Field(DEFAULT_FEATURES["Attendance"], ge=0, le=100)
    Previous_Scores: float = Field(DEFAULT_FEATURES["Previous_Scores"], ge=0, le=100)
    Sleep_Hours: float = Field(DEFAULT_FEATURES["Sleep_Hours"], ge=0, le=16)
    Tutoring_Sessions: int = Field(DEFAULT_FEATURES["Tutoring_Sessions"], ge=0, le=20)
    Physical_Activity: int = Field(DEFAULT_FEATURES["Physical_Activity"], ge=0, le=14)

    Parental_Involvement: Literal["Low", "Medium", "High"] = DEFAULT_FEATURES["Parental_Involvement"]
    Access_to_Resources: Literal["Low", "Medium", "High"] = DEFAULT_FEATURES["Access_to_Resources"]
    Extracurricular_Activities: Literal["Yes", "No"] = DEFAULT_FEATURES["Extracurricular_Activities"]
    Motivation_Level: Literal["Low", "Medium", "High"] = DEFAULT_FEATURES["Motivation_Level"]
    Internet_Access: Literal["Yes", "No"] = DEFAULT_FEATURES["Internet_Access"]
    Family_Income: Literal["Low", "Medium", "High"] = DEFAULT_FEATURES["Family_Income"]
    Teacher_Quality: Literal["Low", "Medium", "High"] = DEFAULT_FEATURES["Teacher_Quality"]
    School_Type: Literal["Public", "Private"] = DEFAULT_FEATURES["School_Type"]
    Peer_Influence: Literal["Negative", "Neutral", "Positive"] = DEFAULT_FEATURES["Peer_Influence"]
    Learning_Disabilities: Literal["No", "Yes"] = DEFAULT_FEATURES["Learning_Disabilities"]
    Parental_Education_Level: Literal["High School", "College", "Postgraduate"] = DEFAULT_FEATURES[
        "Parental_Education_Level"
    ]
    Distance_from_Home: Literal["Near", "Moderate", "Far"] = DEFAULT_FEATURES["Distance_from_Home"]
    Gender: Literal["Male", "Female"] = DEFAULT_FEATURES["Gender"]


def _classify_band(score: float) -> dict:
    """Return a qualitative performance band relative to dataset distribution (mean ~67.24, std ~3.89)."""
    if score >= 75:
        return {
            "label": "High Distinction",
            "tone": "emerald",
            "summary": "Well above the dataset average (67.24). Strong academic trajectory.",
        }
    if score >= 68:
        return {
            "label": "Above Average",
            "tone": "indigo",
            "summary": "Above the dataset mean (67.24) and median (67.00).",
        }
    if score >= 62:
        return {
            "label": "Average Range",
            "tone": "amber",
            "summary": "Within the typical central range of student exam scores.",
        }
    return {
        "label": "Needs Support",
        "tone": "rose",
        "summary": "Below the typical range; boosting attendance and study hours may help.",
    }


@app.get("/", include_in_schema=False)
async def serve_dashboard():
    """Serve the main single-page dashboard."""
    index_file = STATIC_DIR / "index.html"
    if not index_file.exists():
        raise HTTPException(status_code=404, detail="Frontend index.html not found.")
    return FileResponse(index_file)


@app.get("/api/defaults")
async def get_defaults():
    """Return default feature values and model evaluation summary."""
    metrics = {"r2": 0.7696, "mae": 0.4524, "rmse": 1.8044}
    if MODEL_METRICS_PATH.exists():
        try:
            df_m = pd.read_csv(MODEL_METRICS_PATH)
            mlr_row = df_m[df_m["Model"] == "Multiple LR (All Features)"]
            if not mlr_row.empty:
                row = mlr_row.iloc[0]
                metrics = {
                    "r2": round(float(row["R2"]), 4),
                    "mae": round(float(row["MAE"]), 4),
                    "rmse": round(float(row["RMSE"]), 4),
                }
        except Exception:
            pass

    return {"defaults": DEFAULT_FEATURES, "model_metrics": metrics}


@app.post("/api/predict")
async def predict(features: StudentFeatures):
    """Validate student features and invoke predict_exam_score() from predict.py."""
    try:
        payload = features.model_dump()
        predicted_score = predict_exam_score(**payload)
        band = _classify_band(predicted_score)
        delta_from_mean = round(predicted_score - 67.24, 2)
        return {
            "predicted_score": predicted_score,
            "band": band,
            "delta_from_mean": delta_from_mean,
            "inputs": payload,
        }
    except FileNotFoundError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {exc}") from exc
