import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import api from "../api";

export default function ThemeToggle({ className = "" }) {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated } = useAuth();

  const handleToggle = async () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    toggleTheme();

    if (isAuthenticated) {
      try {
        await api.patch("/customers/user/", { theme: newTheme });
      } catch (err) {
        console.error("Theme save failed:", err);
      }
    }
  };

  return (
    <button
      onClick={handleToggle}
      className={`p-2 rounded-full hover:bg-accent/10 transition ${className}`}
      title="Toggle theme"
    >
      {theme === "dark" ? "🌙" : "☀️"}
    </button>
  );
}