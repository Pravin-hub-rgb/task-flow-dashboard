## 2026-11-28 | TD-1 | Tailwind import name wrong 
- What I was doing:setting up Tailwind by adding the import line to index.css
- What broke:a red error overlay said Can't resolve 'tailwind' in index.css, because I wrote the worng package name.
- What fixed It:changed the line in index.css from @import tailwind to @import tailwindcss.
- What I learned:the import must match the package name, tailwindcss. Reac the error message first, because it names the exact thing it can't find.

---

## 2026-11-29 | TD-2 | storage.getItem is not a function
- What I was doing: wiring redux-persist into the store so users survive a refresh.
- What broke: the console showed "storage.getItem is not a function" and the app crashed on load.
- What fixed it: changed the import in store.ts from redux-persist/lib/storage to redux-persist/es/storage.
- What I learned: with Vite, the lib path can hand back a wrapper instead of the real storage. If a library import gives something strange, try its es path.

## 2026-11-29 | TD-2 | Invalid hook call in hooks.ts
- What I was doing: making the typed hooks useAppSelector and useAppDispatch.
- What broke: React said "Invalid hook call", and the error pointed at hooks.ts line 6.
- What fixed it: removed the round brackets after useDispatch and put the type on the name instead: export const useAppDispatch: () => AppDispatch = useDispatch.
- What I learned: round brackets call a function. A hook called at the top of a file, outside a component, breaks React's rules. The error message named the exact file and line, so read it first.


---

## 2026-11-30 | TD-2 | dispatch(action creator) type error in HomePage.tsx
- What I was doing: wiring up the Logout button in HomePage.tsx to dispatch the auth/logout action.
- What broke: TypeScript said "No overload matches this call" — Argument of type 'ActionCreatorWithoutPayload<"auth/logout">' is not assignable to parameter of type 'UnknownAction'. Index signature for type 'string' is missing.
- What fixed it: changed `dispatch(logout)` to `dispatch(logout())` — `logout` is an action creator (a function), so it must be called to produce the action object `{ type: "auth/logout" }` before passing it to dispatch.
- What I learned: `dispatch()` expects an action object, not the action creator function. Always call the creator: `dispatch(logout())`, matching the LoginPage convention `dispatch(login(values))`.

---

## 2026-12-03 | TD-4 | Invalid Chai property: toBeInTheDocument
- What I was doing: writing route guard tests (routeGuards.test.tsx) for ProtectedRoute, RoleRoute and RoleRedirect.
- What broke: every test failed with "Error: Invalid Chai property: toBeInTheDocument" — the matcher from @testing-library/jest-dom was not registered, so Vitest's built-in chai did not know it.
- What fixed it: created src/test/setup.ts with `import "@testing-library/jest-dom/vitest"` and added `setupFiles: "./src/test/setup.ts"` to the test section of vite.config.ts.
- What I learned: installing @testing-library/jest-dom is not enough — it must be loaded through a setup file, or its matchers never reach the tests. The error named the exact missing matcher, which points straight at the setup problem.

---

## 2026-12-03 | TD-4 | TS2353 on preloadedState in route guard tests
- What I was doing: building a fake store for the route guard tests with `preloadedState` typed as RootState.
- What broke: tsc said "Object literal may only specify known properties, and 'auth' does not exist in type..." — RootState includes redux-persist's PersistPartial, which does not match what configureStore expects for a non-persisted test store.
- What fixed it: dropped preloadedState entirely. The test store is plain configureStore(users, auth); the users reducer already seeds u1/u2, and I dispatch `setCurrentUser(id)` to log the test user in.
- What I learned: a test store is not the app store — do not force app types (RootState, persist) onto it. Dispatch real actions to set up state instead of hand-writing preloadedState.
---

## 2026-12-03 | TD-5 | Refresh on a deep link gave 404 after first Vercel deploy
- What I was doing: doing the first Vercel deploy of the app (TD-5 walking skeleton).
- What broke: logging in worked, but refreshing the page on /dashboard (or any deep link) returned Vercel's 404 page, because the host looked for a real file at that path and Vite apps are single-page.
- What fixed it: added vercel.json with a rewrite rule sending every path to /index.html: {"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}, then redeployed and re-tested the refresh.
- What I learned: single-page apps always need a catch-all rewrite (SPA fallback) on static hosts. The ticket's "watch out" was right — always test refresh on a deep link after deploying, not just the home page.

## 2026-12-03 | TD-5 | Logout test showed empty DOM because /login was inside ProtectedRoute
- What I was doing: writing the AppShell test — click Logout and expect the Login page to appear.
- What broke: the store cleared fine (currentUserId was null) but the DOM rendered as an empty div, and findByText("Login Page") timed out.
- What fixed it: in the test I had nested path="/login" INSIDE the ProtectedRoute layout, so once logged out the guard returned Navigate to /login forever and its child (the login route) never rendered through Outlet. Moved the /login route OUTSIDE ProtectedRoute, matching App.tsx.
- What I learned: public routes must live outside the auth guard, in tests the same as in the app. If a redirect target is a child of the guard that redirects to it, you get a dead loop and a blank screen.

## 2026-12-06 | TD-9 | Activity history always empty — selector filtered on the wrong field
- What I was doing: showing the "created" entry on the new /tasks/:id detail page.
- What broke: the History section always said "No history yet" even right after creating a task, though the entry was in the store.
- What fixed it: selectActivityByTaskId filtered with `a.id === taskId` (the entry's own id) instead of `a.taskId === taskId`. One-character-class bug: the field that links an entry to a task is taskId.
- What I learned: when a list comes back empty but you know the data exists, check the filter predicate first — especially that you compared the foreign key, not the primary key.

