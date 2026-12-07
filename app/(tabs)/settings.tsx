import { Alert, Linking, Modal, ScrollView, StyleSheet, Switch, Text, View, Vibration } from "react-native";
import Constants from "expo-constants";
import * as Updates from "expo-updates";
import { SafeAreaView } from "react-native-safe-area-context";
import { AnimatedPressable } from "@/components/AnimatedPressable";
import { useAppPreferences } from "@/context/AppPreferencesContext";
import { useToolsWorkspace } from "@/context/ToolsWorkspaceContext";
import { useCalculator } from "@/context/CalculatorContext";
import { t } from "@/i18n/translations";
import { historyCopy } from "@/i18n/historyCopy";
import { displayDigits } from "@/utils/numerals";
import { rowDirection, supportedLanguages, textAlignment, textDirection } from "@/i18n/languages";
import { numeralStyleOptionsForLanguage } from "@/i18n/numeralStyles";
import { colorsFor } from "@/theme/colors";
import type { AppLanguage, NumeralStyle, ThemePreference } from "@/context/AppPreferencesContext";
import { useState } from "react";
import { API_BASE_URL, PRIVACY_POLICY_URL } from "@/config/backend";
import { formatPreferredResult, hapticDuration, type CalculatorPreferences } from "@/preferences/calculatorPreferences";

