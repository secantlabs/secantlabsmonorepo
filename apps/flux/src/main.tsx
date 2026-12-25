import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { initTelemetry } from "./analytics";
import "./styles.css";

// Outside React, so StrictMode's double render can't set it up twice.
initTelemetry();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
