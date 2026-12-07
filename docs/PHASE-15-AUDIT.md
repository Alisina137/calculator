# Phase 15 — release-candidate audit

Scope: source review and regression coverage for calculator, scientific mode, history, settings, 12 tools, 16 unit families, 28 currency codes, local persistence, accessibility, backend and preview CI. This is not an independent security or accessibility certification, nor a completed physical-device test.

| Area | Source outcome | Release evidence required |
|---|---|---|
| Calculation engine | Exponent reuse and bounded input fixed | CI regression tests and handset repeat/reuse |
| Date tools | Day-zero and unsupported-duration validation fixed | Jalali/Gregorian boundary tests on device |
| Everyday tools | Overflow guards | Verify all twelve tool journeys |
| Key interaction | Standard activation and long-press reset | TalkBack and physical touch |
| Persistence | Startup gate, ordered preference writes, equals race fixed | Cold start/kill/restart with saved data |
| Currency | Unmounted refresh write guarded; cache/manual fallback | Live rate response and offline behavior |
| Navigation/UI | Existing Phase 14 design retained | Small display, large text, rotation, RTL and dark theme |
| Privacy | Docs updated; no intentional amount/pair upload | Hosting and Expo log/retention review |
| Dependencies | Advisory report added to CI (nonblocking) | Review high/critical production advisories and resolve or document risk before release |
| Deployment | Preview runtime gate unchanged | Verify matching EAS group and installed device |
| Play release | Updated listing and submission guide | Signed AAB, actual API 36, manifest permissions, account declarations and tests |

Known limitations: newer screen copy is not fully translated into all 20 languages, Dari is consolidated into Persian, manual-rate mode uses user inputs, public reference rates are not cash-market quotes, no real-device performance or accessibility measurements yet. The 4096-character input guard is a chosen defensive bound. Dependency upgrades that affect native runtime must be reviewed separately; never bypass compatibility checks. No arbitrary quality score is asserted until the acceptance checks are complete.

Release gate: review CI results and dependency report, verify production endpoint and privacy URL, complete device checklist, then create the production AAB only when requested. Never publish to Google Play automatically.
