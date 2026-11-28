import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

function videoManifest(): Plugin {
  const scan = () => Object.fromEntries([...Array.from({ length: 7 }, (_, index) => {
    const id = String(index + 1).padStart(2, '0');
    const display = existsSync(resolve('public/videos', `${id}.display.mp4`));
    const base = display ? `${id}.display` : id;
    const video = existsSync(resolve('public/videos', `${base}.mp4`)) ? `/videos/${base}.mp4` : undefined;
    const preview = existsSync(resolve('public/videos', `${base}.preview.mp4`)) ? `/videos/${base}.preview.mp4` : undefined;
    const thumbnailFile = ['webp', 'jpg', 'png'].map(ext => `${base}.${ext}`).find(file => existsSync(resolve('public/videos', file)));
    return [id, { ...(video && { video }), ...(preview && { preview }), ...(thumbnailFile && { thumbnail: `/videos/${thumbnailFile}` }) }];
  }), ...Array.from({ length: 2 }, (_, index) => {
    const id = String(index + 1).padStart(2, '0');
    const video = existsSync(resolve('public/references', `${id}.mp4`)) ? `/references/${id}.mp4` : undefined;
    const thumbnail = ['webp', 'jpg', 'png'].map(ext => `${id}.${ext}`).find(file => existsSync(resolve('public/references', file)));
    return [`reference-${id}`, { ...(video && { video }), ...(thumbnail && { thumbnail: `/references/${thumbnail}` }) }];
  })]);
  return {
    name: 'portfolio-video-manifest',
    configureServer(server) {
      server.middlewares.use('/video-manifest.json', (_request, response) => {
        response.setHeader('Content-Type', 'application/json'); response.setHeader('Cache-Control', 'no-store'); response.end(JSON.stringify(scan()));
      });
      const update = (file: string) => { if (/\/public\/(videos|references)\//.test(file.replaceAll('\\', '/'))) server.ws.send({ type: 'custom', event: 'portfolio:media' }); };
      server.watcher.on('add', update).on('unlink', update).on('change', update);
    },
    generateBundle() { this.emitFile({ type: 'asset', fileName: 'video-manifest.json', source: JSON.stringify(scan()) }); },
  };
}
export default defineConfig({ base: '/motion-portfolio/', plugins: [react(), videoManifest()], build: { chunkSizeWarningLimit: 700 } });
