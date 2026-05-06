const state = {
  summary: null,
  language: localStorage.getItem("flight_dashboard_language") === "en" ? "en" : "ar",
  theme: localStorage.getItem("flight_dashboard_theme") === "dark" ? "dark" : "light",
  lastPrediction: null,
};

const translations = {
  ar: {
    title: "Airline Delay Intelligence",
    brand: "منصة توقع تأخير الرحلات",
    toggleLanguage: "English",
    toggleThemeDark: "دارك مود",
    toggleThemeLight: "لايت مود",
    heroEyebrow: "مشروع جامعة - Machine Learning",
    heroTitle: "لوحة ذكية لتوقع تأخير الرحلات الجوية",
    heroDescription:
      "واجهة تفاعلية تعرض أداء الموديل وتحليل البيانات وتسمح بتجربة توقع مباشر لأي رحلة بدون تغيير الموديل نفسه.",
    heroPrimaryAction: "جرّب التنبؤ",
    heroSecondaryAction: "استكشف التحليل",
    snapshotLabel: "آخر تحديث",
    generatedAtFallback: "جاهز للعرض",
    overviewEyebrow: "Overview",
    overviewTitle: "ملخص المشروع",
    overviewIdeaTitle: "فكرة المشروع",
    overviewSubtitle:
      "المشروع يجمع بين تحليل الداتا وتوقع احتمالية التأخير داخل داشبورد مناسب للعرض والمناقشة.",
    overviewGoalTitle: "الهدف",
    overviewGoal:
      "توقع إذا كانت الرحلة معرضة للتأخير مع توضيح أهم الإشارات التي رفعت أو خفضت الاحتمال.",
    overviewModelTitle: "الموديل المستخدم",
    fallbackModelName: "Trend-Optimized Bayesian Ensemble",
    metricsEyebrow: "Performance",
    metricsTitle: "نتائج الموديل",
    trainingTitle: "مؤشرات التشغيل",
    trainingBadge: "Live Summary",
    insightsEyebrow: "Insights",
    insightsTitle: "تحليل البيانات",
    predictorEyebrow: "Prediction Lab",
    predictorTitle: "جرّب رحلة جديدة",
    explainEyebrow: "Explainability",
    explainTitle: "أهم العوامل داخل الموديل",
    labels: {
      flight: "رقم الرحلة",
      time: "وقت الإقلاع بالدقائق",
      length: "مدة الرحلة بالدقائق",
      airline: "شركة الطيران",
      origin: "مطار الإقلاع",
      destination: "مطار الوصول",
      day: "يوم الأسبوع",
      submit: "احسب التوقع",
      loading: "جاري الحساب...",
      emptySelect: "غير متاح",
    },
    placeholderTitle: "نتيجة التنبؤ",
    placeholderText: "أدخل بيانات الرحلة لتظهر هنا نسبة التأخير وأبرز العوامل المؤثرة.",
    weightsTitle: "أوزان الإشارات",
    highlightsTitle: "نقاط مهمة",
    examplesTitle: "أمثلة من البيانات",
    metricNotes: {
      flights: "إجمالي السجلات",
      delayRate: "داخل كامل الداتاست",
      accuracy: "على مجموعة الاختبار",
      baseline: "خط الأساس",
      accuracyCard: "الدقة الكلية",
      precisionCard: "جودة التوقعات الإيجابية",
      recallCard: "التقاط الرحلات المتأخرة",
      f1Card: "توازن الدقة والاستدعاء",
      logLossCard: "كلما قل كان أفضل",
    },
    metricTitles: {
      flights: "عدد الرحلات",
      delayRate: "نسبة التأخير",
      accuracy: "دقة الموديل",
      baseline: "Baseline",
      accuracyCard: "Accuracy",
      precisionCard: "Precision",
      recallCard: "Recall",
      f1Card: "F1 Score",
      logLossCard: "Log Loss",
    },
    charts: {
      classTitle: "توزيع الفئات",
      classBadge: "Class Balance",
      dayTitle: "نسبة التأخير حسب اليوم",
      dayBadge: "Weekly Pattern",
      airlineTitle: "الشركات الأعلى تأخيرًا",
      airlineBadge: "Top Airlines",
      timeTitle: "فترات الإقلاع",
      timeBadge: "Time Buckets",
      originTitle: "أكثر مطارات الإقلاع نشاطًا",
      originBadge: "Top Origins",
      routeTitle: "الخطوط الأعلى مخاطرة",
      routeBadge: "Routes",
    },
    training: {
      accuracy: "الدقة",
      detail: "تفصيل",
    },
    prediction: {
      title: "نتيجة التنبؤ",
      high: "مخاطرة مرتفعة",
      medium: "مخاطرة متوسطة",
      low: "مخاطرة منخفضة",
      delayed: "الرحلة معرضة للتأخير",
      onTime: "الرحلة أقرب للوصول في الوقت",
      factorContribution: "مساهمة العامل",
      noFactors: "لا توجد عوامل تفسيرية معروضة لهذا التنبؤ.",
      failedTitle: "تعذّر تنفيذ التنبؤ",
      failedText: "حصلت مشكلة أثناء تنفيذ التنبؤ.",
    },
    tones: {
      positive: "رفع احتمال التأخير",
      negative: "خفض احتمال التأخير",
      neutral: "تأثيره متوسط",
    },
    emptyChart: "لا توجد بيانات كافية لعرض هذا الرسم.",
    emptyList: "لا توجد بيانات متاحة حاليًا.",
    featureWeightPrefix: "الوزن",
    exampleAirline: "شركة الطيران",
    exampleProbability: "الاحتمال",
    exampleActual: "الحقيقي",
    examplePredicted: "المتوقع",
    loadErrorTitle: "تعذّر تحميل الداشبورد",
    loadErrorText: "الواجهة لم تستطع تحميل بيانات المشروع الحالية.",
    statusMetric: "مؤشر",
  },
  en: {
    title: "Airline Delay Intelligence",
    brand: "Airline Delay Intelligence",
    toggleLanguage: "العربية",
    toggleThemeDark: "Dark Mode",
    toggleThemeLight: "Light Mode",
    heroEyebrow: "University Project - Machine Learning",
    heroTitle: "A Smart Dashboard for Flight Delay Prediction",
    heroDescription:
      "A polished interface that shows model performance, dataset insights, and instant delay-risk predictions without touching the underlying model.",
    heroPrimaryAction: "Try Prediction",
    heroSecondaryAction: "Explore Insights",
    snapshotLabel: "Last Refresh",
    generatedAtFallback: "Ready for demo",
    overviewEyebrow: "Overview",
    overviewTitle: "Project Summary",
    overviewIdeaTitle: "Project Idea",
    overviewSubtitle:
      "The project combines dataset analysis with live flight-risk prediction inside a dashboard that is ready for demo and discussion.",
    overviewGoalTitle: "Goal",
    overviewGoal:
      "Predict whether a flight is likely to be delayed and show the strongest signals behind the decision.",
    overviewModelTitle: "Model Used",
    fallbackModelName: "Trend-Optimized Bayesian Ensemble",
    metricsEyebrow: "Performance",
    metricsTitle: "Model Results",
    trainingTitle: "Runtime Signals",
    trainingBadge: "Live Summary",
    insightsEyebrow: "Insights",
    insightsTitle: "Data Analysis",
    predictorEyebrow: "Prediction Lab",
    predictorTitle: "Try a New Flight",
    explainEyebrow: "Explainability",
    explainTitle: "Most Influential Signals",
    labels: {
      flight: "Flight Number",
      time: "Departure Time (Minutes)",
      length: "Flight Length (Minutes)",
      airline: "Airline",
      origin: "Origin Airport",
      destination: "Destination Airport",
      day: "Day of Week",
      submit: "Predict Delay Risk",
      loading: "Calculating...",
      emptySelect: "Unavailable",
    },
    placeholderTitle: "Prediction Result",
    placeholderText: "Enter a flight profile to see delay probability and the strongest factors.",
    weightsTitle: "Feature Weights",
    highlightsTitle: "Project Highlights",
    examplesTitle: "Example Flights",
    metricNotes: {
      flights: "total records",
      delayRate: "across the full dataset",
      accuracy: "on the test split",
      baseline: "majority-class baseline",
      accuracyCard: "overall accuracy",
      precisionCard: "quality of positive predictions",
      recallCard: "ability to catch delayed flights",
      f1Card: "balance of precision and recall",
      logLossCard: "lower is better",
    },
    metricTitles: {
      flights: "Flights",
      delayRate: "Delay Rate",
      accuracy: "Model Accuracy",
      baseline: "Baseline",
      accuracyCard: "Accuracy",
      precisionCard: "Precision",
      recallCard: "Recall",
      f1Card: "F1 Score",
      logLossCard: "Log Loss",
    },
    charts: {
      classTitle: "Class Distribution",
      classBadge: "Class Balance",
      dayTitle: "Delay Rate by Day",
      dayBadge: "Weekly Pattern",
      airlineTitle: "Airlines with Higher Delay Risk",
      airlineBadge: "Top Airlines",
      timeTitle: "Departure Time Buckets",
      timeBadge: "Time Buckets",
      originTitle: "Busiest Origin Airports",
      originBadge: "Top Origins",
      routeTitle: "Routes with Higher Delay Risk",
      routeBadge: "Routes",
    },
    training: {
      accuracy: "Accuracy",
      detail: "Detail",
    },
    prediction: {
      title: "Prediction Result",
      high: "High Risk",
      medium: "Medium Risk",
      low: "Low Risk",
      delayed: "The flight is likely to be delayed",
      onTime: "The flight is more likely to be on time",
      factorContribution: "Contribution",
      noFactors: "No explanatory factors were returned for this prediction.",
      failedTitle: "Prediction Failed",
      failedText: "Something went wrong while computing the prediction.",
    },
    tones: {
      positive: "increased the delay probability",
      negative: "reduced the delay probability",
      neutral: "had a moderate effect",
    },
    emptyChart: "There is not enough data to render this chart.",
    emptyList: "There is no data to show right now.",
    featureWeightPrefix: "Weight",
    exampleAirline: "Airline",
    exampleProbability: "Probability",
    exampleActual: "Actual",
    examplePredicted: "Predicted",
    loadErrorTitle: "Could not load the dashboard",
    loadErrorText: "The app could not load the current project data.",
    statusMetric: "Metric",
  },
};

