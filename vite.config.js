import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
export default defineConfig({
    plugins: [
        react(),
        ...(process.env.NODE_ENV !== "production" && process.env.REPL_ID !== undefined
            ? []
            : []),
    ],
    resolve: {
        alias: {
            "@": path.resolve(process.cwd(), "client", "src"),
            "@shared": path.resolve(process.cwd(), "shared"),
            "@assets": path.resolve(process.cwd(), "attached_assets"),
        },
    },
    root: path.resolve(process.cwd(), "client"),
    build: {
        outDir: path.resolve(process.cwd(), "dist/public"),
        emptyOutDir: true,
    },
    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:5006',
                changeOrigin: true,
            },
            '/socket.io': {
                target: 'http://localhost:5006',
                changeOrigin: true,
                ws: true,
            },
        },
        fs: {
            strict: true,
            deny: ["**/.*"],
        },
    },
});
