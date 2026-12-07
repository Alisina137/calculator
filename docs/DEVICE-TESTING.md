# Physical Device Testing — Release Candidate

## Goal

Verify the signed/release-like app on a real Android phone before store submission.

## Required device pass

### 1. Launch and persistence
- Cold launch the app.
- Confirm Calculator is the initial screen.
- Enter an unfinished expression, background the app, reopen it, and confirm the draft remains.
- Kill the app completely, reopen it, and confirm persisted settings/history still load.

### 2. Standard calculator
- 12 + 8 = 20
- 44 ÷ 11 = 4
- 0.1 + 0.2 displays cleanly
- repeated decimal input does not create malformed numbers
- consecutive operators remain recoverable
- division by zero shows a localized error
- long expressions do not crash

### 3. History
- Finalize a calculation.
- Confirm it appears in History.
- Reuse result.
- Reuse expression.
- Delete one entry.
- Clear all and confirm the destructive confirmation dialog appears.

### 4. Scientific mode
- Enter an expression before enabling scientific mode and confirm it is preserved.
- Rotate to scientific landscape mode.
- Confirm every scientific and standard keypad row is fully visible.
- Test sin(30) in DEG = 0.5.
- Test sqrt(81) = 9.
- Test 5! = 120.
- Toggle DEG/RAD and confirm it persists.

### 5. Everyday tools
- Percentage: 15% of 2000 = 300.
- Discount: 2000 at 20% = 1600, saving 400.
- Unit conversion: 1 km = 1000 m.
- Age: valid Solar Hijri date returns a valid age.
- Age: future birth date produces a friendly error.
- Date difference: same date returns zero.
- Date arithmetic: Gregorian 2024/01/31 + 1 month = 2024/02/29.

### 6. Localization
- Test Persian/Dari wording where available; the current language picker consolidates legacy Dari into Persian.
- Check actual localized terminology; record remaining Dari-specific wording gaps.
- Switch Persian ↔ Latin numerals.
- Confirm only presentation changes; numeric results remain identical.
- Paste mixed Persian/Latin digits into tool fields.

### 7. RTL/LTR
- Persian/Dari labels remain RTL.
- Mathematical expressions/results remain LTR.
- No controls overlap in portrait or landscape.
- No page-level horizontal scrolling appears.

### 8. Appearance
- Test Light.
- Test Dark.
- Test System.
- Change system theme while the app is open.

### 9. Accessibility
- Enable large system text.
- Confirm calculator and tool screens remain usable.
- Confirm selected choices remain visible with the checkmark.
- With TalkBack, verify operator labels such as ضرب and تقسیم.
- Verify scientific functions announce meaningful names.
- Verify touch targets remain easy to use.

### 10. Offline
- Enable airplane mode.
- Restart the app.
- Confirm standard/scientific calculator, percentage, discount, unit conversion, age, date, history and settings all work.

## Pass criteria

The physical-device pass is complete when:
- no crash occurs;
- no clipped keypad rows remain;
- no raw NaN/Infinity/stack trace is visible;
- all critical calculations return expected values;
- offline use works;
- Persian/Dari and numeral modes work;
- history persists;
- accessibility and RTL behavior are acceptable.

## Phase 14 additional acceptance
- Check light/dark text contrast, AC/C white text and gray backspace icon, selected controls, focus border, tool headers in English/Persian/Arabic.
- Enable Android Remove animations and confirm shared buttons and tab/stack transitions remain usable without scaling animations; disable it and confirm animations return.
- Try small portrait screens and large font settings; scroll the keypad if required. Confirm landscape rows and toggle above division remain unchanged. Use TalkBack for back navigation, tool input names, selected tab, result and error announcements.
- Test all 12 tools including offline manual currency conversion and stale rate fallback. Verify Settings selectors, saved inputs and History reuse/undo.