const dayLabels = {
  Monday: { ar: "الاثنين", en: "Monday" },
  Tuesday: { ar: "الثلاثاء", en: "Tuesday" },
  Wednesday: { ar: "الأربعاء", en: "Wednesday" },
  Thursday: { ar: "الخميس", en: "Thursday" },
  Friday: { ar: "الجمعة", en: "Friday" },
  Saturday: { ar: "السبت", en: "Saturday" },
  Sunday: { ar: "الأحد", en: "Sunday" },
};

const bucketLabels = {
  "Late Night": { ar: "آخر الليل", en: "Late Night" },
  "Morning Rush": { ar: "زحمة الصباح", en: "Morning Rush" },
  Midday: { ar: "منتصف اليوم", en: "Midday" },
  Afternoon: { ar: "فترة الظهيرة", en: "Afternoon" },
  Evening: { ar: "المساء", en: "Evening" },
  Night: { ar: "الليل", en: "Night" },
  "On Time": { ar: "في الموعد", en: "On Time" },
  Delayed: { ar: "متأخرة", en: "Delayed" },
};

const featureLabels = {
  A: { ar: "شركة الطيران", en: "Airline" },
  O: { ar: "مطار الإقلاع", en: "Origin Airport" },
  D: { ar: "مطار الوصول", en: "Destination Airport" },
  W: { ar: "يوم الأسبوع", en: "Day of Week" },
  T: { ar: "ساعة الإقلاع", en: "Departure Hour" },
  L: { ar: "فئة مدة الرحلة", en: "Flight Length Bucket" },
  F: { ar: "رقم الرحلة", en: "Flight Number" },
  Idx: { ar: "الإشارة الزمنية", en: "Temporal Trend" },
  AO: { ar: "شركة الطيران + مطار الإقلاع", en: "Airline + Origin" },
  AD: { ar: "شركة الطيران + مطار الوصول", en: "Airline + Destination" },
  OD: { ar: "الخط الجوي", en: "Route" },
  AW: { ar: "شركة الطيران + اليوم", en: "Airline + Day" },
  OW: { ar: "مطار الإقلاع + اليوم", en: "Origin + Day" },
  DW: { ar: "مطار الوصول + اليوم", en: "Destination + Day" },
  "Temporal Trend": { ar: "الإشارة الزمنية", en: "Temporal Trend" },
  "Airline Reliability": { ar: "اعتمادية شركة الطيران", en: "Airline Reliability" },
  Signal: { ar: "إشارة", en: "Signal" },
};

