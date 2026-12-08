import { useEffect, useState } from "react";
import { AppProvider } from "./context/AppContext";
import { useDispatch, useSelector } from "react-redux";
import { themeToggled } from "./features/ui/uiSlice.js";
import { useThemeEffect } from "./hooks/useThemeEffect.js";
import {
  selectCompletedCount,
  taskAdded,
  taskDeleted,
  taskToggled,
} from "./features/tasks/tasksSlice.js";
import {
  selectAllSubjects,
  subjectAdded,
} from "./features/subjects/subjectsSlice.js";
import { timerStarted, timerStopped } from "./features/timer/timerSlice.js";
import { selectMinutesPerSubjectThisWeek } from "./features/sessions/sessionsSlice.js";
import { loggedIn, loggedOut } from "./features/auth/authSlice.js";

function TimerDisplay() {
  const running = useSelector((state) => state.timer.running);
  const startedAt = useSelector((state) => state.timer.startedAt);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    setNow(Date.now());
    if (!running || !startedAt) return;

    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [running, startedAt]);

  const elapsed =
    running && startedAt
      ? Math.max(0, Math.floor((now - startedAt) / 1000))
      : 0;

  return (
    <div className="my-6 text-center text-5xl font-bold tabular-nums">
      {String(Math.floor(elapsed / 60)).padStart(2, "0")}:
      {String(elapsed % 60).padStart(2, "0")}
    </div>
  );
}

