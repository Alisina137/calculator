import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useColorScheme } from "react-native";
import { calculatorDefaults, normalizeCalculatorPreferences, type CalculatorPreferences } from "@/preferences/calculatorPreferences";
import { supportedLanguages, type AppLanguage } from "@/i18n/languages";
import {
  defaultNumeralStyleForLanguage,
  numeralStyles,
  type NumeralStyle
} from "@/i18n/numeralStyles";

export type { AppLanguage } from "@/i18n/languages";
export type { NumeralStyle } from "@/i18n/numeralStyles";
export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";
export type ToolGuidanceId = "percentage" | "discount" | "unit" | "age" | "date";

const STORAGE_KEY = "calculator.preferences.v1";

type PersistedPreferences = {
  language: AppLanguage;
  numeralStyle: NumeralStyle;
  themePreference: ThemePreference;
  hapticsEnabled: boolean;
  toolGuidance: Record<ToolGuidanceId, boolean>;
  calculatorPreferences: CalculatorPreferences;
};

type PreferencesContextValue = PersistedPreferences & {
  preferencesHydrated: boolean;
  setCalculatorPreferences: (patch: Partial<CalculatorPreferences>) => void;
  resetCalculatorPreferences: () => void;
  resetAllSettings: () => void;
  setLanguage: (value: AppLanguage) => void;
  setNumeralStyle: (value: NumeralStyle) => void;
  setThemePreference: (value: ThemePreference) => void;
  resolvedTheme: ResolvedTheme;
  setHapticsEnabled: (value: boolean) => void;
  setToolGuidanceEnabled: (tool: ToolGuidanceId, value: boolean) => void;
};

const AppPreferencesContext = createContext<PreferencesContextValue | null>(null);

export function AppPreferencesProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [language, setLanguageState] = useState<AppLanguage>("en");
  const [numeralStyle, setNumeralStyle] = useState<NumeralStyle>("latin");
  const [themePreference, setThemePreference] = useState<ThemePreference>("system");
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [toolGuidance, setToolGuidance] = useState<Record<ToolGuidanceId, boolean>>({
    percentage: false,
    discount: false,
    unit: false,
    age: false,
    date: false
  });
  const [hydrated, setHydrated] = useState(false);
  const writes=useRef<Promise<void>>(Promise.resolve());
  const [calculatorPreferences, setCalculatorPreferencesState] = useState(calculatorDefaults);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (!active || !saved) return;
        const parsed = JSON.parse(saved) as Partial<PersistedPreferences>;

        setCalculatorPreferencesState(normalizeCalculatorPreferences(parsed.calculatorPreferences));
        const savedLanguage = parsed.language as string | undefined;
        if (savedLanguage === "dari" || savedLanguage === "persian") {
          setLanguageState("fa");
        } else if (
          supportedLanguages.some((item) => item.id === savedLanguage)
        ) {
          setLanguageState(savedLanguage as AppLanguage);
        }
        if (
          numeralStyles.some((item) => item.id === parsed.numeralStyle)
        ) {
          setNumeralStyle(parsed.numeralStyle as NumeralStyle);
        }
        if (
          parsed.themePreference === "system" ||
          parsed.themePreference === "light" ||
          parsed.themePreference === "dark"
        ) {
          setThemePreference(parsed.themePreference);
        }
        if (typeof parsed.hapticsEnabled === "boolean") {
          setHapticsEnabled(parsed.hapticsEnabled);
        }
        if (parsed.toolGuidance && typeof parsed.toolGuidance === "object") {
          setToolGuidance((current) => ({
            ...current,
            ...parsed.toolGuidance
          }));
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setHydrated(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    const payload: PersistedPreferences = {
      language,
      numeralStyle,
      themePreference,
      hapticsEnabled,
      toolGuidance,
      calculatorPreferences
    };

    const serialized=JSON.stringify(payload);
    writes.current=writes.current.then(()=>AsyncStorage.setItem(STORAGE_KEY,serialized)).catch(()=>undefined);
  }, [language, numeralStyle, themePreference, hapticsEnabled, toolGuidance, calculatorPreferences, hydrated]);

  const resolvedTheme: ResolvedTheme =
    themePreference === "system"
      ? systemScheme === "dark"
        ? "dark"
        : "light"
      : themePreference;

  const setLanguage = (value: AppLanguage) => {
    setLanguageState(value);
    setNumeralStyle(defaultNumeralStyleForLanguage(value));
  };

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      preferencesHydrated: hydrated,
      calculatorPreferences,
      setCalculatorPreferences: (patch: Partial<CalculatorPreferences>) => setCalculatorPreferencesState(current => normalizeCalculatorPreferences({ ...current, ...patch })),
      resetCalculatorPreferences: () => { setCalculatorPreferencesState(calculatorDefaults); setHapticsEnabled(true); },
      resetAllSettings: () => { setLanguage("en"); setThemePreference("system"); setHapticsEnabled(true); setCalculatorPreferencesState(calculatorDefaults); setToolGuidance({ percentage: false, discount: false, unit: false, age: false, date: false }); },
      numeralStyle,
      setNumeralStyle,
      themePreference,
      setThemePreference,
      resolvedTheme,
      hapticsEnabled,
      setHapticsEnabled,
      toolGuidance,
      setToolGuidanceEnabled: (tool: ToolGuidanceId, enabled: boolean) =>
        setToolGuidance((current) => ({ ...current, [tool]: enabled }))
    }),
    [language, numeralStyle, themePreference, resolvedTheme, hapticsEnabled, toolGuidance, calculatorPreferences, hydrated]
  );

  return <AppPreferencesContext.Provider value={value}>{children}</AppPreferencesContext.Provider>;
}

export function useAppPreferences() {
  const value = useContext(AppPreferencesContext);
  if (!value) throw new Error("useAppPreferences must be used within AppPreferencesProvider");
  return value;
}
