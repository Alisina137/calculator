import { normalizeDigits } from "@/utils/numerals";

export function parseToolNumber(value: string): number | null {
  const normalized = normalizeDigits(value)
    .replace(/[٬،,\s]/g, "")
    .replace(/٫/g, ".")
    .trim();

  if (!normalized || !/^-?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatToolNumber(value: number, maximumFractionDigits = 8): string {
  if (!Number.isFinite(value)) return "";
  const cleaned = Math.abs(value) < 1e-12 ? 0 : value;
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
    useGrouping: true
  }).format(cleaned);
}

export function percentOf(percent: number, base: number): number {
  return (percent / 100) * base;
}

export function percentageOf(part: number, total: number): number | null {
  const result = total === 0 ? NaN : (part / total) * 100;
  return Number.isFinite(result) ? result : null;
}

export function percentageChange(original: number, next: number): {
  amount: number;
  percent: number;
} | null {
  if (original === 0) return null;
  const amount = next - original;
  const percent = (amount / original) * 100;
  return Number.isFinite(amount)&&Number.isFinite(percent)?{amount,percent}:null;
}


export type DiscountCalculation = {
  savedEach: number;
  finalEach: number;
  total: number;
  totalSaved: number;
};

export function calculateDiscount(
  price: number,
  percent: number,
  quantity = 1
): DiscountCalculation {
  const savedEach = price * (percent / 100);
  const finalEach = price - savedEach;

  return {
    savedEach,
    finalEach,
    total: finalEach * quantity,
    totalSaved: savedEach * quantity
  };
}
