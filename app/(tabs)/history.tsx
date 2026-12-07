import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, SectionList, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AnimatedPressable } from "@/components/AnimatedPressable";
import { useAppPreferences } from "@/context/AppPreferencesContext";
import { useCalculator } from "@/context/CalculatorContext";
import { t } from "@/i18n/translations";
import { historyCopy } from "@/i18n/historyCopy";
import { colorsFor } from "@/theme/colors";
import { formatPreferredResult } from "@/preferences/calculatorPreferences";
import { displayDigits } from "@/utils/numerals";
import { rowDirection, textAlignment, textDirection } from "@/i18n/languages";
import { filterHistory, groupHistory, type HistorySection } from "@/calculation/history";
import type { HistoryEntry } from "@/calculation/types";

export default function HistoryScreen() {
  const { language, numeralStyle, resolvedTheme, calculatorPreferences } = useAppPreferences();
  const { history, reuseResult, reuseExpression, deleteHistory, clearHistory,
    togglePin, canUndoDelete, undoDelete, dismissUndo, hydrated } = useCalculator();
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState(false);
  const colors = colorsFor(resolvedTheme);
  const copy = historyCopy(language);
  const row = rowDirection(language);
  const align = textAlignment(language);
  const direction = textDirection(language);
  const textStyle = { textAlign: align, writingDirection: direction } as const;
  const filtered = useMemo(() => filterHistory(history, query, favorites), [history, query, favorites]);
  // Recompute calendar boundaries on each render so returning after midnight refreshes the groups.
  const sections = groupHistory(filtered);
  const formatter = useMemo(() => new Intl.DateTimeFormat(language + "-u-nu-latn", {
    dateStyle: "medium", timeStyle: "short"
  }), [language]);
  const format = (value: string) => displayDigits(value, numeralStyle);

  const confirmClear = () => Alert.alert(t(language, "confirmClearHistoryTitle"),
    t(language, "confirmClearHistoryBody") + "\n" + copy.clearWarning + " (" + format(String(history.length)) + ")",
    [{ text: t(language, "cancel"), style: "cancel" },
     { text: t(language, "confirm"), style: "destructive", onPress: () => { void clearHistory(); setQuery(""); setFavorites(false); } }]);

  const shareEntry = async (entry: HistoryEntry) => {
    try { await Share.share({ message: format(entry.expression) + " = " + format(entry.result) }); }
    catch { Alert.alert(copy.shareError); }
  };

  const reuse = (entry: HistoryEntry, expression: boolean) => {
    if (expression) reuseExpression(entry); else reuseResult(entry);
    router.replace("/");
  };

  const action = (label: string, onPress: () => void, options: { selected?: boolean; danger?: boolean; small?: boolean } = {}) => (
    <AnimatedPressable accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={options.selected === undefined ? undefined : { selected: options.selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.action, options.small && styles.smallAction,
        { borderColor: options.selected || pressed ? colors.primary : colors.border,
          backgroundColor: options.selected || pressed ? colors.primarySoft : colors.surface }]}>
      <Text style={[styles.actionText, { color: options.danger ? colors.danger : options.selected ? colors.accentText : colors.text, writingDirection: direction }]}>{label}</Text>
    </AnimatedPressable>
  );

  const renderEntry = ({ item }: { item: HistoryEntry }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.meta, { flexDirection: row }]}>
        <Text style={[styles.date, textStyle, { color: colors.text }]}>{format(formatter.format(new Date(item.createdAt)))}</Text>
        {action(item.pinned ? "★ " + copy.unpin : "☆ " + copy.pin, () => void togglePin(item.id), { selected: !!item.pinned, small: true })}
      </View>
      <AnimatedPressable accessibilityRole="button" accessibilityLabel={t(language, "reuseResult") + ": " + format(item.result)}
        onPress={() => reuse(item, false)} style={styles.calculation}>
        <Text style={[styles.expression, { color: colors.text }]}>{format(item.expression)}</Text>
        <Text style={[styles.result, { color: colors.text }]}>= {format(formatPreferredResult(item.result, calculatorPreferences))}</Text>
      </AnimatedPressable>
      <View style={[styles.actions, { flexDirection: row }]}>
        {action(t(language, "reuseExpression"), () => reuse(item, true))}
        {action(t(language, "reuseResult"), () => reuse(item, false))}
        {action(copy.share, () => void shareEntry(item))}
        {action(t(language, "delete"), () => void deleteHistory(item.id), { danger: true })}
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.page}>
        <View style={[styles.header, { flexDirection: row }]}>
          <Text accessibilityRole="header" style={[styles.title, textStyle, { color: colors.text }]}>{t(language, "history")}</Text>
          {hydrated && history.length > 0 ? action(t(language, "clearAll"), confirmClear, { danger: true, small: true }) : null}
        </View>
        {hydrated && history.length > 0 ? (
          <>
            <View style={[styles.searchRow, { flexDirection: row, backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={{ color: colors.text, fontSize: 20 }}>⌕</Text>
              <TextInput accessibilityLabel={copy.search} placeholder={copy.search} placeholderTextColor={colors.muted}
                value={query} onChangeText={setQuery} autoCorrect={false} autoCapitalize="none"
                returnKeyType="search" style={[styles.search, textStyle, { color: colors.text }]} />
              {!!query && action("×", () => setQuery(""), { small: true })}
            </View>
            <View style={[styles.filterRow, { flexDirection: row }]}>
              {action(copy.all, () => setFavorites(false), { selected: !favorites })}
              {action("★ " + copy.favorites, () => setFavorites(true), { selected: favorites })}
            </View>
            <Text accessibilityLiveRegion="polite" style={[styles.count, textStyle, { color: colors.text }]}>
              {format(String(filtered.length))} / {format(String(history.length))}
            </Text>
          </>
        ) : null}
        {canUndoDelete && (
          <View accessibilityLiveRegion="polite" style={[styles.undo, { flexDirection: row, backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.undoText, textStyle, { color: colors.text }]}>{copy.deleted}</Text>
            {action(copy.undo, () => void undoDelete(), { small: true })}
            {action(copy.dismiss, dismissUndo, { small: true })}
          </View>
        )}
        <SectionList<HistoryEntry, HistorySection>
          sections={sections} keyExtractor={item => item.id} renderItem={renderEntry}
          renderSectionHeader={({ section }) => <Text accessibilityRole="header" style={[styles.sectionTitle, textStyle, { color: colors.text, backgroundColor: colors.background }]}>{copy[section.key]}</Text>}
          stickySectionHeadersEnabled={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
          initialNumToRender={8} maxToRenderPerBatch={8} windowSize={7}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.emptyIcon, { color: colors.primary }]}>{hydrated ? "↺" : "…"}</Text>
            <Text style={[styles.emptyTitle, { color: colors.text, writingDirection: direction }]}>{!hydrated ? copy.loading : history.length ? copy.noResults : t(language, "historyEmptyTitle")}</Text>
            {hydrated && history.length === 0 && <Text style={[styles.emptyBody, { color: colors.text, writingDirection: direction }]}>{t(language, "historyEmptyBody")}</Text>}
            {hydrated && history.length > 0 && action(copy.resetFilters, () => { setQuery(""); setFavorites(false); }, { small: true })}
          </View>}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  page: { flex: 1, paddingHorizontal: 16, paddingTop: 8, gap: 8 },
  header: { minHeight: 48, alignItems: "center", justifyContent: "space-between", gap: 8 },
  title: { fontSize: 25, fontWeight: "800", flexShrink: 1 },
  searchRow: { borderWidth: 1, borderRadius: 14, minHeight: 48, alignItems: "center", paddingHorizontal: 12, gap: 8 },
  search: { flex: 1, fontSize: 16, minHeight: 46, paddingVertical: 6 },
  filterRow: { gap: 8 },
  count: { fontSize: 12, fontWeight: "600" },
  list: { paddingBottom: 20, flexGrow: 1 },
  sectionTitle: { fontSize: 14, fontWeight: "800", paddingVertical: 10 },
  card: { borderRadius: 17, padding: 12, marginBottom: 9, borderWidth: StyleSheet.hairlineWidth, gap: 9 },
  meta: { justifyContent: "space-between", alignItems: "center", gap: 8 },
  date: { fontSize: 12, flex: 1 },
  calculation: { paddingVertical: 3, gap: 6 },
  expression: { fontSize: 16, textAlign: "left", writingDirection: "ltr" },
  result: { fontSize: 25, fontWeight: "800", textAlign: "left", writingDirection: "ltr" },
  actions: { flexWrap: "wrap", gap: 6 },
  action: { flexGrow: 1, flexBasis: "44%", minHeight: 48, borderWidth: 1, borderRadius: 11,
    justifyContent: "center", alignItems: "center", paddingHorizontal: 7, paddingVertical: 6 },
  smallAction: { flexBasis: "auto", flexGrow: 0, flexShrink: 1, minHeight: 44 },
  actionText: { fontSize: 12, fontWeight: "700", textAlign: "center" },
  undo: { padding: 8, borderRadius: 13, alignItems: "center", gap: 6, flexWrap: "wrap" },
  undoText: { flex: 1, fontSize: 13, fontWeight: "600" },
  empty: { borderRadius: 18, padding: 20, gap: 10, alignItems: "center", borderWidth: StyleSheet.hairlineWidth, marginTop: 20 },
  emptyIcon: { fontSize: 36 },
  emptyTitle: { fontSize: 19, fontWeight: "800", textAlign: "center" },
  emptyBody: { fontSize: 15, lineHeight: 22, textAlign: "center" }
});
