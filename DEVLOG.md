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