import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

export const page = (
  <StrictMode>
    <App />
  </StrictMode>
);

// The build writes the rendered page into index.html (scripts/prerender.mjs)
// and React adopts it here. The dev server's root is empty, so React renders
// it. During the prerender itself there is no document, and nothing to mount.
if (typeof document !== "undefined") {
  const root = document.getElementById("root")!;
  if (root.firstElementChild) hydrateRoot(root, page);
  else createRoot(root).render(page);
}
