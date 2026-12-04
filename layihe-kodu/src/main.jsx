import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { StoreProvider } from "@/lib/store";
import { ToastProvider } from "@/components/toast/ToastProvider";
import { CelebrationProvider } from "@/components/Celebration";
import { CloudProvider } from "@/components/CloudSync";
import { RemoteProvider } from "@/components/RemoteSync";
import { REMOTE } from "@/lib/supa";

// Vercel-də: Supabase serveri; claude.ai səhifəsində: claude.ai-ın öz bazası
const Sync = REMOTE ? RemoteProvider : CloudProvider;
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <StoreProvider>
      <ToastProvider>
        <CelebrationProvider>
          <Sync>
            <App />
          </Sync>
        </CelebrationProvider>
      </ToastProvider>
    </StoreProvider>
  </StrictMode>
);
