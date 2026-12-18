# Gig Task Manager — Assignment Plan & To-Do List

**Assignment:** Whatbytes React Native Intern Assignment  
**Deadline:** 20 Dec 2026 (End of Day)  
**Strategy:** Build and verify the **backend (Firebase Auth → Firestore CRUD → Filtering & Sorting)** completely first, then build the **full Material Design frontend UI**, then package for submission.

---

## Architecture & Tech Stack

- **Framework:** Expo (~58) + React Native
- **Backend:** Firebase Authentication (Email/Password) + Cloud Firestore (per-user subcollection `users/{uid}/tasks/{taskId}`)
- **Validation:** Zod v4 at all input boundaries
- **State Management:** Zustand *(React Native equivalent of Flutter's BLoC/Riverpod — to be documented in `README.md`)*
- **UI Library:** React Native Paper (Material Design)
- **Clean Folder Structure:** `src/constants/`, `src/services/`, `src/store/`, `src/utils/`, `src/components/`, `src/screens/`

---

## Completed Setup & Auth Checklist

- [x] **Project & Git Setup** — Expo project initialized in `gig-task-manager/`, Git configured, `.gitignore` protecting `.env` / `.env*.local`, and `AGENTS.md` clean-code + verification rules added.
- [x] **Firebase Connection** — Connected via `.env.local` (`EXPO_PUBLIC_FIREBASE_*`), `.env.example` template added, singleton `src/services/firebase.js` with `AsyncStorage` persistence on native and default persistence on web.
- [x] **Email/Password Authentication** — `src/services/authService.js` with Zod v4 validation (`z.email()`, minimum 6-char password), Firebase error code mapping (`src/constants/auth.js`), Sign Up, Sign In, Sign Out, auth state listener, and ID token helper.
- [x] **Testing & Debugging Workflow** —
  - [x] Live Email/Password auth verified against Firebase Console.
  - [x] Expo Web dev preview with build-time-isolated **iPhone 17 (`402 × 874 pt`)** bezel (`WebPhoneFrame.web.js` for web dev only; `WebPhoneFrame.js` zero-overhead pass-through on iOS/Android, verified via Android bundle export).
  - [x] Chrome DevTools live QA verified (`0` console errors, validation banners, Sign In ↔ Sign Up toggle, zero clipping).
  - [x] Postman REST API testing method documented (`identitytoolkit.googleapis.com` + Firestore `Bearer {{idToken}}`).

---

## Next Up — Step-by-Step Build To-Do List

### Phase 1: Backend — Firestore Database & Task CRUD
- [x] **1.1 Firestore Data Model** — Per-user profile (`users/{uid}`) + subcollection (`users/{uid}/tasks/{taskId}`) modeled and documented in `docs/firestore-er-diagram.drawio` (with `title`, `description`, `dueDate` Timestamp, `priority`, `completed`, `createdAt`, `updatedAt`).
- [x] **1.2 Firestore Security Rules** — Authored strict owner-only schema rules in `firestore.rules` for both `users/{userId}` and `users/{userId}/tasks/{taskId}` with default-deny on all other paths *(publish in Firebase Console before live CRUD test)*.
- [x] **1.3 Task Constants & Zod Schema** — Created `src/constants/tasks.js` and `src/utils/taskSchemas.js` (Zod v4 validation + `tests/taskSchemas.test.mjs`, 4/4 tests passing).
- [x] **1.4 Task Service (`src/services/taskService.js`)** — Implemented `createTask`, `subscribeToUserTasks` (`orderBy('dueDate', 'asc')`), `updateTask`, `toggleTaskCompletion`, `deleteTask`, `getTaskErrorMessage`, plus `ensureUserProfile` in `src/services/authService.js`.
- [x] **1.5 Test Phase 1 End-to-End** — Published `firestore.rules` in Firebase Console; verified all 10 live E2E CRUD checks in Chrome (Sign Up, Validation, Create ×2, Earliest-first dueDate ASC sorting, Toggle Done, Reload persistence, Undo, Edit, Delete cleanup, `0` console errors) + `npm test` (`12/12` automated tests passing).

### Phase 2: Backend — Task Filtering & Sorting
- [x] **2.1 Pure Filtering & Sorting Utilities (`src/utils/taskFilters.js`)** — Implemented `filterTasks` (priority + status + combined), `compareTasks` / `sortTasks` (`dueDate` ASC → `high` → `medium` → `low` → `createdAt` ASC), `getVisibleTasks`, and `getTaskCounts`.
- [x] **2.2 Zustand Store (`src/store/`)** — Installed Zustand v5; created `useAuthStore`, `taskStoreFactory.js` (DI-testable), and `useTaskStore` wired into `App.js` and `TaskCrudTestPanel.js`.
- [x] **2.3 Test Phase 2 End-to-End** — `npm test` (`20/20` passed, including `taskFilters.test.mjs` & `taskStore.test.mjs`), `npx expo export --platform web` (`328` modules, exit `0`), and `10/10` live Chrome E2E checks (tie-break sort, priority/status/combined filters, filtered empty state, Reset Filters, cleanup, `0` console errors).

### Phase 3: Frontend — Full Material Design UI (5 Screens)
- [ ] **3.1 UI & Navigation Setup** — Install Material Design UI (`react-native-paper`, `react-native-safe-area-context`) and navigation.
- [ ] **3.2 Auth Screens** — Build polished **Login** and **Register** screens with Material inputs, inline validation, and loading states.
- [ ] **3.3 Task List Screen** — Due-date sorted task cards, priority badges, filter chips (priority + status), completion checkbox, delete action, empty/loading/error states, and FAB to add a task.
- [ ] **3.4 Add / Edit Task Screen** — Title, description, due-date picker, priority selector (`Low` / `Medium` / `High`), and Zod validation.
- [ ] **3.5 Profile Screen** — Logged-in user email, quick task stats (total / completed / pending), and Sign Out button.
- [ ] **3.6 Full Web QA Verification** — Visually inspect and test all 5 screens and flows on Expo Web (`iPhone 17` preview) in Chrome with zero console errors or layout clipping.

### Phase 4: Native Polish, Docs & Submission
- [ ] **4.1 Native Device Smoke Test** — Test on real Android phone (Expo Go / build) for keyboard handling, fonts, and session persistence.
- [ ] **4.2 Demo Account** — Create a demo login with sample tasks pre-populated for reviewers.
- [ ] **4.3 README.md** — Document architecture, setup instructions, demo credentials, screenshots, and note why Zustand was used instead of Flutter's BLoC/Riverpod.
- [ ] **4.4 Build & Submit** — Push to GitHub, generate installable Android APK (EAS Build), attach resume + repo link + APK + screenshots + demo login via Reply All before EOD 20 Dec 2026.
