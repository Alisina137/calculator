# Project State

## Product objective
Fast, free, Persian/Dari-first mobile calculator for everyday calculations.

## Product specification
Authoritative Product Specification supplied 2026-09-22.

## Technology stack
- React Native 0.86
- Expo SDK 57
- TypeScript
- Expo Router
- AsyncStorage local persistence
- Local-first architecture
- No backend / authentication / billing for MVP

## Architecture decision
Flutter was replaced before substantive feature implementation because the local Flutter toolchain was unavailable/heavy for the user's development environment. Product requirements and phase outcomes remain unchanged.

## Current phase
Phase 15 — Release candidate; automated and physical-device acceptance pending

## Phase 1 completed outcomes
- Expo/React Native project foundation
- RTL-first application layout
- Three-destination bottom navigation
- Persian and Dari language variants
- Persian/Latin numeral formatting utility
- Light/dark/system appearance foundation
- Settings foundation
- Reusable calculator/tool controls
- Calculator shell, Tools, History, Settings screens
- TypeScript strict configuration

## Phase 2 completed outcomes
- Safe on-device expression parser with no eval/arbitrary code execution
- Addition, subtraction, multiplication and division
- Operator precedence
- Unary negative values
- Decimal input protection
- Contextual percentage behavior
- ± sign toggle
- AC and backspace
- Live result preview
- Divide-by-zero and malformed-expression messages
- Floating-point cleanup
- Input protection for repeated decimals and consecutive operators

## Phase 3 implemented outcomes
- Local calculation history
- Automatic save only when = finalizes a calculation
- History capped at 500 newest entries
- Reuse result from history
- Reuse full expression from history
- Delete individual history items
- Clear all history from History and Settings
- Date/time shown for history entries
- Persistent calculator draft restoration
- Persistent scientific/basic mode
- Persistent DEG/RAD setting
- Persistent language, numeral, appearance and haptic preferences
- Scientific mode without clearing current expression
- Scientific mode automatically switches to a landscape two-panel keypad
- Compact scientific calculator icon toggles simple/scientific modes
- Parentheses
- sin, cos and tan
- log and ln
- square root
- x² and xʸ
- π and e
- factorial
- reciprocal
- DEG/RAD with DEG as default
- Scientific domain and overflow error handling

## Phase 4 implemented outcomes
- Percentage calculator with four modes: percent of value, ratio percentage, percentage increase and percentage decrease
- Discount calculator with original price, discount percentage and optional quantity
- Discount outputs for saved amount, final price, quantity total and total savings
- Offline unit converter with length, mass, area, volume, temperature, speed, data size and time
- Immediate unit conversion and source/target swap
- Age calculator supporting Solar Hijri and Gregorian input
- Exact age in years, months and days
- Total age in days and next-birthday information
- Date difference calculator with exact calendar difference and total days
- Date arithmetic for days, weeks, months and years
- Add/subtract date operations
- Calendar-date arithmetic that does not use local-time timestamps for date differences
- Validated localized numeric/date inputs and Persian/Dari-first result presentation

## Phase 5 implemented outcomes
- Persian/Dari terminology pass across everyday tools
- Dari-specific percentage terminology and result wording
- Persian/Latin numeral presentation preserved independently from stored numeric values
- Persian decimal and grouping separators in Persian numeral mode
- Canonical normalization of Persian, Arabic-Indic and Latin digits and separators
- Localized decimal key presentation
- Persian (Iran) vs Dari/Afghanistan locale selection for history timestamps
- Solar Hijri/Gregorian tool labels and date presentation refinement
- Semantic screen-reader labels for calculator operators and scientific functions
- Accessibility selected-state semantics for settings and tool choices
- Visible selected-state checkmarks so state is not communicated by color alone
- Expanded invisible touch targets for compact/scientific keys
- Large-text resilience improvements for tool result rows and calculator labels
- LTR mathematical expressions/results preserved inside RTL application screens
- Tool input accessibility labels and canonical digit handling

