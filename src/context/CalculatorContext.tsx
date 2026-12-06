import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { AngleUnit, HistoryEntry } from "@/calculation/types";

const HISTORY_KEY = "calculator.history.v1";
const DRAFT_KEY = "calculator.draft.v1";
const SCIENTIFIC_KEY = "calculator.scientific.v1";
const ANGLE_KEY = "calculator.angle.v1";
const MEMORY_KEY = "calculator.memory.v1";
const LAST_ANSWER_KEY = "calculator.lastAnswer.v1";
const HISTORY_LIMIT = 500;

type CalculatorContextValue = {
  expression: string;
  setExpression: (value: string) => void;
  history: HistoryEntry[];
  addHistory: (expression: string, result: string) => Promise<void>;
  deleteHistory: (id: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  reuseResult: (entry: HistoryEntry) => void;
  reuseExpression: (entry: HistoryEntry) => void;
  scientificMode: boolean;
  setScientificMode: (value: boolean) => void;
  angleUnit: AngleUnit;
  setAngleUnit: (value: AngleUnit) => void;
  memoryValue: number | null;
  setMemoryValue: (value: number | null) => void;
  lastAnswer: number | null;
  setLastAnswer: (value: number | null) => void;
  hydrated: boolean;
};

const CalculatorContext = createContext<CalculatorContextValue | null>(null);

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<HistoryEntry>;
  return (
    typeof entry.id === "string" &&
    typeof entry.expression === "string" &&
    typeof entry.result === "string" &&
    typeof entry.createdAt === "number"
  );
}

function parseStoredNumber(value: string | null) {
  if (value == null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function CalculatorProvider({ children }: { children: React.ReactNode }) {
  const [expression, setExpression] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const historyRef = useRef<HistoryEntry[]>([]);
  const [scientificMode, setScientificMode] = useState(false);
  const [angleUnit, setAngleUnit] = useState<AngleUnit>("DEG");
  const [memoryValue, setMemoryValue] = useState<number | null>(null);
  const [lastAnswer, setLastAnswer] = useState<number | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;

    async function restore() {
      try {
        const [
          savedHistory,
          savedDraft,
          savedScientific,
          savedAngle,
          savedMemory,
          savedLastAnswer
        ] = await Promise.all([
          AsyncStorage.getItem(HISTORY_KEY),
          AsyncStorage.getItem(DRAFT_KEY),
          AsyncStorage.getItem(SCIENTIFIC_KEY),
          AsyncStorage.getItem(ANGLE_KEY),
          AsyncStorage.getItem(MEMORY_KEY),
          AsyncStorage.getItem(LAST_ANSWER_KEY)
        ]);

        if (!active) return;

        if (savedHistory) {
          const parsed = JSON.parse(savedHistory);
          if (Array.isArray(parsed)) {
            const restored = parsed.filter(isHistoryEntry).slice(0, HISTORY_LIMIT);
            historyRef.current = restored;
            setHistory(restored);
          }
        }

        if (savedDraft !== null) setExpression(savedDraft);
        if (savedScientific !== null) setScientificMode(savedScientific === "true");
        if (savedAngle === "DEG" || savedAngle === "RAD") setAngleUnit(savedAngle);
        setMemoryValue(parseStoredNumber(savedMemory));
        setLastAnswer(parseStoredNumber(savedLastAnswer));
      } catch {
        // Corrupted local state should never prevent app startup.
      } finally {
        if (active) setHydrated(true);
      }
    }

    restore();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(DRAFT_KEY, expression).catch(() => undefined);
  }, [expression, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(SCIENTIFIC_KEY, String(scientificMode)).catch(() => undefined);
  }, [scientificMode, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(ANGLE_KEY, angleUnit).catch(() => undefined);
  }, [angleUnit, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (memoryValue == null) {
      AsyncStorage.removeItem(MEMORY_KEY).catch(() => undefined);
    } else {
      AsyncStorage.setItem(MEMORY_KEY, String(memoryValue)).catch(() => undefined);
    }
  }, [memoryValue, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (lastAnswer == null) {
      AsyncStorage.removeItem(LAST_ANSWER_KEY).catch(() => undefined);
    } else {
      AsyncStorage.setItem(LAST_ANSWER_KEY, String(lastAnswer)).catch(() => undefined);
    }
  }, [lastAnswer, hydrated]);

  const persistHistory = async (next: HistoryEntry[]) => {
    historyRef.current = next;
    setHistory(next);

    try {
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // Keep the in-memory calculator usable even if local persistence fails.
    }
  };

  const addHistory = async (entryExpression: string, result: string) => {
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      expression: entryExpression,
      result,
      createdAt: Date.now()
    };

    const latest = historyRef.current[0];
    if (latest?.expression === entryExpression && latest.result === result) return;

    const next = [entry, ...historyRef.current].slice(0, HISTORY_LIMIT);
    await persistHistory(next);
  };

  const deleteHistory = async (id: string) => {
    await persistHistory(historyRef.current.filter((entry) => entry.id !== id));
  };

  const clearHistory = async () => {
    await persistHistory([]);
  };

  const value = useMemo(
    () => ({
      expression,
      setExpression,
      history,
      addHistory,
      deleteHistory,
      clearHistory,
      reuseResult: (entry: HistoryEntry) => setExpression(entry.result),
      reuseExpression: (entry: HistoryEntry) => setExpression(entry.expression),
      scientificMode,
      setScientificMode,
      angleUnit,
      setAngleUnit,
      memoryValue,
      setMemoryValue,
      lastAnswer,
      setLastAnswer,
      hydrated
    }),
    [expression, history, scientificMode, angleUnit, memoryValue, lastAnswer, hydrated]
  );

  return <CalculatorContext.Provider value={value}>{children}</CalculatorContext.Provider>;
}

export function useCalculator() {
  const value = useContext(CalculatorContext);
  if (!value) throw new Error("useCalculator must be used within CalculatorProvider");
  return value;
}