function Planner() {
  const reduxDispatch = useDispatch();

  const theme = useSelector((state) => state.ui.theme);
  const tasks = useSelector((state) => state.tasks);
  const subjects = useSelector(selectAllSubjects);
  const completedCount = useSelector(selectCompletedCount);
  const timer = useSelector((state) => state.timer);
  const sessions = useSelector((state) => state.sessions);
  const user = useSelector((state) => state.auth.user);

  const today = new Date().toISOString().slice(0, 10);
  const weeklyMinutes = useSelector((state) =>
    selectMinutesPerSubjectThisWeek(state, today)
  );
  const studyMinutes = Object.values(weeklyMinutes).reduce(
    (sum, minutes) => sum + minutes,
    0
  );

  const [draft, setDraft] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [selectedSubject, setSelectedSubject] = useState(
    subjects[0]?.id ?? ""
  );

  // Search stays local to this component.
  const [search, setSearch] = useState("");

  // Filter is read from and written to the URL.
  const [filter, setFilter] = useState(() => {
    const value = new URLSearchParams(window.location.search).get("filter");
    return ["all", "active", "done"].includes(value) ? value : "all";
  });

  useEffect(() => {
    const url = new URL(window.location.href);

    if (filter === "all") {
      url.searchParams.delete("filter");
    } else {
      url.searchParams.set("filter", filter);
    }

    window.history.replaceState(
      null,
      "",
      `${url.pathname}${url.search}${url.hash}`
    );
  }, [filter]);

  const dark = theme === "dark";
  const panel = dark
    ? "bg-slate-900 border-slate-800"
    : "bg-white border-slate-200";
  const muted = dark ? "text-slate-400" : "text-slate-500";
  const page = dark
    ? "bg-slate-950 text-slate-100"
    : "bg-slate-50 text-slate-900";

  const visibleTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && !task.done) ||
      (filter === "done" && task.done);

    return matchesSearch && matchesFilter;
  });

  const activeSubject = subjects.find(
    (subject) => subject.id === timer.subjectId
  );

  function addTask(event) {
    event.preventDefault();
    if (!draft.trim()) return;

    reduxDispatch(
      taskAdded({
        title: draft.trim(),
        subjectId: selectedSubject,
        done: false,
        dueDate: new Date().toISOString().slice(0, 10),
      })
    );
    setDraft("");
  }

  function stopTimer() {
    reduxDispatch(
      timerStopped({
        startedAt: timer.startedAt,
        subjectId: timer.subjectId,
      })
    );
  }

  function addSubject(event) {
    event.preventDefault();
    if (!newSubject.trim()) return;

    const id = newSubject
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");

    reduxDispatch(
      subjectAdded({
        id,
        name: newSubject.trim(),
        color: "sky",
      })
    );
    setSelectedSubject(id);
    setNewSubject("");
  }

  return (
    <main className={`min-h-screen ${page}`}>
      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-500">
              Twiga · Study planner
            </p>
            <h1 className="mt-2 text-3xl font-bold">
              Your learning, in rhythm.
            </h1>
            <p className={`mt-1 ${muted}`}>
              A little progress every day adds up.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              className={`rounded-xl border px-4 py-2 ${panel}`}
              onClick={() => reduxDispatch(themeToggled())}
            >
              {dark ? "☀️ Light" : "🌙 Dark"}
            </button>

            {user ? (
              <button
                className="rounded-xl bg-teal-600 px-4 py-2 font-semibold text-white"
                onClick={() => reduxDispatch(loggedOut())}
              >
                {user.name} · Log out
              </button>
            ) : (
              <button
                className="rounded-xl bg-teal-600 px-4 py-2 font-semibold text-white"
                onClick={() => reduxDispatch(loggedIn({ name: "Student" }))}
              >
                Log in
              </button>
            )}
          </div>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-3">
          {[
            ["Tasks completed", `${completedCount} / ${tasks.length}`, "✅"],
            ["Study sessions", String(sessions.length), "📚"],
            ["Minutes this week", String(studyMinutes), "⏱️"],
          ].map(([label, value, icon]) => (
            <article key={label} className={`rounded-2xl border p-5 ${panel}`}>
              <p className={muted}>
                {icon} {label}
              </p>
              <p className="mt-2 text-3xl font-bold">{value}</p>
            </article>
          ))}
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <section className={`rounded-2xl border p-5 sm:p-6 ${panel}`}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">My tasks</h2>
                <p className={`text-sm ${muted}`}>
                  Keep your next step clear.
                </p>
              </div>

              <input
                className={`w-full rounded-xl border px-3 py-2 sm:w-56 ${
                  dark
                    ? "border-slate-700 bg-slate-950"
                    : "border-slate-200 bg-slate-50"
                }`}
                placeholder="Search tasks..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <form onSubmit={addTask} className="mb-4 flex flex-wrap gap-2">
              <input
                className={`min-w-40 flex-1 rounded-xl border px-3 py-2 ${
                  dark
                    ? "border-slate-700 bg-slate-950"
                    : "border-slate-200 bg-slate-50"
                }`}
                placeholder="Add a task..."
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />

              <select
                className={`rounded-xl border px-3 py-2 ${
                  dark
                    ? "border-slate-700 bg-slate-950"
                    : "border-slate-200 bg-slate-50"
                }`}
                value={selectedSubject}
                onChange={(event) => setSelectedSubject(event.target.value)}
              >
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>

              <button className="rounded-xl bg-teal-600 px-4 py-2 font-semibold text-white">
                Add
              </button>
            </form>

            <div className="mb-4 flex gap-2">
              {["all", "active", "done"].map((option) => (
                <button
                  key={option}
                  onClick={() => setFilter(option)}
                  className={`rounded-lg px-3 py-1.5 text-sm capitalize ${
                    filter === option
                      ? "bg-teal-600 text-white"
                      : dark
                        ? "bg-slate-800"
                        : "bg-slate-100"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {visibleTasks.map((task) => {
                const subject = subjects.find(
                  (item) => item.id === task.subjectId
                );

                return (
                  <article
                    key={task.id}
                    className={`flex items-center gap-3 rounded-xl border p-3 ${
                      dark ? "border-slate-800" : "border-slate-100"
                    }`}
                  >
                    <input
                      aria-label={`Mark ${task.title} complete`}
                      type="checkbox"
                      checked={task.done}
                      onChange={() => reduxDispatch(taskToggled(task.id))}
                      className="h-4 w-4 accent-teal-600"
                    />

                    <div className="min-w-0 flex-1">
                      <p
                        className={
                          task.done
                            ? `truncate line-through ${muted}`
                            : "truncate font-medium"
                        }
                      >
                        {task.title}
                      </p>
                      <p className={`text-xs ${muted}`}>
                        {subject?.name ?? "No subject"} · Due {task.dueDate}
                      </p>
                    </div>

                    <button
                      className={`px-2 ${muted}`}
                      aria-label={`Delete ${task.title}`}
                      onClick={() => reduxDispatch(taskDeleted(task.id))}
                    >
                      ×
                    </button>
                  </article>
                );
              })}

              {visibleTasks.length === 0 && (
                <p className={`py-6 text-center ${muted}`}>
                  No tasks match.
                </p>
              )}
            </div>
          </section>

          <div className="space-y-6">
            <section className={`rounded-2xl border p-5 sm:p-6 ${panel}`}>
              <h2 className="text-xl font-bold">Focus timer</h2>
              <p className={`mt-1 ${muted}`}>
                Choose a subject and focus for a while.
              </p>

              <TimerDisplay />

              {timer.running ? (
                <div className="text-center">
                  <p className={`mb-3 ${muted}`}>
                    Studying {activeSubject?.name}
                  </p>
                  <button
                    onClick={stopTimer}
                    className="rounded-xl bg-rose-600 px-5 py-2 font-semibold text-white"
                  >
                    Stop session
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <select
                    className={`min-w-0 flex-1 rounded-xl border px-3 py-2 ${
                      dark
                        ? "border-slate-700 bg-slate-950"
                        : "border-slate-200 bg-slate-50"
                    }`}
                    value={selectedSubject}
                    onChange={(event) => setSelectedSubject(event.target.value)}
                  >
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() =>
                      reduxDispatch(timerStarted(selectedSubject))
                    }
                    className="rounded-xl bg-teal-600 px-5 py-2 font-semibold text-white"
                  >
                    Start
                  </button>
                </div>
              )}
            </section>

            <section className={`rounded-2xl border p-5 sm:p-6 ${panel}`}>
              <h2 className="text-xl font-bold">Subjects</h2>

              <div className="my-3 flex flex-wrap gap-2">
                {subjects.map((subject) => (
                  <span
                    key={subject.id}
                    className={`rounded-full px-3 py-1 text-sm ${
                      dark
                        ? "bg-slate-800"
                        : "bg-teal-50 text-teal-800"
                    }`}
                  >
                    {subject.name}
                  </span>
                ))}
              </div>

              <form onSubmit={addSubject} className="flex gap-2">
                <input
                  className={`min-w-0 flex-1 rounded-xl border px-3 py-2 ${
                    dark
                      ? "border-slate-700 bg-slate-950"
                      : "border-slate-200 bg-slate-50"
                  }`}
                  placeholder="New subject..."
                  value={newSubject}
                  onChange={(event) => setNewSubject(event.target.value)}
                />
                <button
                  className={`rounded-xl px-3 py-2 ${
                    dark ? "bg-slate-800" : "bg-slate-100"
                  }`}
                >
                  Add
                </button>
              </form>
            </section>

            <section className={`rounded-2xl border p-5 sm:p-6 ${panel}`}>
              <h2 className="text-xl font-bold">Recent sessions</h2>

              {sessions.length === 0 ? (
                <p className={`mt-2 ${muted}`}>
                  Your study history will show here.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {sessions
                    .slice(-4)
                    .reverse()
                    .map((session) => {
                      const subject = subjects.find(
                        (item) => item.id === session.subjectId
                      );

                      return (
                        <li
                          key={session.id}
                          className={`flex justify-between ${muted}`}
                        >
                          <span>{subject?.name ?? "Study session"}</span>
                          <span>{session.minutes} min</span>
                        </li>
                      );
                    })}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function App() {
  useThemeEffect();
  return (
    <AppProvider>
      <Planner />
    </AppProvider>
  );
}