# Pawket

**Your wallet has feelings.**

Pawket is an offline iOS, Android and browser wallet with a small ginger sidekick. Track income, expenses, recurring monthly limits and savings goals. Tap, double tap, hold or stroke the cat. Earn badges and dress it up without changing any financial records.

The app uses Expo SDK 58, React Native, strict TypeScript and Expo Router. It has no account, backend, ad service, analytics SDK or remote content feed. Release builds include their JavaScript, fonts, artwork and audio. Only installation, development tools, optional build services and user-selected sharing destinations may need a connection.

## Run Pawket in a browser

Use Node.js 24 and a regular Chrome window on your Mac. No phone, simulator or Expo account is required.

```sh
cd "$HOME/Lab/Pawket"
git switch develop
npm ci
npm run web
```

Open [Pawket on localhost](http://localhost:4173). The command exports the app and serves the files only on this Mac. After the first successful visit and service worker installation, the browser can launch it offline. Use the same address each time. Stop the server with Control-C. To serve a previously exported build again, run `npm run preview:web`. After rebuilding, close any old Pawket tabs and reopen to allow the updated service worker to take over.

**Back up before clearing browser data.** Each browser profile, host and port has its own SQLite wallet. The browser wallet does not sync to the phone. Use one Pawket tab at a time. Private browsing, deleting site storage or browser storage eviction can remove your records. Settings → Backup, restore & reset lets you download unencrypted JSON and CSV files. To move a wallet between platforms, choose a JSON backup, review the preview and confirm replacement. The destination's biometric lock setting stays in place.

The browser version supports date and time inputs, pointer gestures, keyboard-accessible controls and sound after interaction. Biometric locking and native haptics remain mobile features. A full offline test was performed with Chromium. Other browsers must support WebAssembly, cross-origin isolation, shared memory and the origin private file system in workers.

### Browser development and checks

- `npm run web:dev` starts Metro with live reload on port 8083. It has separate storage and needs the development server. Use `npm run web` for offline testing.
- `npm run build:web` writes the browser app to `dist/web`. The generated service worker caches the exported application files only. No wallet data is sent to the local server.
- For a different static host, serve this directory at the root over HTTPS, serve WASM as `application/wasm`, route document requests to `index.html` and send `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` on responses. Opening the HTML directly from disk will not work.
- For repeatable browser checks, run `npx playwright install chromium` once and then `npm run test:web`. The tests start an isolated preview on port 4193 and create disposable wallets. To use a Chromium binary already installed, set `PAWKET_CHROMIUM` to its executable path.

## Start a native build on a MacBook

Use Node.js 24 with npm. Tests use Node's built-in SQLite module. Install full Xcode with an iOS simulator runtime and CocoaPods for iOS. For Android, install Android Studio with an SDK, platform tools, emulator and the JDK supported by the generated Gradle project. Set up [Expo's native development environment](https://docs.expo.dev/get-started/set-up-your-environment/) for the target device.

From this checkout on the Mac, run

```sh
cd "$HOME/Lab/Pawket"
git switch develop
npm ci
npm run check
npx expo-doctor
```

For the first simulator or emulator build, run **one** of these commands from the project root. Start an Android virtual device in Android Studio first if using Android.

```sh
npm run ios
npm run android
```

If Xcode points to Command Line Tools, open Xcode, install its requested components and select the full Xcode installation under Settings → Locations → Command Line Tools. The first build generates ignored native directories. After changing plugins or native dependencies, regenerate the native projects and rebuild. Keep native configuration in `app.json`.

Once a development build is installed, restart Metro from the same directory with

```sh
npx expo start --dev-client
```

For a separate, development-only sample database, stop Metro and run

```sh
EXPO_PUBLIC_PAWKET_DEMO=1 npx expo start --dev-client --clear
```

Reload the client and check for **PAWKET · DEMO**. Stop Metro and restart without the variable to return to the real wallet. The fixture uses `pawket-demo.db`. Normal builds open `pawket.db` with empty records and default categories. The demo flag is ignored in release builds.

### Physical iPhone

1. Connect the iPhone, trust the Mac and enable Developer Mode. Sign in to Xcode and configure a development team. Use a unique bundle identifier if the example is unavailable.
2. Run `npx expo run:ios --device` and select the phone. Follow the signing prompts. Open the client on the same network as Metro.
3. Enrol Face ID or Touch ID in device settings. Under Settings → Privacy, enable the lock. Test cancellation, backgrounding, re-entry and cold starts. Keep a backup before changing device security settings.

### Physical Android

1. Enable developer options and USB debugging. Connect the phone and approve the Mac's debugging prompt. Check that `adb devices` shows a device.
2. Run `npx expo run:android --device` and select the phone. Use the same network as Metro or run `adb reverse tcp:8081 tcp:8081` over USB.
3. Test the fingerprint prompt, silent mode, sound toggles, gesture cancellation, Android back navigation, JSON picker and share sheet.

### Expo Go and offline tests

Try `npx expo start --go` for a quick preview only if the installed Expo Go supports SDK 58 and the required native modules. Expo Go has its own native configuration and app storage. [Face ID requires a development build](https://docs.expo.dev/versions/latest/sdk/local-authentication/). Use [local development builds](https://docs.expo.dev/guides/local-app-development/) for the full experience.

For a standalone test with Metro stopped, install a release variant with `npx expo run:ios --configuration Release --device` or `npx expo run:android --variant release --device`. Put the phone in airplane mode, force-close and reopen the app. Verify that balances, settings, goals and badges survive. Check all sounds, custom dates and charts offline. A Metro development session requires access to the development machine.

### Local Android APK

From the repository root with the Android toolchain installed, run

```sh
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
find app/build/outputs/apk/release -name '*.apk'
adb install -r app/build/outputs/apk/release/app-release.apk
cd ..
```

The generated template's test signing configuration is for local testing. If your generated APK name differs, use the path shown by `find`. Installing over a differently signed build may fail. **Back up before uninstalling**. For an alternative [APK build](https://docs.expo.dev/build-reference/apk/) using EAS tooling on a configured Mac, use `npx eas-cli@latest build --platform android --profile preview --local`. EAS setup may require an Expo account and network access.

## Architecture and storage

| Location | Responsibility |
| --- | --- |
| `app/_layout.tsx`, `app/(tabs)` | Startup, protected onboarding, navigation and five bottom tabs |
| `app/transactions`, `budgets`, `savings`, `achievements`, `settings` under `app/` | Detail, management and privacy screens |
| `src/components/`, `src/theme/`, `src/hooks/` | Reusable controls, charts, cat artwork, gestures, motion and local time |
| `src/features/` | Finance, reporting, cat decisions, rewards and sound policy |
| `src/database/`, `src/stores/wallet.ts` | SQLite migrations, runtime validation, repository and Zustand snapshots |
| `src/services/` | Audio and haptics, biometrics, files, JSON and CSV |
| `assets/`, `scripts/`, `tests/` | Bundled assets, icon generation and automated checks |

SQLite is authoritative. Startup applies versioned migrations with foreign keys and WAL enabled. Each write validates the changed data and commits bound SQL statements in one transaction before publishing the new Zustand snapshot. A full restore validates the complete snapshot and replaces related rows atomically. The app keeps the wallet in memory while open, so very large imports and histories should be profiled on target phones.

### SQLite schema v1

| Table | Contents |
| --- | --- |
| `settings` | Preferences including currency-specific opening balances and lock choice |
| `categories` | Expense and income labels shared across currencies |
| `transactions` | ID, currency, kind, positive minor units, category reference, local date/time and note |
| `budgets` | Recurring overall or per-category limit, currency, warning percent and start day |
| `savings_goals`, `savings_contributions` | Named targets, icon, optional date, archive state and signed deposits or withdrawals |
| `cat_profile`, `cat_interactions` | Cat name, outfit and local interaction counters |
| `achievements`, `user_achievements`, `unlocked_cosmetics` | Available badge IDs, earned badges and cosmetic unlock dates |
| `daily_activity` | Unique local tracking days for streaks |

Add future migrations in `src/database/migrations/index.ts` and update the runtime schema, backup reader and migration tests together. A newer unknown database version is rejected.

### Financial rules

- AUD is selected initially. Switching currencies selects a separate ledger. Return to a currency to see its original entries and opening balance. No exchange rate is applied.
- Amounts are integer minor units, up to 999,999,999,999 per input. JPY uses whole units. Other supported currencies use two decimal places. Percentages truncate to whole numbers. Daily averages round to the nearest minor unit.
- Total balance equals opening balance plus recorded income minus recorded expenses, including future-dated records. Savings contributions earmark money inside that balance. They do not create expenses or enforce a bank balance.
- Records preserve the local calendar date and minute selected at entry. Weeks start Monday. Day, week, month and year reports run through today. Custom ranges include both endpoints. The 12-month chart and previous-month comparison use full calendar months ending in the selected end month.
- Streaks use actual local recording days. Financial milestones are evaluated per currency. Badges remain unlocked after edits. The budget badge checks a tracked prior month with an overall limit.

### Backup and privacy

Use Settings → Backup, restore & reset. Share a v1 JSON backup to a trusted location before switching phones or removing the app. CSV covers transactions in every currency and is intended for spreadsheets. JSON includes settings and game progress. Both formats are **unencrypted** and can contain sensitive notes and amounts. Shared copies remain outside Pawket's control.

Open a JSON file up to 32 MB, review its summary and explicitly confirm replacement. Restore preserves the receiving device's lock setting. Reset requires typing RESET and confirming. The biometric prompt protects app access. SQLite uses normal device storage without additional application-level encryption. Device authentication can fall back to the device passcode where supported. Review OS backup settings and protect the device itself.

## Change the personality and assets

- Adjust cumulative 1–100 cutoffs and mood overrides in `src/features/cat/engine.ts`. Keep the last cutoff at 100 and update `tests/cat.test.ts`. Edit financial messages in `src/features/cat/messages.ts`.
- The original cat is layered React Native SVG in `src/components/cat/Mascot.tsx`. Change paths, idle movement and action transforms there. `Companion.tsx` handles gestures, timers and cancellation. `Sparks.tsx` handles airborne effects. Replace `assets/animations/confetti.json` with a self-contained Lottie animation for awards.
- Edit `scripts/icons.cjs` and run `node scripts/icons.cjs` to regenerate the icon and splash artwork. Native artwork changes require a rebuild.
- Original effects were generated with OpenAI Sound and converted to mono PCM WAV. Replace files under `assets/audio/` or update static references in `src/services/audio/assets.ts`. Keep effects short, quiet and licensed for distribution. `SoundManager.ts` owns the active player and haptics. Group permissions and volume live in `src/features/sound/preferences.ts`.
- Nunito is bundled from `@expo-google-fonts/nunito`. Lucide supplies interface icons. No font or sound download is needed at runtime.

## Verification and release

```sh
npm run check
npx expo install --check
npx expo-doctor
EXPO_OFFLINE=1 npx expo export --platform ios --platform android --output-dir dist/mobile
npm run build:web
npm audit
```

The tests use Node SQLite for actual SQL, migrations, file-backed reopen and rollback. A successful export checks the platform bundles and assets. It does not compile native binaries. Before shipping, test both devices, including VoiceOver or TalkBack, large text, reduced motion, dark mode, rapid taps, biometric cancellation and restoration from a disposable backup. Track advisories in the Expo fingerprint and React Native SVG dependency trees. Recheck after compatible upstream updates.

### Future store deployment

1. Confirm ownership of the example identifiers `app.pawket.wallet`, replace them if needed and review version, icons, permission strings, signing and privacy disclosures. Set up Apple Developer, App Store Connect and Google Play Console accounts.
2. For hosted EAS builds, authenticate with `npx eas-cli@latest login` and link the intended project with `npx eas-cli@latest init`. Review what will be uploaded and keep credentials outside Git. `eas.json` provides development, internal APK and production profiles.
3. When ready to upload the project for a build, run `npx eas-cli@latest build --platform all --profile production`. Use signed archives for distribution. Test the iOS build in TestFlight and the Android App Bundle on an internal testing track.
4. Follow [Expo's submission guide](https://docs.expo.dev/submit/introduction/) for store credentials and first uploads. Use `npx eas-cli@latest submit --platform ios` and `npx eas-cli@latest submit --platform android` only when authorised. Complete store metadata, screenshots, content ratings, data disclosures and review in each console before public release.

## Git workflow

Create feature branches from `develop`, commit each completed phase with a conventional message and integrate locally on `develop`. Keep `main` stable. Get owner approval before pushing to GitHub or merging into `main`. Keep real backups, environment files, signing keys, local databases and generated native directories out of Git.
