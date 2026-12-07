import assert from "node:assert/strict";
import test from "node:test";
// Keep the package.json test entry point stable for Expo runtime fingerprints.
// Register calculator input regressions from this entry point, rather than changing npm scripts.
import "./calculatorInput.test";
import "./history.test";
import "./preferences.test";
import "./toolsWorkspace.test";
import "./financialMath.test";
import "./currencyRates.test";
import "./accessibility.test";
import "./releaseRegression.test";
import { evaluateExpression } from "../src/calculation/calculatorEngine";

function expectValue(expression: string, expected: number, angle: "DEG" | "RAD" = "DEG") {
  const result = evaluateExpression(expression, angle);
  assert.equal(result.ok, true, `Expected ${expression} to evaluate successfully`);
  if (!result.ok) return;
  assert.ok(Math.abs(result.value - expected) < 1e-10, `${expression}: ${result.value} !== ${expected}`);
}

test("basic arithmetic and precedence", () => {
  expectValue("2+3", 5);
  expectValue("10−4", 6);
  expectValue("6×7", 42);
  expectValue("20÷5", 4);
  expectValue("2+3×4", 14);
  expectValue("(2+3)×4", 20);
});

test("decimal, negative, percentage and powers", () => {
  expectValue("0.1+0.2", 0.3);
  expectValue("−5+2", -3);
  expectValue("200+10%", 220);
  expectValue("2^10", 1024);
});

test("implicit multiplication", () => {
  expectValue("2π", 2 * Math.PI);
  expectValue("2(3+4)", 14);
  expectValue("(2+1)(4+1)", 15);
  expectValue("2sin(30)", 1);
});

test("scientific functions", () => {
  expectValue("sin(30)", 0.5);
  expectValue("cos(60)", 0.5);
  expectValue("sqrt(81)", 9);
  expectValue("log(1000)", 3);
  expectValue("5!", 120);
});

test("advanced Phase 8 scientific functions", () => {
  expectValue("asin(0.5)", 30);
  expectValue("acos(0.5)", 60);
  expectValue("atan(1)", 45);
  expectValue("asin(0.5)", Math.asin(0.5), "RAD");
  expectValue("sinh(0)", 0);
  expectValue("cosh(0)", 1);
  expectValue("tanh(0)", 0);
  expectValue("exp(1)", Math.E);
  expectValue("pow10(3)", 1000);
  expectValue("abs(−12.5)", 12.5);
  expectValue("floor(2.9)", 2);
  expectValue("ceil(2.1)", 3);
  expectValue("17mod5", 2);
  expectValue("(27)^(1/3)", 3);
});

test("random function returns a safe unit interval value", () => {
  const result = evaluateExpression("rand()");
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.ok(result.value >= 0 && result.value < 1);
});

test("advanced scientific domain errors stay safe", () => {
  const tangent = evaluateExpression("tan(90)");
  assert.equal(tangent.ok, false);
  if (!tangent.ok) assert.equal(tangent.code, "MATH_DOMAIN");

  const inverse = evaluateExpression("asin(2)");
  assert.equal(inverse.ok, false);
  if (!inverse.ok) assert.equal(inverse.code, "MATH_DOMAIN");

  const fractionalPower = evaluateExpression("(−1)^0.5");
  assert.equal(fractionalPower.ok, false);
  if (!fractionalPower.ok) assert.equal(fractionalPower.code, "MATH_DOMAIN");
});

test("Persian digits and separators evaluate identically", () => {
  expectValue("۱۲۳+۷", 130);
  expectValue("۱٫۵×۲", 3);
});

test("invalid calculations return safe errors", () => {
  const divide = evaluateExpression("1÷0");
  assert.equal(divide.ok, false);
  if (!divide.ok) assert.equal(divide.code, "DIVIDE_BY_ZERO");

  const malformed = evaluateExpression("2+");
  assert.equal(malformed.ok, false);

  const unmatched = evaluateExpression("(2+3");
  assert.equal(unmatched.ok, false);
  if (!unmatched.ok) assert.equal(unmatched.code, "UNMATCHED_PARENTHESIS");
});
