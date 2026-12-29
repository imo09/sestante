import React from "react";
import { createRoot } from "react-dom/client";
import App from "./sestante.build.jsx";
createRoot(document.getElementById("root")).render(React.createElement(App));
if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
}
