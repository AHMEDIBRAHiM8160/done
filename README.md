# FarBuy Demo (HTML + CSS + vanilla JavaScript)

Clickable demo of all 18 FarBuy pages. No install, no build, no frameworks.

## Run in VS Code
1. Unzip, then `File > Open Folder` → `farbuy-demo`
2. Install the **Live Server** extension → right-click `index.html` → **Open with Live Server**
   (Double-clicking `index.html` also works.)

## Demo logins
- PIN: `1234`   · OTP (WhatsApp/SMS, withdraw, register): `123456`
- Delivery confirmation code: `482916`
- Any 10-digit phone works (e.g. 0803 456 7890)

## Try this flow
Home → pick a role → log in → **Kasuwa** → open Masara → set 50 bags + truck → **Sayi Yanzu**
→ pay (total ₦3,297,500) → tracking: "Ci gaba" twice → enter 482916 → money released
→ **Rasitoci** (two separate invoices) → **Walat** → **Cire Kuɗi** (PIN + OTP).
For a dispute: on tracking tap "Dakatar", then handle it from **/wakili** (footer link).

## Files
- `index.html`          – page shell
- `css/style.css`       – design tokens (#1B5E3A / #D99B26), 56px buttons, 18px text
- `js/data.js`          – mock listings, inputs, banks, fee rules (`calcFees`)
- `js/store.js`         – state saved in localStorage (footer "Reset demo" clears it)
- `js/i18n.js`          – `T(hausa, english, fulfulde)` helper + browser text-to-speech
- `js/views.js`         – the 18 pages
- `js/app.js`           – hash router (`#/kasuwa`, `#/biya/FB-2026-0482` …)

## Notes
- All data is fake and lives in your browser only. No backend, no real payments.
- Fulfulde: strings fall back to Hausa until a native speaker fills the 3rd argument of `T(...)`.
- Hausa/Fulfulde voice depends on voices installed on your device; otherwise it reads with a default voice.
- Escrow, wallet and NUBAN name check are simulated. A real build needs a server, a payment provider
  (e.g. Paystack/Flutterwave virtual accounts), a KYC/NIN service and a WhatsApp/SMS OTP provider.
