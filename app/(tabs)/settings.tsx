import { PickerPopup, SelectChevron } from "@/components/PickerPopup";
import { formatRunningUpdateDate } from "@/utils/updateDate";
import { Alert, Linking, ScrollView, StyleSheet, Switch, Text, View, Vibration } from "react-native";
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
import { useRef, useState } from "react";
import { API_BASE_URL, PRIVACY_POLICY_URL } from "@/config/backend";
import { formatPreferredResult, hapticDuration, type CalculatorPreferences } from "@/preferences/calculatorPreferences";

export default function SettingsScreen() {
  const prefs = useAppPreferences();
  const { clearHistory, history, setAngleUnit, setScientificMode } = useCalculator();
  const p = prefs.calculatorPreferences;
  const { clearWorkspace } = useToolsWorkspace();
  const [health, setHealth] = useState<"idle" | "checking" | "ok" | "unavailable">("idle");
  const [updateStatus, setUpdateStatus] = useState<"idle" | "checking" | "downloading" | "restarting">("idle");
  const updateBusy = useRef(false);
  const downloadedUpdate = useRef(false);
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
  const showUpdateError = () => Alert.alert(label("Updates unavailable","به‌روزرسانی در دسترس نیست"),label("Could not check or download an update. Try again with an internet connection.","بررسی یا دریافت به‌روزرسانی ممکن نبود. با اتصال اینترنت دوباره تلاش کنید."));
  const restartUpdate = async () => {
    if(updateBusy.current)return;
    updateBusy.current=true;setUpdateStatus("restarting");
    try { await Updates.reloadAsync(); }
    catch { showUpdateError(); }
    finally { updateBusy.current=false;setUpdateStatus("idle"); }
  };
  const promptRestart = () => Alert.alert(
    label("Update ready","به‌روزرسانی آماده است"),
    label("Restart the app to apply the downloaded update?","برای اعمال به‌روزرسانی دریافت‌شده برنامه دوباره اجرا شود؟"),
    [{text:label("Later","بعداً"),style:"cancel"},{text:label("Restart","اجرای مجدد"),onPress:()=>void restartUpdate()}]
  );
  const downloadUpdate = async () => {
    if(updateBusy.current)return;
    updateBusy.current=true;setUpdateStatus("downloading");
    try {
      const result=await Updates.fetchUpdateAsync();
      if(result.isNew){downloadedUpdate.current=true;promptRestart();}
      else Alert.alert(label("No new update downloaded","به‌روزرسانی جدید دریافت نشد"),label("Check again or restart the app to apply an already downloaded update.","دوباره بررسی کنید یا برای اعمال به‌روزرسانی دریافت‌شده، برنامه را دوباره اجرا کنید."));
    } catch { showUpdateError(); }
    finally { updateBusy.current=false;setUpdateStatus("idle"); }
  };
  const checkUpdate = async () => {
    if(updateBusy.current)return;
    if(downloadedUpdate.current){promptRestart();return;}
    if(!Updates.isEnabled){showUpdateError();return;}
    updateBusy.current=true;setUpdateStatus("checking");
    try {
      const result=await Updates.checkForUpdateAsync();
      if(result.isAvailable){
        Alert.alert(label("Update available","به‌روزرسانی موجود است"),label("Download the latest compatible update?","آخرین به‌روزرسانی سازگار دریافت شود؟"),
          [{text:t(prefs.language,"cancel"),style:"cancel"},{text:label("Download","دریافت"),onPress:()=>void downloadUpdate()}]);
      }else{
        Alert.alert(label("You're up to date","برنامه به‌روز است"),label("No newer compatible update was found.","به‌روزرسانی سازگار جدیدی یافت نشد."));
      }
    } catch { showUpdateError(); }
    finally { updateBusy.current=false;setUpdateStatus("idle"); }
  };
  const runningUpdateDate=formatRunningUpdateDate(Updates.createdAt,prefs.language);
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
      <View style={[styles.header, { flexDirection: row, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.text, textAlign: align, writingDirection: direction }]}>{t(prefs.language, "settings")}</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

        <SettingGroup title={t(prefs.language, "calculator")} {...common}>
          {subtitle(label("Startup mode", "حالت هنگام آغاز"))}
          <SettingSelect<CalculatorPreferences["defaultMode"]> {...common} title={label("Startup mode", "حالت هنگام آغاز")} value={p.defaultMode} onChange={defaultMode => patch({defaultMode})}
            options={[["remember", label("Remember last mode","آخرین حالت")], ["basic", t(prefs.language,"basicMode")], ["scientific", t(prefs.language,"scientific")]]}/>
          {subtitle(label("Startup angle unit", "واحد زاویه هنگام آغاز"))}
          <SettingSelect<CalculatorPreferences["defaultAngle"]> {...common} title={label("Startup angle unit", "واحد زاویه هنگام آغاز")} value={p.defaultAngle} onChange={defaultAngle => patch({defaultAngle})}
            options={[["remember",label("Remember last unit","آخرین واحد")],["DEG","DEG"],["RAD","RAD"]]}/>
          {body(label("Startup choices apply the next time the app starts.","تنظیمات آغاز در اجرای بعدی برنامه اعمال می‌شود."))}
          {subtitle(label("Default calendar", "تقویم پیش‌فرض"))}
          <SettingSelect<CalculatorPreferences["defaultCalendar"]> {...common} title={label("Default calendar", "تقویم پیش‌فرض")} value={p.defaultCalendar} onChange={defaultCalendar => patch({defaultCalendar})}
            options={[["auto",label("Automatic","خودکار")],["gregorian",label("Gregorian","میلادی")],["jalali",label("Solar Hijri","هجری شمسی")]]}/>
          {toggle(t(prefs.language,"haptics"), prefs.hapticsEnabled, prefs.setHapticsEnabled)}
          {prefs.hapticsEnabled && <>
            {subtitle(label("Vibration duration", "مدت لرزش"))}
            <SettingSelect<CalculatorPreferences["hapticStrength"]> {...common} title={label("Vibration duration", "مدت لرزش")} value={p.hapticStrength} onChange={hapticStrength => {patch({hapticStrength}); Vibration.vibrate(hapticDuration(8,hapticStrength));}}
              options={[["light",label("Short","کوتاه")],["normal",label("Normal","معمولی")],["strong",label("Long","طولانی")]]}/>
          </>}
          {button(label("Reset calculator preferences","بازنشانی تنظیمات ماشین حساب"),()=>confirmReset(false))}
        </SettingGroup>

        <SettingGroup title={label("Number format","قالب اعداد")} {...common}>
          {subtitle(label("Decimal display","نمایش اعشار"))}
          <SettingSelect<CalculatorPreferences["decimalMode"]> {...common} title={label("Decimal display","نمایش اعشار")} value={p.decimalMode} onChange={decimalMode => patch({decimalMode})}
            options={[["auto",label("Automatic (trim zeros)","خودکار (حذف صفرها)")],["fixed",label("Fixed decimals","اعشار ثابت")]]}/>
          {subtitle(label("Decimal precision","دقت اعشار"))}
          <SettingSelect<string> {...common} title={label("Decimal precision","دقت اعشار")}
            value={String(p.precision)} onChange={precision=>patch({precision:Number(precision)})}
            options={Array.from({length:15},(_,i)=>[String(i),displayDigits(String(i),prefs.numeralStyle)] as const)}/>
          {subtitle(label("Scientific notation","نماد علمی"))}
          <SettingSelect<CalculatorPreferences["notation"]> {...common} title={label("Scientific notation","نماد علمی")} value={p.notation} onChange={notation => patch({notation})}
            options={[["auto",label("Automatic","خودکار")],["plain",label("Plain","معمولی")],["scientific",label("Scientific","علمی")]]}/>
          {toggle(label("Thousands separators","جداکننده هزارگان"),p.grouping,grouping=>patch({grouping}))}
          <View style={[styles.sample,{backgroundColor:colors.background,borderColor:colors.border}]}>
            {subtitle(label("Result preview","پیش‌نمایش نتیجه"))}
            <Text style={[styles.sampleNumber,{color:colors.text}]}>{displayDigits(formatPreferredResult("12345.6789",p),prefs.numeralStyle)}</Text>
          </View>
          {body(label("Only result previews and history display change. Editable expressions and saved values retain their original precision.","فقط نمایش نتیجه و تاریخچه تغییر می‌کند. دقت اصلی عبارت‌ها و مقادیر ذخیره‌شده حفظ می‌شود."))}
        </SettingGroup>

        <SettingGroup title={t(prefs.language,"appearance")} {...common}>
          <SettingSelect<ThemePreference> {...common} title={t(prefs.language,"appearance")} value={prefs.themePreference} onChange={prefs.setThemePreference}
            options={[["system",t(prefs.language,"system")],["light",t(prefs.language,"light")],["dark",t(prefs.language,"dark")]]}/>
        </SettingGroup>
        <SettingGroup title={t(prefs.language,"language")} {...common}>
          <LanguageSelect {...common} value={prefs.language} onChange={prefs.setLanguage}/>
          {subtitle(t(prefs.language,"numerals"))}
          <SettingSelect<NumeralStyle> {...common} title={t(prefs.language,"numerals")} value={prefs.numeralStyle} onChange={prefs.setNumeralStyle}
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
          {body(label("Last update: ","آخرین به‌روزرسانی: ")+(runningUpdateDate ?? label("Not available","در دسترس نیست")))}
          {button(updateStatus==="checking"?label("Checking…","در حال بررسی…"):updateStatus==="downloading"?label("Downloading…","در حال دریافت…"):updateStatus==="restarting"?label("Restarting…","در حال اجرای مجدد…"):label("Check for updates","بررسی به‌روزرسانی"),()=>void checkUpdate(),false,updateStatus!=="idle")}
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
    <View style={[styles.group, {
      backgroundColor: theme === "dark" ? "#1C2930" : "#FFFFFF",
      borderColor: theme === "dark" ? "#34444D" : "#D4E0E7",
      shadowColor: theme === "dark" ? "#000000" : "#294B60",
      shadowOpacity: theme === "dark" ? 0.30 : 0.12
    }]}>
      <View style={[styles.groupHeader,{backgroundColor:colors.primarySoft,borderBottomColor:colors.border}]}>
        <Text accessibilityRole="header" style={[styles.groupTitle, { color: colors.accentText, textAlign: align, writingDirection: direction }]}>{title}</Text>
      </View>
      <View style={styles.groupBody}>{children}</View>
    </View>
  );
}

