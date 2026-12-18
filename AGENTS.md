This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Never Hardcode Values

- Never hardcode secrets, API keys, project IDs, URLs, credentials, or environment-specific config inside source code. Load them from `.env.local` using the `EXPO_PUBLIC_` prefix and validate that required variables exist.
- Never scatter magic strings, magic numbers, Firestore collection names, route names, error codes, or color/spacing values across components. Extract them into shared constants or theme modules (e.g., `src/constants/`).
- Never duplicate copy or labels across multiple places; derive labels from a single source of truth.
- Keep `.env` and `.env*.local` in `.gitignore`, and keep `.env.example` updated with placeholder keys only.

## Clean Code Standards

- Follow single-responsibility separation: UI screens/components only handle rendering and user events; Firebase calls, validation, and business logic live in `src/services/` (and reusable state in `src/hooks/`).
- Keep functions small, focused, and clearly named. Avoid deeply nested ternaries and duplicated logic.
- Document every exported function, service helper, and non-obvious logic with JSDoc comments (purpose, parameters, return values, thrown errors, and intent).
- Validate all external and user inputs at boundaries using `zod` (use Zod v4 APIs such as `z.email()`).
- Always handle **loading**, **error**, **empty**, and **success** states explicitly. Never silently swallow errors.
- Follow cross-platform React Native UI rules:
  - Avoid nested `<Text>` elements with mismatched `fontWeight` (Android custom/serif system fonts can mis-measure and clip the last word). Use a `flexDirection: 'row'` (`flexWrap: 'wrap'`) container with sibling `<Text>` elements instead.
  - Keep touch targets accessible (`accessibilityRole`) and prevent layout overflow on narrow screens.
- Never log raw passwords, JWT/ID tokens, or sensitive user data.
- Keep code free of unused imports, dead code, commented-out blocks, and stray temporary files.

## Mandatory Verification & Self-Testing

**Never just write code and assume it works.** Before reporting any task complete:

1. **Inspect what was written:** Re-read modified sections or run `git diff` to confirm the exact code on disk matches the user's request with zero typos, stale labels, or unintended edits.
2. **Static checks:** Run syntax/parse checks, `npx expo lint` (when configured), and `npx tsc --noEmit` (for TypeScript files). Run `npx expo-doctor` after dependency changes.
3. **Test on Expo Web yourself:**
   - Start the app with `npx expo start --web` (or `npm run web`; install web dependencies first via `npx expo install react-dom react-native-web` if missing).
   - Open the live app in the browser and **actually inspect the rendered UI** (layout, text clipping, alignment, colors, contrast) and **exercise the changed flows** (button clicks, mode toggles, validation errors, console errors).
   - Fix any visual or runtime bug you catch, then re-test until everything works cleanly.
4. **Be transparent in your summary:** Clearly state:
   - What was actually verified (files inspected, checks run, Expo Web UI/flows tested), and
   - Anything still unverified (e.g., native Android/iOS device behavior when only web was tested).
5. **Clean up:** Never leave temporary screenshots, test artifacts, or stray background dev servers running when finished.
