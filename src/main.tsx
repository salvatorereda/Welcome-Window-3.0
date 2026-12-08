import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { WelcomeHome } from "./WelcomeHome";

const footer = (
  <p className="max-w-[1078px] border-t border-[#cbcdd6] pt-3 text-[11px] text-[#585c65]">
    Design prototype of the SketchUp Welcome Window 2027 concept, built from the Figma file. Sample data only;
    file actions and account options aren't wired up.
  </p>
);

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <WelcomeHome footer={footer} />
  </React.StrictMode>,
);