function LanguageSelect({ value, onChange, theme, language }: {
  value: AppLanguage;
  onChange: (value: AppLanguage) => void;
  theme: "light" | "dark";
  language: AppLanguage;
}) {
  return <SettingSelect<AppLanguage>
    title={t(language,"language")} value={value} onChange={onChange} theme={theme} language={language}
    options={supportedLanguages.map(item=>[item.id,item.nativeName] as const)}
    optionDirection={id=>supportedLanguages.find(item=>item.id===id)?.rtl ? "rtl" : "ltr"}
  />;
}

// All single-choice preferences share the same compact, modal-backed selector.
function SettingSelect<T extends string>({
  title, value, options, onChange, theme, language, optionDirection
}: {
  title: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
  theme: "light" | "dark";
  language: AppLanguage;
  optionDirection?: (id:T) => "rtl" | "ltr";
}) {
  const [open,setOpen]=useState(false);
  const colors=colorsFor(theme);
  const direction=textDirection(language);
  const row=rowDirection(language);
  const align=textAlignment(language);
  const selectedLabel=options.find(([id])=>id===value)?.[1] ?? value;
  const close=()=>setOpen(false);
  return <>
    <AnimatedPressable accessibilityRole="button"
      accessibilityLabel={title+": "+selectedLabel} accessibilityState={{expanded:open}}
      onPress={()=>setOpen(true)}
      style={({pressed})=>[styles.languageSelect,{flexDirection:row,
        backgroundColor:pressed?colors.primarySoft:colors.background,
        borderColor:pressed||open?colors.primary:colors.border}]}>
      <Text style={[styles.languageSelectText,{color:colors.text,textAlign:align,writingDirection:optionDirection?.(value)??direction}]}>{selectedLabel}</Text>
      <SelectChevron theme={theme} open={open}/>
    </AnimatedPressable>
    <PickerPopup visible={open} onClose={close}>
        <View accessibilityViewIsModal style={[styles.languageModal,{backgroundColor:colors.surface,borderColor:colors.border}]}>
          <View style={[styles.languageModalHeader,{flexDirection:row}]}>
            <Text style={[styles.languageModalTitle,{color:colors.text,textAlign:align,writingDirection:direction}]}>{title}</Text>
            <AnimatedPressable accessibilityRole="button" accessibilityLabel={t(language,"cancel")} onPress={close} style={styles.languageClose}>
              <Text style={[styles.languageCloseText,{color:colors.muted}]}>×</Text>
            </AnimatedPressable>
          </View>
          <ScrollView style={styles.languageList} contentContainerStyle={styles.languageListContent} showsVerticalScrollIndicator={true}>
            {options.map(([id,label])=>{
              const selected=id===value;
              return <AnimatedPressable key={id} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{selected}}
                onPress={()=>{onChange(id);close();}}
                style={({pressed})=>[styles.languageOption,{flexDirection:row,backgroundColor:selected||pressed?colors.primarySoft:colors.background,borderColor:selected||pressed?colors.primary:colors.border}]}>
                <Text style={[styles.languageOptionText,{color:selected?colors.accentText:colors.text,textAlign:align,writingDirection:optionDirection?.(id)??direction}]}>{label}</Text>
                {selected&&<Text style={[styles.languageCheck,{color:colors.primary}]}>✓</Text>}
              </AnimatedPressable>;
            })}
          </ScrollView>
        </View>
    </PickerPopup>
  </>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 36, gap: 18 },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, minHeight: 52, alignItems: "center", justifyContent: "flex-start", borderBottomWidth: 1, zIndex: 2 },
  title: { fontSize: 27, fontWeight: "800", writingDirection: "rtl" },
  back: { width: 46, height: 46, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  backText: { fontSize: 24, fontWeight: "700" },
  group: { borderRadius: 18, borderWidth: 1, shadowOffset: {width:0,height:3}, shadowRadius: 6, elevation: 3 },
  groupHeader: { borderTopLeftRadius: 17, borderTopRightRadius: 17, borderBottomWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
  groupTitle: { fontSize: 17, fontWeight: "800", textAlign: "right", writingDirection: "rtl" },
  groupBody: { padding: 14, gap: 8 },
  subheading: { fontSize: 14, fontWeight: "700", marginTop: 4 },
  sample: { padding: 12, borderRadius: 13, borderWidth: 1, gap: 6 },
  sampleNumber: { fontSize: 24, fontWeight: "700", writingDirection: "ltr", textAlign: "left" },
  switchLabel: { flex: 1, fontSize: 14, fontWeight: "600", marginHorizontal: 4 },
  languageSelect: {
    minHeight: 48,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10
  },
  languageSelectText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700"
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
    flex: 1,
    fontSize: 18,
    fontWeight: "800"
  },
  languageClose: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center"
  },
  languageCloseText: {
    fontSize: 30,
    lineHeight: 32
  },
  languageList: {
    flexGrow: 0,
    flexShrink: 1,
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
