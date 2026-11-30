import React from "react";
import { createRoot } from "react-dom/client";
import AppMobile from "./AppMobile.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppMobile />
  </React.StrictMode>
);
