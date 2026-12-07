# Privacy Policy — حساب فارسی / حساب دری

Last updated: 2026-12-07

## Summary

The MVP is designed as an offline-first calculator. It does not require an account, advertising SDK, payment system, or cloud synchronization. Core calculations do not require a backend connection.

## Personal information

No personal information is required to use the MVP.

## Data stored on the device

The application stores only data needed for local functionality:

- calculation history,
- current calculator draft,
- calculator mode and angle preference,
- language and numeral preference,
- appearance preference,
- haptic preference,
- saved tool inputs, recent and favorite tools, and conversion pairs.

This information is stored locally on the user's device.

## Network use

Primary calculator functionality does not require network access. Percentage, discount, scientific calculations, unit conversion, age calculations, date calculations, settings, and history are designed to work offline.

The optional currency converter requests a public USD-based rate snapshot from the calculator Render service. The service retrieves daily reference data from the exchange-api project (jsDelivr or its mirror). The request contains no entered amounts or selected currencies. Ordinary network metadata, such as IP address, may be processed by hosting services. The last valid snapshot is cached locally and can be removed using Clear saved tool data. Rates older than seven days are not used.

## Calculation contents

The application does not intentionally transmit calculation expressions, calculation results, entered dates, or financial amounts to a server.

## Analytics

The MVP does not include an analytics service. If privacy-conscious analytics are introduced in a future version, calculation operands, results, user-entered dates, and financial values must not be included in analytics events.

## Accounts, payments, and advertising

The MVP has:

- no user accounts,
- no subscriptions or paid feature restrictions,
- no payment processing,
- no advertising SDK.

## Clearing local information

Calculation history can be cleared from the History screen or Settings. The application asks for confirmation before clearing all history. Settings also provides a separate confirmed action to clear saved tool inputs, favorites, and recent tools.

## Future changes

If future versions introduce cloud sync, analytics, additional network services, accounts, payments, or other network services, this policy must be updated before those capabilities are released.
