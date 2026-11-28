// Run once after changing source films. Originals are opened read-only.
// Tool setup: npm install --prefix .media-tools ffmpeg-static ffprobe-static
import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const require = createRequire(import.meta.url);
const ffmpeg = require('../.media-tools/node_modules/ffmpeg-static');
const ffprobe = require('../.media-tools/node_modules/ffprobe-static').path;
const sourceDirectory = resolve(process.argv.slice(2).find(arg => !arg.startsWith('--')) || '../영상 포폴');
const previewsOnly = process.argv.includes('--previews-only');
const films = ['TESLA.mp4', '밴드 합주 모듈형 디바이스.mp4', 'NODE.mp4', 'DRUM UP.mp4', 'SIESTA 맥주.mp4', '기후위기.mp4', '수놓인 따뜻함.mp4'];
mkdirSync('public/videos', { recursive: true });
const report = [];
async function run(args) {
  return new Promise((done, fail) => {
    const child = spawn(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
    let errors = '';
    child.stderr.on('data', data => { errors += data.toString(); });
    child.on('error', fail);
    child.on('close', code => code === 0 ? done() : fail(new Error(errors || `ffmpeg exited ${code}`)));
  });
}
async function prepare(index) {
  const id = String(index + 1).padStart(2, '0'), name = films[index], input = resolve(sourceDirectory, name);
  const probed = spawnSync(ffprobe, ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', input], { encoding: 'utf8', windowsHide: true });
  if (probed.status !== 0) throw new Error(probed.stderr);
  const metadata = JSON.parse(probed.stdout), stream = metadata.streams.find(s => s.codec_type === 'video');
  const duration = Number(metadata.format.duration);
  // A 22MiB budget leaves headroom under static hosting's per-file limit.
  const bitrate = Math.min(3000, Math.floor(22 * 1024 * 1024 * 8 / duration / 1000) - 192);
  console.log(`${id} ${name}: ${previewsOnly ? 'preparing excerpts' : 'encoding full film'} (${duration.toFixed(2)}s)`);
  if (!previewsOnly) await run(['-i', input, '-map', '0:v:0', '-map', '0:a:0?', '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-maxrate', `${bitrate}k`, '-bufsize', `${bitrate * 2}k`, '-pix_fmt', 'yuv420p', '-threads', '3', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-map_metadata', '-1', `public/videos/${id}.mp4`]);
  const portrait = stream.height > stream.width;
  const scale = portrait ? 'scale=-2:720' : 'scale=1280:-2';
  const sampleStart = Math.min(duration * 0.2, 12);
  await run(['-ss', String(sampleStart), '-i', input, '-t', String(Math.min(8, duration - sampleStart)), '-vf', scale, '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '25', '-maxrate', '1000k', '-bufsize', '2000k', '-threads', '2', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-map_metadata', '-1', `public/videos/${id}.preview.mp4`]);
  await run(['-ss', String(sampleStart), '-i', input, '-frames:v', '1', '-vf', portrait ? 'scale=-2:960' : 'scale=1280:-2', '-q:v', '2', `public/videos/${id}.jpg`]);
  const bytes = statSync(`public/videos/${id}.mp4`).size;
  if (bytes >= 25 * 1024 * 1024) throw new Error(`${id} exceeds 25MiB: ${bytes}`);
  report[index] = { id, source: name, duration, width: stream.width, height: stream.height, originalBytes: statSync(input).size, webBytes: bytes };
  console.log(`${id} complete: ${(bytes / 1024 / 1024).toFixed(2)}MiB, preview + poster ready`);
}
// Two independent encodes keep work bounded on the local computer.
let cursor = 0;
await Promise.all(Array.from({ length: 2 }, async () => {
  while (cursor < films.length) { const index = cursor++; await prepare(index); }
}));
writeFileSync('scripts/media-info.json', JSON.stringify(report, null, 2) + '\n');
console.log('All seven films prepared. Originals unchanged.');
