import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rawBase = process.env.VITE_BASE_PATH || '/';
const basePath = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

function collectFiles(dir: string, baseDir: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath, baseDir));
    } else if (entry.name !== 'sw.js' && !entry.name.endsWith('.map')) {
      const rel = path.relative(baseDir, fullPath).split(path.sep).join('/');
      results.push(`${basePath}${rel}`);
    }
  }
  return results;
}

function swManifestPlugin(): Plugin {
  return {
    name: 'sw-manifest-plugin',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const files = collectFiles(distDir, distDir).sort();
      const precacheUrls = Array.from(
        new Set([basePath, `${basePath}index.html`, ...files])
      );
      const version = `blagues-de-papa-${Date.now().toString(36)}`;

      const swContent = fs
        .readFileSync(swPath, 'utf-8')
        .replace('__BASE_URL__', JSON.stringify(basePath))
        .replace('__PRECACHE_URLS__', JSON.stringify(precacheUrls, null, 2))
        .replace('__CACHE_VERSION__', version);

      fs.writeFileSync(swPath, swContent, 'utf-8');
    },
  };
}

export default defineConfig({
  base: basePath,
  plugins: [react(), tailwindcss(), swManifestPlugin()],
});
