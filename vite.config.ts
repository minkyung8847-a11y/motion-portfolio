import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

function videoManifest(): Plugin {
  const scan = () => Object.fromEntries(Array.from({ length: 7 }, (_, index) => {
    const id = String(index + 1).padStart(2, '0');
    const video = existsSync(resolve('public/videos', `${id}.mp4`)) ? `/videos/${id}.mp4` : undefined;
    const preview = existsSync(resolve('public/videos', `${id}.preview.mp4`)) ? `/videos/${id}.preview.mp4` : undefined;
    const thumbnailFile = ['webp', 'jpg', 'png'].map(ext => `${id}.${ext}`).find(file => existsSync(resolve('public/videos', file)));
    return [id, { ...(video && { video }), ...(preview && { preview }), ...(thumbnailFile && { thumbnail: `/videos/${thumbnailFile}` }) }];
  }));
  return {
    name: 'portfolio-video-manifest',
    configureServer(server) {
      server.middlewares.use('/video-manifest.json', (_request, response) => {
        response.setHeader('Content-Type', 'application/json'); response.setHeader('Cache-Control', 'no-store'); response.end(JSON.stringify(scan()));
      });
      const update = (file: string) => { if (file.replaceAll('\\', '/').includes('/public/videos/')) server.ws.send({ type: 'custom', event: 'portfolio:media' }); };
      server.watcher.on('add', update).on('unlink', update).on('change', update);
    },
    generateBundle() { this.emitFile({ type: 'asset', fileName: 'video-manifest.json', source: JSON.stringify(scan()) }); },
  };
}
export default defineConfig({ plugins: [react(), videoManifest()], build: { chunkSizeWarningLimit: 700 } });
