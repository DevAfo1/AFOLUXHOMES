import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { LanguageProvider } from "@/lib/i18n";
import "./fonts.css";
import "./index.css";
import { installErrorReporter } from "@/lib/errors";
installErrorReporter();

// Load the small analytics loader after the page has loaded, so the GA4 and
// Clarity tags never delay the first paint. The loader also skips the admin
// view (#_af7k2) and non-production hosts.
function loadAnalytics() {
  if (document.querySelector("script[data-afolux-analytics]")) return;
  const script = document.createElement("script");
  script.src = "/analytics.js";
  script.defer = true;
  script.setAttribute("data-afolux-analytics", "");
  document.body.appendChild(script);
}
if (document.readyState === "complete") loadAnalytics();
else window.addEventListener("load", loadAnalytics, { once: true });

createRoot(document.getElementById("root")!).render(<React.StrictMode><LanguageProvider><App /></LanguageProvider></React.StrictMode>);
