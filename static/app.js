(() => {
  const GAUGE_CIRCUMFERENCE = 2 * Math.PI * 82; // 515.22

  const NUMERIC_FIELDS = [
    { name: "Hours_Studied", min: 0, max: 60 },
    { name: "Attendance", min: 0, max: 100 },
    { name: "Previous_Scores", min: 0, max: 100 },
    { name: "Sleep_Hours", min: 0, max: 16 },
    { name: "Tutoring_Sessions", min: 0, max: 20 },
    { name: "Physical_Activity", min: 0, max: 14 },
  ];

  const DEFAULT_VALUES = {
    Hours_Studied: 20,
    Attendance: 80,
    Previous_Scores: 75,
    Sleep_Hours: 7,
    Tutoring_Sessions: 1,
    Physical_Activity: 3,
    Parental_Involvement: "Medium",
    Access_to_Resources: "Medium",
    Extracurricular_Activities: "Yes",
    Motivation_Level: "Medium",
    Internet_Access: "Yes",
    Family_Income: "Low",
    Teacher_Quality: "Medium",
    School_Type: "Public",
    Peer_Influence: "Positive",
    Learning_Disabilities: "No",
    Parental_Education_Level: "High School",
    Distance_from_Home: "Near",
    Gender: "Male",
  };

  const PRESETS = {
    default: { ...DEFAULT_VALUES },
    high: {
      ...DEFAULT_VALUES,
      Hours_Studied: 32,
      Attendance: 96,
      Previous_Scores: 92,
      Sleep_Hours: 8,
      Tutoring_Sessions: 3,
      Physical_Activity: 4,
      Parental_Involvement: "High",
      Access_to_Resources: "High",
      Motivation_Level: "High",
      Teacher_Quality: "High",
      Peer_Influence: "Positive",
      Parental_Education_Level: "Postgraduate",
    },
    example: {
      ...DEFAULT_VALUES,
      Hours_Studied: 6,
      Attendance: 90,
      Previous_Scores: 85,
      Sleep_Hours: 7,
      Tutoring_Sessions: 2,
    },
    support: {
      ...DEFAULT_VALUES,
      Hours_Studied: 8,
      Attendance: 62,
      Previous_Scores: 55,
      Sleep_Hours: 5,
      Tutoring_Sessions: 0,
      Parental_Involvement: "Low",
      Access_to_Resources: "Low",
      Motivation_Level: "Low",
      Internet_Access: "No",
      Peer_Influence: "Negative",
      Learning_Disabilities: "Yes",
      Distance_from_Home: "Far",
    },
  };

  const form = document.getElementById("prediction-form");
  const predictBtn = document.getElementById("predict-btn");
  const resetBtn = document.getElementById("reset-btn");
  const anotherBtn = document.getElementById("another-btn");
  const errorBanner = document.getElementById("error-banner");
  const errorMessage = document.getElementById("error-message");
  const errorDismiss = document.getElementById("error-dismiss");

  const gaugeProgress = document.getElementById("gauge-progress");
  const scoreValueEl = document.getElementById("score-value");
  const bandPill = document.getElementById("band-pill");
  const bandSummary = document.getElementById("band-summary");
  const deltaBox = document.getElementById("delta-box");
  const deltaValue = document.getElementById("delta-value");

  const snapAttendance = document.getElementById("snap-attendance");
  const snapHours = document.getElementById("snap-hours");
  const snapPrev = document.getElementById("snap-prev");
  const snapTutoring = document.getElementById("snap-tutoring");

  const TONE_COLORS = {
    emerald: "#059669",
    indigo: "#4f46e5",
    amber: "#d97706",
    rose: "#e11d48",
  };

  function showError(msg) {
    errorMessage.textContent = msg;
    errorBanner.classList.remove("hidden");
  }

  function hideError() {
    errorBanner.classList.add("hidden");
  }

  function setLoading(isLoading) {
    predictBtn.disabled = isLoading;
    const spinner = predictBtn.querySelector(".btn-spinner");
    const icon = predictBtn.querySelector(".btn-icon");
    const text = predictBtn.querySelector(".btn-text");
    if (isLoading) {
      spinner.classList.remove("hidden");
      icon.classList.add("hidden");
      text.textContent = "Predicting...";
    } else {
      spinner.classList.add("hidden");
      icon.classList.remove("hidden");
      text.textContent = "Predict Exam Score";
    }
  }

  function updateSnapshot() {
    snapAttendance.textContent = `${document.getElementById("Attendance_num").value}%`;
    snapHours.textContent = `${document.getElementById("Hours_Studied_num").value} hrs/wk`;
    snapPrev.textContent = `${document.getElementById("Previous_Scores_num").value}`;
    snapTutoring.textContent = `${document.getElementById("Tutoring_Sessions_num").value} / mo`;
  }

  function syncNumericPairs() {
    NUMERIC_FIELDS.forEach(({ name, min, max }) => {
      const rangeEl = document.getElementById(name);
      const numEl = document.getElementById(`${name}_num`);
      if (!rangeEl || !numEl) return;

      rangeEl.addEventListener("input", () => {
        numEl.value = rangeEl.value;
        updateSnapshot();
      });

      numEl.addEventListener("input", () => {
        const val = parseFloat(numEl.value);
        if (!Number.isNaN(val)) {
          const clamped = Math.min(Math.max(val, Number(rangeEl.min)), Number(rangeEl.max));
          rangeEl.value = clamped;
        }
        updateSnapshot();
      });

      numEl.addEventListener("blur", () => {
        let val = parseFloat(numEl.value);
        if (Number.isNaN(val)) val = DEFAULT_VALUES[name];
        val = Math.min(Math.max(val, min), max);
        numEl.value = val;
        rangeEl.value = Math.min(Math.max(val, Number(rangeEl.min)), Number(rangeEl.max));
        updateSnapshot();
      });
    });
  }

  function applyValues(values) {
    Object.entries(values).forEach(([key, val]) => {
      const rangeEl = document.getElementById(key);
      const numEl = document.getElementById(`${key}_num`);
      if (numEl) {
        numEl.value = val;
        if (rangeEl) {
          rangeEl.value = Math.min(Math.max(val, Number(rangeEl.min)), Number(rangeEl.max));
        }
      } else if (rangeEl) {
        rangeEl.value = val;
      }
    });
    updateSnapshot();
  }

  function resetResultPanel() {
    gaugeProgress.style.strokeDashoffset = GAUGE_CIRCUMFERENCE;
    gaugeProgress.style.stroke = TONE_COLORS.indigo;
    scoreValueEl.textContent = "--";
    bandPill.textContent = "Ready";
    bandPill.className = "band-pill neutral";
    bandSummary.innerHTML =
      "Adjust the student parameters on the left and click <strong>Predict Exam Score</strong> to run the trained Multiple Linear Regression model.";
    deltaBox.classList.add("hidden");
    anotherBtn.classList.add("hidden");
  }

  function animateScore(targetScore, tone) {
    const clamped = Math.min(Math.max(targetScore, 0), 100);
    const offset = GAUGE_CIRCUMFERENCE * (1 - clamped / 100);
    gaugeProgress.style.stroke = TONE_COLORS[tone] || TONE_COLORS.indigo;
    gaugeProgress.style.strokeDashoffset = offset;

    const startVal = parseFloat(scoreValueEl.textContent) || 0;
    const duration = 650;
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (targetScore - startVal) * eased;
      scoreValueEl.textContent = current.toFixed(2);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function collectPayload() {
    const payload = {};
    NUMERIC_FIELDS.forEach(({ name, min, max }) => {
      const numEl = document.getElementById(`${name}_num`);
      const val = parseFloat(numEl.value);
      if (Number.isNaN(val) || val < min || val > max) {
        throw new Error(`${name.replace(/_/g, " ")} must be between ${min} and ${max}.`);
      }
      payload[name] = name === "Tutoring_Sessions" || name === "Physical_Activity" ? Math.round(val) : val;
    });

    form.querySelectorAll("select").forEach((sel) => {
      payload[sel.name] = sel.value;
    });
    return payload;
  }

  async function submitPrediction(event) {
    event.preventDefault();
    hideError();

    let payload;
    try {
      payload = collectPayload();
    } catch (validationErr) {
      showError(validationErr.message);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        const detail = Array.isArray(data.detail)
          ? data.detail.map((d) => d.msg).join("; ")
          : data.detail || "Prediction request failed.";
        throw new Error(detail);
      }

      const { predicted_score, band, delta_from_mean } = data;
      animateScore(predicted_score, band.tone);

      bandPill.textContent = band.label;
      bandPill.className = `band-pill ${band.tone}`;
      bandSummary.textContent = band.summary;

      const sign = delta_from_mean >= 0 ? "+" : "";
      deltaValue.textContent = `${sign}${delta_from_mean.toFixed(2)} pts`;
      deltaValue.style.color = delta_from_mean >= 0 ? TONE_COLORS.emerald : TONE_COLORS.rose;
      deltaBox.classList.remove("hidden");
      anotherBtn.classList.remove("hidden");
    } catch (err) {
      showError(err.message || "Unable to reach prediction server.");
    } finally {
      setLoading(false);
    }
  }

  async function loadModelTelemetry() {
    try {
      const res = await fetch("/api/defaults");
      if (!res.ok) return;
      const data = await res.json();
      if (data.model_metrics) {
        document.getElementById("metric-r2").textContent = data.model_metrics.r2.toFixed(4);
        document.getElementById("metric-mae").textContent = data.model_metrics.mae.toFixed(2);
      }
    } catch {
      // Keep fallback static values if offline
    }
  }

  // Event bindings
  syncNumericPairs();
  loadModelTelemetry();
  updateSnapshot();

  form.addEventListener("submit", submitPrediction);
  errorDismiss.addEventListener("click", hideError);

  resetBtn.addEventListener("click", () => {
    hideError();
    applyValues(DEFAULT_VALUES);
    resetResultPanel();
  });

  anotherBtn.addEventListener("click", () => {
    hideError();
    applyValues(DEFAULT_VALUES);
    resetResultPanel();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.preset;
      if (PRESETS[key]) {
        hideError();
        applyValues(PRESETS[key]);
        form.requestSubmit();
      }
    });
  });
})();
