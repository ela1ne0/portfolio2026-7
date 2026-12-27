import { defineConfig } from 'vite'
import { resolve } from 'path'
import { execSync } from 'child_process'

// date of the latest commit, for the footer's "last push" tracker (src/js/last-push.js).
// Vercel builds each push from git, so this is the date of the last push. If git isn't
// available (e.g. a deploy made with `vercel --prod` from the CLI), it falls back to the build time.
let lastPush
try { lastPush = execSync('git log -1 --format=%cI', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() } catch {}
if (!lastPush) lastPush = new Date().toISOString()

export default defineConfig({
  define: {
    __LAST_PUSH__: JSON.stringify(lastPush),
  },
  build: {
    rollupOptions: {
      input: {
        main:  resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about.html'),
        play:  resolve(__dirname, 'play.html'),
        writing: resolve(__dirname, 'writing.html'),
        work:  resolve(__dirname, 'work/coming-soon.html'),
        hackduke: resolve(__dirname, 'hackduke-2026.html'),
        ibm: resolve(__dirname, 'ibm-z-devops.html'),
        aboutSoon: resolve(__dirname, 'about-coming-soon.html'),
        trains: resolve(__dirname, 'about-the-trains.html'),
        howBuilt: resolve(__dirname, 'how-i-built-this.html'),
      }
    }
  }
})
