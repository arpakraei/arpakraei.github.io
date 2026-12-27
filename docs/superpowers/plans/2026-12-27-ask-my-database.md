# Ask My Database Implementation Plan

**Goal:** Replace the static page with a React app whose answers come from a SQLite database in the browser.
**Architecture:** Typed seed data builds an in-memory SQLite database inside a Web Worker. The UI sends SQL, gets rows, and picks a view from the columns. The tile wall lights every record named in the result.
**Tech stack:** React, TypeScript, Vite, sql.js, Vitest.
**Spec:** docs/superpowers/specs/2026-12-27-ask-my-database-design.md

## Global constraints
- Works from any path (`base: './'`), at 360px, by keyboard, in light and dark, with reduced motion.
- Facts only from the GitHub profile and approved text.

## Review focus
- Wrong SQL shows a readable error and the page keeps working.
- A query that returns nothing says so.
- A query that never ends is stopped after 3 seconds.
- A write is refused with an explanation.
- The database failing to load still shows the projects.

## Tasks
1. [x] `src/data/seed.ts`, `src/db.ts`: `createDb(SQL)`, `run(db, sql): Result`. Tests: every preset question returns rows, errors, write, empty input, row cap.
2. [x] `src/view.ts`: `viewFor(result)`, `litNames(result)`, `queryForTile(record)`. Tests: each view, lit tiles, every tile query returns rows.
3. [x] `src/db.worker.ts`, `src/useDatabase.ts`: worker, 3 second limit, load failure.
4. [x] Components and styles. Checked in a browser at 360, 720 and 1280px.
5. [x] `.github/workflows/deploy.yml`: test, build and publish to GitHub Pages.
