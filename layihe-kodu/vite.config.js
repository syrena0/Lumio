import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

// Lokal işləyəndə (npm run dev) /api/ask sorğusunu api/ask.js funksiyasına ötürür.
// Vercel-də bu lazım deyil, orada api/ qovluğu avtomatik server funksiyası olur.
function localApi() {
  return {
    name: "lumio-local-api",
    configureServer(server) {
      server.middlewares.use("/api/ask", async (req, res) => {
        let raw = "";
        for await (const chunk of req) raw += chunk;
        res.status = (code) => ((res.statusCode = code), res);
        res.json = (obj) => {
          res.setHeader("content-type", "application/json");
          res.end(JSON.stringify(obj));
        };
        req.body = raw ? JSON.parse(raw) : {};
        const { default: handler } = await server.ssrLoadModule("/api/ask.js");
        await handler(req, res);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return {
    plugins: [react(), tailwindcss(), localApi()],
    resolve: {
      // 21st.dev komponentləri "@/components/..." və "@/lib/utils" yolundan istifadə edir
      alias: { "@": path.resolve(import.meta.dirname, "src") },
    },
  };
});
