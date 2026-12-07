import { Stack } from "expo-router";
import { MotionProvider,useReducedMotion } from "@/context/MotionContext";
import { colorsFor } from "@/theme/colors";
import { StatusBar } from "expo-status-bar";
import { AppPreferencesProvider, useAppPreferences } from "@/context/AppPreferencesContext";
import { ToolsWorkspaceProvider } from "@/context/ToolsWorkspaceContext";
import { CalculatorProvider } from "@/context/CalculatorContext";
import { AppErrorBoundary } from "@/components/AppErrorBoundary";

function RootNavigator() {
  const { resolvedTheme } = useAppPreferences();
  const reduced=useReducedMotion();

  return (
    <>
      <StatusBar style={resolvedTheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: reduced ? "none" : "slide_from_left",
          contentStyle:{backgroundColor:colorsFor(resolvedTheme).background}
        }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppErrorBoundary>
      <AppPreferencesProvider>
        <CalculatorProvider>
          <ToolsWorkspaceProvider><MotionProvider><RootNavigator /></MotionProvider></ToolsWorkspaceProvider>
        </CalculatorProvider>
      </AppPreferencesProvider>
    </AppErrorBoundary>
  );
}
