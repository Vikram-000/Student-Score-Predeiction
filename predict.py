"""
Prediction module for Student Exam Score Prediction Using Multiple Linear Regression.

Loads the trained scikit-learn Pipeline (preprocessing + LinearRegression) from
outputs/model_results/mlr_pipeline.joblib and provides a clean `predict_exam_score`
function for single-student predictions.
"""

from pathlib import Path
import joblib
import pandas as pd

MODEL_PATH = Path(__file__).parent / "outputs" / "model_results" / "mlr_pipeline.joblib"

# Default values (training set medians for numeric, modes for categorical)
# Used when a caller only provides a subset of the 19 input features.
DEFAULT_FEATURES = {
    "Hours_Studied": 20,
    "Attendance": 80,
    "Parental_Involvement": "Medium",
    "Access_to_Resources": "Medium",
    "Extracurricular_Activities": "Yes",
    "Sleep_Hours": 7,
    "Previous_Scores": 75,
    "Motivation_Level": "Medium",
    "Internet_Access": "Yes",
    "Tutoring_Sessions": 1,
    "Family_Income": "Low",
    "Teacher_Quality": "Medium",
    "School_Type": "Public",
    "Peer_Influence": "Positive",
    "Physical_Activity": 3,
    "Learning_Disabilities": "No",
    "Parental_Education_Level": "High School",
    "Distance_from_Home": "Near",
    "Gender": "Male",
}


def predict_exam_score(
    Hours_Studied: float,
    Attendance: float,
    Previous_Scores: float,
    Sleep_Hours: float = DEFAULT_FEATURES["Sleep_Hours"],
    Tutoring_Sessions: int = DEFAULT_FEATURES["Tutoring_Sessions"],
    Physical_Activity: int = DEFAULT_FEATURES["Physical_Activity"],
    Parental_Involvement: str = DEFAULT_FEATURES["Parental_Involvement"],
    Access_to_Resources: str = DEFAULT_FEATURES["Access_to_Resources"],
    Extracurricular_Activities: str = DEFAULT_FEATURES["Extracurricular_Activities"],
    Motivation_Level: str = DEFAULT_FEATURES["Motivation_Level"],
    Internet_Access: str = DEFAULT_FEATURES["Internet_Access"],
    Family_Income: str = DEFAULT_FEATURES["Family_Income"],
    Teacher_Quality: str = DEFAULT_FEATURES["Teacher_Quality"],
    School_Type: str = DEFAULT_FEATURES["School_Type"],
    Peer_Influence: str = DEFAULT_FEATURES["Peer_Influence"],
    Learning_Disabilities: str = DEFAULT_FEATURES["Learning_Disabilities"],
    Parental_Education_Level: str = DEFAULT_FEATURES["Parental_Education_Level"],
    Distance_from_Home: str = DEFAULT_FEATURES["Distance_from_Home"],
    Gender: str = DEFAULT_FEATURES["Gender"],
    model_path: Path = MODEL_PATH,
) -> float:
    """Predict a student's Exam_Score from their academic and background features."""
    if not model_path.exists():
        raise FileNotFoundError(
            f"Trained model not found at {model_path}. "
            "Run student_performance_prediction.ipynb first to train and save the model."
        )

    pipeline = joblib.load(model_path)
    input_df = pd.DataFrame(
        [
            {
                "Hours_Studied": Hours_Studied,
                "Attendance": Attendance,
                "Parental_Involvement": Parental_Involvement,
                "Access_to_Resources": Access_to_Resources,
                "Extracurricular_Activities": Extracurricular_Activities,
                "Sleep_Hours": Sleep_Hours,
                "Previous_Scores": Previous_Scores,
                "Motivation_Level": Motivation_Level,
                "Internet_Access": Internet_Access,
                "Tutoring_Sessions": Tutoring_Sessions,
                "Family_Income": Family_Income,
                "Teacher_Quality": Teacher_Quality,
                "School_Type": School_Type,
                "Peer_Influence": Peer_Influence,
                "Physical_Activity": Physical_Activity,
                "Learning_Disabilities": Learning_Disabilities,
                "Parental_Education_Level": Parental_Education_Level,
                "Distance_from_Home": Distance_from_Home,
                "Gender": Gender,
            }
        ]
    )
    predicted = float(pipeline.predict(input_df)[0])
    return round(predicted, 2)


if __name__ == "__main__":
    example_score = predict_exam_score(
        Hours_Studied=6,
        Attendance=90,
        Previous_Scores=85,
        Sleep_Hours=7,
        Tutoring_Sessions=2,
    )
    print(f"Predicted Exam Score (example student): {example_score:.2f}")
