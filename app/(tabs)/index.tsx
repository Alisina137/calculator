import * as ScreenOrientation from "expo-screen-orientation";
import { useEffect, useMemo, useState } from "react";
import { Link } from "expo-router";
import { SymbolView } from "expo-symbols";
import {
  StyleSheet,
  Text,
  TextInput,
  Vibration,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CalculatorKey } from "@/components/CalculatorKey";
import { AnimatedPressable } from "@/components/AnimatedPressable";
import {
  appendConstant,
  appendDecimal,
  appendDigit,
  appendFactorial,
  appendFunction,
  appendLiteral,
  appendOperator,
  appendParenthesis,
  appendPercent,
  appendPower,
  backspaceExpression,
  buildRepeatedExpression,
  extractRepeatOperation,
  reciprocalExpression,
  squareExpression,
  toggleSign,
  type RepeatOperation,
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
import { colorsFor } from "@/theme/colors";
import { displayDigits, normalizeDigits } from "@/utils/numerals";
import { textAlignment, textDirection } from "@/i18n/languages";

const standardRows = [
  ["AC", "±", "%", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
  ["⌫", "0", ".", "="]
];

const styledOperatorKeys = new Set(["AC", "⌫", "%", "÷", "×", "−", "+"]);

const scientificRows = [
  ["ANGLE", "SCI", "(", ")"],
  ["sin", "cos", "tan"],
  ["ln", "log", "1/x"],
  ["√", "x²", "xʸ"],
  ["!", "π", "e"]
];

function scientificAccessibilityLabel(
  key: string,
  angleUnit: "DEG" | "RAD",
  language: string
): string {
  const labels: Record<string, string> =
    language === "fa"
      ? {
          ANGLE: `واحد زاویه، ${angleUnit}`,
          "(": "پرانتز باز",
          ")": "پرانتز بسته",
          sin: "سینوس",
          cos: "کسینوس",
          tan: "تانژانت",
          ln: "لگاریتم طبیعی",
          log: "لگاریتم ده‌دهی",
          "1/x": "معکوس",
          "√": "ریشه دوم",
          "x²": "توان دو",
          "xʸ": "توان دلخواه",
          "!": "فاکتوریل",
          "π": "عدد پی",
          e: "عدد اویلر"
        }
      : {
          ANGLE: `Angle unit, ${angleUnit}`,
          "(": "Open parenthesis",
          ")": "Close parenthesis",
          sin: "Sine",
          cos: "Cosine",
          tan: "Tangent",
          ln: "Natural logarithm",
          log: "Base ten logarithm",
          "1/x": "Reciprocal",
          "√": "Square root",
          "x²": "Square",
          "xʸ": "Power",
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
      <Text style={[styles.modeIconTop, { color: active ? accent : color }]}>√π</Text>
      <View style={styles.modeIconDots}>
        <View style={[styles.modeDot, { backgroundColor: active ? accent : color }]} />
        <View style={[styles.modeDot, { backgroundColor: active ? accent : color }]} />
      </View>
    </View>
  );
}

const memoryKeys = ["MC", "MR", "M+", "M−", "ANS"] as const;

export default function CalculatorScreen() {
  const { language, numeralStyle, resolvedTheme, hapticsEnabled } = useAppPreferences();
  const {
    expression,
    setExpression,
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
  const align = textAlignment(language);
  const direction = textDirection(language);
  const [finalized, setFinalized] = useState<FinalizedCalculation | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [repeatOperation, setRepeatOperation] = useState<RepeatOperation | null>(null);

  useEffect(() => {
    if (!hydrated) return;

    const lock = scientificMode
      ? ScreenOrientation.OrientationLock.LANDSCAPE
      : ScreenOrientation.OrientationLock.PORTRAIT_UP;

    ScreenOrientation.lockAsync(lock).catch(() => undefined);
  }, [scientificMode, hydrated]);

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
    if (hapticsEnabled) Vibration.vibrate(duration);
  };

  const setEditingExpression = (
    next: string,
    caret = next.length
  ) => {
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

  const changeScientificMode = async (next: boolean) => {
    setScientificMode(next);

    try {
      await ScreenOrientation.lockAsync(
        next
          ? ScreenOrientation.OrientationLock.LANDSCAPE
          : ScreenOrientation.OrientationLock.PORTRAIT_UP
      );
    } catch {
      // The UI state still changes even if the device refuses an orientation lock.
    }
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

      await addHistory(record.expression, record.result);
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

  const handleScientificKey = (key: string) => {
    vibrate();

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

    if (
      key === "sin" ||
      key === "cos" ||
      key === "tan" ||
      key === "log" ||
      key === "ln"
    ) {
      applyPrefixTransform((prefix) => appendFunction(prefix, key));
      return;
    }

    if (key === "√") {
      applyPrefixTransform((prefix) => appendFunction(prefix, "sqrt"));
      return;
    }

    if (key === "π" || key === "e") {
      applyPrefixTransform((prefix) => appendConstant(prefix, key));
      return;
    }

    if (key === "x²") {
      applyPrefixTransform(squareExpression, true);
      return;
    }

    if (key === "xʸ") {
      applyPrefixTransform(appendPower, true);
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
      ? displayDigits(finalized.result, numeralStyle)
      : preview
        ? displayDigits(preview, numeralStyle)
        : "";

  const clearLabel = expression || finalized || inputError ? "C" : "AC";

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
                { color: colors.primary }
              ]}
            >
              {key}
            </Text>
          </AnimatedPressable>
        );
      })}
    </View>
  );

  const settingsButton = (
    <Link href="/settings" asChild>
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel={t(language, "settings")}
        style={({ pressed }) => [
          styles.settingsButton,
          {
            backgroundColor: pressed ? colors.primarySoft : colors.surface,
            opacity: 1
          }
        ]}
      >
        <SymbolView
          name={{ ios: "gearshape", android: "settings", web: "settings" }}
          size={24}
          tintColor={colors.text}
        />
      </AnimatedPressable>
    </Link>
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
          scientificMode ? styles.pageLandscape : null
        ]}
      >
        {!scientificMode ? (
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                { color: colors.text, textAlign: align, writingDirection: direction }
              ]}
            >
              {t(language, "calculator")}
            </Text>

            <View style={styles.headerActions}>
              <AnimatedPressable
                accessibilityRole="button"
                accessibilityLabel={language === "fa" ? "حالت علمی" : "Scientific mode"}
                onPress={() => {
                  vibrate();
                  void changeScientificMode(true);
                }}
                style={({ pressed }) => [
                  styles.settingsButton,
                  {
                    backgroundColor: pressed ? colors.primarySoft : colors.surface
                  }
                ]}
              >
                <ScientificModeIcon
                  active={false}
                  color={colors.text}
                  accent={colors.primary}
                  background="transparent"
                />
              </AnimatedPressable>
              {settingsButton}
            </View>
          </View>
        ) : null}

        <View
          style={[
            styles.display,
            scientificMode ? styles.displayLandscape : null
          ]}
        >
          <TextInput
            accessibilityLabel={language === "fa" ? "عبارت محاسبه" : "Calculation expression"}
            accessibilityLiveRegion="polite"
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
              scientificMode ? styles.expressionLandscape : null,
              { color: resolvedTheme === "dark" ? colors.text : "#2F6A87" }
            ]}
          />

          <View
            style={[
              styles.resultContainer,
              scientificMode ? styles.resultContainerLandscape : null
            ]}
          >
            <Text
              accessibilityLiveRegion="polite"
              numberOfLines={2}
              style={[
                styles.preview,
                scientificMode ? styles.previewLandscape : null,
                inputError ? styles.previewError : styles.previewMath,
                {
                  color: inputError
                    ? colors.danger
                    : resolvedTheme === "dark"
                      ? colors.text
                      : "#91AFC0"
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
            style={[styles.memoryIndicator, { color: colors.primary }]}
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
          <View style={styles.landscapeKeyArea}>
            <View style={styles.scientificGrid}>
              {scientificRows.map((row) => (
                <View key={row.join("-")} style={styles.scientificRow}>
                  {row.map((key) => {
                    const label = key === "ANGLE" ? angleUnit : key;

                    return (
                      <AnimatedPressable
                        key={key}
                        accessibilityRole="button"
                        accessibilityLabel={scientificAccessibilityLabel(key, angleUnit, language)}
                        hitSlop={8}
                        onPress={() => handleScientificKey(key)}
                        style={({ pressed }) => [
                          styles.scientificKey,
                          {
                            backgroundColor: pressed
                              ? colors.primarySoft
                              : key === "ANGLE"
                                ? colors.primarySoft
                                : colors.key,
                            borderColor:
                              resolvedTheme === "dark"
                                ? "rgba(255,255,255,0.06)"
                                : "rgba(58,92,110,0.10)",
                            boxShadow: "0 1px 2px rgba(54, 78, 89, 0.12)",
                            opacity: 1
                          }
                        ]}
                      >
                        {({ pressed }) => (
                          <Text
                            maxFontSizeMultiplier={1.4}
                            adjustsFontSizeToFit
                            style={[
                              styles.scientificKeyText,
                              {
                                color:
                                  key === "ANGLE" ? colors.primary : colors.text,
                                fontSize: pressed ? 9.6 : 12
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

            <View style={styles.standardLandscapeGrid}>
              {renderMemoryRow(true)}
              {standardRows.map((row) => (
                <View key={row.join("-")} style={styles.landscapeStandardRow}>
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
                      compact
                      theme={resolvedTheme}
                    />
                  ))}
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.keypad}>
            {renderMemoryRow()}
            {standardRows.map((row) => (
              <View key={row.join("-")} style={styles.row}>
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
                    theme={resolvedTheme}
                  />
                ))}
              </View>
            ))}
          </View>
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
  pageLandscape: {
    paddingHorizontal: 8,
    paddingTop: 2,
    paddingBottom: 4
  },
  header: {
    minHeight: 52,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    writingDirection: "rtl"
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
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
  settingsButton: {
    width: 40,
    height: 40,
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
    fontSize: 28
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
  memoryIndicator: {
    position: "absolute",
    left: 18,
    top: 70,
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
    alignItems: "flex-end",
    gap: 14,
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 14
  },
  scientificGrid: {
    flex: 0.95,
    gap: 6,
    justifyContent: "flex-end"
  },
  scientificRow: {
    height: 32,
    minHeight: 0,
    flexDirection: "row",
    gap: 10
  },
  scientificKey: {
    flex: 1,
    minHeight: 0,
    height: 32,
    borderWidth: 1,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center"
  },
  scientificKeyText: {
    fontSize: 11,
    fontWeight: "700"
  },
  standardLandscapeGrid: {
    flex: 1.4,
    gap: 6,
    justifyContent: "flex-end"
  },
  landscapeStandardRow: {
    height: 32,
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
    minHeight: 26,
    marginBottom: 2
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
  keypad: {
    paddingBottom: 8,
    gap: 9
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  }
});
