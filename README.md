# Persian/Dari Calculator

A Persian/Dari-first, RTL-first, offline-first mobile calculator built with React Native, Expo and TypeScript.

## Current feature set

- standard calculator with live result
- scientific mode with DEG/RAD
- searchable local calculation history with favorites, sharing and undo
- percentage calculator
- discount calculator
- offline unit converter (16 categories)
- tip/bill splitter, tax/VAT, loan/EMI, savings, profit/margin/markup and unit-price comparison
- currency converter with daily reference data through Render, cached rates and offline manual rates
- Solar Hijri and Gregorian age calculator
- date difference and date arithmetic
- Persian/Dari wording
- Persian/Latin numeral display
- light/dark/system appearance
- local persistence, no account; network access is optional for reference currency rates and updates

## Stack

- React Native 0.86
- Expo SDK 57
- Expo Router
- TypeScript
- AsyncStorage

## Local setup

```powershell
cd D:\projects\calculator
npm ci
npx expo start --clear
```

## Verification

Run the complete automated source verification:

```powershell
npm run verify
```

This runs:

1. TypeScript checking
2. regression tests for calculations, tools, storage normalization, date boundaries, localization, currency and accessibility

## Preview updates

The CI workflow publishes compatible Android preview updates after successful verification. Do not create another APK for JS-only changes. If CI has not published an update, after verification use `npx eas-cli@28.2.0 update --channel preview --platform android --environment preview --message "Verified preview update"`. Do not override a mismatched runtime fingerprint.

## Release builds

Preview Android:

```powershell
npx eas-cli build --profile preview --platform android
```

Production Android:

```powershell
npx eas-cli build --profile production --platform android
```

See:

- `docs/PRIVACY.md`
- `docs/STORE-METADATA.md`
- `docs/RELEASE-CHECKLIST.md`
- `docs/PROJECT-STATE.md`

## Google Play release preparation

Run:

```powershell
npm ci
npm run verify:release
```

The repository now configures:

- Android API 36 through Expo SDK 57
- generated launcher/adaptive/themed icons
- configured splash screen
- Google Play 512×512 icon
- Google Play 1024×500 feature graphic
- preview APK profile
- production AAB profile
- internal and production EAS submission profiles
- privacy policy and Play Console declarations guide

See `docs/GOOGLE-PLAY-SUBMISSION.md`.

Final publishing still requires real-device testing/screenshots and Play Console account-level actions.
