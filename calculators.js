/* MineCalc - Data-driven calculator registry
 * Exposes window.CALCULATORS for direct file:// compatibility (no ES module CORS issues).
 *
 * Each entry follows the schema:
 * {
 *   id: string,
 *   name: string,
 *   year: string,
 *   course: string,
 *   inputs: [{ key, label, unit, min, max }],
 *   formula: string,
 *   solve(inputs): [{ label, expression, value, unit }],
 *   example: { inputs: object, expectedAnswer: number }
 * }
 */

(function () {
  "use strict";

  const DEG_TO_RAD = Math.PI / 180;
  const RAD_TO_DEG = 180 / Math.PI;

  function roundTo(num, decimals) {
    const factor = Math.pow(10, decimals);
    return Math.round((num + Number.EPSILON) * factor) / factor;
  }

  function fmt(num, decimals) {
    return roundTo(num, decimals).toFixed(decimals);
  }

  window.CALCULATORS = [
    {
      id: "true-to-apparent-dip",
      name: "True and Apparent Dip (Mode A: Apparent Dip)",
      year: "Year 2",
      course: "Structural Geology",
      inputs: [
        {
          key: "trueDip",
          label: "True dip",
          unit: "°",
          min: 0,
          max: 90
        },
        {
          key: "beta",
          label: "Angle β (strike to section line)",
          unit: "°",
          min: 0,
          max: 90
        }
      ],
      formula: "tan(apparent dip) = tan(true dip) × sin(β)",
      solve: function (inputs) {
        const trueDip = Number(inputs.trueDip);
        const beta = Number(inputs.beta);

        if (trueDip === 90 && beta === 0) {
          throw new Error(
            "Apparent dip is indeterminate for a vertical bed (90°) viewed parallel to strike (β = 0°)."
          );
        }

        if (trueDip === 90) {
          return [
            {
              label: "Formula",
              expression: "tan(apparent dip) = tan(true dip) × sin(β)",
              value: null,
              unit: ""
            },
            {
              label: "Substitution",
              expression: "tan(apparent dip) = tan(" + trueDip + "°) × sin(" + beta + "°)",
              value: null,
              unit: ""
            },
            {
              label: "Boundary condition",
              expression: "True dip is 90° (vertical) with β = " + beta + "° > 0°, so any non-strike section shows a vertical trace",
              value: 90,
              unit: "°"
            },
            {
              label: "Final answer (Apparent dip)",
              expression: "apparent dip = 90.00°",
              value: 90,
              unit: "°"
            }
          ];
        }

        const tanTrue = Math.tan(trueDip * DEG_TO_RAD);
        const sinBeta = Math.sin(beta * DEG_TO_RAD);
        const tanApparent = tanTrue * sinBeta;
        const apparentDipDeg = Math.atan(tanApparent) * RAD_TO_DEG;
        const finalValue = roundTo(apparentDipDeg, 2);

        return [
          {
            label: "Formula",
            expression: "tan(apparent dip) = tan(true dip) × sin(β)",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "tan(apparent dip) = tan(" + trueDip + "°) × sin(" + beta + "°)",
            value: null,
            unit: ""
          },
          {
            label: "Evaluate tan(true dip)",
            expression: "tan(" + trueDip + "°) = " + fmt(tanTrue, 6),
            value: tanTrue,
            unit: ""
          },
          {
            label: "Evaluate sin(β)",
            expression: "sin(" + beta + "°) = " + fmt(sinBeta, 6),
            value: sinBeta,
            unit: ""
          },
          {
            label: "Multiply",
            expression: "tan(apparent dip) = " + fmt(tanTrue, 6) + " × " + fmt(sinBeta, 6) + " = " + fmt(tanApparent, 6),
            value: tanApparent,
            unit: ""
          },
          {
            label: "Inverse tangent",
            expression: "apparent dip = arctan(" + fmt(tanApparent, 6) + ") = " + fmt(apparentDipDeg, 4) + "°",
            value: apparentDipDeg,
            unit: "°"
          },
          {
            label: "Final answer (Apparent dip)",
            expression: "apparent dip = " + fmt(finalValue, 2) + "°",
            value: finalValue,
            unit: "°"
          }
        ];
      },
      example: {
        inputs: {
          trueDip: 30,
          beta: 45
        },
        expectedAnswer: 22.21
      }
    },
    {
      id: "apparent-to-true-dip",
      name: "True and Apparent Dip (Mode B: True Dip)",
      year: "Year 2",
      course: "Structural Geology",
      inputs: [
        {
          key: "apparentDip",
          label: "Apparent dip",
          unit: "°",
          min: 0,
          max: 90
        },
        {
          key: "beta",
          label: "Angle β (strike to section line)",
          unit: "°",
          min: 0,
          max: 90
        }
      ],
      formula: "tan(true dip) = tan(apparent dip) / sin(β)",
      solve: function (inputs) {
        const apparentDip = Number(inputs.apparentDip);
        const beta = Number(inputs.beta);

        if (beta === 0) {
          throw new Error(
            apparentDip === 0
              ? "True dip is indeterminate when β = 0° and apparent dip = 0° (division by sin(0°) = 0)."
              : "Cannot solve for true dip when β = 0° (division by sin(0°) = 0)."
          );
        }

        if (apparentDip === 90) {
          return [
            {
              label: "Formula",
              expression: "tan(true dip) = tan(apparent dip) / sin(β)",
              value: null,
              unit: ""
            },
            {
              label: "Substitution",
              expression: "tan(true dip) = tan(" + apparentDip + "°) / sin(" + beta + "°)",
              value: null,
              unit: ""
            },
            {
              label: "Boundary condition",
              expression: "Apparent dip is 90° and true dip ≥ apparent dip (max 90°), so true dip must be 90°",
              value: 90,
              unit: "°"
            },
            {
              label: "Final answer (True dip)",
              expression: "true dip = 90.00°",
              value: 90,
              unit: "°"
            }
          ];
        }

        const tanApparent = Math.tan(apparentDip * DEG_TO_RAD);
        const sinBeta = Math.sin(beta * DEG_TO_RAD);
        const tanTrue = tanApparent / sinBeta;
        const trueDipDeg = Math.atan(tanTrue) * RAD_TO_DEG;
        const finalValue = roundTo(trueDipDeg, 2);

        return [
          {
            label: "Formula",
            expression: "tan(true dip) = tan(apparent dip) / sin(β)",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "tan(true dip) = tan(" + apparentDip + "°) / sin(" + beta + "°)",
            value: null,
            unit: ""
          },
          {
            label: "Evaluate tan(apparent dip)",
            expression: "tan(" + apparentDip + "°) = " + fmt(tanApparent, 6),
            value: tanApparent,
            unit: ""
          },
          {
            label: "Evaluate sin(β)",
            expression: "sin(" + beta + "°) = " + fmt(sinBeta, 6),
            value: sinBeta,
            unit: ""
          },
          {
            label: "Divide",
            expression: "tan(true dip) = " + fmt(tanApparent, 6) + " / " + fmt(sinBeta, 6) + " = " + fmt(tanTrue, 6),
            value: tanTrue,
            unit: ""
          },
          {
            label: "Inverse tangent",
            expression: "true dip = arctan(" + fmt(tanTrue, 6) + ") = " + fmt(trueDipDeg, 4) + "°",
            value: trueDipDeg,
            unit: "°"
          },
          {
            label: "Final answer (True dip)",
            expression: "true dip = " + fmt(finalValue, 2) + "°",
            value: finalValue,
            unit: "°"
          }
        ];
      },
      example: {
        inputs: {
          apparentDip: 22.21,
          beta: 45
        },
        expectedAnswer: 30
      }
    },
    {
      id: "burden-ash",
      name: "Burden (Ash)",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "Kb",
          label: "Burden ratio Kb",
          unit: "",
          min: 20,
          max: 40
        },
        {
          key: "De",
          label: "Hole diameter De",
          unit: "mm",
          min: 0.01,
          max: 1000
        }
      ],
      formula: "B = Kb × De / 1000",
      solve: function (inputs) {
        const Kb = Number(inputs.Kb);
        const De = Number(inputs.De);
        const product = Kb * De;
        const B = product / 1000;
        const finalValue = roundTo(B, 2);

        return [
          {
            label: "Formula",
            expression: "B = Kb × De / 1000",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "B = " + Kb + " × " + De + " mm / 1000",
            value: null,
            unit: ""
          },
          {
            label: "Multiply Kb × De",
            expression: Kb + " × " + De + " mm = " + fmt(product, 2) + " mm",
            value: product,
            unit: "mm"
          },
          {
            label: "Convert mm to m (÷ 1000)",
            expression: fmt(product, 2) + " / 1000 = " + fmt(B, 4) + " m",
            value: B,
            unit: " m"
          },
          {
            label: "Final answer (Burden)",
            expression: "B = " + fmt(finalValue, 2) + " m",
            value: finalValue,
            unit: " m"
          }
        ];
      },
      example: {
        inputs: {
          Kb: 30,
          De: 102
        },
        expectedAnswer: 3.06
      }
    },
    {
      id: "burden-konya",
      name: "Burden (Konya)",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "De",
          label: "Hole diameter De",
          unit: "in",
          min: 0.01,
          max: 40
        },
        {
          key: "rhoE",
          label: "Explosive density (ρe)",
          unit: "t/m³",
          min: 0.01,
          max: 5
        },
        {
          key: "rhoR",
          label: "Rock density (ρr)",
          unit: "t/m³",
          min: 0.01,
          max: 20
        }
      ],
      formula: "B = 3.15 × De × (ρe / ρr)^(1/3)",
      solve: function (inputs) {
        const De = Number(inputs.De);
        const rhoE = Number(inputs.rhoE);
        const rhoR = Number(inputs.rhoR);
        const densityRatio = rhoE / rhoR;
        const cubeRoot = Math.cbrt(densityRatio);
        const Bft = 3.15 * De * cubeRoot;
        const Bm = Bft * 0.3048;
        const finalValue = roundTo(Bm, 2);

        return [
          {
            label: "Formula",
            expression: "B = 3.15 × De × (ρe / ρr)^(1/3)",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "B = 3.15 × " + De + " in × (" + rhoE + " t/m³ / " + rhoR + " t/m³)^(1/3)",
            value: null,
            unit: ""
          },
          {
            label: "Density ratio (ρe / ρr)",
            expression: rhoE + " / " + rhoR + " = " + fmt(densityRatio, 4),
            value: densityRatio,
            unit: ""
          },
          {
            label: "Cube root",
            expression: "(" + fmt(densityRatio, 4) + ")^(1/3) = " + fmt(cubeRoot, 4),
            value: cubeRoot,
            unit: ""
          },
          {
            label: "Burden in feet",
            expression: "B = 3.15 × " + De + " in × " + fmt(cubeRoot, 4) + " = " + fmt(Bft, 2) + " ft",
            value: roundTo(Bft, 2),
            unit: " ft"
          },
          {
            label: "Convert feet to metres (× 0.3048)",
            expression: "B = " + fmt(Bft, 2) + " ft × 0.3048 = " + fmt(Bm, 4) + " m",
            value: Bm,
            unit: " m"
          },
          {
            label: "Final answer (Burden: " + fmt(Bft, 2) + " ft converted to m)",
            expression: "B = " + fmt(Bft, 2) + " ft = " + fmt(finalValue, 2) + " m",
            value: finalValue,
            unit: " m"
          }
        ];
      },
      example: {
        inputs: {
          De: 4,
          rhoE: 0.85,
          rhoR: 2.7
        },
        expectedAnswer: 2.61
      }
    },
    {
      id: "spacing",
      name: "Spacing",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "B",
          label: "Burden B",
          unit: "m",
          min: 0.01,
          max: 100
        },
        {
          key: "Ks",
          label: "Spacing factor Ks",
          unit: "",
          min: 1.0,
          max: 2.0
        }
      ],
      formula: "S = Ks × B",
      solve: function (inputs) {
        const B = Number(inputs.B);
        const Ks = Number(inputs.Ks);
        const S = Ks * B;
        const finalValue = roundTo(S, 2);

        return [
          {
            label: "Formula",
            expression: "S = Ks × B",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "S = " + Ks + " × " + B + " m",
            value: null,
            unit: ""
          },
          {
            label: "Multiply",
            expression: Ks + " × " + B + " m = " + fmt(S, 4) + " m",
            value: S,
            unit: " m"
          },
          {
            label: "Final answer (Spacing)",
            expression: "S = " + fmt(finalValue, 2) + " m",
            value: finalValue,
            unit: " m"
          }
        ];
      },
      example: {
        inputs: {
          B: 3.06,
          Ks: 1.2
        },
        expectedAnswer: 3.67
      }
    },
    {
      id: "subdrilling",
      name: "Subdrilling",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "B",
          label: "Burden B",
          unit: "m",
          min: 0.01,
          max: 100
        },
        {
          key: "Kj",
          label: "Subdrilling factor Kj",
          unit: "",
          min: 0.2,
          max: 0.5,
          default: 0.3
        }
      ],
      formula: "J = Kj × B",
      solve: function (inputs) {
        const B = Number(inputs.B);
        const Kj = Number(inputs.Kj);
        const J = Kj * B;
        const finalValue = roundTo(J, 2);

        return [
          {
            label: "Formula",
            expression: "J = Kj × B",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "J = " + Kj + " × " + B + " m",
            value: null,
            unit: ""
          },
          {
            label: "Multiply",
            expression: Kj + " × " + B + " m = " + fmt(J, 4) + " m",
            value: J,
            unit: " m"
          },
          {
            label: "Final answer (Subdrilling)",
            expression: "J = " + fmt(finalValue, 2) + " m",
            value: finalValue,
            unit: " m"
          }
        ];
      },
      example: {
        inputs: {
          B: 3.06,
          Kj: 0.3
        },
        expectedAnswer: 0.92
      }
    },
    {
      id: "stemming",
      name: "Stemming",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "B",
          label: "Burden B",
          unit: "m",
          min: 0.01,
          max: 100
        },
        {
          key: "Kt",
          label: "Stemming factor Kt",
          unit: "",
          min: 0.5,
          max: 1.0,
          default: 0.7
        }
      ],
      formula: "T = Kt × B",
      solve: function (inputs) {
        const B = Number(inputs.B);
        const Kt = Number(inputs.Kt);
        const T = Kt * B;
        const finalValue = roundTo(T, 2);

        return [
          {
            label: "Formula",
            expression: "T = Kt × B",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "T = " + Kt + " × " + B + " m",
            value: null,
            unit: ""
          },
          {
            label: "Multiply",
            expression: Kt + " × " + B + " m = " + fmt(T, 4) + " m",
            value: T,
            unit: " m"
          },
          {
            label: "Final answer (Stemming)",
            expression: "T = " + fmt(finalValue, 2) + " m",
            value: finalValue,
            unit: " m"
          }
        ];
      },
      example: {
        inputs: {
          B: 3.06,
          Kt: 0.7
        },
        expectedAnswer: 2.14
      }
    },
    {
      id: "hole-length",
      name: "Hole Length (Vertical Holes)",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "H",
          label: "Bench height H",
          unit: "m",
          min: 0.01,
          max: 200
        },
        {
          key: "J",
          label: "Subdrilling J",
          unit: "m",
          min: 0.01,
          max: 50
        }
      ],
      formula: "L = H + J",
      solve: function (inputs) {
        const H = Number(inputs.H);
        const J = Number(inputs.J);
        const L = H + J;
        const finalValue = roundTo(L, 2);

        return [
          {
            label: "Formula",
            expression: "L = H + J",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "L = " + H + " m + " + J + " m",
            value: null,
            unit: ""
          },
          {
            label: "Add",
            expression: H + " m + " + J + " m = " + fmt(L, 4) + " m",
            value: L,
            unit: " m"
          },
          {
            label: "Final answer (Hole length)",
            expression: "L = " + fmt(finalValue, 2) + " m",
            value: finalValue,
            unit: " m"
          }
        ];
      },
      example: {
        inputs: {
          H: 10,
          J: 0.92
        },
        expectedAnswer: 10.92
      }
    },
    {
      id: "stiffness-ratio",
      name: "Stiffness Ratio",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "H",
          label: "Bench height H",
          unit: "m",
          min: 0.01,
          max: 200
        },
        {
          key: "B",
          label: "Burden B",
          unit: "m",
          min: 0.01,
          max: 100
        }
      ],
      formula: "Stiffness Ratio = H / B",
      solve: function (inputs) {
        const H = Number(inputs.H);
        const B = Number(inputs.B);
        const ratio = H / B;
        const finalValue = roundTo(ratio, 2);
        const verdict =
          ratio < 3
            ? "Poor: expect poor fragmentation and back-break"
            : "Acceptable";

        return [
          {
            label: "Formula",
            expression: "Stiffness Ratio = H / B",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "Stiffness Ratio = " + H + " m / " + B + " m",
            value: null,
            unit: ""
          },
          {
            label: "Divide",
            expression: H + " / " + B + " = " + fmt(ratio, 4),
            value: ratio,
            unit: ""
          },
          {
            label: "Verdict rule",
            expression: fmt(finalValue, 2) + (ratio < 3 ? " < 3 → " : " ≥ 3 → ") + verdict,
            value: null,
            unit: ""
          },
          {
            label: "Final answer (Stiffness ratio)",
            expression: fmt(finalValue, 2) + " — " + verdict,
            value: finalValue,
            unit: " — " + verdict
          }
        ];
      },
      example: {
        inputs: {
          H: 10,
          B: 3.06
        },
        expectedAnswer: 3.27
      }
    },
    {
      id: "penetration-rate",
      name: "Penetration Rate",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "length",
          label: "Hole length",
          unit: "m",
          min: 0.01,
          max: 200
        },
        {
          key: "time",
          label: "Drilling time",
          unit: "min",
          min: 0.01,
          max: 1000
        }
      ],
      formula: "PR = hole length / drilling time (m/h = m/min × 60)",
      solve: function (inputs) {
        const length = Number(inputs.length);
        const time = Number(inputs.time);
        const prMin = length / time;
        const prHour = prMin * 60;
        const finalValue = roundTo(prHour, 2);

        return [
          {
            label: "Formula",
            expression: "PR = hole length / drilling time; PR (m/h) = PR (m/min) × 60",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "PR = " + length + " m / " + time + " min",
            value: null,
            unit: ""
          },
          {
            label: "Penetration rate (m/min)",
            expression: length + " m / " + time + " min = " + fmt(prMin, 2) + " m/min",
            value: roundTo(prMin, 2),
            unit: " m/min"
          },
          {
            label: "Convert to m/h (× 60)",
            expression: fmt(prMin, 2) + " m/min × 60 = " + fmt(prHour, 2) + " m/h",
            value: prHour,
            unit: " m/h"
          },
          {
            label: "Final answer (" + fmt(prMin, 2) + " m/min; in m/h)",
            expression: "PR = " + fmt(prMin, 2) + " m/min = " + fmt(finalValue, 2) + " m/h",
            value: finalValue,
            unit: " m/h"
          }
        ];
      },
      example: {
        inputs: {
          length: 11,
          time: 4.4
        },
        expectedAnswer: 150
      }
    },
    {
      id: "hole-cycle-time",
      name: "Hole Cycle Time",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "L",
          label: "Hole length L",
          unit: "m",
          min: 0.01,
          max: 200
        },
        {
          key: "PR",
          label: "Penetration rate PR",
          unit: "m/min",
          min: 0.01,
          max: 50
        },
        {
          key: "nonDrillTime",
          label: "Non-drilling time (positioning, rod changes, collaring)",
          unit: "min",
          min: 0.01,
          max: 500
        }
      ],
      formula: "drilling time = L / PR; cycle time = drilling time + non-drilling time",
      solve: function (inputs) {
        const L = Number(inputs.L);
        const PR = Number(inputs.PR);
        const nonDrillTime = Number(inputs.nonDrillTime);
        const drillTime = L / PR;
        const cycleTime = drillTime + nonDrillTime;
        const finalValue = roundTo(cycleTime, 2);

        return [
          {
            label: "Formula",
            expression: "drilling time = L / PR; cycle = drilling time + non-drilling time",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "drilling time = " + L + " m / " + PR + " m/min; cycle = drilling time + " + nonDrillTime + " min",
            value: null,
            unit: ""
          },
          {
            label: "Drilling time",
            expression: L + " / " + PR + " = " + fmt(drillTime, 4) + " min (" + fmt(drillTime, 2) + " min)",
            value: roundTo(drillTime, 2),
            unit: " min"
          },
          {
            label: "Add non-drilling time",
            expression: fmt(drillTime, 4) + " min + " + nonDrillTime + " min = " + fmt(cycleTime, 4) + " min",
            value: cycleTime,
            unit: " min"
          },
          {
            label: "Final answer (Drilling: " + fmt(drillTime, 2) + " min; Cycle time)",
            expression: "cycle time = " + fmt(finalValue, 2) + " min",
            value: finalValue,
            unit: " min"
          }
        ];
      },
      example: {
        inputs: {
          L: 11,
          PR: 1.5,
          nonDrillTime: 3
        },
        expectedAnswer: 10.33
      }
    },
    {
      id: "drill-productivity-shift",
      name: "Drill Productivity per Shift",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "cycle",
          label: "Hole cycle time",
          unit: "min",
          min: 0.01,
          max: 500
        },
        {
          key: "shiftHours",
          label: "Shift duration",
          unit: "h",
          min: 0.01,
          max: 24
        },
        {
          key: "availability",
          label: "Availability",
          unit: "%",
          min: 0.01,
          max: 100
        },
        {
          key: "utilisation",
          label: "Utilisation",
          unit: "%",
          min: 0.01,
          max: 100
        },
        {
          key: "L",
          label: "Hole length L",
          unit: "m",
          min: 0.01,
          max: 200
        }
      ],
      formula: "effective min = shift h × 60 × A × U; holes = effective min / cycle; metres = holes × L",
      solve: function (inputs) {
        const cycle = Number(inputs.cycle);
        const shiftHours = Number(inputs.shiftHours);
        const availability = Number(inputs.availability);
        const utilisation = Number(inputs.utilisation);
        const L = Number(inputs.L);

        const availFrac = availability / 100;
        const utilFrac = utilisation / 100;
        const effectiveMin = shiftHours * 60 * availFrac * utilFrac;
        const holes = effectiveMin / cycle;
        const metres = holes * L;
        const finalValue = roundTo(metres, 2);

        return [
          {
            label: "Formula",
            expression: "effective min = shift h × 60 × (A/100) × (U/100); holes = effective min / cycle; metres = holes × L",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression:
              "effective min = " + shiftHours + " h × 60 × (" + availability + "/100) × (" + utilisation + "/100); " +
              "cycle = " + cycle + " min; L = " + L + " m",
            value: null,
            unit: ""
          },
          {
            label: "Effective minutes per shift",
            expression:
              shiftHours + " × 60 × " + fmt(availFrac, 2) + " × " + fmt(utilFrac, 2) + " = " + fmt(effectiveMin, 2) + " min",
            value: effectiveMin,
            unit: " min"
          },
          {
            label: "Holes per shift",
            expression: fmt(effectiveMin, 2) + " min / " + cycle + " min = " + fmt(holes, 4) + " holes (" + fmt(holes, 2) + " holes)",
            value: roundTo(holes, 2),
            unit: " holes"
          },
          {
            label: "Metres per shift",
            expression: fmt(holes, 4) + " holes × " + L + " m = " + fmt(metres, 4) + " m",
            value: metres,
            unit: " m"
          },
          {
            label: "Final answer (" + fmt(effectiveMin, 2) + " eff min, " + fmt(holes, 2) + " holes; Metres)",
            expression: "metres = " + fmt(finalValue, 2) + " m",
            value: finalValue,
            unit: " m"
          }
        ];
      },
      example: {
        inputs: {
          cycle: 10.3333,
          shiftHours: 8,
          availability: 85,
          utilisation: 75,
          L: 11
        },
        expectedAnswer: 325.74
      }
    },
    {
      id: "drills-required",
      name: "Drills Required",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "totalMetres",
          label: "Total metres required",
          unit: "m",
          min: 0.01,
          max: 100000
        },
        {
          key: "metresPerDrill",
          label: "Metres per drill per shift",
          unit: "m",
          min: 0.01,
          max: 10000
        }
      ],
      formula: "drills = ceil(total metres / metres per drill per shift)",
      solve: function (inputs) {
        const totalMetres = Number(inputs.totalMetres);
        const metresPerDrill = Number(inputs.metresPerDrill);
        const raw = totalMetres / metresPerDrill;
        const roundedUp = Math.ceil(raw);

        return [
          {
            label: "Formula",
            expression: "drills = total metres / metres per drill per shift (rounded up)",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "drills = " + totalMetres + " m / " + metresPerDrill + " m",
            value: null,
            unit: ""
          },
          {
            label: "Raw value",
            expression: totalMetres + " / " + metresPerDrill + " = " + fmt(raw, 4) + " (" + fmt(raw, 2) + " raw)",
            value: roundTo(raw, 2),
            unit: " drills"
          },
          {
            label: "Round up",
            expression: "ceil(" + fmt(raw, 2) + ") = " + roundedUp + " drills",
            value: roundedUp,
            unit: " drills"
          },
          {
            label: "Final answer (Raw: " + fmt(raw, 2) + "; Drills required)",
            expression: roundedUp + " drills",
            value: roundedUp,
            unit: " drills"
          }
        ];
      },
      example: {
        inputs: {
          totalMetres: 1320,
          metresPerDrill: 325.74
        },
        expectedAnswer: 5
      }
    },
    {
      id: "specific-drilling",
      name: "Specific Drilling",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "L",
          label: "Hole length",
          unit: "m",
          min: 0.01,
          max: 200
        },
        {
          key: "volume",
          label: "Volume per hole",
          unit: "m³",
          min: 0.01,
          max: 10000
        },
        {
          key: "tonnes",
          label: "Tonnes per hole",
          unit: "t",
          min: 0.01,
          max: 50000
        }
      ],
      formula: "SD (m/m³) = hole length / volume per hole; SD (m/t) = hole length / tonnes per hole",
      solve: function (inputs) {
        const L = Number(inputs.L);
        const volume = Number(inputs.volume);
        const tonnes = Number(inputs.tonnes);
        const sdVol = L / volume;
        const sdMass = L / tonnes;
        const finalValue = roundTo(sdMass, 3);

        return [
          {
            label: "Formula",
            expression: "m/m³ = hole length / volume per hole; m/t = hole length / tonnes per hole",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "m/m³ = " + L + " m / " + volume + " m³; m/t = " + L + " m / " + tonnes + " t",
            value: null,
            unit: ""
          },
          {
            label: "Specific drilling by volume (3 decimals)",
            expression: L + " m / " + volume + " m³ = " + fmt(sdVol, 4) + " → " + fmt(sdVol, 3) + " m/m³",
            value: roundTo(sdVol, 3),
            unit: " m/m³"
          },
          {
            label: "Specific drilling by mass (3 decimals)",
            expression: L + " m / " + tonnes + " t = " + fmt(sdMass, 4) + " → " + fmt(sdMass, 3) + " m/t",
            value: finalValue,
            unit: " m/t"
          },
          {
            label: "Final answer (" + fmt(sdVol, 3) + " m/m³; " + fmt(finalValue, 3) + " m/t)",
            expression: fmt(sdVol, 3) + " m/m³, " + fmt(finalValue, 3) + " m/t",
            value: finalValue,
            unit: " m/t"
          }
        ];
      },
      example: {
        inputs: {
          L: 11,
          volume: 105,
          tonnes: 283.5
        },
        expectedAnswer: 0.039
      }
    },
    {
      id: "inclined-hole-length",
      name: "Inclined Hole Length",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "H",
          label: "Bench height H",
          unit: "m",
          min: 0.01,
          max: 200
        },
        {
          key: "alpha",
          label: "Inclination angle α (from vertical)",
          unit: "°",
          min: 0,
          max: 45
        },
        {
          key: "J",
          label: "Subdrilling J",
          unit: "m",
          min: 0.01,
          max: 50
        }
      ],
      formula: "L = H / cos(α) + J",
      solve: function (inputs) {
        const H = Number(inputs.H);
        const alpha = Number(inputs.alpha);
        const J = Number(inputs.J);
        const cosAlpha = Math.cos(alpha * DEG_TO_RAD);
        const inclinedBench = H / cosAlpha;
        const L = inclinedBench + J;
        const finalValue = roundTo(L, 2);

        return [
          {
            label: "Formula",
            expression: "L = H / cos(α) + J",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "L = " + H + " m / cos(" + alpha + "°) + " + J + " m",
            value: null,
            unit: ""
          },
          {
            label: "Evaluate cos(α)",
            expression: "cos(" + alpha + "°) = " + fmt(cosAlpha, 6),
            value: cosAlpha,
            unit: ""
          },
          {
            label: "Divide H / cos(α)",
            expression: H + " m / " + fmt(cosAlpha, 6) + " = " + fmt(inclinedBench, 4) + " m",
            value: inclinedBench,
            unit: " m"
          },
          {
            label: "Add subdrilling J",
            expression: fmt(inclinedBench, 4) + " m + " + J + " m = " + fmt(L, 4) + " m",
            value: L,
            unit: " m"
          },
          {
            label: "Final answer (Inclined hole length)",
            expression: "L = " + fmt(finalValue, 2) + " m",
            value: finalValue,
            unit: " m"
          }
        ];
      },
      example: {
        inputs: {
          H: 10,
          alpha: 15,
          J: 0.92
        },
        expectedAnswer: 11.27
      }
    },
    {
      id: "bit-cost-per-metre",
      name: "Bit Cost per Metre",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "bitPrice",
          label: "Bit price",
          unit: "currency",
          min: 0.01,
          max: 100000
        },
        {
          key: "bitLife",
          label: "Bit life",
          unit: "m",
          min: 0.01,
          max: 100000
        }
      ],
      formula: "bit cost per metre = bit price / bit life",
      solve: function (inputs) {
        const bitPrice = Number(inputs.bitPrice);
        const bitLife = Number(inputs.bitLife);
        const costPerM = bitPrice / bitLife;
        const finalValue = roundTo(costPerM, 2);

        return [
          {
            label: "Formula",
            expression: "bit cost per metre = bit price / bit life",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression: "bit cost per metre = " + bitPrice + " / " + bitLife + " m",
            value: null,
            unit: ""
          },
          {
            label: "Divide",
            expression: bitPrice + " / " + bitLife + " = " + fmt(costPerM, 4) + " per m",
            value: costPerM,
            unit: " per m"
          },
          {
            label: "Final answer (Bit cost per metre)",
            expression: fmt(finalValue, 2) + " per m",
            value: finalValue,
            unit: " per m"
          }
        ];
      },
      example: {
        inputs: {
          bitPrice: 1200,
          bitLife: 1500
        },
        expectedAnswer: 0.80
      }
    },
    {
      id: "drilling-cost",
      name: "Drilling Cost",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "hourlyCost",
          label: "Hourly owning and operating cost",
          unit: "per h",
          min: 0.01,
          max: 10000
        },
        {
          key: "effectiveMph",
          label: "Effective metres per hour",
          unit: "m/h",
          min: 0.01,
          max: 500
        },
        {
          key: "bitCostPerM",
          label: "Bit cost per metre",
          unit: "per m",
          min: 0.01,
          max: 1000
        },
        {
          key: "specificDrilling",
          label: "Specific drilling",
          unit: "m/t",
          min: 0.0001,
          max: 10
        }
      ],
      formula: "cost/m = (hourly cost / effective m/h) + bit cost/m; cost/t = cost/m × specific drilling",
      solve: function (inputs) {
        const hourlyCost = Number(inputs.hourlyCost);
        const effectiveMph = Number(inputs.effectiveMph);
        const bitCostPerM = Number(inputs.bitCostPerM);
        const specificDrilling = Number(inputs.specificDrilling);

        const rigCostPerM = hourlyCost / effectiveMph;
        const totalCostPerM = rigCostPerM + bitCostPerM;
        const costPerT = totalCostPerM * specificDrilling;
        const finalValue = roundTo(costPerT, 2);

        return [
          {
            label: "Formula",
            expression: "cost/m = (hourly cost / effective m/h) + bit cost/m; cost/t = cost/m × specific drilling (m/t)",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression:
              "cost/m = (" + hourlyCost + " / " + effectiveMph + " m/h) + " + fmt(bitCostPerM, 2) +
              " per m; cost/t = cost/m × " + specificDrilling + " m/t",
            value: null,
            unit: ""
          },
          {
            label: "Owning & operating cost per metre",
            expression: hourlyCost + " / " + effectiveMph + " = " + fmt(rigCostPerM, 4) + " per m",
            value: rigCostPerM,
            unit: " per m"
          },
          {
            label: "Total drilling cost per metre",
            expression: fmt(rigCostPerM, 4) + " + " + fmt(bitCostPerM, 2) + " = " + fmt(totalCostPerM, 2) + " per m",
            value: roundTo(totalCostPerM, 2),
            unit: " per m"
          },
          {
            label: "Drilling cost per tonne",
            expression: fmt(totalCostPerM, 2) + " per m × " + specificDrilling + " m/t = " + fmt(costPerT, 4) + " per t",
            value: costPerT,
            unit: " per t"
          },
          {
            label: "Final answer (" + fmt(totalCostPerM, 2) + " per m; Cost per tonne)",
            expression: fmt(finalValue, 2) + " per t",
            value: finalValue,
            unit: " per t"
          }
        ];
      },
      example: {
        inputs: {
          hourlyCost: 90,
          effectiveMph: 20,
          bitCostPerM: 0.80,
          specificDrilling: 0.0388
        },
        expectedAnswer: 0.21
      }
    },
    {
      id: "volume-tonnes-per-hole",
      name: "Volume and Tonnes per Hole",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "B",
          label: "Burden B",
          unit: "m",
          min: 0.01,
          max: 100
        },
        {
          key: "S",
          label: "Spacing S",
          unit: "m",
          min: 0.01,
          max: 100
        },
        {
          key: "H",
          label: "Bench height H",
          unit: "m",
          min: 0.01,
          max: 200
        },
        {
          key: "density",
          label: "Rock density",
          unit: "t/m³",
          min: 0.01,
          max: 20
        }
      ],
      formula: "V = B × S × H; tonnes = V × rock density",
      solve: function (inputs) {
        const B = Number(inputs.B);
        const S = Number(inputs.S);
        const H = Number(inputs.H);
        const density = Number(inputs.density);

        const volume = B * S * H;
        const tonnes = volume * density;
        const finalValue = roundTo(tonnes, 2);

        return [
          {
            label: "Formula",
            expression: "V = B × S × H; tonnes = V × rock density",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression:
              "V = " + B + " m × " + S + " m × " + H + " m; tonnes = V × " + density + " t/m³",
            value: null,
            unit: ""
          },
          {
            label: "Volume per hole",
            expression: B + " × " + S + " × " + H + " = " + fmt(volume, 2) + " m³",
            value: volume,
            unit: " m³"
          },
          {
            label: "Tonnes per hole",
            expression: fmt(volume, 2) + " m³ × " + density + " t/m³ = " + fmt(tonnes, 2) + " t",
            value: tonnes,
            unit: " t"
          },
          {
            label: "Final answer (" + fmt(volume, 2) + " m³; Tonnes per hole)",
            expression: fmt(volume, 2) + " m³, " + fmt(finalValue, 2) + " t",
            value: finalValue,
            unit: " t"
          }
        ];
      },
      example: {
        inputs: {
          B: 3,
          S: 3.5,
          H: 10,
          density: 2.7
        },
        expectedAnswer: 283.5
      }
    },
    {
      id: "charge-mass-per-hole",
      name: "Charge Mass per Hole",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "d",
          label: "Hole diameter d",
          unit: "mm",
          min: 0.01,
          max: 1000
        },
        {
          key: "density",
          label: "Explosive density",
          unit: "kg/m³",
          min: 0.01,
          max: 5000
        },
        {
          key: "depth",
          label: "Hole depth",
          unit: "m",
          min: 0.01,
          max: 200
        },
        {
          key: "stemming",
          label: "Stemming",
          unit: "m",
          min: 0.01,
          max: 200
        }
      ],
      formula: "loading density = (π/4) × d² × ρe (d in m); charge length = depth − stemming; charge = loading density × charge length",
      solve: function (inputs) {
        const dMm = Number(inputs.d);
        const density = Number(inputs.density);
        const depth = Number(inputs.depth);
        const stemming = Number(inputs.stemming);

        if (stemming >= depth) {
          throw new Error(
            "Stemming (" + stemming + " m) must be less than hole depth (" + depth + " m)."
          );
        }

        const dM = dMm / 1000;
        const loadingDensity = (Math.PI / 4) * dM * dM * density;
        const chargeLength = depth - stemming;
        const chargeMass = loadingDensity * chargeLength;
        const finalValue = roundTo(chargeMass, 2);

        return [
          {
            label: "Formula",
            expression:
              "loading density (kg/m) = (π/4) × d² × explosive density (d in m); " +
              "charge length = hole depth − stemming; charge = loading density × charge length",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression:
              "d = " + dMm + " mm = " + fmt(dM, 3) + " m; density = " + density + " kg/m³; " +
              "depth = " + depth + " m; stemming = " + stemming + " m",
            value: null,
            unit: ""
          },
          {
            label: "Loading density",
            expression:
              "(π/4) × (" + fmt(dM, 3) + " m)² × " + density + " kg/m³ = " + fmt(loadingDensity, 2) + " kg/m",
            value: loadingDensity,
            unit: " kg/m"
          },
          {
            label: "Charge length",
            expression: depth + " m − " + stemming + " m = " + fmt(chargeLength, 2) + " m",
            value: chargeLength,
            unit: " m"
          },
          {
            label: "Charge mass",
            expression:
              fmt(loadingDensity, 4) + " kg/m × " + fmt(chargeLength, 2) + " m = " + fmt(chargeMass, 4) + " kg",
            value: chargeMass,
            unit: " kg"
          },
          {
            label: "Final answer (" + fmt(loadingDensity, 2) + " kg/m, " + fmt(chargeLength, 2) + " m charge length; Charge mass)",
            expression: fmt(finalValue, 2) + " kg",
            value: finalValue,
            unit: " kg"
          }
        ];
      },
      example: {
        inputs: {
          d: 102,
          density: 850,
          depth: 11,
          stemming: 2.5
        },
        expectedAnswer: 59.04
      }
    },
    {
      id: "powder-factor",
      name: "Powder Factor",
      year: "Year 3",
      course: "MI310 Surface Mining",
      inputs: [
        {
          key: "charge",
          label: "Charge mass per hole",
          unit: "kg",
          min: 0.01,
          max: 100000
        },
        {
          key: "volume",
          label: "Volume per hole",
          unit: "m³",
          min: 0.01,
          max: 100000
        },
        {
          key: "tonnes",
          label: "Tonnes per hole",
          unit: "t",
          min: 0.01,
          max: 500000
        }
      ],
      formula: "PF (kg/m³) = charge / volume; PF (kg/t) = charge / tonnes",
      solve: function (inputs) {
        const charge = Number(inputs.charge);
        const volume = Number(inputs.volume);
        const tonnes = Number(inputs.tonnes);

        const pfVol = charge / volume;
        const pfMass = charge / tonnes;
        const finalValue = roundTo(pfMass, 2);

        return [
          {
            label: "Formula",
            expression: "PF (kg/m³) = charge / volume; PF (kg/t) = charge / tonnes",
            value: null,
            unit: ""
          },
          {
            label: "Substitution",
            expression:
              "PF (kg/m³) = " + charge + " kg / " + volume + " m³; " +
              "PF (kg/t) = " + charge + " kg / " + tonnes + " t",
            value: null,
            unit: ""
          },
          {
            label: "Powder factor by volume",
            expression: charge + " kg / " + volume + " m³ = " + fmt(pfVol, 4) + " kg/m³ (" + fmt(pfVol, 2) + " kg/m³)",
            value: pfVol,
            unit: " kg/m³"
          },
          {
            label: "Powder factor by mass",
            expression: charge + " kg / " + tonnes + " t = " + fmt(pfMass, 4) + " kg/t (" + fmt(pfMass, 2) + " kg/t)",
            value: pfMass,
            unit: " kg/t"
          },
          {
            label: "Final answer (" + fmt(pfVol, 2) + " kg/m³; Powder factor by mass)",
            expression: fmt(pfVol, 2) + " kg/m³, " + fmt(finalValue, 2) + " kg/t",
            value: finalValue,
            unit: " kg/t"
          }
        ];
      },
      example: {
        inputs: {
          charge: 59.04,
          volume: 105,
          tonnes: 283.5
        },
        expectedAnswer: 0.21
      }
    }
  ];
})();
