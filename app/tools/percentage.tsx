import { useMemo } from "react";
import { useToolDraft } from "@/context/ToolsWorkspaceContext";
import {
  ChoiceRow,
  ResultCard,
  ToolField,
  ToolMessage,
  ToolScreen,
  ToolSection
} from "@/components/ToolScreen";
import { useAppPreferences } from "@/context/AppPreferencesContext";
import { t } from "@/i18n/translations";
import { toolCopy } from "@/i18n/toolCopy";
import { toolGuidance } from "@/i18n/toolGuidance";
import {
  formatToolNumber,
  parseToolNumber,
  percentageChange,
  percentageOf,
  percentOf
} from "@/tools/toolMath";
import { displayDigits } from "@/utils/numerals";

type Mode = "of" | "ratio" | "increase" | "decrease";

export default function PercentageToolScreen() {
  const { language, numeralStyle, resolvedTheme } = useAppPreferences();
  const copy = toolCopy(language);
  const percentWord = copy.percent;
  const [mode, setMode] = useToolDraft<Mode>("percentage.mode", "of", ["of","ratio","increase","decrease"]);
  const [first, setFirst] = useToolDraft<string>("percentage.first", "");
  const [second, setSecond] = useToolDraft<string>("percentage.second", "");

  const changeMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    setFirst("");
    setSecond("");
  };

  const modes = [
    { id: "of" as const, label: copy.percentage.of },
    { id: "ratio" as const, label: copy.percentage.ratio },
    { id: "increase" as const, label: copy.percentage.increase },
    { id: "decrease" as const, label: copy.percentage.decrease }
  ];

  const result = useMemo(() => {
    if (!first.trim() || !second.trim()) return { rows: [], error: "" };

    const a = parseToolNumber(first);
    const b = parseToolNumber(second);
    if (a == null || b == null) {
      return { rows: [], error: copy.invalidNumber };
    }

    if (mode === "of") {
      if (!Number.isFinite(percentOf(a,b))) return {rows:[],error:copy.invalidNumber};
      return {
        rows: [{
          label: copy.result,
          value: displayDigits(formatToolNumber(percentOf(a, b)), numeralStyle),
          emphasis: true
        }],
        error: ""
      };
    }

    if (mode === "ratio") {
      const value = percentageOf(a, b);
      if (value == null) return { rows: [], error: b===0?copy.percentage.totalZero:copy.invalidNumber };
      return {
        rows: [{
          label: percentWord,
          value: displayDigits(`${formatToolNumber(value)}%`, numeralStyle),
          emphasis: true
        }],
        error: ""
      };
    }

    const change = percentageChange(a, b);
    if (!change) {
      return { rows: [], error: a===0?copy.percentage.initialZero:copy.invalidNumber };
    }

    const amount = mode === "decrease" ? a - b : b - a;
    const percent = (amount / a) * 100;
    if (!Number.isFinite(amount)||!Number.isFinite(percent)) return {rows:[],error:copy.invalidNumber};

    return {
      rows: [
        {
          label: mode === "decrease" ? copy.percentage.decreaseAmount : copy.percentage.increaseAmount,
          value: displayDigits(formatToolNumber(amount), numeralStyle)
        },
        {
          label: mode === "decrease" ? copy.percentage.decreasePercent : copy.percentage.increasePercent,
          value: displayDigits(`${formatToolNumber(percent)}%`, numeralStyle),
          emphasis: true
        }
      ],
      error: ""
    };
  }, [first, second, mode, numeralStyle, percentWord, copy]);

  const labels =
    mode === "of"
      ? [percentWord, copy.percentage.base]
      : mode === "ratio"
        ? [copy.percentage.part, copy.percentage.total]
        : [copy.percentage.initial, copy.percentage.next];

  const placeholders =
    mode === "of"
      ? ["30%", "1000"]
      : mode === "ratio"
        ? ["30", "100"]
        : mode === "decrease"
          ? ["1000", "700"]
          : ["1000", "1300"];

  return (
    <ToolScreen
      title={t(language, "percentage")}
      subtitle={copy.percentage.subtitle}
      theme={resolvedTheme}
      guide={toolGuidance(language, "percentage")}
      guideId="percentage"
    >
      <ToolSection theme={resolvedTheme}>
        <ChoiceRow options={modes} value={mode} onChange={changeMode} theme={resolvedTheme} />
        <ToolField
          label={labels[0]}
          value={first}
          onChangeText={setFirst}
          placeholder={placeholders[0]}
          theme={resolvedTheme}
        />
        <ToolField
          label={labels[1]}
          value={second}
          onChangeText={setSecond}
          placeholder={placeholders[1]}
          theme={resolvedTheme}
        />
      </ToolSection>

      {result.error ? (
        <ToolMessage text={result.error} theme={resolvedTheme} danger />
      ) : result.rows.length ? (
        <ResultCard rows={result.rows} theme={resolvedTheme} />
      ) : (
        <ToolMessage text={copy.percentage.prompt} theme={resolvedTheme} />
      )}
    </ToolScreen>
  );
}
