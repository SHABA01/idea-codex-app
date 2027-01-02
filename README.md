# idea-codex-app
IdeaCodex is an AI-powered idea hub for visionaries, entrepreneurs, and creators to develop, share, and trade creative concepts. It offers tools to prototype and prepare ideas for success, fostering a vibrant community where innovation thrives.  From ideation to refinement, IdeaCodex connects thinkers, builders, and investors.

## Dashboard

`api/usage.js` counts what people use (visits, chats, application checks, tools and exports) in one Postgres table, `ideacodex.usage`, which `server/db.js` creates by itself. It saves the name of the mode or tool and practice scores, never what anyone writes. Each browser has a random number, so the dashboard shows that browser's history only. Whoever enters `OWNER_CODE` as their tester code also sees everyone's totals. Without `DATABASE_URL` nothing is counted, and the dashboard says it is not switched on.

## Modes and forms

- `shared/modes.js` has the 6 thinking modes. Ids of the older 13 modes still work and open the mode that took their place. The instructions for the AI are in `server/modes.js`.
- `shared/forms.js` has the 7 forms (the eighth tool is Export). Each form has one saved version, which every mode reads. Answers from the older 20 tools are moved into these forms the first time a project opens, and the project as it was stays in this browser under `ideacodex-app-project-before-forms`.
- "Put in a form" sends one chat message to `api/sort.js`. Only exact quotes from that message are kept, and nothing is saved until the person presses "Save form".
- Each mode can read one short finding from every other mode. `shared/findings.js` takes it from the newest answer in that mode, so nothing extra is saved and no extra AI call is made. Clearing a mode's chat removes its finding.
- When forms are saved, the Grant Reviewer also compares the application with them (`server/compare.js`). This is a separate AI call, so the forms cannot change the score, and only real quotes from both texts are shown.

## Updates and unsaved text

Each update renames the files. `src/utils/loadPage.js` fetches every page in the background, so an open app keeps working, and reloads once only if a page can no longer be loaded. What people type is kept in the tab by `useKeptState`, so a reload does not lose it.

## Themes

Colours are in `src/styles/theme.css`, the choices in `src/utils/theme.js`, and the animation in `src/utils/themeAnimation.js`.
