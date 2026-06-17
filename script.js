const state = {
  risk: null,
  food: null,
  caregiver: ""
};

function value(id) {
  return document.getElementById(id).value;
}

function numberValue(id) {
  const raw = Number(value(id));
  return Number.isFinite(raw) ? raw : 0;
}

function checkedSymptoms() {
  return Array.from(document.querySelectorAll(".symptom-box input:checked")).map(input => input.value);
}

function addScore(condition, points, reason, reasons) {
  if (condition) {
    reasons.push({ points, reason });
    return points;
  }
  return 0;
}

function calculateRisk() {
  const reasons = [];
  let score = 8;

  const age = numberValue("age");
  const fasting = numberValue("fasting");
  const postMeal = numberValue("postMeal");
  const bedtime = numberValue("bedtime");

  const treatment = value("treatment");
  const living = value("living");
  const access = value("access");
  const target = value("target");

  const medicine = value("medicine");
  const mealPattern = value("mealPattern");
  const activity = value("activity");
  const sleep = value("sleep");
  const stress = value("stress");
  const hydration = value("hydration");
  const sick = value("sick");
  const pressure = value("pressure");
  const feet = value("feet");

  const symptoms = checkedSymptoms();
  const highHypoTreatment = ["insulin", "sulfonylurea", "mixed"].includes(treatment);
  const vulnerableContext = living === "alone" || living === "partial" || access === "memory" || access === "both";

  score += addScore(age >= 75, 4, "Edad avanzada: se aumenta ligeramente la vigilancia.", reasons);
  score += addScore(living === "alone", 9, "Vive solo: un riesgo moderado puede requerir más seguimiento.", reasons);
  score += addScore(living === "partial", 5, "Tiene cuidador parcial: conviene activar alertas cuando el score sube.", reasons);
  score += addScore(access === "vision", 4, "Visión reducida: puede dificultar lectura de etiquetas o registros.", reasons);
  score += addScore(access === "memory", 8, "Olvidos frecuentes: mayor riesgo de errores de medicación.", reasons);
  score += addScore(access === "both", 11, "Visión reducida y olvidos: requiere apoyo más cercano.", reasons);
  score += addScore(target === "unknown", 4, "No se conoce el rango objetivo indicado por el médico.", reasons);

  score += addScore(fasting > 0 && fasting < 70, 30, "Glucosa en ayunas baja.", reasons);
  score += addScore(fasting >= 70 && fasting < 85 && highHypoTreatment, 14, "Glucosa cercana a baja con tratamiento que requiere vigilancia.", reasons);
  score += addScore(fasting >= 130 && fasting <= 180, 12, "Glucosa en ayunas por encima del rango usual.", reasons);
  score += addScore(fasting > 180 && fasting <= 250, 24, "Glucosa en ayunas elevada.", reasons);
  score += addScore(fasting > 250, 34, "Glucosa en ayunas muy elevada.", reasons);

  score += addScore(postMeal >= 180 && postMeal <= 250, 12, "Glucosa dos horas después de comer elevada.", reasons);
  score += addScore(postMeal > 250, 24, "Glucosa dos horas después de comer muy elevada.", reasons);
  score += addScore(postMeal > 0 && postMeal < 80, 20, "Glucosa post-comida baja o cercana a baja.", reasons);

  score += addScore(bedtime > 0 && bedtime < 90, highHypoTreatment ? 26 : 16, "Glucosa antes de dormir baja o cercana a baja.", reasons);
  score += addScore(bedtime >= 180 && bedtime <= 240, 12, "Glucosa antes de dormir elevada.", reasons);
  score += addScore(bedtime > 240, 24, "Glucosa antes de dormir muy elevada.", reasons);

  score += addScore(highHypoTreatment, 6, "Tratamiento que requiere mayor vigilancia frente a bajadas.", reasons);
  score += addScore(medicine === "late", 8, "Medicación tomada tarde.", reasons);
  score += addScore(medicine === "missed", 18, "Medicación olvidada.", reasons);
  score += addScore(medicine === "double", 32, "Doble dosis por error: se marca como factor de alerta.", reasons);
  score += addScore(medicine === "unknown", 12, "No recuerda si tomó la medicación.", reasons);

  score += addScore(mealPattern === "less", highHypoTreatment ? 20 : 10, "Comió menos de lo normal.", reasons);
  score += addScore(mealPattern === "skipped", highHypoTreatment ? 30 : 18, "Saltó una comida.", reasons);
  score += addScore(mealPattern === "heavy", 14, "Comida alta en carbohidratos.", reasons);
  score += addScore(mealPattern === "sugary", 18, "Bebida azucarada registrada.", reasons);

  score += addScore(activity === "high" && (highHypoTreatment || mealPattern === "less" || mealPattern === "skipped"), 20, "Más actividad de lo normal combinada con comida irregular o tratamiento sensible.", reasons);
  score += addScore(activity === "high" && !(highHypoTreatment || mealPattern === "less" || mealPattern === "skipped"), 7, "Actividad física más alta de lo normal.", reasons);
  score += addScore(activity === "low", 6, "Actividad física menor de lo normal.", reasons);
  score += addScore(activity === "none", 9, "No caminó hoy.", reasons);

  score += addScore(sleep === "bad", 8, "Durmió mal.", reasons);
  score += addScore(sleep === "verybad", 14, "Casi no durmió.", reasons);
  score += addScore(stress === "medium", 4, "Preocupación o estrés moderado.", reasons);
  score += addScore(stress === "high", 10, "Estrés alto.", reasons);
  score += addScore(stress === "confused", 22, "Confusión registrada.", reasons);
  score += addScore(hydration === "low", 6, "Tomó poca agua.", reasons);
  score += addScore(hydration === "thirst", 13, "Mucha sed registrada.", reasons);
  score += addScore(sick === "mild", 8, "Malestar leve.", reasons);
  score += addScore(sick === "yes", 20, "Enfermedad, fiebre, vómitos, diarrea o infección.", reasons);
  score += addScore(pressure === "high", 9, "Presión arterial alta registrada.", reasons);
  score += addScore(pressure === "low", 9, "Presión arterial baja registrada.", reasons);
  score += addScore(feet === "notchecked", 4, "No se realizó revisión de pies.", reasons);
  score += addScore(feet === "redness", 16, "Enrojecimiento o hinchazón en pies.", reasons);
  score += addScore(feet === "wound", 28, "Herida, ampolla o secreción en pies.", reasons);

  symptoms.forEach(symptom => {
    const severe = ["confusión", "sed intensa", "sudor frío"].includes(symptom);
    score += severe ? 10 : 7;
  });

  if (symptoms.length) {
    reasons.push({ points: symptoms.length * 7, reason: "Síntomas registrados: " + symptoms.join(", ") + "." });
  }

  const criticalFlags = [];
  if (fasting < 54 || bedtime < 54 || postMeal < 54) criticalFlags.push("glucosa muy baja");
  if (fasting > 300 || bedtime > 300 || postMeal > 300) criticalFlags.push("glucosa muy alta");
  if (medicine === "double") criticalFlags.push("doble dosis por error");
  if (stress === "confused" || symptoms.includes("confusión")) criticalFlags.push("confusión");
  if (feet === "wound") criticalFlags.push("herida visible en pie");

  if (criticalFlags.length) {
    score = Math.max(score, 82);
    reasons.unshift({ points: 30, reason: "Alerta crítica detectada: " + criticalFlags.join(", ") + "." });
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let level = "Riesgo bajo";
  let category = "low";
  let advice = "Día estable. Mantener rutina, registrar valores y seguir el plan indicado por el médico.";
  let safeAction = "Guardar el registro y continuar con comidas, hidratación y medicación según indicación médica.";
  let caregiverTitle = "Día estable";
  let caregiverText = "El registro de hoy parece estable. Mantener rutina y revisar de nuevo si aparecen síntomas.";

  if (score >= 40 && score < 70) {
    level = "Riesgo medio";
    category = "medium";
    advice = "Hay factores que podrían alterar la glucosa. Conviene revisar valores más tarde y confirmar comida y medicación.";
    safeAction = "Revisar glucosa nuevamente, mantener comidas regulares e informar al cuidador si aparecen mareo, sudor frío, confusión o sed intensa.";
    caregiverTitle = "Día de cuidado";
    caregiverText = "El paciente tiene factores de riesgo moderados hoy. Conviene confirmar comida, medicación y revisar glucosa más tarde.";
  }

  if (score >= 70) {
    level = "Riesgo alto";
    category = "high";
    advice = "Se acumulan varios factores de riesgo. Avisar al cuidador y seguir el plan médico indicado.";
    safeAction = "Contactar al cuidador, revisar glucosa según el plan médico y buscar ayuda profesional si hay síntomas intensos o valores extremos.";
    caregiverTitle = "Día de alerta";
    caregiverText = "El paciente presenta riesgo alto hoy. Revisar síntomas, glucosa, comida y medicación. Seguir el plan médico y buscar ayuda si hay señales fuertes.";
  }

  if (vulnerableContext && score >= 55) {
    caregiverText += " Como el paciente tiene contexto vulnerable, se recomienda acompañamiento más cercano.";
  }

  const sortedReasons = reasons.sort((a, b) => b.points - a.points).map(item => item.reason);
  const patientName = value("patientName") || "Paciente";

  state.risk = {
    score,
    level,
    category,
    advice,
    safeAction,
    reasons: sortedReasons.length ? sortedReasons : ["No se detectaron factores importantes de riesgo."],
    patientName,
    caregiverTitle,
    caregiverText,
    criticalFlags
  };

  state.caregiver = `${caregiverTitle}: ${patientName}. ${caregiverText}`;

  renderRisk();
  renderCaregiver();
}

function renderRisk() {
  const r = state.risk;

  document.getElementById("riskScore").textContent = r.score;
  document.getElementById("riskTitle").textContent = r.level;
  document.getElementById("riskAdvice").textContent = r.advice;
  document.getElementById("safeAction").textContent = r.safeAction;

  const pill = document.getElementById("statusPill");
  pill.textContent = r.category === "low" ? "Estable" : r.category === "medium" ? "Cuidado" : "Alerta";
  pill.className = `status-pill ${r.category}`;

  const bar = document.getElementById("riskBar");
  bar.style.width = `${r.score}%`;
  bar.style.background = r.category === "low" ? "var(--green)" : r.category === "medium" ? "var(--amber)" : "var(--red)";

  const list = document.getElementById("riskReasons");
  list.innerHTML = "";

  r.reasons.slice(0, 7).forEach(reason => {
    const li = document.createElement("li");
    li.textContent = reason;
    list.appendChild(li);
  });

  document.getElementById("miniScore").textContent = r.score;
  document.getElementById("miniStatus").textContent = r.level;
  document.getElementById("miniText").textContent = r.advice;

  const degrees = Math.round((r.score / 100) * 360);
  const color = r.category === "low" ? "var(--green)" : r.category === "medium" ? "var(--amber)" : "var(--red)";
  document.getElementById("miniRing").style.background = `conic-gradient(${color} ${degrees}deg, #e8eee9 ${degrees}deg)`;
}

function analyzeFood() {
  const input = document.getElementById("foodInput").value.trim().toLowerCase();
  const portion = value("portion");
  const mealTime = value("mealTime");

  const high = {
    "arroz": 3,
    "papa": 3,
    "pan": 3,
    "fideo": 3,
    "tallarín": 3,
    "tallarin": 3,
    "gaseosa": 4,
    "jugo": 4,
    "chicha": 4,
    "azúcar": 4,
    "azucar": 4,
    "galleta": 3,
    "torta": 4,
    "mazamorra": 4,
    "camote": 3,
    "yuca": 3
  };

  const moderate = {
    "quinua": 2,
    "avena": 2,
    "menestra": 2,
    "lenteja": 2,
    "frejol": 2,
    "frijol": 2,
    "choclo": 2,
    "plátano": 2,
    "platano": 2
  };

  const balance = {
    "pollo": -1,
    "pescado": -1,
    "huevo": -1,
    "atún": -1,
    "atun": -1,
    "carne": -1,
    "ensalada": -2,
    "verdura": -2,
    "brócoli": -2,
    "brocoli": -2,
    "palta": -1,
    "queso": -1
  };

  let points = 0;
  const detectedHigh = [];
  const detectedModerate = [];
  const detectedBalance = [];

  Object.entries(high).forEach(([word, pts]) => {
    if (input.includes(word)) {
      points += pts;
      detectedHigh.push(word);
    }
  });

  Object.entries(moderate).forEach(([word, pts]) => {
    if (input.includes(word)) {
      points += pts;
      detectedModerate.push(word);
    }
  });

  Object.entries(balance).forEach(([word, pts]) => {
    if (input.includes(word)) {
      points += pts;
      detectedBalance.push(word);
    }
  });

  if (portion === "large") points += 3;
  if (portion === "small") points -= 1;
  if (mealTime === "dinner") points += 1;

  let level = "Impacto bajo";
  let category = "low";
  let summary = "La comida parece más balanceada o con menor carga de carbohidratos.";
  let tips = [
    "Mantener una porción regular.",
    "Registrar glucosa si el médico lo indicó.",
    "Evitar añadir bebidas azucaradas."
  ];

  if (points >= 4 && points < 8) {
    level = "Impacto medio";
    category = "medium";
    summary = "La comida contiene carbohidratos que podrían elevar la glucosa, especialmente si la porción es grande.";
    tips = [
      "Elegir una sola fuente principal de carbohidrato.",
      "Agregar ensalada o verduras.",
      "Acompañar con proteína como pollo, huevo, pescado o atún.",
      "Evitar jugo o chicha azucarada."
    ];
  }

  if (points >= 8) {
    level = "Impacto alto";
    category = "high";
    summary = "La comida combina varios carbohidratos o bebidas azucaradas. Puede ser útil ajustar porción y acompañamientos.";
    tips = [
      "Evitar combinar arroz + papa + bebida dulce en una misma comida.",
      "Cambiar chicha, jugo o gaseosa por agua.",
      "Reducir la porción de arroz, papa, pan o fideos.",
      "Agregar proteína y verduras para balancear el plato.",
      "Registrar glucosa post-comida si el médico lo recomendó."
    ];
  }

  const detected = [];
  if (detectedHigh.length) detected.push("Carbohidratos altos: " + unique(detectedHigh).join(", ") + ".");
  if (detectedModerate.length) detected.push("Carbohidratos moderados: " + unique(detectedModerate).join(", ") + ".");
  if (detectedBalance.length) detected.push("Elementos balanceadores: " + unique(detectedBalance).join(", ") + ".");
  detected.push("Porción: " + portionLabel(portion) + ".");
  detected.push("Momento: " + mealTimeLabel(mealTime) + ".");

  state.food = {
    input,
    points,
    level,
    category,
    summary,
    tips,
    detected
  };

  renderFood();
}

function renderFood() {
  const f = state.food;
  const level = document.getElementById("foodLevel");

  level.textContent = f.level;
  level.style.color = f.category === "low" ? "var(--green)" : f.category === "medium" ? "var(--amber)" : "var(--red)";
  document.getElementById("foodSummary").textContent = f.summary;

  const detected = document.getElementById("foodDetected");
  detected.innerHTML = "";

  f.detected.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    detected.appendChild(li);
  });

  const tips = document.getElementById("foodTips");
  tips.innerHTML = "";

  f.tips.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    tips.appendChild(li);
  });
}

