import { normalizeDigits } from "@/utils/numerals";
import type { AngleUnit, CalculationErrorCode, CalculationResult } from "./types";

type Operator = "+" | "-" | "*" | "/" | "^" | "mod";
type FunctionName =
  | "sin"
  | "cos"
  | "tan"
  | "asin"
  | "acos"
  | "atan"
  | "sinh"
  | "cosh"
  | "tanh"
  | "log"
  | "ln"
  | "sqrt"
  | "inv"
  | "exp"
  | "pow10"
  | "abs"
  | "floor"
  | "ceil"
  | "rand";

type Token =
  | { type: "number"; value: number }
  | { type: "operator"; value: Operator }
  | { type: "percent" }
  | { type: "factorial" }
  | { type: "lparen" }
  | { type: "rparen" }
  | { type: "function"; value: FunctionName }
  | { type: "constant"; value: "pi" | "e" };

class CalculatorParseError extends Error {
  constructor(public readonly code: CalculationErrorCode) {
    super(code);
  }
}

const isDigit = (character: string) => /[0-9]/.test(character);
const isLetter = (character: string) => /[a-z]/i.test(character);

function canonicalizeExpression(expression: string) {
  return normalizeDigits(expression)
    .replace(/[٬,\s]/g, "")
    .replace(/٫/g, ".")
    .replace(/×/g, "*")
    .replace(/X/g, "*")
    .replace(/(\d)x(?=\d)/g, "$1*")
    .replace(/÷/g, "/")
    .replace(/[−–—]/g, "-")
    .replace(/π/g, "pi")
    .replace(/√/g, "sqrt");
}

function tokenize(expression: string): Token[] {
  const input = canonicalizeExpression(expression);
  const tokens: Token[] = [];
  let index = 0;

  while (index < input.length) {
    const character = input[index];

    if (isDigit(character) || character === ".") {
      let raw = "";
      let decimalCount = 0;

      while (index < input.length && (isDigit(input[index]) || input[index] === ".")) {
        if (input[index] === ".") decimalCount += 1;
        raw += input[index];
        index += 1;
      }

      if (decimalCount > 1 || raw === ".") {
        throw new CalculatorParseError("INVALID_NUMBER");
      }

      // The formatter emits exponential notation; accept it on reuse, while
      // preserving the standalone Euler constant (e.g. 2e or e+1).
      const exponent = /^[eE][+-]?\d+/.exec(input.slice(index));
      if (exponent) {
        raw += exponent[0];
        index += exponent[0].length;
      }
      const value = Number(raw);
      if (!Number.isFinite(value)) {
        throw new CalculatorParseError("INVALID_NUMBER");
      }

      tokens.push({ type: "number", value });
      continue;
    }

    if (input.startsWith("mod", index)) {
      tokens.push({ type: "operator", value: "mod" });
      index += 3;
      continue;
    }

    if (isLetter(character)) {
      let identifier = "";
      while (
        index < input.length &&
        (isLetter(input[index]) || isDigit(input[index]))
      ) {
        identifier += input[index];
        index += 1;
      }

      if (identifier === "pi" || identifier === "e") {
        tokens.push({ type: "constant", value: identifier });
        continue;
      }

      if (identifier === "mod") {
        tokens.push({ type: "operator", value: "mod" });
        continue;
      }

      const functions: FunctionName[] = [
        "sin",
        "cos",
        "tan",
        "asin",
        "acos",
        "atan",
        "sinh",
        "cosh",
        "tanh",
        "log",
        "ln",
        "sqrt",
        "inv",
        "exp",
        "pow10",
        "abs",
        "floor",
        "ceil",
        "rand"
      ];

      if (functions.includes(identifier as FunctionName)) {
        tokens.push({ type: "function", value: identifier as FunctionName });
        continue;
      }

      throw new CalculatorParseError("INCOMPLETE_EXPRESSION");
    }

    if (character === "%") {
      tokens.push({ type: "percent" });
      index += 1;
      continue;
    }

    if (character === "!") {
      tokens.push({ type: "factorial" });
      index += 1;
      continue;
    }

    if (character === "(") {
      tokens.push({ type: "lparen" });
      index += 1;
      continue;
    }

    if (character === ")") {
      tokens.push({ type: "rparen" });
      index += 1;
      continue;
    }

    if (character === "+" || character === "-" || character === "*" || character === "/" || character === "^") {
      tokens.push({ type: "operator", value: character });
      index += 1;
      continue;
    }

    throw new CalculatorParseError("INCOMPLETE_EXPRESSION");
  }

  return tokens;
}

