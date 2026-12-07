import { Stack } from "expo-router";
import { ActivityIndicator,View } from "react-native";
import { MotionProvider,useReducedMotion } from "@/context/MotionContext";
import { colorsFor } from "@/theme/colors";
import { StatusBar } from "expo-status-bar";
import { AppPreferencesProvider, useAppPreferences } from "@/context/AppPreferencesContext";
import { ToolsWorkspaceProvider,useToolsWorkspace } from "@/context/ToolsWorkspaceContext";
import { CalculatorProvider,useCalculator } from "@/context/CalculatorContext";
import { AppErrorBoundary } from "@/components/AppErrorBoundary";

function RootNavigator() {
  const { resolvedTheme,preferencesHydrated } = useAppPreferences();
  const {hydrated:calculatorReady}=useCalculator();
  const {hydrated:toolsReady}=useToolsWorkspace();
  const reduced=useReducedMotion();

  return (
    <>
      <StatusBar style={resolvedTheme === "dark" ? "light" : "dark"} />
      {!preferencesHydrated||!calculatorReady||!toolsReady ? <View style={{flex:1,alignItems:"center",justifyContent:"center",backgroundColor:colorsFor(resolvedTheme).background}}><ActivityIndicator size="large" color={colorsFor(resolvedTheme).accentText}/></View> : <Stack
        screenOptions={{
          headerShown: false,
          animation: reduced ? "none" : "slide_from_left",
          contentStyle:{backgroundColor:colorsFor(resolvedTheme).background}
        }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>}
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
