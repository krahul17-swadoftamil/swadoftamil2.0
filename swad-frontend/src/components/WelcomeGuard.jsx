import { Navigate } from "react-router-dom";

const WELCOME_VISITED_KEY = "swad_welcome_visited";

export default function WelcomeGuard({ children }) {
  const visited = localStorage.getItem(WELCOME_VISITED_KEY);

  if (visited) {
    return <Navigate to="/" replace />;
  }

  return children;
}