## Phase 6 implemented outcomes
- Storage-write failures no longer interrupt active calculations
- Corrupted stored history remains filtered during restoration
- App-level render error boundary prevents raw stack traces from becoming the user experience
- Clear-all history now requires destructive-action confirmation from History and Settings
- Lightweight automated regression test runner added
- Automated calculation engine coverage for arithmetic, precedence, decimals, negatives, percentages, powers and scientific functions
- Automated Persian/Arabic-Indic/Latin numeral normalization coverage
- Automated Gregorian leap-year, Solar Hijri conversion and month-end date coverage
- Automated conversion-family and common unit conversion coverage
- Combined `npm run verify` command for typecheck + regression tests
- MVP release version set to 1.0.0 with initial Android/iOS build numbers
- EAS preview and production build profiles added
- Privacy documentation added
- Persian/Dari store-listing metadata drafted
- Release/regression checklist added for all seven critical journeys
- Security/privacy release checks documented
- Final production asset and store-submission blockers explicitly documented

## Verification status
Phase 1 TypeScript checking passed locally on 2026-09-22.
Phase 2 was implemented and pulled locally.
Phase 3 is implemented and has been exercised on-device during UI refinement; full acceptance verification remains pending.
Phase 4 TypeScript checking passed locally on 2026-09-22; device runtime verification is in progress.
Phase 5 source is implemented; local TypeScript and device runtime verification are pending after pull.
Phase 6 source is implemented.
Automated verification passed locally on 2026-09-22: TypeScript check passed and all 13 regression tests passed with 0 failures.
Final physical-device regression and release asset/store preparation remain pending.

## Known limitations / release blockers
- Age/date tools use typed year/month/day entry rather than a graphical date picker to keep the MVP dependency-light and offline.
- Large-text and screen-reader behavior still require real-device acceptance testing.
- History is local-only by product design.
- Production icon, Android adaptive/themed icon, splash icon and Google Play feature graphic are now generated by the project and wired into app configuration; they still require final visual review.
- Real Google Play phone screenshots are not yet captured.
- Privacy policy page is prepared but GitHub Pages (or another public host) still needs to be enabled and verified before submission.
- Developer/support email still needs to be entered in Play Console.
- Signed Android production build, physical-device regression, Play policy questionnaires and account-level release steps remain manual release operations.

## Next milestone
Run release verification, create/install the preview APK, complete physical-device testing, capture real Play screenshots, then build and submit the production AAB.


## SDW v8 deployment baseline
- Workflow authority updated to Software Development Workflow v8.
- Client scope is mobile-only; Netlify is intentionally not used.
- Expo Update is configured for SDK 57 with the existing EAS project identity.
- EAS preview uses the `preview` channel/environment and Android APK output.
- EAS production uses the `production` channel/environment and Android App Bundle output.
- Runtime compatibility uses the Expo fingerprint policy.
- Routine compatible JS/TS/UI/asset changes should use EAS Update; native/runtime changes require a new build.
- A minimal Render API is included for service health, release metadata and the public privacy-policy endpoint.
- Calculator calculations/history remain local-first and do not depend on backend availability.
- No database is required for the current backend because it stores no application records.

- Active Render API: https://calculator-api-alisina.onrender.com (manual deploys; auto-deploy disabled).
- Public privacy policy: https://calculator-api-alisina.onrender.com/privacy and is linked from mobile Settings.