class Parser {
  private index = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly angleUnit: AngleUnit
  ) {}

  parse(): number {
    if (this.tokens.length === 0) {
      throw new CalculatorParseError("INCOMPLETE_EXPRESSION");
    }

    const result = this.parseAdditive();

    if (this.index !== this.tokens.length) {
      throw new CalculatorParseError("INCOMPLETE_EXPRESSION");
    }

    return result;
  }

  private parseAdditive(): number {
    let left = this.parseMultiplicative();

    while (this.matchOperator("+") || this.matchOperator("-")) {
      const operator = this.previousOperator();
      const rightStart = this.index;
      const right = this.parseMultiplicative();
      const rightEndsWithPercent =
        this.index > rightStart && this.tokens[this.index - 1]?.type === "percent";

      if (rightEndsWithPercent) {
        const delta = left * right;
        left = operator === "+" ? left + delta : left - delta;
      } else {
        left = operator === "+" ? left + right : left - right;
      }

      this.assertFinite(left);
    }

    return left;
  }

  private parseMultiplicative(): number {
    let left = this.parseUnary();

    while (true) {
      if (this.matchOperator("*") || this.matchOperator("/") || this.matchOperator("mod")) {
        const operator = this.previousOperator();
        const right = this.parseUnary();

        if ((operator === "/" || operator === "mod") && right === 0) {
          throw new CalculatorParseError("DIVIDE_BY_ZERO");
        }

        if (operator === "*") left *= right;
        else if (operator === "/") left /= right;
        else left %= right;

        this.assertFinite(left);
        continue;
      }

      if (this.canStartImplicitFactor()) {
        left *= this.parseUnary();
        this.assertFinite(left);
        continue;
      }

      break;
    }

    return left;
  }

  private parseUnary(): number {
    if (this.matchOperator("+")) return this.parseUnary();
    if (this.matchOperator("-")) return -this.parseUnary();
    return this.parsePower();
  }

  private parsePower(): number {
    let left = this.parsePostfix();

    if (this.matchOperator("^")) {
      const right = this.parseUnary();
      left = Math.pow(left, right);
      this.assertFinite(left);
    }

    return left;
  }

  private parsePostfix(): number {
    let value = this.parsePrimary();

    while (true) {
      const token = this.tokens[this.index];

      if (token?.type === "percent") {
        this.index += 1;
        value /= 100;
        continue;
      }

      if (token?.type === "factorial") {
        this.index += 1;
        value = this.factorial(value);
        continue;
      }

      break;
    }

    return value;
  }

  private parsePrimary(): number {
    const token = this.tokens[this.index];

    if (!token) {
      throw new CalculatorParseError("INCOMPLETE_EXPRESSION");
    }

    if (token.type === "number") {
      this.index += 1;
      return token.value;
    }

    if (token.type === "constant") {
      this.index += 1;
      return token.value === "pi" ? Math.PI : Math.E;
    }

    if (token.type === "lparen") {
      this.index += 1;
      const value = this.parseAdditive();
      this.consumeRightParen();
      return value;
    }

    if (token.type === "function") {
      this.index += 1;
      const functionName = token.value;

      if (this.tokens[this.index]?.type !== "lparen") {
        throw new CalculatorParseError("INCOMPLETE_EXPRESSION");
      }

      this.index += 1;

      if (functionName === "rand" && this.tokens[this.index]?.type === "rparen") {
        this.index += 1;
        return Math.random();
      }

      const argument = this.parseAdditive();
      this.consumeRightParen();
      return this.applyFunction(functionName, argument);
    }

    throw new CalculatorParseError("INCOMPLETE_EXPRESSION");
  }

  private consumeRightParen() {
    if (this.tokens[this.index]?.type !== "rparen") {
      throw new CalculatorParseError("INCOMPLETE_EXPRESSION");
    }
    this.index += 1;
  }

  private applyFunction(name: FunctionName, value: number) {
    let result: number;

    switch (name) {
      case "sin":
        result = Math.sin(this.toRadiansIfNeeded(value));
        break;
      case "cos":
        result = Math.cos(this.toRadiansIfNeeded(value));
        break;
      case "tan": {
        const radians = this.toRadiansIfNeeded(value);
        if (Math.abs(Math.cos(radians)) < 1e-12) {
          throw new CalculatorParseError("MATH_DOMAIN");
        }
        result = Math.tan(radians);
        break;
      }
      case "asin":
        if (value < -1 || value > 1) throw new CalculatorParseError("MATH_DOMAIN");
        result = this.fromRadiansIfNeeded(Math.asin(value));
        break;
      case "acos":
        if (value < -1 || value > 1) throw new CalculatorParseError("MATH_DOMAIN");
        result = this.fromRadiansIfNeeded(Math.acos(value));
        break;
      case "atan":
        result = this.fromRadiansIfNeeded(Math.atan(value));
        break;
      case "sinh":
        result = Math.sinh(value);
        break;
      case "cosh":
        result = Math.cosh(value);
        break;
      case "tanh":
        result = Math.tanh(value);
        break;
      case "log":
        if (value <= 0) throw new CalculatorParseError("MATH_DOMAIN");
        result = Math.log10(value);
        break;
      case "ln":
        if (value <= 0) throw new CalculatorParseError("MATH_DOMAIN");
        result = Math.log(value);
        break;
      case "sqrt":
        if (value < 0) throw new CalculatorParseError("MATH_DOMAIN");
        result = Math.sqrt(value);
        break;
      case "inv":
        if (value === 0) throw new CalculatorParseError("DIVIDE_BY_ZERO");
        result = 1 / value;
        break;
      case "exp":
        result = Math.exp(value);
        break;
      case "pow10":
        result = Math.pow(10, value);
        break;
      case "abs":
        result = Math.abs(value);
        break;
      case "floor":
        result = Math.floor(value);
        break;
      case "ceil":
        result = Math.ceil(value);
        break;
      case "rand":
        result = Math.random();
        break;
    }

    this.assertFinite(result);
    return result;
  }

  private factorial(value: number) {
    if (!Number.isInteger(value) || value < 0) {
      throw new CalculatorParseError("MATH_DOMAIN");
    }

    if (value > 170) {
      throw new CalculatorParseError("OVERFLOW");
    }

    let result = 1;
    for (let current = 2; current <= value; current += 1) {
      result *= current;
    }
    return result;
  }

  private toRadiansIfNeeded(value: number) {
    return this.angleUnit === "DEG" ? (value * Math.PI) / 180 : value;
  }

  private fromRadiansIfNeeded(value: number) {
    return this.angleUnit === "DEG" ? (value * 180) / Math.PI : value;
  }

  private canStartImplicitFactor() {
    const token = this.tokens[this.index];
    return Boolean(
      token &&
      (token.type === "number" ||
        token.type === "constant" ||
        token.type === "function" ||
        token.type === "lparen")
    );
  }

  private matchOperator(operator: Operator) {
    const token = this.tokens[this.index];

    if (token?.type === "operator" && token.value === operator) {
      this.index += 1;
      return true;
    }

    return false;
  }

  private previousOperator() {
    const token = this.tokens[this.index - 1];

    if (!token || token.type !== "operator") {
      throw new CalculatorParseError("INCOMPLETE_EXPRESSION");
    }

    return token.value;
  }

  private assertFinite(value: number) {
    if (Number.isNaN(value)) {
      throw new CalculatorParseError("MATH_DOMAIN");
    }
    if (!Number.isFinite(value)) {
      throw new CalculatorParseError("OVERFLOW");
    }
  }
}

