import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// devand-ui pre-minified reset + ordered @layer design system & motion engine (no Tailwind/Preflight)
import "devand-ui/dist/devand-ui.reset.min.css";
import "devand-ui/dist/devand-ui.min.css";
import "./styles/app.css";

import { App } from "./App";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Root element #root not found");
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