## Phase 7 implemented outcomes
- Added dedicated sign toggle (±) to the standard calculator keypad.
- Added persistent calculator memory controls: MC, MR, M+ and M−.
- Added persistent ANS support for the most recent successful result.
- Added repeat-equals behavior for the last applicable arithmetic operation.
- Routed keypad entry through smart input helpers for operator replacement, decimal protection and implicit multiplication.
- Added implicit multiplication support in the evaluation engine for expressions such as 2π, 2(3+4) and 2sin(30).
- Added clearer C/AC behavior and long-press backspace to clear the current expression.
- Connected the existing haptics preference to calculator, memory and scientific controls using the platform vibration capability without adding a native dependency.
- Moved scientific-mode entry to a dedicated header control and retained an in-mode exit control.
- Added persistent memory and last-answer state using AsyncStorage.
- Added duplicate-history protection for identical consecutive finalized calculations.
- Added a specific unmatched-parenthesis calculation error.
- Expanded automated regression coverage for smart input rules, repeat-equals extraction, implicit multiplication and malformed expressions.

## Phase 7 verification
- GitHub Full App Verification run #35 passed on main after the Phase 7 implementation.
- No new native dependency was introduced; Phase 7 is compatible with the existing EAS Update runtime.
- Render backend and Netlify are unchanged for this mobile-only calculator phase.

## Next milestone
Phase 8 — Scientific Calculator 2.0.


## Phase 8 implemented outcomes
- Added a dedicated `2nd` scientific layer without crowding the primary scientific keypad.
- Added inverse trigonometric functions: asin, acos and atan, with DEG/RAD-aware output.
- Added hyperbolic functions: sinh, cosh and tanh.
- Added eˣ and 10ˣ exponential functions.
- Added nth-root entry using an editable power template.
- Added absolute value, floor and ceiling functions.
- Added modulo arithmetic and a safe random-number function.
- Improved scientific power/root behavior for selected expressions and completed results.
- Added clearer DEG/RAD control within the scientific control group.
- Scientific mode now preserves its saved state while allowing responsive portrait or landscape use instead of forcing landscape only.
- Added a portrait scientific layout and retained the compact two-panel landscape layout.
- Added visual grouping for scientific controls, primary functions and secondary/constant rows.
- Tightened trigonometric domain handling, including undefined tangent values and inverse-trig domains.
- Improved numeric-domain handling so NaN-style power/domain cases return math-domain errors instead of overflow.
- Expanded scientific input helpers and smart backspace support for all Phase 8 functions.
- Added automated regression coverage for inverse trig, hyperbolic functions, exponentials, modulo, nth roots, random values and domain failures.

## Phase 8 verification
- GitHub Full App Verification run #43 passed on main after the Phase 8 implementation.
- Dependency compatibility, TypeScript, automated tests, Expo Doctor, Android export, release assets and Render API verification all passed.
- No new native dependency was introduced, so Phase 8 is compatible with the existing EAS Update runtime.
- Render backend and Netlify are unchanged for this mobile-only phase.

## Next milestone
Phase 9 — History 2.0.

## Phase 8.1 deployment reliability (verification pending)
- The December 7 preview APK runtime is f508aad76699f23b7c1edf9f0ec887a119550028. Expo fingerprint comparison with the manual Phase 8 update identified a change to the package.json test script as the only difference between those two recorded fingerprints.
- Restored the original npm test command and registered all calculator-input regression tests through the existing calculation test entry point. Do not change package.json scripts merely to register new tests. Native-affecting scripts must remain fingerprinted.
- The dependency lockfile is committed. Use npm ci for reproducible installs. GitHub Actions uses a pinned EAS CLI and only publishes verified phase-completion or manually dispatched preview updates for a runtime with a finished matching APK. No native build or production publish is automatic.
- Linux CI previously computed a third fingerprint; do not assume compatibility until the new CI and device checks confirm it. Runtime mismatch must block publication. Never force an incompatible runtime.

## Phase 8.2 compact calculator layout
- Reduced portrait numeric key width from 20.5% to 18.5%, numeric label size from 24 to 22, and row gap from 9 to 6. Preserve the compact landscape layout and touch targets.
- Scientific portrait keys are 40 high with smaller gaps and a flexible display; overflow remains scrollable.
- Portrait header mode control now toggles both directions with a scientific (√π) or simple (+−) icon according to the current mode. Landscape retains the simple-mode icon in the scientific control row. Existing expressions and calculation state are preserved.
- JavaScript/TypeScript-only update; native runtime settings unchanged. Device layout acceptance remains pending.

