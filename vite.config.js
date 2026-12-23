import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

/* v4.7.1: the two kernel halves live beside the app, not under public/, so no folder is over 25 MB.
   Dev and the production build still serve them at the same URLs the app already fetches. */
const KERNEL = [
  ['kernel-part1/de442s.bsp.001', 'ephemeris/part1/de442s.bsp.001'],
  ['kernel-part2/de442s.bsp.002', 'ephemeris/part2/de442s.bsp.002'],
];

function kernelParts() {
  const root = path.resolve('.');
  return {
    name: 'kernel-parts',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url || '').split('?')[0];
        const hit = KERNEL.find(([, pub]) => url === `/${pub}`);
        if (!hit) return next();
        const file = path.join(root, hit[0]);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Length', String(fs.statSync(file).size));
        fs.createReadStream(file).pipe(res);
      });
    },
    writeBundle(options) {
      const out = options.dir || path.resolve('dist');
      // Ship the attribution and license files alongside the offline assets.
      const notices = ['LICENSES', 'THIRD-PARTY.txt', 'src/quran/LICENSES.txt', 'src/vendor/LICENSES-v3.0.6.txt'];
      for (const file of fs.readdirSync('fonts', {recursive:true})) {
        if (file.endsWith('.txt')) notices.push(path.join('fonts',file));
      }
      for (const src of notices) {
        const dest=path.join(out,'notices',src);
        fs.mkdirSync(path.dirname(dest),{recursive:true});
        fs.copyFileSync(path.join(root,src),dest);
      }
      for (const [src, pub] of KERNEL) {
        const dest = path.join(out, pub);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(path.join(root, src), dest);
      }
    },
  };
}

export default defineConfig({
  root: '.',
  base: './',
  server: { host: '127.0.0.1', port: 1420, strictPort: true },
  build: { outDir: 'dist', emptyOutDir: true },
  clearScreen: false,
  plugins: [kernelParts()],
});
