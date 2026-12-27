# Who am I?

My personal website, live at https://arpakraei.github.io. Visitors ask questions of a small SQLite database that runs in their browser. Each tile around my photo is one row, and the rows in an answer light up.

## Run it

```bash
npm install
npm run dev
npm test
```

## How it works

| File | Purpose |
|---|---|
| `src/data/seed.ts` | All content: projects, skills, chapters, strengths and questions |
| `src/db.ts` | Builds the database and runs read-only queries |
| `src/db.worker.ts`, `src/useDatabase.ts` | Runs SQLite in a worker and stops queries after 3 seconds |
| `src/view.ts` | Chooses how to show a result and which tiles light up |
| `src/components` | The tile wall and the answers |

Built with React, TypeScript, Vite and sql.js. Pushing to `main` tests, builds and publishes the site.