export default function SettingsScreen() {
  const prefs = useAppPreferences();
  const { clearHistory, history, setAngleUnit, setScientificMode } = useCalculator();
  const p = prefs.calculatorPreferences;
  const { clearWorkspace } = useToolsWorkspace();
  const [health, setHealth] = useState<"idle" | "checking" | "ok" | "unavailable">("idle");
  const [updateStatus, setUpdateStatus] = useState<"idle" | "checking" | "available" | "current" | "unavailable" | "downloaded">("idle");
  const label = (english: string, persian: string) => prefs.language === "fa" ? persian : english;
  const colors = colorsFor(prefs.resolvedTheme);
  const align = textAlignment(prefs.language);
  const direction = textDirection(prefs.language);
  const row = rowDirection(prefs.language);

  const common = { theme: prefs.resolvedTheme, language: prefs.language };
  const patch = (value: Partial<CalculatorPreferences>) => prefs.setCalculatorPreferences(value);
  const subtitle = (value: string) => <Text style={[styles.subheading, {color: colors.text, textAlign: align, writingDirection: direction}]}>{value}</Text>;
  const body = (value: string) => <Text style={[styles.body, {color: colors.text, textAlign: align, writingDirection: direction}]}>{value}</Text>;
  const button = (title: string, onPress: () => void, danger = false, disabled = false) =>
    <AnimatedPressable accessibilityRole="button" accessibilityLabel={title} disabled={disabled} accessibilityState={{disabled}}
      onPress={onPress} style={({pressed}) => [styles.option, {backgroundColor: pressed ? colors.primarySoft : colors.background, borderColor: colors.border, opacity: disabled ? 0.5 : 1}]}>
      <Text style={[styles.optionText, {color: danger ? colors.danger : colors.text, writingDirection: direction}]}>{title}</Text>
    </AnimatedPressable>;
  const toggle = (title: string, value: boolean, onChange: (value: boolean) => void) =>
    <View style={[styles.switchRow, {flexDirection: row}]}>
      <Text style={[styles.switchLabel, {color: colors.text, textAlign: align, writingDirection: direction}]}>{title}</Text>
      <Switch accessibilityLabel={title} value={value} onValueChange={onChange}/>
    </View>;

  const checkHealth = async () => {
    setHealth("checking");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(API_BASE_URL + "/health", {signal: controller.signal});
      const data = await response.json();
      setHealth(response.ok && data.status === "ok" ? "ok" : "unavailable");
    } catch { setHealth("unavailable"); }
    finally { clearTimeout(timer); }
  };
  const checkUpdate = async () => {
    if (!Updates.isEnabled) { setUpdateStatus("unavailable"); return; }
    setUpdateStatus("checking");
    try {
      const result = await Updates.checkForUpdateAsync();
      setUpdateStatus(result.isAvailable ? "available" : "current");
    } catch { setUpdateStatus("unavailable"); }
  };
  const downloadUpdate = async () => {
    setUpdateStatus("checking");
    try {
      const result = await Updates.fetchUpdateAsync();
      setUpdateStatus(result.isNew ? "downloaded" : "current");
    } catch { setUpdateStatus("unavailable"); }
  };
  const confirmReset = (all: boolean) => {
    const title = all ? label("Reset all settings", "بازنشانی همه تنظیمات") : label("Reset calculator preferences", "بازنشانی تنظیمات ماشین حساب");
    Alert.alert(title, label("Restore defaults? Your calculation history and current expression will remain.", "تنظیمات پیش‌فرض بازگردانده شود؟ تاریخچه و عبارت فعلی حفظ می‌شوند."),
      [{text: t(prefs.language, "cancel"), style: "cancel"}, {text: label("Reset", "بازنشانی"), onPress: () => {
        if (all) prefs.resetAllSettings(); else prefs.resetCalculatorPreferences();
        setAngleUnit("DEG"); setScientificMode(false);
      }}]);
  };

  const confirmClearHistory = () => {
    Alert.alert(
      t(prefs.language, "confirmClearHistoryTitle"),
      t(prefs.language, "confirmClearHistoryBody") + "\n" + historyCopy(prefs.language).clearWarning + " (" + displayDigits(String(history.length), prefs.numeralStyle) + ")",
      [
        { text: t(prefs.language, "cancel"), style: "cancel" },
        {
          text: t(prefs.language, "confirm"),
          style: "destructive",
          onPress: () => void clearHistory()
        }
      ]
    );
  };

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.header, { flexDirection: row }]}>
          <Text style={[styles.title, { color: colors.text, textAlign: align, writingDirection: direction }]}>{t(prefs.language, "settings")}</Text>
        </View>

        <SettingGroup title={t(prefs.language, "calculator")} {...common}>
          {subtitle(label("Startup mode", "حالت هنگام آغاز"))}
          <OptionRow<CalculatorPreferences["defaultMode"]> {...common} value={p.defaultMode} onChange={defaultMode => patch({defaultMode})}
            options={[["remember", label("Remember last mode","آخرین حالت")], ["basic", t(prefs.language,"basicMode")], ["scientific", t(prefs.language,"scientific")]]}/>
          {subtitle(label("Startup angle unit", "واحد زاویه هنگام آغاز"))}
          <OptionRow<CalculatorPreferences["defaultAngle"]> {...common} value={p.defaultAngle} onChange={defaultAngle => patch({defaultAngle})}
            options={[["remember",label("Remember last unit","آخرین واحد")],["DEG","DEG"],["RAD","RAD"]]}/>
          {body(label("Startup choices apply the next time the app starts.","تنظیمات آغاز در اجرای بعدی برنامه اعمال می‌شود."))}
          {subtitle(label("Default calendar", "تقویم پیش‌فرض"))}
          <OptionRow<CalculatorPreferences["defaultCalendar"]> {...common} value={p.defaultCalendar} onChange={defaultCalendar => patch({defaultCalendar})}
            options={[["auto",label("Automatic","خودکار")],["gregorian",label("Gregorian","میلادی")],["jalali",label("Solar Hijri","هجری شمسی")]]}/>
          {toggle(t(prefs.language,"haptics"), prefs.hapticsEnabled, prefs.setHapticsEnabled)}
          {prefs.hapticsEnabled && <>
            {subtitle(label("Vibration duration", "مدت لرزش"))}
            <OptionRow<CalculatorPreferences["hapticStrength"]> {...common} value={p.hapticStrength} onChange={hapticStrength => {patch({hapticStrength}); Vibration.vibrate(hapticDuration(8,hapticStrength));}}
              options={[["light",label("Short","کوتاه")],["normal",label("Normal","معمولی")],["strong",label("Long","طولانی")]]}/>
          </>}
          {button(label("Reset calculator preferences","بازنشانی تنظیمات ماشین حساب"),()=>confirmReset(false))}
        </SettingGroup>

        <SettingGroup title={label("Number format","قالب اعداد")} {...common}>
          {subtitle(label("Decimal display","نمایش اعشار"))}
          <OptionRow<CalculatorPreferences["decimalMode"]> {...common} value={p.decimalMode} onChange={decimalMode => patch({decimalMode})}
            options={[["auto",label("Automatic (trim zeros)","خودکار (حذف صفرها)")],["fixed",label("Fixed decimals","اعشار ثابت")]]}/>
          {subtitle(label("Decimal precision","دقت اعشار"))}
          <View style={styles.precisionRow}>
            {button("−",()=>patch({precision:Math.max(0,p.precision-1)}),false,p.precision===0)}
            <Text accessibilityLiveRegion="polite" style={[styles.precisionValue,{color:colors.text}]}>{displayDigits(String(p.precision),prefs.numeralStyle)}</Text>
            {button("+",()=>patch({precision:Math.min(14,p.precision+1)}),false,p.precision===14)}
          </View>
          {subtitle(label("Scientific notation","نماد علمی"))}
          <OptionRow<CalculatorPreferences["notation"]> {...common} value={p.notation} onChange={notation => patch({notation})}
            options={[["auto",label("Automatic","خودکار")],["plain",label("Plain","معمولی")],["scientific",label("Scientific","علمی")]]}/>
          {toggle(label("Thousands separators","جداکننده هزارگان"),p.grouping,grouping=>patch({grouping}))}
          <View style={[styles.sample,{backgroundColor:colors.background,borderColor:colors.border}]}>
            {subtitle(label("Result preview","پیش‌نمایش نتیجه"))}
            <Text style={[styles.sampleNumber,{color:colors.text}]}>{displayDigits(formatPreferredResult("12345.6789",p),prefs.numeralStyle)}</Text>
          </View>
          {body(label("Only result previews and history display change. Editable expressions and saved values retain their original precision.","فقط نمایش نتیجه و تاریخچه تغییر می‌کند. دقت اصلی عبارت‌ها و مقادیر ذخیره‌شده حفظ می‌شود."))}
        </SettingGroup>

        <SettingGroup title={t(prefs.language,"appearance")} {...common}>
          <OptionRow<ThemePreference> {...common} value={prefs.themePreference} onChange={prefs.setThemePreference}
            options={[["system",t(prefs.language,"system")],["light",t(prefs.language,"light")],["dark",t(prefs.language,"dark")]]}/>
        </SettingGroup>
        <SettingGroup title={t(prefs.language,"language")} {...common}>
          <LanguageSelect {...common} value={prefs.language} onChange={prefs.setLanguage}/>
          {subtitle(t(prefs.language,"numerals"))}
          <OptionRow<NumeralStyle> {...common} value={prefs.numeralStyle} onChange={prefs.setNumeralStyle}
            options={numeralStyleOptionsForLanguage(prefs.language).map(item=>[item.id,item.label+" "+item.sample] as const)}/>
          {body(label("Numeral style changes how digits appear, not their mathematical value.","نوع اعداد فقط شکل نمایش رقم‌ها را تغییر می‌دهد، نه مقدار ریاضی آن‌ها."))}
        </SettingGroup>
        <SettingGroup title={label("Data & history","داده‌ها و تاریخچه")} {...common}>
          {body(label("Saved calculations: ","محاسبات ذخیره‌شده: ")+displayDigits(String(history.length),prefs.numeralStyle))}
          {button(t(prefs.language,"clearHistory"),confirmClearHistory,true,history.length===0)}
          {button(label("Clear saved tool data","پاک کردن داده‌های ابزارها"),()=>Alert.alert(label("Clear saved tool data?","داده‌های ابزارها پاک شود؟"),label("Removes saved inputs, recent tools, favorites and unit pairs.","ورودی‌ها، ابزارهای اخیر، علاقه‌مندی‌ها و جفت واحدها پاک می‌شوند."),[{text:t(prefs.language,"cancel"),style:"cancel"},{text:t(prefs.language,"confirm"),style:"destructive",onPress:clearWorkspace}]),true)}
          {button(label("Reset all settings","بازنشانی همه تنظیمات"),()=>confirmReset(true),true)}
        </SettingGroup>
        <SettingGroup title={label("Updates","به‌روزرسانی‌ها")} {...common}>
          {body(label("Channel: ","کانال: ")+(Updates.channel ?? "—"))}
          {body(label("Runtime: ","نسخه اجرا: ")+(Updates.runtimeVersion ?? "—"))}
          {body(label("Update ID: ","شناسه به‌روزرسانی: ")+(Updates.updateId ?? "—"))}
          {body(Updates.isEmbeddedLaunch ? label("Running bundled version","نسخه همراه برنامه") : label("Running downloaded update","نسخه دریافت‌شده"))}
          {body(updateStatus==="checking"?label("Checking…","در حال بررسی…"):updateStatus==="available"?label("An update is available","به‌روزرسانی موجود است"):updateStatus==="current"?label("No newer compatible update found","نسخه جدید سازگار یافت نشد"):updateStatus==="downloaded"?label("Downloaded. Restart to apply.","دریافت شد. برای اعمال دوباره اجرا کنید."):updateStatus==="unavailable"?label("Update service unavailable","سرویس به‌روزرسانی در دسترس نیست"):label("Compatible updates are checked on startup.","به‌روزرسانی سازگار هنگام آغاز بررسی می‌شود."))}
          {button(label("Check for updates","بررسی به‌روزرسانی"),()=>void checkUpdate(),false,updateStatus==="checking")}
          {updateStatus==="available" && button(label("Download update","دریافت به‌روزرسانی"),()=>void downloadUpdate())}
          {updateStatus==="downloaded" && button(label("Restart to apply","اجرای مجدد"),()=>void Updates.reloadAsync().catch(()=>setUpdateStatus("unavailable")))}
        </SettingGroup>
        <SettingGroup title={label("About & privacy","درباره و حریم خصوصی")} {...common}>
          {subtitle(t(prefs.language,"appName"))}
          {body(label("App version: ","نسخه برنامه: ")+(Constants.expoConfig?.version ?? "—"))}
          {body(label("Native build: ","شماره ساخت: ")+(Constants.nativeBuildVersion ?? "—"))}
          {body(t(prefs.language,"privacyBody"))}
          {button(t(prefs.language,"privacy"),()=>void Linking.openURL(PRIVACY_POLICY_URL).catch(()=>Alert.alert(label("Unable to open privacy policy","باز کردن حریم خصوصی ممکن نیست"))))}
          {subtitle(label("Render API status","وضعیت سرویس"))}
          {body(health==="checking"?label("Checking…","در حال بررسی…"):health==="ok"?label("Online","آنلاین"):health==="unavailable"?label("Unreachable — calculations still work offline","در دسترس نیست — محاسبات آفلاین کار می‌کنند"):label("Not checked","بررسی نشده"))}
          {button(label("Check service status","بررسی وضعیت سرویس"),()=>void checkHealth(),false,health==="checking")}
        </SettingGroup>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingGroup({ title, theme, language, children }: { title: string; theme: "light" | "dark"; language: AppLanguage; children: React.ReactNode }) {
  const colors = colorsFor(theme);
  const align = textAlignment(language);
  const direction = textDirection(language);
  return (
    <View style={[styles.group, { backgroundColor: colors.surface }]}>
      <Text style={[styles.groupTitle, { color: colors.text, textAlign: align, writingDirection: direction }]}>{title}</Text>
      <View style={styles.groupBody}>{children}</View>
    </View>
  );
}

