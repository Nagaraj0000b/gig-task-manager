# Gig Task Manager

A clean, responsive **React Native (Expo)** task management app built for gig workers, featuring **Firebase Authentication**, per-user **Cloud Firestore** real-time sync, **Zustand v5** state management, **Zod v4** boundary validation, and **Material Design 3** UI (`react-native-paper`).

Built for the **Whatbytes React Native Intern Assignment**.

---

## Demo Login (Ready to Test)

A pre-seeded demo account with 5 sample gig-worker tasks (covering overdue, high/medium/low priorities, pending/completed statuses, and due-date sorting) is ready for immediate testing:

- **Email:** `demo@gigtaskmanager.com`
- **Password:** `DemoPass123!`

---

## Features

- **User Authentication (Firebase Auth)**
  - Email & password Sign In, Registration (with password confirmation), persistent sessions (`AsyncStorage` on iOS/Android, browser persistence on web), and Sign Out with confirmation dialog.
  - Clear, user-friendly validation and Firebase Auth error messages (`auth/invalid-credential`, `auth/email-already-in-use`, etc.).
- **Task Management (Cloud Firestore CRUD)**
  - Create, view (real-time `onSnapshot`), edit, toggle complete/incomplete, and delete tasks (with confirmation dialog and feedback Snackbar).
  - Each task stores `title`, `description`, `dueDate` (`Timestamp`), `priority` (`low | medium | high`), `completed`, `createdAt`, and `updatedAt`.
  - Per-user data isolation (`users/{uid}/tasks/{taskId}`) enforced by strict Cloud Firestore Security Rules ([firestore.rules](./firestore.rules)).
- **Filtering & Deterministic Sorting**
  - Compact single-row Status filter (`All | Pending | Done`) + header Priority Filter modal (`All Priorities | High | Medium | Low`) with active dismissible chip.
  - Deterministic sorting: **earliest `dueDate` first** → higher priority (`high` → `medium` → `low`) → `createdAt` ascending.
- **Material Design 3 Responsive UI (5 Screens)**
  - **Login**, **Register**, **Task List** (with overdue indicators & FAB), **Add / Edit Task** (quick-pick date chips + native calendar / web date picker + priority segmented buttons), and **Profile** (worker hero header, completion progress bar, live Pending/Completed/High Priority metrics, Sign Out).
  - Fluid cross-device layout using `useWindowDimensions()`, safe-area bottom insets, and `maxFontSizeMultiplier` caps for large/custom system fonts.

---

## Architecture & Key Technical Decisions

### Why Zustand v5 instead of BLoC / Riverpod?
The assignment brief mentioned `bloc/riverpod` (which are Flutter state-management libraries). For **React Native**, this project uses **Zustand v5**—a lightweight, hook-based store built on React 19's `useSyncExternalStore`—with a dependency-injected store factory (`taskStoreFactory.js`) so state logic is 100% unit-testable in Node without UI or network coupling.

### Why Cloud Firestore?
Tasks are stored in a per-user subcollection (`users/{uid}/tasks/{taskId}`) alongside a parent profile document (`users/{uid}` created on Sign Up):
- Firestore sorts each user's tasks by `orderBy('dueDate', 'asc')` without needing any composite index.
- Priority and status filtering run client-side via pure functions (`src/utils/taskFilters.js`), keeping queries fast and index-free.
- See [docs/firestore-er-diagram.drawio](./docs/firestore-er-diagram.drawio) and [firestore.rules](./firestore.rules) for the complete schema and security model.

### Folder Structure

```text
gig-task-manager/
├── App.js                           # Root entry (SafeAreaProvider, PaperProvider, AppNavigator)
├── app.json                         # Expo app config (Android package, iOS bundle ID, plugins)
├── eas.json                         # EAS Build profiles (preview APK, development, production)
├── firestore.rules                  # Strict owner-only Firestore Security Rules (v2)
├── docs/
│   └── firestore-er-diagram.drawio  # Entity-Relationship diagram of the Firestore model
├── src/
│   ├── components/                  # Reusable MD3 UI (TaskCard, TaskFilterBar, DueDateField, WebPhoneFrame)
│   ├── constants/                   # Theme tokens, Paper MD3 theme, route names, auth & task constants
│   ├── navigation/                  # React Navigation v7 stacks & bottom tabs (AppNavigator)
│   ├── screens/                     # 5 screens: Login, Register, TaskList, TaskForm, Profile
│   ├── services/                    # Firebase init, Auth service (+ user profile), Firestore Task CRUD
│   ├── store/                       # Zustand v5 stores (useAuthStore, useTaskStore, taskStoreFactory)
│   └── utils/                       # Pure Zod v4 schemas, filtering/sorting, date & responsive helpers
└── tests/                           # Automated Node test suite (25 tests)
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Firebase Environment Variables
Copy `.env.example` to `.env.local` and fill in your Firebase Web App config:
```bash
cp .env.example .env.local
```
Publish [firestore.rules](./firestore.rules) in **Firebase Console → Firestore Database → Rules**, and ensure **Authentication → Email/Password** is enabled.

### 3. Run the App
```bash
# Start Expo dev server (Expo Go / Android / iOS)
npx expo start -c

# Or preview in a desktop browser (opens in a dev-only iPhone 17 frame)
npm run web
```
*(Note: The web preview frame is build-time isolated via `WebPhoneFrame.web.js` + `__DEV__`; iOS and Android resolve `WebPhoneFrame.js`, a zero-overhead pass-through.)*

### 4. Run Automated Tests
```bash
npm test
```
Runs **25 automated tests** covering Zod v4 task schemas, due-date parsing/rollover guards, deterministic sorting & filtering, Zustand store actions/filters, responsive helpers, error-map contracts, and `firestore.rules` invariants.

### 5. Build an Installable Android APK (EAS Build)
```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```
*(Make sure your `EXPO_PUBLIC_FIREBASE_*` variables are configured in EAS environment variables for cloud builds.)*