export function formatCalculationNumber(value: number): string {
  if (!Number.isFinite(value)) {
    throw new CalculatorParseError("OVERFLOW");
  }

  const normalized = Object.is(value, -0) ? 0 : value;
  const absolute = Math.abs(normalized);

  if (absolute !== 0 && (absolute >= 1e15 || absolute < 1e-9)) {
    return normalized
      .toExponential(10)
      .replace(/\.0+e/, "e")
      .replace(/(\.\d*?)0+e/, "$1e");
  }

  const rounded = Number.parseFloat(normalized.toPrecision(14));
  return rounded.toString();
}

export function evaluateExpression(
  expression: string,
  angleUnit: AngleUnit = "DEG"
): CalculationResult {
  try {
    if (expression.length > 4096) throw new CalculatorParseError("OVERFLOW");
    const canonical = canonicalizeExpression(expression);
    const opens = [...canonical].filter((character) => character === "(").length;
    const closes = [...canonical].filter((character) => character === ")").length;
    if (opens !== closes) {
      throw new CalculatorParseError("UNMATCHED_PARENTHESIS");
    }

    const tokens = tokenize(expression);
    const value = new Parser(tokens, angleUnit).parse();

    return {
      ok: true,
      value,
      formatted: formatCalculationNumber(value)
    };
  } catch (error) {
    if (error instanceof CalculatorParseError) {
      return { ok: false, code: error.code };
    }

    return { ok: false, code: "INCOMPLETE_EXPRESSION" };
  }
}

export function canPreviewExpression(expression: string) {
  const trimmed = expression.trim();
  if (!trimmed || trimmed.endsWith("mod")) return false;
  return !/[+\-−×÷*/^.(]$/.test(trimmed);
}
