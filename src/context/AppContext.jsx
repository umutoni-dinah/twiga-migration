import { createContext, useContext, useEffect, useReducer } from "react";

const AppContext = createContext(null);

const startingState = {
  tasks: [
    { id: "t1", title: "Revise algebra", subjectId: "math", done: false, dueDate: "2026-12-10" },
    { id: "t2", title: "Read chapter 4", subjectId: "biology", done: true, dueDate: "2026-12-07" },
    { id: "t3", title: "Practice essay plan", subjectId: "english", done: false, dueDate: "2026-12-12" },
  ],
  subjects: [
    { id: "math", name: "Mathematics", color: "violet" },
    { id: "biology", name: "Biology", color: "emerald" },
    { id: "english", name: "English", color: "amber" },
  ],
  filter: "all",
  search: "",
  timer: { running: false, startedAt: null, subjectId: null, elapsedSeconds: 0 },
  sessions: [],
  theme: "light",
  user: null,
};

function loadFromStorage() {
  try {
    return { ...startingState, ...JSON.parse(localStorage.getItem("twiga")) };
  } catch {
    return startingState;
  }
}

function appReducer(state, action) {
  switch (action.type) {
    case "ADD_TASK":
      return { ...state, tasks: [...state.tasks, action.task] };
    case "TOGGLE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.id ? { ...task, done: !task.done } : task
        ),
      };
    case "DELETE_TASK":
      return { ...state, tasks: state.tasks.filter((task) => task.id !== action.id) };
    case "ADD_SUBJECT":
      return { ...state, subjects: [...state.subjects, action.subject] };
    case "SET_FILTER":
      return { ...state, filter: action.filter };
    case "SET_SEARCH":
      return { ...state, search: action.search };
    case "START_TIMER":
      return {
        ...state,
        timer: { running: true, startedAt: Date.now(), subjectId: action.subjectId, elapsedSeconds: 0 },
      };
    case "TICK_TIMER":
      return { ...state, timer: { ...state.timer, elapsedSeconds: state.timer.elapsedSeconds + 1 } };
    case "STOP_TIMER":
      return {
        ...state,
        timer: { running: false, startedAt: null, subjectId: null, elapsedSeconds: 0 },
        sessions: [...state.sessions, action.session],
      };
    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "dark" ? "light" : "dark" };
    case "LOGIN":
      return { ...state, user: action.user };
    case "LOGOUT":
      return { ...state, user: null };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, undefined, loadFromStorage);

  useEffect(() => {
    localStorage.setItem("twiga", JSON.stringify(state));
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}