import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { StoreProvider } from "@/lib/store";
import { ToastProvider } from "@/components/toast/ToastProvider";
import { CelebrationProvider } from "@/components/Celebration";
import { CloudProvider } from "@/components/CloudSync";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <StoreProvider>
      <ToastProvider>
        <CelebrationProvider>
          <CloudProvider>
            <App />
          </CloudProvider>
        </CelebrationProvider>
      </ToastProvider>
    </StoreProvider>
  </StrictMode>
);
