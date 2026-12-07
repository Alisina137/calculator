import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAppPreferences } from "./AppPreferencesContext";
import type { AngleUnit, HistoryEntry } from "@/calculation/types";
import { addHistoryEntry, restoreHistory, toggleHistoryPin, restoreDeletedEntry } from "@/calculation/history";

const HISTORY_KEY = "calculator.history.v1";
const DRAFT_KEY = "calculator.draft.v1";
const SCIENTIFIC_KEY = "calculator.scientific.v1";
const ANGLE_KEY = "calculator.angle.v1";
const MEMORY_KEY = "calculator.memory.v1";
const LAST_ANSWER_KEY = "calculator.lastAnswer.v1";

type CalculatorContextValue = {
  expression: string;
  setExpression: (value: string) => void;
  history: HistoryEntry[];
  addHistory: (expression: string, result: string) => Promise<void>;
  deleteHistory: (id: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  canUndoDelete: boolean;
  undoDelete: () => Promise<void>;
  dismissUndo: () => void;
  reuseRevision: number;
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

function parseStoredNumber(value: string | null) {
  if (value == null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function CalculatorProvider({ children }: { children: React.ReactNode }) {
  const { calculatorPreferences, preferencesHydrated } = useAppPreferences();
  const [startupApplied, setStartupApplied] = useState(false);
  const [expression, setExpression] = useState("");
  const [reuseRevision, setReuseRevision] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const historyRef = useRef<HistoryEntry[]>([]);
  const historyWrites = useRef<Promise<void>>(Promise.resolve());
  const deletedRef = useRef<HistoryEntry | null>(null);
  const [canUndoDelete, setCanUndoDelete] = useState(false);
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
          try {
            const restored = restoreHistory(JSON.parse(savedHistory));
            historyRef.current = restored;
            setHistory(restored);
          } catch {
            // Invalid history must not prevent restoring the remaining preferences.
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
    if (!hydrated || !preferencesHydrated || startupApplied) return;
    if (calculatorPreferences.defaultMode !== "remember") setScientificMode(calculatorPreferences.defaultMode === "scientific");
    if (calculatorPreferences.defaultAngle !== "remember") setAngleUnit(calculatorPreferences.defaultAngle);
    setStartupApplied(true);
  }, [hydrated, preferencesHydrated, startupApplied, calculatorPreferences]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(DRAFT_KEY, expression).catch(() => undefined);
  }, [expression, hydrated]);

  useEffect(() => {
    if (!startupApplied) return;
    AsyncStorage.setItem(SCIENTIFIC_KEY, String(scientificMode)).catch(() => undefined);
  }, [scientificMode, startupApplied]);

  useEffect(() => {
    if (!startupApplied) return;
    AsyncStorage.setItem(ANGLE_KEY, angleUnit).catch(() => undefined);
  }, [angleUnit, startupApplied]);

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

    const payload = JSON.stringify(next);
    historyWrites.current = historyWrites.current.catch(() => undefined)
      .then(() => AsyncStorage.setItem(HISTORY_KEY, payload)).catch(() => undefined);
    await historyWrites.current;
  };

  const addHistory = async (entryExpression: string, result: string) => {
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      expression: entryExpression,
      result,
      createdAt: Date.now()
    };

    const next = addHistoryEntry(historyRef.current, entry);
    if (next !== historyRef.current) await persistHistory(next);
  };

  const dismissUndo = () => {
    deletedRef.current = null;
    setCanUndoDelete(false);
  };

  const deleteHistory = async (id: string) => {
    const entry = historyRef.current.find(item => item.id === id);
    if (!entry) return;
    deletedRef.current = entry;
    setCanUndoDelete(true);
    await persistHistory(historyRef.current.filter(item => item.id !== id));
  };

  const undoDelete = async () => {
    const entry = deletedRef.current;
    dismissUndo();
    if (entry) await persistHistory(restoreDeletedEntry(historyRef.current, entry));
  };

  const togglePin = async (id: string) => {
    await persistHistory(toggleHistoryPin(historyRef.current, id));
  };

  const clearHistory = async () => {
    dismissUndo();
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
      togglePin,
      canUndoDelete,
      undoDelete,
      dismissUndo,
      reuseRevision,
      reuseResult: (entry: HistoryEntry) => { setExpression(entry.result); setReuseRevision(n => n + 1); },
      reuseExpression: (entry: HistoryEntry) => { setExpression(entry.expression); setReuseRevision(n => n + 1); },
      scientificMode,
      setScientificMode,
      angleUnit,
      setAngleUnit,
      memoryValue,
      setMemoryValue,
      lastAnswer,
      setLastAnswer,
      hydrated: hydrated && startupApplied
    }),
    [expression, history, scientificMode, angleUnit, memoryValue, lastAnswer, hydrated, startupApplied, canUndoDelete, reuseRevision]
  );

  return <CalculatorContext.Provider value={value}>{children}</CalculatorContext.Provider>;
}

export function useCalculator() {
  const value = useContext(CalculatorContext);
  if (!value) throw new Error("useCalculator must be used within CalculatorProvider");
  return value;
}