## Phase 9 — History 2.0 (implementation; verification pending)
- Local history grouped by Today, Yesterday and Older; localized date/time and numerals.
- Expression/result search with normalized digits/operators, All/Favorites filter, persisted pin state, full expression/result reuse, native share, and one-step undo for single deletion.
- Confirmed clear-all remains destructive and includes favorites; it invalidates undo. History remains local and capped at 500 newest records; favorites do not exempt entries from the cap. Undo restores the last deleted entry in its chronological place.
- Existing v1 history key preserved; legacy entries migrate on read, malformed records are filtered, and history writes are serialized. Virtualized SectionList handles 500 records.
- All new tests registered via the existing test entry point without changing package.json or native runtime settings.

## Phase 9.1 — Calculator navigation and landscape refinement
- Removed the calculator screen title and header settings control; the scientific mode toggle remains at the top left.
- Settings is a real fourth tab after Calculator, Tools and History, retaining its existing /settings route and all preferences. Bottom navigation stays visible on the Settings screen.
- Scientific mode requests a landscape orientation lock; simple mode requests portrait. The scientific keypad retains its two-panel layout and simple-mode exit icon. Portrait fallback is retained only for unsupported orientation requests or rotation transitions, so the user can always exit scientific mode.
- No native dependency, app configuration, or runtime policy changes. Physical-device rotation and navigation acceptance remain pending.

## Phase 9.2 — Scientific keypad alignment
- Landscape scientific and numeric panels use five equal 34-point rows with 6-point vertical gaps and equal 34-point utility-row space.
- Scientific-to-simple control is in the utility row above division; memory controls remain available. Both layers retain their functions, with Random additionally accessible in the primary layer and Absolute accessible in the secondary layer.
- Simple-mode header toggle and portrait fallback remain accessible. No native dependency or runtime policy change. Physical-device layout verification remains pending.

## Phase 10 — Settings & Personalization 2.0 (verification pending)
- Persistent validated number-format, startup calculator/angle, calendar and haptic-duration preferences. Original editable expressions, stored history and parser values remain canonical. Existing preferences key retained.
- Settings organized into Calculator, Number format, Appearance, Language, Data & history, Updates, About & privacy. Reset actions preserve history and current expression. Update information and Render health check use existing dependencies.
- Added formatting/migration tests without changing package scripts or native configuration. New controls have Persian and English copy; remaining languages use existing localized labels and English fallback for newly introduced text.

## Phase 11 — Tools Hub & Unit Converter 2.0 (verification pending)
- Categories/search, favorite and recent tools, responsive cards and persistent local tool inputs; shared result card retained. Converter expanded to 16 families, searchable selectors, recent/favorite pairs, animated swap, all-unit outputs and formatting precision. Legacy data-unit factors retained for compatibility. Fuel economy uses reciprocal conversions; absolute-zero and nonfinite values validated. No native or runtime configuration changes.

- Saved tool data has its own confirmed deletion action in Settings. Privacy policy source updated; public Render policy deployment remains a separate manual release task. Added 5 regression test cases. New tool/converter UI labels use Persian and English, with existing tool translation support retained.

## Phase 12 — Financial & Everyday Calculators (verification pending)
- Six new offline tools: tip/bill split, tax/VAT (inclusive or exclusive), fixed-rate monthly loan/EMI with amortization schedule, monthly-compounded savings with end-of-month contributions, profit/margin/markup, and two-package price-per-unit comparison. Inputs use one consistent unspecified currency and unit basis. These are estimates, not lender quotes, tax rules or investment advice.
- Tools Hub expanded to eleven tools with Finance filter, search, favorites, recent use and persistent inputs. Existing local-data deletion includes all new tool drafts. New labels are English/Persian, with English fallback for other languages.
- Financial inputs validate grouping, finite values, rate limits (0–1000%), whole month periods (1–600), positive quantities and zero denominator cases. Ten new regression cases use existing npm test entry point. No dependencies or native settings changed.

