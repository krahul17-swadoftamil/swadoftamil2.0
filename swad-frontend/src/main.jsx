import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

import App from "./App";

/* ================= CONTEXT PROVIDERS ================= */
import { ThemeProvider } from "./context/ThemeContext";

/* ================= GLOBAL STYLES ================= */
import "./index.css";

/* ================= BOOTSTRAP APP ================= */
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <HelmetProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </HelmetProvider>
    </ThemeProvider>
  </React.StrictMode>
);
