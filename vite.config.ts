import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    assetsDir: "applicant-assets",
    rollupOptions: {
      input: {
        applicants: "applicants.html",
        professor: "professor.html",
        professorPosts: "professor-posts.html",
        professorProfile: "professor-profile.html",
      },
    },
  },
});
