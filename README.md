# Twiga Study Planner

Twiga is a study planner built with React, Vite, Tailwind CSS, and Redux Toolkit. This workshop project migrates a Context-based app to Redux Toolkit and explores how state placement affects rendering.

## Features

- Add, complete, and delete study tasks
- Search tasks and filter by all, active, or done
- Add and view subjects
- Run a focus timer and track study sessions
- View completed-task, session, and weekly study-minute totals
- Switch between dark and light themes
- Save app data in browser local storage
- Keep the selected task filter in the URL

## Run locally

You’ll need Node.js and npm installed.

Install dependencies:

    npm install

Start the development server:

    npm run dev

Open the local address shown in the terminal.

To create a production build:

    npm run build

## State management

Redux Toolkit manages shared app state for tasks, subjects, sessions, the timer, theme, and demo login state. Search text stays local to the planner, and the selected task filter is stored in the URL. Derived values are calculated from state rather than stored separately. App data is saved in local storage.

## Workshop notes and profiling

- `AUDIT.md` records observations about the original Context-based app.
- `RESULTS.md` records React Profiler observations after migration.
- `redux-devtools-session.json` is the exported Redux DevTools session.

## Discussion

### 1. Which improvements came from Redux itself, and which came from better state placement? Could splitting Context have provided most of the benefit?

Redux Toolkit provides a consistent shared store, named actions, and visibility into state changes through Redux DevTools. Those improvements come from Redux.

Other improvements came from placing state where it belongs: the task filter is in the URL, search text is local to the planner, and timer display updates are handled by `TimerDisplay`. Derived values are calculated rather than stored and synchronized separately. These improvements do not require Redux.

Splitting Context into separate providers could reduce unrelated updates and provide some of the same rendering benefits. Redux also provides a centralized action history and built-in DevTools; getting those with Context would require additional setup.

### 2. Was Redux worth it for this app’s size? What if five more developers joined?

For this small app, Redux Toolkit adds setup that may not be necessary for the app to function. Local state and separate Context providers could be enough. Redux was useful for this workshop because it made shared state changes visible and provided practice with slices, selectors, and middleware.

With five more developers, Redux would be more valuable. A shared store and consistent actions would help the team understand where shared data lives and how it changes. The team would still need conventions to keep the store organized.

### 3. What would move to React Query if the app got a real backend?

Data owned by the server—such as tasks, subjects, and saved study sessions—could be fetched and updated with React Query. It could manage caching, loading and error states, and refreshing data after changes.

Client-only interface state, such as the theme, timer display, and temporary form text, could remain in Redux or local component state. The task filter could remain in the URL so it can be bookmarked and shared.

## Repository

[View this project on GitHub](https://github.com/umutoni-dinah/twiga-migration)