function copy() {
  return translations[state.language];
}

function locale() {
  return state.language === "ar" ? "ar-EG" : "en-US";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function asNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatNumber(value, options = {}) {
  const numericValue = asNumber(value);
  if (numericValue === null) return "--";
  return new Intl.NumberFormat(locale(), options).format(numericValue);
}

function formatPercent(value) {
  const numericValue = asNumber(value);
  if (numericValue === null) return "--";
  return `${formatNumber(numericValue, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
}

function formatMetricValue(value) {
  const numericValue = asNumber(value);
  if (numericValue === null) return escapeHtml(value || "--");
  return formatNumber(numericValue, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  });
}

function formatSignedValue(value) {
  const numericValue = asNumber(value);
  if (numericValue === null) return "--";
  const sign = numericValue > 0 ? "+" : "";
  return `${sign}${formatNumber(numericValue, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  })}`;
}

function translateLabel(label) {
  const stringLabel = String(label ?? "");
  return dayLabels[stringLabel]?.[state.language] || bucketLabels[stringLabel]?.[state.language] || stringLabel;
}

function translateFeature(name) {
  const stringName = String(name ?? "");
  return featureLabels[stringName]?.[state.language] || stringName;
}

function factorTone(contribution) {
  const numericValue = asNumber(contribution) ?? 0;
  if (numericValue > 0.04) return copy().tones.positive;
  if (numericValue < -0.04) return copy().tones.negative;
  return copy().tones.neutral;
}

function setText(id, value) {
  const node = document.getElementById(id);
  if (node) node.textContent = value;
}

function setStaticText() {
  const text = copy();
  document.title = text.title;
  document.documentElement.lang = state.language;
  document.documentElement.dir = state.language === "ar" ? "rtl" : "ltr";

  const textMap = {
    "brand-mark": text.brand,
    "hero-eyebrow": text.heroEyebrow,
    "hero-title": text.heroTitle,
    "hero-description": text.heroDescription,
    "hero-primary-action": text.heroPrimaryAction,
    "hero-secondary-action": text.heroSecondaryAction,
    "snapshot-label": text.snapshotLabel,
    "overview-eyebrow": text.overviewEyebrow,
    "overview-title": text.overviewTitle,
    "overview-card-idea-title": text.overviewIdeaTitle,
    "overview-card-goal-title": text.overviewGoalTitle,
    "overview-goal-text": text.overviewGoal,
    "overview-card-model-title": text.overviewModelTitle,
    "metrics-eyebrow": text.metricsEyebrow,
    "metrics-title": text.metricsTitle,
    "training-title": text.trainingTitle,
    "training-badge": text.trainingBadge,
    "insights-eyebrow": text.insightsEyebrow,
    "insights-title": text.insightsTitle,
    "predictor-eyebrow": text.predictorEyebrow,
    "predictor-title": text.predictorTitle,
    "explainability-eyebrow": text.explainEyebrow,
    "explainability-title": text.explainTitle,
    "label-flight": text.labels.flight,
    "label-time": text.labels.time,
    "label-length": text.labels.length,
    "label-airline": text.labels.airline,
    "label-origin": text.labels.origin,
    "label-destination": text.labels.destination,
    "label-day": text.labels.day,
    "prediction-submit": text.labels.submit,
    "result-placeholder-title": text.placeholderTitle,
    "result-placeholder-text": text.placeholderText,
    "weights-title": text.weightsTitle,
    "highlights-title": text.highlightsTitle,
    "examples-title": text.examplesTitle,
    "chart-class-title": text.charts.classTitle,
    "chart-class-badge": text.charts.classBadge,
    "chart-day-title": text.charts.dayTitle,
    "chart-day-badge": text.charts.dayBadge,
    "chart-airline-title": text.charts.airlineTitle,
    "chart-airline-badge": text.charts.airlineBadge,
    "chart-time-title": text.charts.timeTitle,
    "chart-time-badge": text.charts.timeBadge,
    "chart-origin-title": text.charts.originTitle,
    "chart-origin-badge": text.charts.originBadge,
    "chart-route-title": text.charts.routeTitle,
    "chart-route-badge": text.charts.routeBadge,
  };

  Object.entries(textMap).forEach(([id, value]) => setText(id, value));

  setText("lang-toggle", text.toggleLanguage);
  setText("theme-toggle", state.theme === "dark" ? text.toggleThemeLight : text.toggleThemeDark);
}

function applyTheme(theme) {
  state.theme = theme === "dark" ? "dark" : "light";
  localStorage.setItem("flight_dashboard_theme", state.theme);
  document.documentElement.dataset.theme = state.theme;
  setStaticText();
}

function applyLanguage(language) {
  state.language = language === "en" ? "en" : "ar";
  localStorage.setItem("flight_dashboard_language", state.language);
  setStaticText();
  if (state.summary) {
    renderDashboard();
  } else {
    resetPredictionPlaceholder();
  }
  if (state.lastPrediction) {
    renderPrediction(state.lastPrediction);
  }
}

function createMetricCard(title, value, note) {
  return `
    <article class="metric-card">
      <div class="metric-title-row">
        <span>${escapeHtml(title)}</span>
        <span class="badge">${escapeHtml(copy().statusMetric)}</span>
      </div>
      <strong>${escapeHtml(value)}</strong>
      <small>${escapeHtml(note)}</small>
    </article>
  `;
}

function createHeroStat(label, value, note) {
  return `
    <div class="hero-stat">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      <small>${escapeHtml(note)}</small>
    </div>
  `;
}

function renderEmptyState(rootId, message) {
  const root = document.getElementById(rootId);
  if (!root) return;
  root.innerHTML = `<p class="empty-state">${escapeHtml(message)}</p>`;
}

function renderBarChart(rootId, items, metricKey) {
  const root = document.getElementById(rootId);
  if (!root) return;
  if (!Array.isArray(items) || !items.length) {
    renderEmptyState(rootId, copy().emptyChart);
    return;
  }

  const preparedItems = items
    .map((item) => ({
      label: translateLabel(item?.label),
      metricValue: asNumber(item?.[metricKey]) ?? 0,
      flights: asNumber(item?.flights),
    }))
    .filter((item) => item.label);

  const maxValue = Math.max(...preparedItems.map((item) => item.metricValue), 0);
  root.innerHTML = `
    <div class="chart-list">
      ${preparedItems
        .map((item) => {
          const width = maxValue === 0 ? 0 : (item.metricValue / maxValue) * 100;
          const shownValue =
            metricKey === "delay_rate" ? formatPercent(item.metricValue) : formatNumber(item.metricValue);
          return `
            <div class="chart-item">
              <div class="chart-head">
                <span>${escapeHtml(item.label)}</span>
                <span>${escapeHtml(shownValue)}</span>
              </div>
              <div class="chart-track" aria-hidden="true">
                <div class="chart-fill" style="width:${Math.max(0, Math.min(width, 100))}%"></div>
              </div>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderTrainingHistory(items) {
  const root = document.getElementById("training-history");
  if (!root) return;
  if (!Array.isArray(items) || !items.length) {
    root.innerHTML = `<p class="empty-state">${escapeHtml(copy().emptyList)}</p>`;
    return;
  }

  root.innerHTML = items
    .map((item) => {
      const label = item?.label || copy().training.detail;
      const accuracy = formatPercent((asNumber(item?.accuracy) ?? 0) * 100);
      const detail = item?.detail || "";
      return `
        <div class="history-item">
          <small>${escapeHtml(label)}</small>
          <strong>${escapeHtml(accuracy)}</strong>
          <div>${escapeHtml(detail)}</div>
        </div>
      `;
    })
    .join("");
}

function renderFeatureWeights(weights) {
  const root = document.getElementById("feature-weights");
  if (!root) return;
  if (!Array.isArray(weights) || !weights.length) {
    root.innerHTML = `<p class="empty-state">${escapeHtml(copy().emptyList)}</p>`;
    return;
  }

  root.innerHTML = weights
    .map(
      (item) => `
        <div class="weight-item">
          <strong>${escapeHtml(translateFeature(item?.feature))}</strong>
          <div>${escapeHtml(copy().featureWeightPrefix)}: ${escapeHtml(formatMetricValue(item?.weight))}</div>
        </div>
      `
    )
    .join("");
}

function buildHighlights(summary) {
  const datasetRows = summary?.dataset?.rows ?? 0;
  const airlineCount = summary?.options?.airlines?.length ?? 0;
  const originCount = summary?.options?.origins?.length ?? 0;
  const accuracy = asNumber(summary?.metrics?.accuracy_pct) ?? 0;
  const baseline = asNumber(summary?.metrics?.baseline_accuracy_pct) ?? 0;
  const gain = accuracy - baseline;

  const generic =
    state.language === "ar"
      ? [
          `الداتاست تضم ${formatNumber(datasetRows)} رحلة عبر ${formatNumber(airlineCount)} شركة طيران و${formatNumber(originCount)} مطار إقلاع.`,
          `الدقة الحالية أعلى من خط الأساس بحوالي ${formatPercent(gain)}.`,
          "الواجهة تعرض تحليلات مباشرة من الداتاست الحالية بدل الاعتماد على ملخص ناقص.",
          "كل تنبؤ يظهر نسبة المخاطرة مع أهم الإشارات المرتبطة بقرار الموديل.",
        ]
      : [
          `The dataset includes ${formatNumber(datasetRows)} flights across ${formatNumber(airlineCount)} airlines and ${formatNumber(originCount)} origin airports.`,
          `The current accuracy is ahead of the baseline by about ${formatPercent(gain)}.`,
          "The dashboard now renders directly from the current dataset instead of depending on an incomplete summary payload.",
          "Each prediction shows both the risk score and the strongest signals behind the decision.",
        ];

  const rawHighlights = Array.isArray(summary?.highlights)
    ? summary.highlights.filter((item) => typeof item === "string" && item.trim())
    : [];

  if (state.language === "en" && rawHighlights.length) {
    return [...rawHighlights.slice(0, 2), ...generic].slice(0, 4);
  }

  return generic;
}

function renderHighlights(summary) {
  const root = document.getElementById("highlights-list");
  if (!root) return;
  const highlights = buildHighlights(summary);
  root.innerHTML = highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderExamples(items) {
  const root = document.getElementById("examples-list");
  if (!root) return;
  if (!Array.isArray(items) || !items.length) {
    root.innerHTML = `<p class="empty-state">${escapeHtml(copy().emptyList)}</p>`;
    return;
  }

  root.innerHTML = items
    .map((item) => {
      const actual = Number(item?.actual) === 1 ? translateLabel("Delayed") : translateLabel("On Time");
      const predicted = Number(item?.predicted) === 1 ? translateLabel("Delayed") : translateLabel("On Time");
      return `
        <div class="example-item">
          <strong>${escapeHtml(item?.route || "--")}</strong>
          <div>${escapeHtml(copy().exampleAirline)}: ${escapeHtml(item?.airline || "--")}</div>
          <div>${escapeHtml(copy().exampleProbability)}: ${escapeHtml(formatPercent((asNumber(item?.probability) ?? 0) * 100))}</div>
          <div>${escapeHtml(copy().exampleActual)}: ${escapeHtml(actual)}</div>
          <div>${escapeHtml(copy().examplePredicted)}: ${escapeHtml(predicted)}</div>
        </div>
      `;
    })
    .join("");
}

function populateSelect(id, values) {
  const select = document.getElementById(id);
  if (!select) return;
  if (!Array.isArray(values) || !values.length) {
    select.innerHTML = `<option value="">${escapeHtml(copy().labels.emptySelect)}</option>`;
    select.disabled = true;
    return;
  }

  select.disabled = false;
  select.innerHTML = values
    .map((item) => {
      const optionValue = typeof item === "object" ? item.value : item;
      const optionLabel = typeof item === "object" ? translateLabel(item.label) : translateLabel(item);
      return `<option value="${escapeHtml(optionValue)}">${escapeHtml(optionLabel)}</option>`;
    })
    .join("");
}

function riskLabel(riskBand) {
  if (riskBand === "High") return copy().prediction.high;
  if (riskBand === "Medium") return copy().prediction.medium;
  return copy().prediction.low;
}

function predictionStatusText(prediction) {
  return prediction === "Delayed" ? copy().prediction.delayed : copy().prediction.onTime;
}

function resetPredictionPlaceholder() {
  const result = document.getElementById("prediction-result");
  if (!result) return;
  result.innerHTML = `
    <div class="result-placeholder">
      <h3>${escapeHtml(copy().placeholderTitle)}</h3>
      <p>${escapeHtml(copy().placeholderText)}</p>
    </div>
  `;
}

function renderPrediction(payload) {
  state.lastPrediction = payload;
  const result = document.getElementById("prediction-result");
  if (!result) return;

  const riskClass = String(payload?.risk_band || "Low").toLowerCase();
  const topFactors = Array.isArray(payload?.top_factors) ? payload.top_factors : [];

  result.innerHTML = `
    <div class="result-ready">
      <h3>${escapeHtml(copy().prediction.title)}</h3>
      <div class="result-score">
        <span class="status-pill status-${escapeHtml(riskClass)}">${escapeHtml(riskLabel(payload?.risk_band))}</span>
        <strong>${escapeHtml(formatPercent(payload?.delay_percent))}</strong>
        <p><b>${escapeHtml(predictionStatusText(payload?.prediction))}</b></p>
      </div>
      <div class="factor-list">
        ${
          topFactors.length
            ? topFactors
                .map(
                  (factor) => `
                    <div class="factor-item">
                      <strong>${escapeHtml(translateFeature(factor?.name || factor?.label || "Signal"))}</strong>
                      <div>${escapeHtml(factorTone(factor?.contribution))}</div>
                      <div>${escapeHtml(copy().prediction.factorContribution)}: ${escapeHtml(formatSignedValue(factor?.contribution))}</div>
                    </div>
                  `
                )
                .join("")
            : `<p class="empty-state">${escapeHtml(copy().prediction.noFactors)}</p>`
        }
      </div>
    </div>
  `;
}

async function handlePrediction(event) {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);
  const payload = Object.fromEntries(formData.entries());
  payload.Flight = Number(payload.Flight);
  payload.Time = Number(payload.Time);
  payload.Length = Number(payload.Length);
  payload.DayOfWeek = Number(payload.DayOfWeek);

  const button = document.getElementById("prediction-submit");
  if (!button) return;

  button.disabled = true;
  button.textContent = copy().labels.loading;

  try {
    const response = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result?.error || copy().prediction.failedText);
    }
    renderPrediction(result);
  } catch (error) {
    const result = document.getElementById("prediction-result");
    if (result) {
      result.innerHTML = `
        <div class="result-placeholder">
          <h3>${escapeHtml(copy().prediction.failedTitle)}</h3>
          <p>${escapeHtml(error?.message || copy().prediction.failedText)}</p>
        </div>
      `;
    }
  } finally {
    button.disabled = false;
    button.textContent = copy().labels.submit;
  }
}

function renderDashboard() {
  const summary = state.summary || {};
  const metrics = summary.metrics || {};
  const dataset = summary.dataset || {};
  const classBalance = dataset.class_balance_pct || {};
  const model = summary.model || {};
  const project = summary.project || {};
  const generatedAt = project.generated_at_utc ? new Date(project.generated_at_utc) : null;

  setText(
    "generated-at",
    generatedAt && !Number.isNaN(generatedAt.valueOf())
      ? generatedAt.toLocaleString(locale())
      : copy().generatedAtFallback
  );
  setText("project-subtitle", copy().overviewSubtitle);
  setText("model-name", model.name || copy().fallbackModelName);

  document.getElementById("hero-stats").innerHTML = [
    createHeroStat(copy().metricTitles.flights, formatNumber(dataset.rows), copy().metricNotes.flights),
    createHeroStat(copy().metricTitles.delayRate, formatPercent(classBalance.delayed), copy().metricNotes.delayRate),
    createHeroStat(copy().metricTitles.accuracy, formatPercent(metrics.accuracy_pct), copy().metricNotes.accuracy),
    createHeroStat(
      copy().metricTitles.baseline,
      formatPercent(metrics.baseline_accuracy_pct),
      copy().metricNotes.baseline
    ),
  ].join("");

  document.getElementById("metric-cards").innerHTML = [
    createMetricCard(copy().metricTitles.accuracyCard, formatPercent(metrics.accuracy_pct), copy().metricNotes.accuracyCard),
    createMetricCard(copy().metricTitles.precisionCard, formatPercent(metrics.precision_pct), copy().metricNotes.precisionCard),
    createMetricCard(copy().metricTitles.recallCard, formatPercent(metrics.recall_pct), copy().metricNotes.recallCard),
    createMetricCard(copy().metricTitles.f1Card, formatPercent(metrics.f1_score_pct), copy().metricNotes.f1Card),
    createMetricCard(copy().metricTitles.logLossCard, formatMetricValue(metrics.log_loss), copy().metricNotes.logLossCard),
  ].join("");

  renderTrainingHistory(metrics.training_history);
  renderBarChart("chart-class", summary?.charts?.class_distribution, "value");
  renderBarChart("chart-day", summary?.charts?.delay_by_day, "delay_rate");
  renderBarChart("chart-airline", summary?.charts?.delay_by_airline, "delay_rate");
  renderBarChart("chart-time", summary?.charts?.delay_by_time_bucket, "delay_rate");
  renderBarChart("chart-origin", summary?.charts?.busiest_origins, "flights");
  renderBarChart("chart-route", summary?.charts?.riskiest_routes, "delay_rate");
  renderFeatureWeights(model.top_weights);
  renderHighlights(summary);
  renderExamples(metrics.examples);

  populateSelect("airline-select", summary?.options?.airlines);
  populateSelect("origin-select", summary?.options?.origins);
  populateSelect("destination-select", summary?.options?.destinations);
  populateSelect("day-select", summary?.options?.days);
}

function showLoadError(error) {
  document.getElementById("hero-stats").innerHTML = createHeroStat(copy().loadErrorTitle, "!", "");
  setText("project-subtitle", copy().loadErrorText);

  const result = document.getElementById("prediction-result");
  if (result) {
    result.innerHTML = `
      <div class="result-placeholder">
        <h3>${escapeHtml(copy().loadErrorTitle)}</h3>
        <p>${escapeHtml(error?.message || copy().loadErrorText)}</p>
      </div>
    `;
  }

  ["metric-cards", "training-history", "feature-weights", "examples-list"].forEach((id) =>
    renderEmptyState(id, copy().emptyList)
  );
  ["chart-class", "chart-day", "chart-airline", "chart-time", "chart-origin", "chart-route"].forEach((id) =>
    renderEmptyState(id, copy().emptyChart)
  );
}

function bindControls() {
  document.getElementById("lang-toggle")?.addEventListener("click", () => {
    applyLanguage(state.language === "ar" ? "en" : "ar");
  });

  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  });

  document.getElementById("prediction-form")?.addEventListener("submit", handlePrediction);
}

async function bootstrap() {
  applyTheme(state.theme);
  setStaticText();
  resetPredictionPlaceholder();
  bindControls();

  try {
    const response = await fetch("/api/summary");
    const summary = await response.json();
    if (!response.ok) {
      throw new Error(summary?.error || copy().loadErrorText);
    }
    state.summary = summary;
    renderDashboard();
  } catch (error) {
    showLoadError(error);
  }
}

bootstrap();
