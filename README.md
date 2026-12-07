# Student Exam Score Prediction Using Multiple Linear Regression

**Subject:** Probability and Statistics (Academic Project)  
**Dataset:** `StudentPerformanceFactors.csv` (6,607 rows, 20 columns; target: `Exam_Score`)

---

## 1. Project Overview

This project investigates the academic, behavioral, and environmental factors affecting student examination scores (`Exam_Score`) using **Exploratory Data Analysis (EDA)**, **Statistical Inference**, and **Linear Regression** (Simple and Multiple Linear Regression).

### Key Statistical & ML Concepts Implemented
- **EDA:** Descriptive statistics (mean, median, mode, variance, standard deviation, IQR, skewness), missing value analysis, IQR outlier analysis, histograms, box plots, and Pearson correlation heatmap.
- **Statistical Inference:** Sampling distribution & Central Limit Theorem (CLT) simulation ($n = 5, 30, 100$), point estimation, 95% confidence intervals, one-sample $t$-test, independent two-sample $t$-test (with Levene's variance check), and one-way ANOVA with Tukey HSD post-hoc test.
- **Correlation & Regression:** Pearson correlation significance, Simple Linear Regression (`Attendance`, `Hours_Studied`), Multiple Linear Regression (`scikit-learn` Pipeline + `statsmodels` OLS), feature selection ($p < 0.05$), and checking all 5 OLS assumptions (linearity, independence via Durbin-Watson, homoscedasticity via Breusch-Pagan, normality via Q-Q/Jarque-Bera, multicollinearity via VIF).
- **Model Evaluation:** 80/20 train/test split (`random_state=42`, zero data leakage), 5-fold cross-validation, MAE, MSE, RMSE, and $R^2$ on unseen test data.

---

## 2. Project Structure

```text
Student Score Prediction/
├── StudentPerformanceFactors.csv          # Original dataset (unmodified)
├── student_performance_prediction.ipynb   # Complete executed Jupyter Notebook
├── predict.py                             # Reusable prediction module
├── app.py                                 # FastAPI backend serving the web dashboard
├── static/                                # Responsive HTML/CSS/JS frontend dashboard
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── requirements.txt                       # Python dependencies
├── README.md                              # Setup, execution, and project summary
└── outputs/
    ├── graphs/                            # 9 saved visualization PNGs
    │   ├── 01_numeric_histograms.png
    │   ├── 02_boxplots_outliers.png
    │   ├── 03_correlation_heatmap.png
    │   ├── 04_clt_demonstration.png
    │   ├── 05_simple_regression_line.png
    │   ├── 06_actual_vs_predicted.png
    │   ├── 07_feature_coefficients.png
    │   ├── 08_residuals_analysis.png
    │   └── 09_model_comparison.png
    └── model_results/                     # Saved metrics, OLS summary, and model
        ├── mlr_pipeline.joblib
        ├── model_comparison.csv
        ├── ols_summary.txt
        ├── statistical_tests.csv
        └── vif_table.csv
```

---

## 3. Setup & Execution Instructions

### Option A: Launch the Web Dashboard (Recommended)
```powershell
# Activate the virtual environment
.\.venv\Scripts\Activate.ps1

# Start the FastAPI web server
python -m uvicorn app:app --reload
```
Then open **http://127.0.0.1:8000** in your browser.

### Option B: Run the Jupyter Notebook or CLI Prediction
```powershell
# Activate the virtual environment
.\.venv\Scripts\Activate.ps1

# Launch Jupyter Notebook
python -m notebook student_performance_prediction.ipynb

# Or run a prediction directly from the terminal
python predict.py
```

### Option B: Fresh Installation (Local or Google Colab)
```bash
pip install -r requirements.txt
```
Open `student_performance_prediction.ipynb` in Jupyter Notebook, JupyterLab, VS Code, or Google Colab (upload `StudentPerformanceFactors.csv` alongside the notebook) and run all cells from top to bottom.

---

## 4. Key Results Summary (Unseen Test Set, $n = 1,322$)

| Model | Test MAE | Test MSE | Test RMSE | Test $R^2$ |
|---|---:|---:|---:|---:|
| Simple LR (`Hours_Studied`) | 2.4476 | 10.8559 | 3.2948 | 0.2320 |
| Simple LR (`Attendance`) | 2.1079 | 9.2215 | 3.0367 | 0.3476 |
| Multiple LR (All Features) | 0.4524 | 3.2560 | 1.8044 | 0.7696 |
| Multiple LR (Significant $p < 0.05$) | 0.4515 | 3.2549 | 1.8041 | 0.7697 |

### Why is Test $R^2 \approx 0.77$ instead of $0.90$?
- We evaluated honestly on all **1,322** unseen test rows without removing outliers or leaking target information.
- For **99% of test students**, the Multiple Linear Regression model predicts within **~1 mark** (Test **MAE = 0.45**, **Median Absolute Error = 0.29**).
- However, **7 extreme outlier records** in the test set (actual scores between 80 and 98 with residuals of 15–28 marks) are not explained by the recorded features. Because $R^2$ and RMSE square the residuals, those 7 outliers dominate MSE and cap the honest Test $R^2$ at **0.7696**.

---

## 5. Using the Prediction Function

```python
from predict import predict_exam_score

score = predict_exam_score(
    Hours_Studied=6,       # weekly study hours in this dataset
    Attendance=90,
    Previous_Scores=85,
    Sleep_Hours=7,
    Tutoring_Sessions=2,
)
print(f"Predicted Exam Score: {score}")  # Output: 65.91
```
