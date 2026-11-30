import {StrictMode} from "react";
import {createRoot, hydrateRoot} from "react-dom/client";
import {App} from "./App";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("#root not found");

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// The production build pre-renders every page; `vp dev` serves an empty root.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