## Phase 15 release acceptance (not pre-checked)
- Reuse 1e+20 and 1e-12 results, then multiply by 2; verify no parser error.
- Hold backspace to clear, release, then tap it normally. Test single press through TalkBack.
- Enter day zero, out-of-range Jalali dates and an extreme duration; confirm validation instead of crash.
- Cold-launch with existing data, rapidly calculate/edit while history writes, and verify no input disappears.
- Check all 12 tools: percentage 15% of 2000 = 300; discount 2000 at 20% = 1600; 1 km = 1000 m; age/date leap-year tests; bill 100 + 20% / 4 = 30 each; tax 120 inclusive at 20% = 100 net; loan 1200 at 0% for 12 months = 100/month; savings 1000 + 100/month at 0% for 12 months = 2200; cost 80 sale 100 = 20 profit / 20% margin / 25% markup; packages 10/2 vs 12/3 choose B; manual currency 100 at entered rate 70 = 7000.
- Online refresh currency rates and inspect date/source; repeat in airplane mode with cached rates. Verify no claim of live Kabul market price.
- Confirm all four tabs, compact settings, AC/backspace colors, mode toggle position, 2nd layer, history search/pin/undo, font scale and dark mode.
- Record APK version, EAS update ID, phone/Android version, language, test result and any screenshots. Do not approve release until critical journeys pass.

## Phase 15.1 — Tools and Settings layout
- Scroll Tools and Settings: title stays fixed; Tools selector and three categories stay fixed. Everyday has five tools including Unit converter; Finance has five including Currency converter; Date & time has two. Open each of twelve tools from the global selector; back returns to Tools. No All/Favorites/Conversion tabs, search input or tool star buttons. Unit-pair and History favorites still work. Check seven Settings cards and shadows in both themes and Persian/English, including long labels and larger font sizes.

## Phase 15.2 — Tool guidance
- In all 12 tools, enable the Tool Guide checkbox, verify purpose, inputs and result, disable it, reopen, and verify independent persistence across tools and restart. Existing guide preferences survive upgrade; reset all settings hides every guide. Test Persian and English, dark theme and TalkBack checkbox state. Currency source and stale-rate warnings remain visible with guide hidden.

## Phase 15.3 — Updates and selectors
- Verify Settings Updates shows only date and check button. Check on an up-to-date device, offline, and when a compatible update is available. Cancel download/restart, then retry; confirm date changes only when running a newer update. Date denotes running update creation time, not install time.
- Open every Settings dropdown, global tool selector, unit category/source/destination/precision, currency source/destination and calendar date picker. Tap dimmed area: closes without changing values. Tap inside blank space, search, scroll: stays open. Check close button, Android back and selection. Test RTL, dark mode, and reduced motion.

## Phase 15.4 — Keypad placement
- Check standard 20 keys are unchanged in both orientations. Toggle mode directly above division; confirm memory order MC M+ M− MR ANS and active M next to MR after M+, disappearing after MC. Toggle 2nd and verify ln/eˣ, log/10ˣ, sqrt/nth root, inverse trig, stationary absolute value, random, constants and rounding. Confirm all scientific functions accessible on landscape and portrait fallback. Test both themes, RTL, small phones, scroll fallback and alignment. No change to backspace long-press behavior.

## Phase 15.5 — Scientific landscape balance
- Verify left scientific panel is 45% and right standard panel 55% of usable keypad width excluding the gutter. Scientific top row starts beside memory controls, compact keys remain unchanged in height, both panels end together. MC M+ M− MR ANS are inset to the right, mode toggle remains above division. Confirm both 2nd layers, small-screen scroll fallback, light/dark and RTL; basic portrait layout unchanged.

## Phase 15.5.1 — Exact landscape width acceptance
- In landscape, measure the outer left and right panel bounds excluding the 10dp inter-panel gutter; left/(left+right) should be 0.45 (within device pixel rounding). Confirm primary/2nd layers do not change panel width; rotate and switch mode; verify memory inset, compact height, bottom alignment, RTL and portrait unchanged.

## Phase 15.5.2 — Mode switch size
- In scientific landscape compare switch bounds to division, multiplication, and equals: equal width, same right edge, same height. Confirm memory controls remain inset and usable and both mode directions work; no portrait changes.