function renderCaregiver() {
  const r = state.risk;
  document.getElementById("caregiverTitle").textContent = r.caregiverTitle;
  document.getElementById("caregiverText").textContent = r.caregiverText;
}

function copyCaregiverMessage() {
  if (!state.caregiver) {
    showToast("Primero calcula el riesgo diario");
    return;
  }

  if (navigator.clipboard) {
    navigator.clipboard.writeText(state.caregiver).then(() => showToast("Mensaje copiado"));
  } else {
    showToast("Mensaje listo para copiar");
  }
}

function generateReport() {
  if (!state.risk) {
    calculateRisk();
  }

  if (!state.food) {
    analyzeFood();
  }

  const r = state.risk;
  const f = state.food;
  const notes = document.getElementById("notes").value.trim() || "Sin observaciones adicionales registradas.";
  const today = new Date().toLocaleDateString("es-PE", { year: "numeric", month: "long", day: "numeric" });

  document.getElementById("medicalReport").innerHTML = `
    <h3>Resumen médico semanal</h3>
    <p><strong>Paciente:</strong> ${escapeHTML(r.patientName)}</p>
    <p><strong>Fecha:</strong> ${today}</p>

    <div class="report-stat">
      <div><strong>${r.score}/100</strong><span>Riesgo</span></div>
      <div><strong>${escapeHTML(r.level)}</strong><span>Estado</span></div>
      <div><strong>${escapeHTML(f.level.replace("Impacto ", ""))}</strong><span>Comida</span></div>
    </div>

    <h4>1. Factores principales del día</h4>
    <ul>${r.reasons.slice(0, 6).map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>

    <h4>2. Acción sugerida</h4>
    <p>${escapeHTML(r.safeAction)}</p>

    <h4>3. Comida analizada</h4>
    <p><strong>Comida:</strong> ${escapeHTML(f.input)}</p>
    <p><strong>Resultado:</strong> ${escapeHTML(f.level)}. ${escapeHTML(f.summary)}</p>
    <ul>${f.tips.slice(0, 4).map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>

    <h4>4. Observaciones del paciente o cuidador</h4>
    <p>${escapeHTML(notes)}</p>

    <h4>5. Preguntas para la cita médica</h4>
    <ul>
      <li>¿El rango objetivo de glucosa del paciente debe ser estándar, estricto o más flexible?</li>
      <li>¿Qué hacer si come menos de lo normal pero toma su medicación habitual?</li>
      <li>¿Qué valores de glucosa deberían activar una llamada al médico?</li>
      <li>¿Con qué frecuencia debe revisar pies, presión arterial y glucosa post-comida?</li>
      <li>¿El cuidador debería recibir alertas en días de riesgo medio o solo alto?</li>
    </ul>

    <p class="muted"><strong>Nota:</strong> Este resumen es educativo y debe revisarse con un profesional de salud.</p>
  `;
}

function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
}

function unique(items) {
  return [...new Set(items)];
}

function portionLabel(portion) {
  return {
    small: "pequeña",
    normal: "normal",
    large: "grande"
  }[portion] || portion;
}

function mealTimeLabel(time) {
  return {
    breakfast: "desayuno",
    lunch: "almuerzo",
    dinner: "cena",
    snack: "snack"
  }[time] || time;
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

document.addEventListener("DOMContentLoaded", () => {
  calculateRisk();
  analyzeFood();

  document.querySelectorAll(".side-nav a").forEach(link => {
    link.addEventListener("click", () => {
      document.querySelectorAll(".side-nav a").forEach(item => item.classList.remove("active"));
      link.classList.add("active");
    });
  });
});
