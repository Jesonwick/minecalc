/* MineCalc - Generic data-driven renderer
 * Home screen (search, filter chips, course grouping) + Calculator screen
 * (inputs, live validation on touched/blur, worked solution sheet, final answer
 * card, sticky action bar, copy toast). Zero calculator logic lives here.
 */

(function () {
  "use strict";

  const calculators = Array.isArray(window.CALCULATORS) ? window.CALCULATORS : [];

  const homeScreen = document.getElementById("home-screen");
  const calcScreen = document.getElementById("calculator-screen");
  const searchInput = document.getElementById("search-input");
  const filterChipsEl = document.getElementById("filter-chips");
  const catalogEl = document.getElementById("calculator-list");

  const backBtn = document.getElementById("back-btn");
  const calcTitleEl = document.getElementById("calc-title");
  const calcBadgesEl = document.getElementById("calc-badges");
  const calcFormEl = document.getElementById("calc-form");
  const formErrorEl = document.getElementById("form-error");
  const resultAreaEl = document.getElementById("result-area");
  const workedStepsEl = document.getElementById("worked-steps");
  const finalLabelEl = document.getElementById("final-label");
  const finalValueEl = document.getElementById("final-value");
  const exampleBtn = document.getElementById("example-btn");
  const clearBtn = document.getElementById("clear-btn");
  const copyBtn = document.getElementById("copy-btn");
  const toastEl = document.getElementById("toast");

  let activeFilter = { type: "all", value: "All" };
  let searchQuery = "";
  let activeCalc = null;
  let inputRefs = {};
  let boxRefs = {};
  let errorRefs = {};
  let touched = {};
  let lastWorkingText = "";
  let toastTimer = null;

  function init() {
    buildFilterChips();
    renderCatalog();

    searchInput.addEventListener("input", function () {
      searchQuery = searchInput.value.trim().toLowerCase();
      renderCatalog();
    });

    backBtn.addEventListener("click", showHome);

    exampleBtn.addEventListener("click", function () {
      if (!activeCalc) return;
      activeCalc.inputs.forEach(function (field) {
        const val = activeCalc.example.inputs[field.key];
        inputRefs[field.key].value = val !== undefined ? String(val) : "";
        touched[field.key] = true;
      });
      evaluateForm();
    });

    clearBtn.addEventListener("click", function () {
      if (!activeCalc) return;
      activeCalc.inputs.forEach(function (field) {
        inputRefs[field.key].value = "";
        touched[field.key] = false;
        clearFieldError(field.key);
      });
      clearResults();
      if (activeCalc.inputs.length > 0) {
        inputRefs[activeCalc.inputs[0].key].focus();
      }
    });

    copyBtn.addEventListener("click", function () {
      copyWorkingText(lastWorkingText);
    });

    calcFormEl.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!activeCalc) return;
      activeCalc.inputs.forEach(function (field) {
        touched[field.key] = true;
      });
      evaluateForm();
    });
  }

  function buildFilterChips() {
    const courses = [];
    calculators.forEach(function (calc) {
      if (calc.course && courses.indexOf(calc.course) === -1) {
        courses.push(calc.course);
      }
    });

    const chips = [
      { type: "all", value: "All", label: "All" },
      { type: "year", value: "Year 2", label: "Year 2" },
      { type: "year", value: "Year 3", label: "Year 3" },
      { type: "year", value: "Year 4", label: "Year 4" }
    ];

    courses.forEach(function (course) {
      chips.push({ type: "course", value: course, label: course });
    });

    filterChipsEl.innerHTML = "";
    chips.forEach(function (chipDef) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.setAttribute("role", "tab");
      btn.textContent = chipDef.label;

      const isActive =
        activeFilter.type === chipDef.type && activeFilter.value === chipDef.value;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");

      btn.addEventListener("click", function () {
        activeFilter = { type: chipDef.type, value: chipDef.value };
        buildFilterChips();
        renderCatalog();
      });

      filterChipsEl.appendChild(btn);
    });
  }

  function matchesFilterAndSearch(calc) {
    if (activeFilter.type === "year" && calc.year !== activeFilter.value) {
      return false;
    }
    if (activeFilter.type === "course" && calc.course !== activeFilter.value) {
      return false;
    }
    if (!searchQuery) {
      return true;
    }
    const haystack = (
      calc.name + " " + calc.course + " " + calc.year + " " + calc.formula
    ).toLowerCase();
    return haystack.indexOf(searchQuery) !== -1;
  }

  function renderCatalog() {
    catalogEl.innerHTML = "";
    const filtered = calculators.filter(matchesFilterAndSearch);

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No calculators match your filter.";
      catalogEl.appendChild(empty);
      return;
    }

    const groups = [];
    const groupMap = {};

    filtered.forEach(function (calc) {
      const key = calc.course || "Other";
      if (!groupMap[key]) {
        groupMap[key] = { course: key, items: [] };
        groups.push(groupMap[key]);
      }
      groupMap[key].items.push(calc);
    });

    groups.forEach(function (group) {
      const section = document.createElement("section");
      section.className = "catalog-group";

      const heading = document.createElement("h2");
      heading.className = "course-heading";
      heading.textContent = group.course;
      section.appendChild(heading);

      const grid = document.createElement("div");
      grid.className = "catalog-grid";

      group.items.forEach(function (calc) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "calc-card";

        const top = document.createElement("div");
        top.className = "calc-card-top";

        const nameEl = document.createElement("span");
        nameEl.className = "calc-card-name";
        nameEl.textContent = calc.name;

        const yearBadge = document.createElement("span");
        yearBadge.className = "badge";
        yearBadge.textContent = calc.year;

        top.appendChild(nameEl);
        top.appendChild(yearBadge);

        const formulaEl = document.createElement("div");
        formulaEl.className = "calc-card-formula";
        formulaEl.textContent = calc.formula;

        card.appendChild(top);
        card.appendChild(formulaEl);

        card.addEventListener("click", function () {
          openCalculator(calc);
        });

        grid.appendChild(card);
      });

      section.appendChild(grid);
      catalogEl.appendChild(section);
    });
  }

  function showHome() {
    calcScreen.hidden = true;
    homeScreen.hidden = false;
    window.scrollTo(0, 0);
  }

  function openCalculator(calc) {
    activeCalc = calc;
    inputRefs = {};
    boxRefs = {};
    errorRefs = {};
    touched = {};
    lastWorkingText = "";

    calcTitleEl.textContent = calc.name;
    calcBadgesEl.innerHTML = "";

    const yearBadge = document.createElement("span");
    yearBadge.className = "badge";
    yearBadge.textContent = calc.year;

    const courseBadge = document.createElement("span");
    courseBadge.className = "badge";
    courseBadge.textContent = calc.course;

    calcBadgesEl.appendChild(yearBadge);
    calcBadgesEl.appendChild(courseBadge);

    calcFormEl.innerHTML = "";
    calc.inputs.forEach(function (field) {
      touched[field.key] = false;

      const group = document.createElement("div");
      group.className = "field-group";

      const label = document.createElement("label");
      label.className = "field-label";
      label.setAttribute("for", "input-" + field.key);
      label.textContent = field.label;

      const range = document.createElement("span");
      range.className = "field-range";
      const unitPart = field.unit ? " " + field.unit : "";
      range.textContent = "(" + field.min + " to " + field.max + unitPart + ")";
      label.appendChild(range);

      const box = document.createElement("div");
      box.className = "input-box";

      const input = document.createElement("input");
      input.type = "number";
      input.id = "input-" + field.key;
      input.name = field.key;
      input.className = "input-control";
      input.step = "any";
      input.inputMode = "decimal";
      input.min = String(field.min);
      input.max = String(field.max);
      input.required = true;

      box.appendChild(input);

      if (field.unit) {
        const suffix = document.createElement("span");
        suffix.className = "input-suffix";
        suffix.textContent = field.unit;
        box.appendChild(suffix);
      }

      const errorEl = document.createElement("div");
      errorEl.className = "field-error";
      errorEl.id = "error-" + field.key;
      errorEl.setAttribute("role", "alert");
      errorEl.hidden = true;

      input.addEventListener("input", function () {
        touched[field.key] = true;
        evaluateForm();
      });

      input.addEventListener("blur", function () {
        touched[field.key] = true;
        evaluateForm();
      });

      group.appendChild(label);
      group.appendChild(box);
      group.appendChild(errorEl);
      calcFormEl.appendChild(group);

      inputRefs[field.key] = input;
      boxRefs[field.key] = box;
      errorRefs[field.key] = errorEl;
    });

    clearResults();

    homeScreen.hidden = true;
    calcScreen.hidden = false;
    window.scrollTo(0, 0);
  }

  function setFieldError(key, message) {
    boxRefs[key].classList.add("is-invalid");
    errorRefs[key].textContent = message;
    errorRefs[key].hidden = false;
  }

  function clearFieldError(key) {
    boxRefs[key].classList.remove("is-invalid");
    errorRefs[key].textContent = "";
    errorRefs[key].hidden = true;
  }

  function clearResults() {
    workedStepsEl.innerHTML = "";
    finalLabelEl.textContent = "";
    finalValueEl.textContent = "";
    resultAreaEl.hidden = true;
    formErrorEl.textContent = "";
    formErrorEl.hidden = true;
    lastWorkingText = "";
    copyBtn.disabled = true;
  }

  function formatStepValue(calc, step) {
    if (typeof step.value !== "number" || !Number.isFinite(step.value)) {
      return "";
    }
    const unit = step.unit || "";
    let formatted;
    if (calc.id === "specific-drilling") {
      formatted = step.value.toFixed(3);
    } else if (unit === "") {
      formatted = step.value.toFixed(4);
    } else {
      formatted = step.value.toFixed(2);
    }
    return formatted + unit;
  }

  function validateField(field) {
    const raw = inputRefs[field.key].value.trim();
    const unitPart = field.unit ? " " + field.unit : "";
    const rangeMsg = "Enter a value from " + field.min + " to " + field.max + unitPart + ".";

    if (raw === "") {
      return { ok: false, message: field.label + " is required. Allowed range: " + field.min + " to " + field.max + unitPart + "." };
    }
    const num = Number(raw);
    if (!Number.isFinite(num)) {
      return { ok: false, message: "Enter a valid number. " + rangeMsg };
    }
    if (num < field.min || num > field.max) {
      return { ok: false, message: rangeMsg };
    }
    return { ok: true, value: num };
  }

  function evaluateForm() {
    if (!activeCalc) return;

    let allValid = true;
    const values = {};

    activeCalc.inputs.forEach(function (field) {
      const check = validateField(field);
      if (check.ok) {
        clearFieldError(field.key);
        values[field.key] = check.value;
      } else {
        allValid = false;
        if (touched[field.key]) {
          setFieldError(field.key, check.message);
        } else {
          clearFieldError(field.key);
        }
      }
    });

    if (!allValid) {
      clearResults();
      return;
    }

    try {
      const steps = activeCalc.solve(values);
      if (!Array.isArray(steps) || steps.length === 0) {
        throw new Error("No working returned.");
      }

      const hasInvalidNumber = steps.some(function (s) {
        return s.value !== null && s.value !== undefined && typeof s.value === "number" && !Number.isFinite(s.value);
      });
      if (hasInvalidNumber) {
        throw new Error("Result is undefined for these inputs.");
      }

      formErrorEl.hidden = true;
      formErrorEl.textContent = "";
      renderSolution(activeCalc, steps);
    } catch (err) {
      clearResults();
      formErrorEl.textContent = err && err.message ? err.message : "Calculation failed.";
      formErrorEl.hidden = false;
    }
  }

  function renderSolution(calc, steps) {
    workedStepsEl.innerHTML = "";
    const finalStep = steps[steps.length - 1];
    const bodySteps = steps.length > 1 ? steps.slice(0, steps.length - 1) : steps;

    bodySteps.forEach(function (step, index) {
      const li = document.createElement("li");
      li.className = "worked-step";

      const body = document.createElement("div");
      body.className = "step-body";

      const labelEl = document.createElement("span");
      labelEl.className = "step-label";
      labelEl.textContent = (index + 1) + ". " + step.label;

      const exprEl = document.createElement("div");
      exprEl.className = "step-expr";
      exprEl.textContent = step.expression;

      body.appendChild(labelEl);
      body.appendChild(exprEl);
      li.appendChild(body);

      const formattedVal = formatStepValue(calc, step);
      if (formattedVal) {
        const valEl = document.createElement("div");
        valEl.className = "step-val";
        valEl.textContent = formattedVal;
        li.appendChild(valEl);
      }

      workedStepsEl.appendChild(li);
    });

    finalLabelEl.textContent = finalStep.label;
    finalValueEl.textContent = finalStep.expression;

    resultAreaEl.hidden = false;
    lastWorkingText = formatCopyText(calc, steps);
    copyBtn.disabled = false;
  }

  function formatCopyText(calc, steps) {
    const lines = [calc.name, calc.course + " — " + calc.year, ""];
    steps.forEach(function (step, index) {
      const isFinal = index === steps.length - 1;
      if (isFinal) {
        lines.push("");
        lines.push(step.label + ": " + step.expression);
      } else {
        lines.push((index + 1) + ". " + step.label + ": " + step.expression);
      }
    });
    return lines.join("\n");
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
      toastTimer = null;
    }, 2000);
  }

  function copyWorkingText(text) {
    if (!text) return;

    function fallbackCopy() {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        showToast("Copied");
      } catch (err) {
        showToast("Copy failed");
      }
      document.body.removeChild(textarea);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(function () {
        showToast("Copied");
      }, fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  init();
})();
