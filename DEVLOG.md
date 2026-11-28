## 2026-11-28 | TD-1 | Tailwind import name wrong 
- What I was doing:setting up Tailwind by adding the import line to index.css
- What broke:a red error overlay said Can't resolve 'tailwind' in index.css, because I wrote the worng package name.
- What fixed It:changed the line in index.css from @import tailwind to @import tailwindcss.
- What I learned:the import must match the package name, tailwindcss. Reac the error message first, because it names the exact thing it can't find.