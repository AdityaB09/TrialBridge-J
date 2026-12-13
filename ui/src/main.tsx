import EngineConnection from "./EngineConnection";
import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <EngineConnection><App /></EngineConnection>
  </React.StrictMode>
);
