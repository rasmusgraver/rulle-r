import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Når en ny versjon av appen tar over, last siden på nytt én gang.
if ("serviceWorker" in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });

  navigator.serviceWorker.ready
    .then((reg) => {
      window.setInterval(() => {
        void reg.update().catch(() => {});
      }, 3_600_000);
    })
    .catch(() => {});
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