function LanguageSelect({
  value,
  onChange,
  theme,
  language
}: {
  value: AppLanguage;
  onChange: (value: AppLanguage) => void;
  theme: "light" | "dark";
  language: AppLanguage;
}) {
  const [open, setOpen] = useState(false);
  const colors = colorsFor(theme);
  const direction = textDirection(language);
  const row = rowDirection(language);
  const selectedLanguage =
    supportedLanguages.find((item) => item.id === value) ?? supportedLanguages[0];

  return (
    <>
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel={selectedLanguage.nativeName}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.languageSelect,
          {
            flexDirection: row,
            backgroundColor: pressed ? colors.primarySoft : colors.background,
            borderColor: open || pressed ? colors.primary : colors.border
          }
        ]}
      >
        <Text
          style={[
            styles.languageSelectText,
            { color: colors.text, writingDirection: direction }
          ]}
        >
          {selectedLanguage.nativeName}
        </Text>
        <Text style={[styles.languageChevron, { color: colors.muted }]}>⌄</Text>
      </AnimatedPressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.languageOverlay}>
          <View
            style={[
              styles.languageModal,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border
              }
            ]}
          >
            <View style={[styles.languageModalHeader, { flexDirection: row }]}>
              <Text
                style={[
                  styles.languageModalTitle,
                  { color: colors.text, writingDirection: direction }
                ]}
              >
                {t(language, "language")}
              </Text>
              <AnimatedPressable
                accessibilityRole="button"
                accessibilityLabel={t(language, "cancel")}
                onPress={() => setOpen(false)}
                style={styles.languageClose}
              >
                <Text style={[styles.languageCloseText, { color: colors.muted }]}>×</Text>
              </AnimatedPressable>
            </View>

            <ScrollView
              style={styles.languageList}
              contentContainerStyle={styles.languageListContent}
              showsVerticalScrollIndicator={false}
            >
              {supportedLanguages.map((item) => {
                const selected = item.id === value;
                return (
                  <AnimatedPressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityLabel={item.nativeName}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      onChange(item.id);
                      setOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.languageOption,
                      {
                        flexDirection: row,
                        backgroundColor:
                          selected || pressed ? colors.primarySoft : colors.background,
                        borderColor:
                          selected || pressed ? colors.primary : colors.border
                      }
                    ]}
                  >
                    <Text
                      style={[
                        styles.languageOptionText,
                        {
                          color: selected ? colors.primary : colors.text,
                          writingDirection: item.rtl ? "rtl" : "ltr"
                        }
                      ]}
                    >
                      {item.nativeName}
                    </Text>
                    {selected ? (
                      <Text style={[styles.languageCheck, { color: colors.primary }]}>✓</Text>
                    ) : null}
                  </AnimatedPressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

function OptionRow<T extends string>({
  value,
  options,
  onChange,
  theme,
  language
}: {
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
  theme: "light" | "dark";
  language: AppLanguage;
}) {
  const colors = colorsFor(theme);
  const direction = textDirection(language);
  return (
    <View style={styles.options}>
      {options.map(([optionValue, label]) => {
        const selected = optionValue === value;
        return (
          <AnimatedPressable
            key={optionValue}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={() => onChange(optionValue)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: selected || pressed ? colors.primarySoft : colors.background,
                borderColor: selected || pressed ? colors.primary : colors.border
              }
            ]}
          >
            <Text style={[styles.optionText, { color: selected ? colors.primary : colors.text, writingDirection: direction }]}>
              {selected ? `✓ ${label}` : label}
            </Text>
          </AnimatedPressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 18, paddingBottom: 36, gap: 14 },
  header: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "flex-start", marginBottom: 4 },
  title: { fontSize: 27, fontWeight: "800", writingDirection: "rtl" },
  back: { width: 46, height: 46, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  backText: { fontSize: 24, fontWeight: "700" },
  group: { padding: 18, borderRadius: 24 },
  groupTitle: { fontSize: 17, fontWeight: "800", textAlign: "right", writingDirection: "rtl" },
  groupBody: { marginTop: 12, gap: 10 },
  subheading: { fontSize: 14, fontWeight: "700", marginTop: 4 },
  precisionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  precisionValue: { fontSize: 22, fontWeight: "800" },
  sample: { padding: 12, borderRadius: 13, borderWidth: 1, gap: 6 },
  sampleNumber: { fontSize: 24, fontWeight: "700", writingDirection: "ltr", textAlign: "left" },
  switchLabel: { flex: 1, fontSize: 14, fontWeight: "600", marginHorizontal: 4 },
  options: { gap: 9 },
  languageSelect: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "space-between"
  },
  languageSelectText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700"
  },
  languageChevron: {
    fontSize: 22,
    fontWeight: "700"
  },
  languageOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.42)",
    padding: 20,
    alignItems: "center",
    justifyContent: "center"
  },
  languageModal: {
    width: "100%",
    maxWidth: 440,
    maxHeight: "78%",
    borderWidth: 1,
    borderRadius: 24,
    padding: 16
  },
  languageModalHeader: {
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12
  },
  languageModalTitle: {
    fontSize: 20,
    fontWeight: "800"
  },
  languageClose: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center"
  },
  languageCloseText: {
    fontSize: 30,
    lineHeight: 32
  },
  languageList: {
    maxHeight: 470
  },
  languageListContent: {
    gap: 8,
    paddingBottom: 4
  },
  languageOption: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "space-between"
  },
  languageOptionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700"
  },
  languageCheck: {
    fontSize: 17,
    fontWeight: "900"
  },
  option: { minHeight: 48, borderRadius: 15, borderWidth: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  optionText: { fontSize: 15, fontWeight: "700", textAlign: "center", writingDirection: "rtl" },
  switchRow: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  body: { fontSize: 15, lineHeight: 23, textAlign: "right", writingDirection: "rtl" },
  privacyLink: { minHeight: 48, marginTop: 14, borderRadius: 15, borderWidth: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 12 }
});
