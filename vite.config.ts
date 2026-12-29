import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "VITE_SUPABASE_");
  if (
    env.VITE_SUPABASE_PUBLISHABLE_KEY &&
    !env.VITE_SUPABASE_PUBLISHABLE_KEY.startsWith("sb_publishable_")
  )
    throw new Error(
      "Only a Supabase publishable key (sb_publishable_...) may be bundled. Remove secret/service-role keys.",
    );
  return { plugins: [react(), tailwindcss()], base: "./" };
});
