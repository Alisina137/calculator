import { formatCalculationNumber } from "../calculation/calculatorEngine";

export type CalculatorPreferences = {
  precision: number;
  decimalMode: "auto" | "fixed";
  grouping: boolean;
  notation: "auto" | "scientific" | "plain";
  defaultMode: "remember" | "basic" | "scientific";
  defaultAngle: "remember" | "DEG" | "RAD";
  defaultCalendar: "auto" | "gregorian" | "jalali";
  hapticStrength: "light" | "normal" | "strong";
};
export const calculatorDefaults: CalculatorPreferences = {
  precision: 14, decimalMode: "auto", grouping: false, notation: "auto",
  defaultMode: "remember", defaultAngle: "remember", defaultCalendar: "auto", hapticStrength: "normal"
};

export function normalizeCalculatorPreferences(value: unknown): CalculatorPreferences {
  const p = (value && typeof value === "object" ? value : {}) as Partial<CalculatorPreferences>;
  return {
    precision: typeof p.precision === "number" && Number.isInteger(p.precision) && p.precision >= 0 && p.precision <= 14 ? p.precision : calculatorDefaults.precision,
    decimalMode: p.decimalMode === "fixed" ? "fixed" : "auto",
    grouping: p.grouping === true,
    notation: p.notation === "scientific" || p.notation === "plain" ? p.notation : "auto",
    defaultMode: p.defaultMode === "basic" || p.defaultMode === "scientific" ? p.defaultMode : "remember",
    defaultAngle: p.defaultAngle === "DEG" || p.defaultAngle === "RAD" ? p.defaultAngle : "remember",
    defaultCalendar: p.defaultCalendar === "gregorian" || p.defaultCalendar === "jalali" ? p.defaultCalendar : "auto",
    hapticStrength: p.hapticStrength === "light" || p.hapticStrength === "strong" ? p.hapticStrength : "normal"
  };
}

function expandExponent(value: string): string {
  const m = /^(-?)(\d+)(?:\.(\d+))?e([+-]?\d+)$/i.exec(value);
  if (!m) return value;
  const [, sign, whole, fraction = "", exp] = m;
  const digits = whole + fraction;
  const point = whole.length + Number(exp);
  if (point <= 0) return sign + "0." + "0".repeat(-point) + digits;
  if (point >= digits.length) return sign + digits + "0".repeat(point - digits.length);
  return sign + digits.slice(0, point) + "." + digits.slice(point);
}

// Display only: never feed rounded or grouped output back into the parser or history storage.
export function formatPreferredResult(canonical: string, p: CalculatorPreferences): string {
  if (!canonical.trim()) return canonical;
  const value = Number(canonical);
  if (!Number.isFinite(value)) return canonical;
  const n = Object.is(value, -0) ? 0 : value;
  const base = formatCalculationNumber(n);
  let output: string;
  if (p.notation === "scientific" || (p.notation === "auto" && /e/i.test(base))) {
    output = p.notation === "auto" && p.decimalMode === "auto" && p.precision === 14 ? base : n.toExponential(p.precision);
    if (p.decimalMode === "auto") output = output.replace(/\.0+e/, "e").replace(/(\.\d*?)0+e/, "$1e");
  } else if (p.decimalMode === "fixed") {
    output = n.toFixed(p.precision);
  } else {
    output = p.precision === 14 ? base : Number(n.toFixed(p.precision)).toString();
  }
  if (p.notation === "plain") output = expandExponent(output);
  if (/^-0(?:\.0+)?$/.test(output)) output = output.slice(1);
  if (p.grouping && !/e/i.test(output)) {
    const [integer, fraction] = output.split(".");
    const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    output = fraction === undefined ? grouped : grouped + "." + fraction;
  }
  return output;
}

export function hapticDuration(duration: number, strength: CalculatorPreferences["hapticStrength"]): number {
  return Math.max(1, Math.round(duration * (strength === "light" ? 0.5 : strength === "strong" ? 2 : 1)));
}
