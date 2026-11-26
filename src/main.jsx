import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./app/App.jsx";
import { AuthProvider } from "./features/auth/context/AuthProvider.jsx";
import "./shared/styles/global.css";
import "./features/auth/styles/auth.css";
import "./shared/styles/workspace.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
