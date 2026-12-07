import * as ScreenOrientation from "expo-screen-orientation";
import { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  Vibration,
  View
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { portraitKeySize } from "@/theme/accessibility";
import { CalculatorKey } from "@/components/CalculatorKey";
import { AnimatedPressable } from "@/components/AnimatedPressable";
import {
  appendConstant,
  appendDecimal,
  appendDigit,
  appendFactorial,
  appendFunction,
  appendLiteral,
  appendModulo,
  appendOperator,
  appendParenthesis,
  appendPercent,
  appendPower,
  appendRandom,
  backspaceExpression,
  buildRepeatedExpression,
  extractRepeatOperation,
  nthRootTemplate,
  reciprocalExpression,
  squareExpression,
  toggleSign,
  type RepeatOperation,
  type ScientificFunctionName,
  isExpressionReadyForEquals
} from "@/calculation/calculatorInput";
import {
  canPreviewExpression,
  evaluateExpression,
  formatCalculationNumber
} from "@/calculation/calculatorEngine";
import { calculationErrorMessage } from "@/calculation/errorMessages";
import type { FinalizedCalculation } from "@/calculation/types";
import { useAppPreferences } from "@/context/AppPreferencesContext";
import { useCalculator } from "@/context/CalculatorContext";
import { t } from "@/i18n/translations";
import { formatPreferredResult, hapticDuration } from "@/preferences/calculatorPreferences";
import { colorsFor } from "@/theme/colors";
import { displayDigits, normalizeDigits } from "@/utils/numerals";

const standardRows = [
  ["AC", "±", "%", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
  ["⌫", "0", ".", "="]
];

const styledOperatorKeys = new Set(["AC", "⌫", "%", "÷", "×", "−", "+"]);

const primaryScientificRows = [
  ["2nd", "ANGLE", "SCI", "(", ")"],
  ["sin", "cos", "tan", "ln", "log"],
  ["√", "x²", "xʸ", "1/x", "!"],
  ["π", "e", "|x|", "floor", "ceil"]
];

const secondaryScientificRows = [
  ["2nd", "ANGLE", "SCI", "(", ")"],
  ["sin⁻¹", "cos⁻¹", "tan⁻¹", "sinh", "cosh"],
  ["tanh", "eˣ", "10ˣ", "ⁿ√x", "mod"],
  ["RND", "π", "e", "floor", "ceil"]
];

// Five equal-height scientific rows align with the five numeric rows.
const landscapePrimaryScientificRows = [
  ["2nd", "ANGLE", "(", ")"],
  ["sin", "cos", "tan", "ln"],
  ["log", "√", "x²", "xʸ"],
  ["1/x", "!", "π", "e"],
  ["|x|", "floor", "ceil", "RND"]
];
const landscapeSecondaryScientificRows = [
  ["2nd", "ANGLE", "(", ")"],
  ["sin⁻¹", "cos⁻¹", "tan⁻¹", "sinh"],
  ["cosh", "tanh", "eˣ", "10ˣ"],
  ["ⁿ√x", "mod", "RND", "π"],
  ["e", "floor", "ceil", "|x|"]
];

function scientificAccessibilityLabel(
  key: string,
  angleUnit: "DEG" | "RAD",
  language: string
): string {
  const labels: Record<string, string> =
    language === "fa"
      ? {
          "2nd": "توابع ثانویه",
          ANGLE: `واحد زاویه، ${angleUnit}`,
          SCI: "حالت ساده",
          "(": "پرانتز باز",
          ")": "پرانتز بسته",
          sin: "سینوس",
          cos: "کسینوس",
          tan: "تانژانت",
          "sin⁻¹": "آرک سینوس",
          "cos⁻¹": "آرک کسینوس",
          "tan⁻¹": "آرک تانژانت",
          sinh: "سینوس هذلولوی",
          cosh: "کسینوس هذلولوی",
          tanh: "تانژانت هذلولوی",
          ln: "لگاریتم طبیعی",
          log: "لگاریتم ده‌دهی",
          "1/x": "معکوس",
          "√": "ریشه دوم",
          "x²": "توان دو",
          "xʸ": "توان دلخواه",
          "ⁿ√x": "ریشه مرتبه دلخواه",
          "eˣ": "ای به توان ایکس",
          "10ˣ": "ده به توان ایکس",
          "|x|": "قدر مطلق",
          mod: "باقی‌مانده تقسیم",
          floor: "گرد کردن به پایین",
          ceil: "گرد کردن به بالا",
          RND: "عدد تصادفی",
          "!": "فاکتوریل",
          "π": "عدد پی",
          e: "عدد اویلر"
        }
      : {
          "2nd": "Secondary functions",
          ANGLE: `Angle unit, ${angleUnit}`,
          SCI: "Simple mode",
          "(": "Open parenthesis",
          ")": "Close parenthesis",
          sin: "Sine",
          cos: "Cosine",
          tan: "Tangent",
          "sin⁻¹": "Inverse sine",
          "cos⁻¹": "Inverse cosine",
          "tan⁻¹": "Inverse tangent",
          sinh: "Hyperbolic sine",
          cosh: "Hyperbolic cosine",
          tanh: "Hyperbolic tangent",
          ln: "Natural logarithm",
          log: "Base ten logarithm",
          "1/x": "Reciprocal",
          "√": "Square root",
          "x²": "Square",
          "xʸ": "Power",
          "ⁿ√x": "Nth root",
          "eˣ": "e to the power x",
          "10ˣ": "10 to the power x",
          "|x|": "Absolute value",
          mod: "Modulo",
          floor: "Floor",
          ceil: "Ceiling",
          RND: "Random number",
          "!": "Factorial",
          "π": "Pi",
          e: "Euler's number"
        };

  return labels[key] ?? key;
}

function ScientificModeIcon({
  active,
  color,
  accent,
  background
}: {
  active: boolean;
  color: string;
  accent: string;
  background: string;
}) {
  return (
    <View
      style={[
        styles.modeIconBox,
        {
          borderColor: active ? accent : color,
          backgroundColor: background
        }
      ]}
    >
      <Text style={[styles.modeIconTop, { color: active ? accent : color }]}>{active ? "+−" : "√π"}</Text>
      <View style={styles.modeIconDots}>
        <View style={[styles.modeDot, { backgroundColor: active ? accent : color }]} />
        <View style={[styles.modeDot, { backgroundColor: active ? accent : color }]} />
      </View>
    </View>
  );
}

const memoryKeys = ["MC", "MR", "M+", "M−", "ANS"] as const;

export default function CalculatorScreen() {
  const { language, numeralStyle, resolvedTheme, hapticsEnabled, calculatorPreferences } = useAppPreferences();
  const {
    expression,
    setExpression,
    reuseRevision,
    addHistory,
    scientificMode,
    setScientificMode,
    angleUnit,
    setAngleUnit,
    memoryValue,
    setMemoryValue,
    lastAnswer,
    setLastAnswer,
    hydrated
  } = useCalculator();

  const colors = colorsFor(resolvedTheme);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const keySize = portraitKeySize(width,height,insets.top,insets.bottom);
  const scientificLandscape = scientificMode && width > height;
  const [finalized, setFinalized] = useState<FinalizedCalculation | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [repeatOperation, setRepeatOperation] = useState<RepeatOperation | null>(null);
  const [secondFunction, setSecondFunction] = useState(false);

  useEffect(() => {
    if (!hydrated) return;

    // The mode is the single source of truth for the requested orientation.
    ScreenOrientation.lockAsync(scientificMode
      ? ScreenOrientation.OrientationLock.LANDSCAPE
      : ScreenOrientation.OrientationLock.PORTRAIT_UP
    ).catch(() => undefined);
  }, [scientificMode, hydrated]);

  // History reuse is an explicit new editing session, even when its value equals the current result.
  useEffect(() => {
    if (!reuseRevision) return;
    setFinalized(null);
    setInputError(null);
    setRepeatOperation(null);
    setSelection({ start: expression.length, end: expression.length });
    // Only an explicit history reuse resets the cursor; normal edits retain their selection.
  }, [reuseRevision]);

  useEffect(() => {
    if (finalized && expression !== finalized.result) {
      setFinalized(null);
    }
  }, [expression, finalized]);

  const preview = useMemo(() => {
    if (!canPreviewExpression(expression)) return null;
    const result = evaluateExpression(expression, angleUnit);
    return result.ok ? result.formatted : null;
  }, [expression, angleUnit]);

  const vibrate = (duration = 8) => {
    if (hapticsEnabled) Vibration.vibrate(hapticDuration(duration, calculatorPreferences.hapticStrength));
  };

  const setEditingExpression = (
    next: string,
    caret = next.length
  ) => {
    if (next.length>4096) {setInputError(calculationErrorMessage(language,"OVERFLOW"));return;}
    setInputError(null);
    setFinalized(null);
    setRepeatOperation(null);
    setExpression(next);
    setSelection({ start: caret, end: caret });
  };

  const applyPrefixTransform = (
    transform: (prefix: string) => string,
    continueFromResult = false
  ) => {
    const useCurrentResult = Boolean(finalized && continueFromResult);
    const source = finalized && !useCurrentResult ? "" : expression;
    const start = finalized && !useCurrentResult
      ? 0
      : Math.min(selection.start, source.length);
    const end = finalized && !useCurrentResult
      ? 0
      : Math.min(selection.end, source.length);
    const prefix = source.slice(0, start);
    const suffix = source.slice(end);
    const nextPrefix = transform(prefix);
    setEditingExpression(nextPrefix + suffix, nextPrefix.length);
  };

  const memoryMessage = (empty: boolean) =>
    language === "fa"
      ? empty
        ? "حافظه خالی است"
        : "مقدار فعلی معتبر نیست"
      : empty
        ? "Memory is empty"
        : "The current value is not valid";

  const currentValue = () => {
    const result = evaluateExpression(expression, angleUnit);
    return result.ok ? result.value : null;
  };

  const deleteAtSelection = () => {
    if (finalized) {
      setEditingExpression("");
      return;
    }

    const start = Math.min(selection.start, expression.length);
    const end = Math.min(selection.end, expression.length);

    if (start !== end) {
      setEditingExpression(
        expression.slice(0, start) + expression.slice(end),
        start
      );
      return;
    }

    if (start === 0) return;

    const prefix = expression.slice(0, start);
    const shortened = backspaceExpression(prefix);
    const next = shortened + expression.slice(start);
    setEditingExpression(next, shortened.length);
  };

  const clearCurrent = () => {
    setInputError(null);
    setFinalized(null);
    setRepeatOperation(null);
    setExpression("");
    setSelection({ start: 0, end: 0 });
  };

  const changeScientificMode = (next: boolean) => {
    setScientificMode(next);
    if (!next) setSecondFunction(false);
  };

  const handleStandardKey = async (key: string) => {
    if (key === "AC") {
      clearCurrent();
      return;
    }

    if (key === "⌫") {
      deleteAtSelection();
      return;
    }

    if (key === "±") {
      applyPrefixTransform(toggleSign, true);
      return;
    }

    if (key === "%") {
      applyPrefixTransform(appendPercent, true);
      return;
    }

    if (key === ".") {
      applyPrefixTransform(appendDecimal);
      return;
    }

    if (/^[0-9]$/.test(key)) {
      applyPrefixTransform((prefix) => appendDigit(prefix, key));
      return;
    }

    if (["+", "−", "×", "÷"].includes(key)) {
      applyPrefixTransform((prefix) => appendOperator(prefix, key), true);
      return;
    }

    if (key === "=") {
      let expressionToEvaluate = expression;

      if (finalized && repeatOperation) {
        expressionToEvaluate = buildRepeatedExpression(expression, repeatOperation);
      } else if (!isExpressionReadyForEquals(expression)) {
        setInputError(calculationErrorMessage(language, "INCOMPLETE_EXPRESSION"));
        return;
      }

      const result = evaluateExpression(expressionToEvaluate, angleUnit);

      if (!result.ok) {
        setInputError(calculationErrorMessage(language, result.code));
        return;
      }

      const nextRepeat = finalized && repeatOperation
        ? repeatOperation
        : extractRepeatOperation(expressionToEvaluate);
      const record: FinalizedCalculation = {
        expression: expressionToEvaluate,
        result: result.formatted,
        createdAt: Date.now()
      };

      // Commit the calculation synchronously; storage completion must not overwrite a later edit.
      void addHistory(record.expression, record.result);
      setLastAnswer(result.value);
      setRepeatOperation(nextRepeat);
      setFinalized(record);
      setExpression(result.formatted);
      setSelection({
        start: result.formatted.length,
        end: result.formatted.length
      });
      setInputError(null);
    }
  };

  const handleMemoryKey = (key: (typeof memoryKeys)[number]) => {
    vibrate();

    if (key === "MC") {
      setMemoryValue(null);
      return;
    }

    if (key === "MR") {
      if (memoryValue == null) {
        setInputError(memoryMessage(true));
        return;
      }
      applyPrefixTransform(
        (prefix) => appendLiteral(prefix, formatCalculationNumber(memoryValue))
      );
      return;
    }

    if (key === "ANS") {
      if (lastAnswer == null) {
        setInputError(memoryMessage(true));
        return;
      }
      applyPrefixTransform(
        (prefix) => appendLiteral(prefix, formatCalculationNumber(lastAnswer))
      );
      return;
    }

    const value = currentValue();
    if (value == null) {
      setInputError(memoryMessage(false));
      return;
    }

    const base = memoryValue ?? 0;
    setMemoryValue(key === "M+" ? base + value : base - value);
  };

  const applyScientificFunction = (name: ScientificFunctionName) => {
    const source = expression;
    const start = Math.min(selection.start, source.length);
    const end = Math.min(selection.end, source.length);

    if (start !== end && !finalized) {
      const selected = source.slice(start, end);
      const inserted = `${name}(${selected})`;
      const next = source.slice(0, start) + inserted + source.slice(end);
      setEditingExpression(next, start + inserted.length);
      return;
    }

    if (finalized && source) {
      const next = `${name}(${source})`;
      setEditingExpression(next, next.length);
      return;
    }

    applyPrefixTransform((prefix) => appendFunction(prefix, name));
  };

  const applyPowerToSelection = (square: boolean) => {
    const source = expression;
    const start = Math.min(selection.start, source.length);
    const end = Math.min(selection.end, source.length);

    if (start !== end && !finalized) {
      const selected = source.slice(start, end);
      const inserted = `(${selected})^${square ? "2" : ""}`;
      const next = source.slice(0, start) + inserted + source.slice(end);
      setEditingExpression(next, start + inserted.length);
      return;
    }

    applyPrefixTransform(square ? squareExpression : appendPower, true);
  };

  const applyNthRoot = () => {
    const source = expression;
    const start = Math.min(selection.start, source.length);
    const end = Math.min(selection.end, source.length);

    if (start !== end && !finalized) {
      const selected = source.slice(start, end);
      const inserted = `(${selected})^(1/)`;
      const next = source.slice(0, start) + inserted + source.slice(end);
      setEditingExpression(next, start + inserted.length - 1);
      return;
    }

    const template = nthRootTemplate(source);
    if (!template.expression) return;
    setEditingExpression(template.expression, template.caret);
  };

  const handleScientificKey = (key: string) => {
    vibrate();

    if (key === "2nd") {
      setSecondFunction((current) => !current);
      return;
    }

    if (key === "ANGLE") {
      setAngleUnit(angleUnit === "DEG" ? "RAD" : "DEG");
      return;
    }

    if (key === "SCI") {
      void changeScientificMode(false);
      return;
    }

    if (key === "(" || key === ")") {
      applyPrefixTransform(
        (prefix) => appendParenthesis(prefix, key),
        key === ")"
      );
      return;
    }

    const functionMap: Partial<Record<string, ScientificFunctionName>> = {
      sin: "sin",
      cos: "cos",
      tan: "tan",
      "sin⁻¹": "asin",
      "cos⁻¹": "acos",
      "tan⁻¹": "atan",
      sinh: "sinh",
      cosh: "cosh",
      tanh: "tanh",
      ln: "ln",
      log: "log",
      "√": "sqrt",
      "eˣ": "exp",
      "10ˣ": "pow10",
      "|x|": "abs",
      floor: "floor",
      ceil: "ceil"
    };

    const functionName = functionMap[key];
    if (functionName) {
      applyScientificFunction(functionName);
      return;
    }

    if (key === "π" || key === "e") {
      applyPrefixTransform((prefix) => appendConstant(prefix, key));
      return;
    }

    if (key === "x²") {
      applyPowerToSelection(true);
      return;
    }

    if (key === "xʸ") {
      applyPowerToSelection(false);
      return;
    }

    if (key === "ⁿ√x") {
      applyNthRoot();
      return;
    }

    if (key === "mod") {
      applyPrefixTransform(appendModulo, true);
      return;
    }

    if (key === "RND") {
      applyPrefixTransform(appendRandom);
      return;
    }

    if (key === "!") {
      applyPrefixTransform(appendFactorial, true);
      return;
    }

    if (key === "1/x") {
      const source = expression;
      const start = Math.min(selection.start, source.length);
      const end = Math.min(selection.end, source.length);

      if (start !== end && !finalized) {
        const selected = source.slice(start, end);
        const inserted = `inv(${selected})`;
        const next =
          source.slice(0, start) + inserted + source.slice(end);
        setEditingExpression(next, start + inserted.length);
      } else {
        setEditingExpression(reciprocalExpression(source));
      }
    }
  };

  const displayExpression = displayDigits(expression || "0", numeralStyle);
  const displayPreview = inputError
    ? inputError
    : finalized
      ? displayDigits(formatPreferredResult(finalized.result, calculatorPreferences), numeralStyle)
      : preview
        ? displayDigits(formatPreferredResult(preview, calculatorPreferences), numeralStyle)
        : "";

  const clearLabel = expression || finalized || inputError ? "C" : "AC";
  const scientificRows = secondFunction
    ? secondaryScientificRows
    : primaryScientificRows;

  const renderMemoryRow = (compact = false) => (
    <View style={[styles.memoryRow, compact ? styles.memoryRowCompact : null]}>
      {memoryKeys.map((key) => {
        const disabled = (key === "MC" || key === "MR") && memoryValue == null;
        return (
          <AnimatedPressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={key}
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={() => handleMemoryKey(key)}
            style={({ pressed }) => [
              styles.memoryKey,
              compact ? styles.memoryKeyCompact : null,
              {
                backgroundColor: pressed ? colors.primarySoft : "transparent",
                opacity: disabled ? 0.35 : 1
              }
            ]}
          >
            <Text
              style={[
                styles.memoryKeyText,
                compact ? styles.memoryKeyTextCompact : null,
                { color: colors.accentText }
              ]}
            >
              {key}
            </Text>
          </AnimatedPressable>
        );
      })}
    </View>
  );

  const renderScientificGrid = (compact = false) => (
    <View
      style={[
        styles.scientificGrid,
        !compact ? styles.scientificGridPortrait : null
      ]}
    >
      {compact && <View style={styles.landscapeUtilitySpacer} />}
      {(compact ? (secondFunction ? landscapeSecondaryScientificRows : landscapePrimaryScientificRows) : scientificRows).map((row, rowIndex) => (
        <View
          key={row.join("-")}
          style={[
            styles.scientificRow,
            !compact ? styles.scientificRowPortrait : null
          ]}
        >
          {row.filter((key) => key !== "SCI").map((key) => {
            const label = key === "ANGLE" ? angleUnit : key;
            const control = rowIndex === 0;
            const activeSecond = key === "2nd" && secondFunction;

            return (
              <AnimatedPressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={key === "SCI" ? t(language, "basicMode") : scientificAccessibilityLabel(key, angleUnit, language)}
                accessibilityState={key === "2nd" ? { selected: secondFunction } : undefined}
                hitSlop={compact ? 6 : 3}
                onPress={() => handleScientificKey(key)}
                style={({ pressed }) => [
                  styles.scientificKey,
                  !compact ? styles.scientificKeyPortrait : null,
                  {
                    backgroundColor: activeSecond
                      ? colors.primaryButton
                      : pressed || control
                        ? colors.primarySoft
                        : rowIndex === (compact ? 4 : 3)
                          ? colors.surface
                          : colors.key,
                    borderColor:
                      activeSecond
                        ? colors.primary
                        : resolvedTheme === "dark"
                          ? "rgba(255,255,255,0.06)"
                          : "rgba(58,92,110,0.10)",
                    boxShadow: "0 1px 2px rgba(54, 78, 89, 0.12)"
                  }
                ]}
              >
                {({ pressed }) => key === "SCI" ? (
                  <ScientificModeIcon
                    active
                    color={colors.text}
                    accent={colors.primary}
                    background="transparent"
                  />
                ) : (
                  <Text
                    maxFontSizeMultiplier={1.35}
                    adjustsFontSizeToFit
                    numberOfLines={1}
                    style={[
                      styles.scientificKeyText,
                      !compact ? styles.scientificKeyTextPortrait : null,
                      {
                        color: activeSecond
                          ? "#FFFFFF"
                          : control
                            ? colors.accentText
                            : colors.text,
                        fontSize: compact
                          ? pressed
                            ? 9.2
                            : 11
                          : pressed
                            ? 12
                            : 14
                      }
                    ]}
                  >
                    {label}
                  </Text>
                )}
              </AnimatedPressable>
            );
          })}
        </View>
      ))}
    </View>
  );

  const renderStandardGrid = (compact = false) => (
    <View style={compact ? styles.standardLandscapeGrid : styles.keypad}>
      {compact ? (
        <View style={styles.landscapeUtilityRow}>
          <View style={styles.landscapeMemoryGroup}>{renderMemoryRow(true)}</View>
          <AnimatedPressable
            accessibilityRole="button"
            accessibilityLabel={t(language, "basicMode")}
            onPress={() => {
              vibrate();
              changeScientificMode(false);
            }}
            style={({ pressed }) => [
              styles.landscapeModeButton,
              {
                backgroundColor: pressed ? colors.primarySoft : colors.surface,
                borderColor: colors.primary
              }
            ]}
          >
            <ScientificModeIcon active color={colors.text}
              accent={colors.primary} background="transparent" />
          </AnimatedPressable>
        </View>
      ) : renderMemoryRow(false)}
      {standardRows.map((row) => (
        <View
          key={row.join("-")}
          style={compact ? styles.landscapeStandardRow : styles.row}
        >
          {row.map((key) => (
            <CalculatorKey
              key={key}
              label={
                key === "AC"
                  ? clearLabel
                  : /^[0-9]$/.test(key) || key === "."
                    ? displayDigits(key, numeralStyle)
                    : key
              }
              onPress={() => void handleStandardKey(key)}
              onLongPressAction={key === "⌫" ? clearCurrent : undefined}
              emphasized={key === "="}
              operator={styledOperatorKeys.has(key) || key === "±"}
              compact={compact}
              portraitSize={keySize}
              theme={resolvedTheme}
            />
          ))}
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView
      edges={
        scientificMode
          ? ["top", "right", "bottom", "left"]
          : ["top", "right", "left"]
      }
      style={[styles.safe, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.page,
          scientificMode ? styles.pageScientific : null,
          scientificLandscape ? styles.pageLandscape : null
        ]}
      >
        {!scientificLandscape ? (
          <View style={styles.header}>
            <AnimatedPressable
              accessibilityRole="button"
              accessibilityLabel={t(language, scientificMode ? "basicMode" : "scientific")}
              accessibilityState={{ selected: scientificMode }}
              onPress={() => {
                vibrate();
                changeScientificMode(!scientificMode);
              }}
              style={({ pressed }) => [
                styles.modeButton,
                { backgroundColor: pressed ? colors.primarySoft : colors.surface }
              ]}
            >
              <ScientificModeIcon
                active={scientificMode}
                color={colors.text}
                accent={colors.primary}
                background="transparent"
              />
            </AnimatedPressable>
          </View>
        ) : null}

        <View
          style={[
            styles.display,
            scientificLandscape
              ? styles.displayLandscape
              : scientificMode
                ? styles.displayScientificPortrait
                : null
          ]}
        >
          <TextInput
            accessibilityLabel={language === "fa" ? "عبارت محاسبه" : "Calculation expression"}
            maxFontSizeMultiplier={1.3}
            accessibilityLiveRegion="polite"
            maxLength={4096}
            value={displayExpression}
            onChangeText={(value) => {
              const canonical = normalizeDigits(value);
              setEditingExpression(canonical, canonical.length);
            }}
            onSelectionChange={({ nativeEvent }) => {
              setSelection(nativeEvent.selection);
            }}
            selection={selection}
            showSoftInputOnFocus={false}
            caretHidden={false}
            cursorColor={colors.primary}
            selectionColor={colors.primary}
            contextMenuHidden={false}
            multiline={false}
            scrollEnabled
            style={[
              styles.expressionInput,
              scientificLandscape
                ? styles.expressionLandscape
                : scientificMode
                  ? styles.expressionScientificPortrait
                  : null,
              { color: resolvedTheme === "dark" ? colors.text : "#2F6A87" }
            ]}
          />

          <View
            style={[
              styles.resultContainer,
              scientificLandscape ? styles.resultContainerLandscape : null
            ]}
          >
            <Text
              accessibilityLiveRegion="polite"
              numberOfLines={2}
              style={[
                styles.preview,
                scientificLandscape
                  ? styles.previewLandscape
                  : scientificMode
                    ? styles.previewScientificPortrait
                    : null,
                inputError ? styles.previewError : styles.previewMath,
                {
                  color: inputError
                    ? colors.danger
                    : resolvedTheme === "dark"
                      ? colors.text
                      : colors.muted
                }
              ]}
            >
              {displayPreview}
            </Text>
          </View>
        </View>

        {memoryValue != null ? (
          <Text
            accessibilityLabel={language === "fa" ? "حافظه فعال" : "Memory active"}
            style={[styles.memoryIndicator, { color: colors.accentText }]}
          >
            M
          </Text>
        ) : null}

        <View
          style={[
            styles.keypadDivider,
            { backgroundColor: colors.border }
          ]}
        />

        {scientificMode ? (
          scientificLandscape ? (
            <ScrollView style={styles.basicKeyScroll} contentContainerStyle={styles.landscapeKeyArea} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {renderScientificGrid(true)}
              {renderStandardGrid(true)}
            </ScrollView>
          ) : (
            <ScrollView
              style={styles.scientificPortraitScroll}
              contentContainerStyle={styles.scientificPortraitContent}
              showsVerticalScrollIndicator={false}
            >
              {renderScientificGrid(false)}
              {renderStandardGrid(false)}
            </ScrollView>
          )
        ) : (
          <ScrollView style={styles.basicKeyScroll} contentContainerStyle={{flexGrow:1,justifyContent:"flex-end"}} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {renderStandardGrid(false)}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1
  },
  page: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  pageScientific: {
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 4
  },
  pageLandscape: {
    paddingHorizontal: 8,
    paddingTop: 2,
    paddingBottom: 4
  },
  header: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start"
  },
  modeIconBox: {
    width: 24,
    height: 28,
    borderRadius: 5,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center"
  },
  modeIconTop: {
    fontSize: 9,
    fontWeight: "900",
    lineHeight: 11
  },
  modeIconDots: {
    marginTop: 2,
    flexDirection: "row",
    gap: 3
  },
  modeDot: {
    width: 3,
    height: 3,
    borderRadius: 2
  },
  modeButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center"
  },
  display: {
    flex: 1,
    justifyContent: "space-between",
    paddingTop: 8,
    paddingBottom: 6,
    minHeight: 120
  },
  displayLandscape: {
    flex: 1,
    minHeight: 86,
    paddingTop: 2,
    paddingBottom: 6,
    justifyContent: "space-between"
  },
  displayScientificPortrait: {
    flex: 1,
    minHeight: 144,
    paddingTop: 4,
    paddingBottom: 8
  },
  expressionInput: {
    width: "100%",
    minHeight: 58,
    paddingHorizontal: 0,
    paddingVertical: 0,
    fontSize: 48,
    fontWeight: "400",
    textAlign: "left",
    writingDirection: "ltr"
  },
  expressionLandscape: {
    minHeight: 36,
    fontSize: 28
  },
  expressionScientificPortrait: {
    fontSize: 38
  },
  resultContainer: {
    alignSelf: "flex-start",
    minWidth: 72,
    marginTop: 0
  },
  resultContainerLandscape: {
    marginTop: 6
  },
  preview: {
    fontSize: 32,
    minHeight: 40,
    fontWeight: "500"
  },
  previewMath: {
    alignSelf: "flex-start",
    textAlign: "left",
    writingDirection: "ltr",
  },
  previewError: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  previewLandscape: {
    fontSize: 20,
    minHeight: 24
  },
  previewScientificPortrait: {
    fontSize: 25,
    minHeight: 32
  },
  memoryIndicator: {
    position: "absolute",
    right: 18,
    top: 8,
    fontSize: 13,
    fontWeight: "900"
  },
  keypadDivider: {
    height: StyleSheet.hairlineWidth,
    width: "100%",
    opacity: 0.7,
    marginBottom: 2
  },
  landscapeKeyArea: {
    flex: 0,
    flexDirection: "row",
    alignItems: "flex-start",
    direction: "ltr",
    gap: 14,
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 14
  },
  scientificGrid: {
    flex: 0.95,
    gap: 6,
    justifyContent: "flex-start"
  },
  landscapeUtilitySpacer: { height: 34 },
  scientificGridPortrait: {
    flex: 0,
    gap: 5
  },
  scientificRow: {
    height: 34,
    minHeight: 0,
    flexDirection: "row",
    gap: 8
  },
  scientificRowPortrait: {
    height: 40,
    gap: 7
  },
  scientificKey: {
    flex: 1,
    minHeight: 0,
    height: 34,
    borderWidth: 1,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center"
  },
  scientificKeyPortrait: {
    height: 40,
    borderRadius: 16
  },
  scientificKeyText: {
    fontSize: 11,
    fontWeight: "700"
  },
  scientificKeyTextPortrait: {
    fontSize: 14,
    fontWeight: "800"
  },
  scientificPortraitScroll: {
    flexGrow: 0,
    flexShrink: 1
  },
  scientificPortraitContent: {
    paddingTop: 5,
    paddingBottom: 6,
    gap: 8
  },
  standardLandscapeGrid: {
    flex: 1.4,
    gap: 6,
    justifyContent: "flex-start"
  },
  landscapeUtilityRow: {
    height: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  landscapeMemoryGroup: {
    flexGrow: 3,
    flexBasis: 0,
    paddingRight: 20
  },
  landscapeModeButton: {
    flexGrow: 1,
    flexBasis: 0,
    height: 34,
    borderWidth: 1,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center"
  },
  landscapeStandardRow: {
    height: 34,
    minHeight: 0,
    flexDirection: "row",
    gap: 10
  },
  memoryRow: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4
  },
  memoryRowCompact: {
    height: 34,
    minHeight: 34,
    marginBottom: 0
  },
  memoryKey: {
    flex: 1,
    minHeight: 32,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  memoryKeyCompact: {
    minHeight: 24
  },
  memoryKeyText: {
    fontSize: 12,
    fontWeight: "800"
  },
  memoryKeyTextCompact: {
    fontSize: 9
  },
  basicKeyScroll: { flexGrow:0, flexShrink:1 },
  keypad: {
    paddingBottom: 8,
    gap: 6
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  }
});
