import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

// Keep Vite's default exclusions when adding private project files.
export const devFiles = {
  deny: [
    ".env",
    ".env.*",
    "*.{crt,pem,key,ppk,pfx,p12}",
    ".git",
    "**/.git/**",
    "*.local",
    ".npmrc",
    "agents-conversation.md",
  ],
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    fs: devFiles,
    open: true,
  },
});
