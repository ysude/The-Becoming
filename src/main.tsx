import React from "react";
import ReactDOM from "react-dom/client";
import Root from "./app/Root";
import "./styles.css";
if (import.meta.env.PROD && "serviceWorker" in navigator)
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js").catch(() => {
      /* Local data remains available; retry on next load. */
    });
  });
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
