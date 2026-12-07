import assert from "node:assert/strict";
import test from "node:test";
import { calculatorDefaults, formatPreferredResult, normalizeCalculatorPreferences, hapticDuration } from "../src/preferences/calculatorPreferences";
test("settings migration validates corrupt or old values", () => {
  assert.deepEqual(normalizeCalculatorPreferences(null), calculatorDefaults);
  assert.deepEqual(normalizeCalculatorPreferences({precision:99,defaultMode:"wrong",grouping:"true"}), calculatorDefaults);
  assert.equal(normalizeCalculatorPreferences({precision:0, defaultAngle:"RAD"}).precision,0);
});
test("number format preserves automatic default and formats fixed decimals", () => {
  assert.equal(formatPreferredResult("0.33333333333333",calculatorDefaults),"0.33333333333333");
  assert.equal(formatPreferredResult("12.5",{...calculatorDefaults,decimalMode:"fixed",precision:2}),"12.50");
  assert.equal(formatPreferredResult("-0.0001",{...calculatorDefaults,decimalMode:"fixed",precision:2}),"0.00");
});
test("grouping applies only to integer digits and not to exponents", () => {
  assert.equal(formatPreferredResult("1234567.123456",{...calculatorDefaults,grouping:true}),"1,234,567.123456");
  assert.equal(formatPreferredResult("12345",{...calculatorDefaults,notation:"scientific",precision:2,grouping:true}),"1.23e+4");
});
test("plain notation expands exponent and haptics use bounded duration", () => {
  assert.equal(formatPreferredResult("1e-10",{...calculatorDefaults,notation:"plain"}),"0.0000000001");
  assert.equal(formatPreferredResult("1e+21",{...calculatorDefaults,notation:"plain"}),"1000000000000000000000");
  assert.equal(hapticDuration(8,"light"),4);
  assert.equal(hapticDuration(8,"strong"),16);
});
