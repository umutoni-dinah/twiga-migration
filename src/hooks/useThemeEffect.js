import { useEffect } from "react";
import { useSelector } from "react-redux";

export function useThemeEffect() {
  const theme = useSelector((state) => state.ui.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("twiga-theme", theme);
  }, [theme]);
}