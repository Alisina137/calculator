import assert from "node:assert/strict";
import test from "node:test";
import {
  appendDecimal,
  appendDigit,
  appendFunction,
  appendOperator,
  appendParenthesis,
  appendPercent,
  backspaceExpression,
  buildRepeatedExpression,
  extractRepeatOperation,
  toggleSign
} from "../src/calculation/calculatorInput";

test("smart operator replacement and unary minus", () => {
  assert.equal(appendOperator("12+", "×"), "12×");
  assert.equal(appendOperator("12×", "−"), "12×−");
  assert.equal(appendOperator("12×−", "+"), "12+");
  assert.equal(appendOperator("", "+"), "");
  assert.equal(appendOperator("", "−"), "−");
});

test("decimal entry stays valid", () => {
  assert.equal(appendDecimal(""), "0.");
  assert.equal(appendDecimal("12"), "12.");
  assert.equal(appendDecimal("12.3"), "12.3");
  assert.equal(appendDecimal("5+"), "5+0.");
});

test("implicit multiplication is inserted by input helpers", () => {
  assert.equal(appendDigit("π", "2"), "π×2");
  assert.equal(appendParenthesis("2", "("), "2×(");
  assert.equal(appendFunction("2", "sin"), "2×sin(");
});

test("sign, percent and smart backspace", () => {
  assert.equal(toggleSign("12"), "−12");
  assert.equal(toggleSign("−12"), "12");
  assert.equal(toggleSign("5+12"), "5+−12");
  assert.equal(appendPercent("200"), "200%");
  assert.equal(backspaceExpression("sin("), "");
  assert.equal(backspaceExpression("123"), "12");
});

test("repeat equals captures the last applicable operation", () => {
  const repeat = extractRepeatOperation("2+3×4");
  assert.deepEqual(repeat, { operator: "×", operand: "4" });
  assert.equal(buildRepeatedExpression("14", repeat!), "14×4");

  const grouped = extractRepeatOperation("10+(2×3)");
  assert.deepEqual(grouped, { operator: "+", operand: "(2×3)" });
});
