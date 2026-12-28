import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { LanguageProvider } from "@/lib/i18n";
import "./fonts.css";
import "./index.css";
import { installErrorReporter } from "@/lib/errors";
installErrorReporter();
createRoot(document.getElementById("root")!).render(<React.StrictMode><LanguageProvider><App /></LanguageProvider></React.StrictMode>);