## Phase 12.1 — Clear and backspace visual distinction
- AC/C uses dark red with white bold text; backspace uses light red with a dark red icon in both light and dark themes, including compact scientific landscape. Pressed states retain their red palette. Existing key sizes, positions and actions are unchanged. No new native dependencies or runtime changes. CI and device acceptance pending.

## Phase 12.2 — Compact settings and key colors
- Shared modal-backed dropdown selector replaces expanded single-choice option rows for startup mode, angle, calendar, vibration duration, decimal display, decimal precision (0–14), notation, appearance, numeral system and language. Existing switches and action buttons retained; selections remain persisted. Selected option indicated with a checkmark; modal can be closed via cancel or Android back. Reduced group padding while keeping 48dp selection targets.
- AC/C red lightened (#B91C1C light, #DC2626 dark); backspace background changed to neutral light gray (#E5E7EB) with dark gray icon (#374151). Pressed states coordinated. Applies to portrait and landscape. No native changes. Verification and device acceptance pending.

## Phase 13 — Currency Converter + Render Integration (verification pending)
- Daily USD reference snapshots from fawazahmed0/exchange-api (jsDelivr and mirror), fixed upstream URLs, cached server responses, timeouts, retry cooldown, request coalescing and validated stale fallback. GET /api/rates returns public rates, date, source and fetch time. No provider API key. Rates are indicative, not market quotes.
- Searchable selectors, swap, refresh, cached rates, manual override, dates, attribution and persisted inputs. Seven-day maximum age; older than two days explicitly stale. Amounts and pairs never sent to backend. Existing clear saved tool data removes cache.
- 28 currency codes including AFN, USD, EUR, PKR, IRR; availability depends on upstream. No fabricated rates. Four client and three backend test cases. Public Render deployment and device acceptance pending.

## Phase 14 — UI/UX and accessibility polish (verification pending)
- Stronger muted text and accessible accent/solid-action tokens, retaining prior red clear and gray backspace palette. Shared tool headers, 48dp controls, visible focus, result/error announcements and safe back navigation. Localized shared Back/Result labels for all 20 current languages.
- System reduced-motion preference supported by shared press animations, bottom navigation and stack transitions. Responsive portrait key sizing and scroll fallback, same aligned landscape rows and mode switch. No calculation engine or native dependencies changed.
- Added four contrast, responsive sizing and localization regression tests. Device checks for TalkBack, font scale, orientation and motion remain required; no blanket accessibility certification claimed.

- Extended selected-state contrast, accessible modal semantics and compact controls across Settings, History, Tools, currency/unit selectors and date picker. Reduced-motion preference also controls selector modal transitions and unit swap animation. Scientific keypad scroll fallback keeps both panels together on short landscape screens.

## Phase 15 — Final quality audit (verification pending)
- Fixed exponential result reuse, expression length guard, standard accessible key activation and long-press reset, startup hydration gate, serialized preferences, asynchronous equals race, expired currency screen request guard, invalid day/date range and safe duration handling, next birthday range boundary, nonfinite everyday tool results.
- Added five release regression tests. No native dependency, fingerprint policy, package scripts, or app identifiers changed.
- Final source audit and release guide updated. Physical-device acceptance, full localization of new tool labels, dependency audit triage, live upstream rate response, Play production AAB and console declarations are not certified by source CI alone.

## Phase 15.1 — Simplified tools and separated settings sections
- Tools title, global tool selector and three category tabs remain fixed above the scrollable card list. Default Everyday tools includes Unit converter; Currency converter moves to Finance. Removed All, Favorites and Conversion category tabs, search input, favorite stars and visible recent shortcuts. The global selector lists all twelve tools grouped by category and opens any directly. Existing tool draft data, unit-pair favorites and history favorites are preserved; legacy tool favorite metadata is retained locally to avoid destructive migration.
- Settings title is fixed above the scrollable content. Distinct light/dark card surfaces, tinted section headers, borders, shadows and more inter-card separation improve hierarchy without changing preferences or compact selectors. Device visual acceptance pending. No native configuration changes.

## Phase 15.2 — Consistent tool guides
- Reuse the shared ToolScreen guide and accessible checkbox for Tax/VAT, Loan/EMI, Savings, Profit and Currency, plus Tip and Price per unit for consistent Everyday tools. All 12 tools now have independent persisted visibility flags, default hidden; legacy values restored safely and Reset all settings clears all flags. New guide body copy English/Persian with English fallback in other languages; existing translated toggle labels unchanged. Detailed financial instructions moved into the guide; compact disclaimer and currency source/rate information remain visible. Two regression tests cover guide coverage and migration. No native changes; device acceptance pending.

## Phase 15.3 — Minimal Updates card and unified pickers
- Updates card shows the running Expo update's creation/publication date in local date/time formatting (not an inferred installation time), or Not available if no date is provided, and one Check for updates button. Download and restart are offered via transient confirmation dialogs; progress and failures handled without permanently showing runtime/channel/ID metadata. No automatic restart without user confirmation.
- Shared PickerPopup with separate full-screen dismissible backdrop, native close/back support and reduced-motion setting; shared SymbolView down/up chevron with theme-aware tint and compact background. Applied to Settings selectors including language, global tool picker, unit category/from/to/precision, currency selectors. Calendar picker also supports outside dismissal without committing partial date and uses a real calendar icon. Tapping inside or scrolling never triggers backdrop selection. No new native dependency.

## Phase 15.4 — Calculator keypad placement and organization
- Preserved all 20 standard keys. Memory row MC, M+, M−, MR, ANS; active M indicator on MR. Mode toggle directly above division in both modes; portrait and landscape fallback share the same five scientific rows and paired secondary positions. All mathematical actions and AC/backspace colors and long-press behavior unchanged.
- Stable scientific text size (13dp landscape, 14dp portrait), larger compact memory labels and shared adaptive landscape row height (34–48dp), 44dp portrait scientific keys. Narrow screens retain scroll fallback and aligned panels; actual handset ergonomics pending. Added three regression tests. No native dependency changes.

## Phase 15.5 — Approved scientific landscape balance
- Scientific and standard panels divide available width 45:55, excluding the 10dp gutter. Removed the empty scientific utility-row spacer; five compact scientific rows start beside the memory row, with distributed gaps to match the bottom of the right keypad. Key heights and order are unchanged. Reduced landscape display minimum and surrounding padding. Memory-only left inset scales with safe screen width (up to 28dp), keeping the mode toggle over division. Portrait and all calculator actions unchanged. Added layout regression test; physical device acceptance pending.

## Phase 15.5.1 — Exact landscape panel widths
- Device feedback showed the previous flex-grow ratio did not match the intended width. Replace flexible/intrinsic panel sizing with explicit numeric widths based on the measured ScrollView viewport, subtracting the two 8dp content paddings and 10dp inter-panel gutter exactly once. Scientific receives 45% and standard receives the remaining 55%, with no flex growth or shrink. Measurement updates on rotation; safe-area-aware estimate until first layout. Memory inset uses the same measured width. Preserve compact row heights, button order, padding, portrait layout, and previous actions. Added multi-width mathematical regression; on-device visual acceptance still required.

## Phase 15.5.2 — Equal-width landscape mode switch
- Use one measured numeric key width for all four columns and the mode switch, accounting for three 10dp gaps. Fix the switch directly above division; memory group fills only the remaining space and retains the previously approved inset. Preserve 45/55 panel split, key heights, portrait mode and actions. Added width and alignment regression test; device acceptance pending.
