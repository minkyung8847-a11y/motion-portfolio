/** Website-only display rendition; both the supplied original and 07.mp4 stay unchanged.
 * Full-length cropdetect (reset=1, limit=.08) found x=0 y=600 w=1080 h=720.
 * Both excluded 1080x600 regions were 100% black in all 1798 decoded frames
 * (blackframe threshold=24, accounting for video-range black at Y=16).
 * Actual 3:2 content, including end subtitles, is kept in full. Add 100px per
 * side in the existing frame color to form 1280x720, without stretch or zoom.
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const ffmpeg = require('../.media-tools/node_modules/ffmpeg-static');
const input = '../영상 포폴/수놓인 따뜻함.mp4';
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const originalHash = hash(input), webOriginalHash = hash('public/videos/07.mp4');
const crop = 'crop=1080:720:0:600,pad=1280:720:100:0:color=0xd2d1ca,setsar=1';
const run = args => new Promise((resolve, reject) => {
  const child = spawn(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
  let error = ''; child.stderr.on('data', d => error += d.toString()); child.on('error', reject);
  child.on('close', code => code === 0 ? resolve() : reject(new Error(error)));
});
await run(['-i', input, '-vf', crop, '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-maxrate', '2200k', '-bufsize', '4400k', '-threads', '3', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', 'public/videos/07.display.mp4']);
await run(['-ss', '12', '-i', input, '-t', '8', '-vf', crop, '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '24', '-maxrate', '1000k', '-bufsize', '2000k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'public/videos/07.display.preview.mp4']);
await run(['-ss', '12', '-i', input, '-vf', crop, '-frames:v', '1', '-q:v', '2', 'public/videos/07.display.jpg']);
if (hash(input) !== originalHash || hash('public/videos/07.mp4') !== webOriginalHash) throw new Error('Original preservation check failed');
writeFileSync('scripts/crop-07.json', JSON.stringify({ source: { width: 1080, height: 1920 }, content: { x: 0, y: 600, width: 1080, height: 720 }, display: { width: 1280, height: 720, sidePadding: 100, color: '#d2d1ca' }, paddingVerifiedFrames: 1798, originalSha256: originalHash, originalWebSha256: webOriginalHash }, null, 2) + '\n');
console.log('07 display, preview and poster ready; both originals verified unchanged.');
