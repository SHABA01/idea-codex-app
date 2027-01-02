# idea-codex-app
IdeaCodex is an AI-powered idea hub for visionaries, entrepreneurs, and creators to develop, share, and trade creative concepts. It offers tools to prototype and prepare ideas for success, fostering a vibrant community where innovation thrives.  From ideation to refinement, IdeaCodex connects thinkers, builders, and investors.

## Dashboard

`api/usage.js` counts what people use (visits, chats, application checks, tools and exports) in one Postgres table, `ideacodex.usage`, which `server/db.js` creates by itself. It saves the name of the mode or tool and practice scores, never what anyone writes. Each browser has a random number, so the dashboard shows that browser's history only. Whoever enters `OWNER_CODE` as their tester code also sees everyone's totals. Without `DATABASE_URL` nothing is counted, and the dashboard says it is not switched on.

## Updates and unsaved text

Each update renames the files. `src/utils/loadPage.js` fetches every page in the background, so an open app keeps working, and reloads once only if a page can no longer be loaded. What people type is kept in the tab by `useKeptState`, so a reload does not lose it.

## Themes

Colours are in `src/styles/theme.css`, the choices in `src/utils/theme.js`, and the animation in `src/utils/themeAnimation.js`.
