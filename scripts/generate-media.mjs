// Original procedural demo media. No external photos or stock videos required.
import { createCanvas } from '@napi-rs/canvas';
import ffmpeg from 'ffmpeg-static';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { once } from 'node:events';
mkdirSync('public/media', { recursive: true });
const tau = Math.PI * 2;
const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const add = (a,b) => a.map((x,i)=>x+b[i]);
const mul = (a,s) => a.map(x=>x*s);
function path(t) { return [(2+0.68*Math.cos(3*t))*Math.cos(2*t),(2+0.68*Math.cos(3*t))*Math.sin(2*t),1.05*Math.sin(3*t)]; }
function rotate(p,a,b,c) { let [x,y,z]=p; [y,z]=[y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)]; [x,z]=[x*Math.cos(b)+z*Math.sin(b),-x*Math.sin(b)+z*Math.cos(b)]; return [x*Math.cos(c)-y*Math.sin(c),x*Math.sin(c)+y*Math.cos(c),z]; }
function renderNode(ctx,w,h,time,high=false) {
  ctx.fillStyle='#171716'; ctx.fillRect(0,0,w,h);
  const bg=ctx.createRadialGradient(w*.64,h*.42,0,w*.64,h*.45,w*.55); bg.addColorStop(0,'#3b3b38');bg.addColorStop(.4,'#252523');bg.addColorStop(1,'#111110');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  ctx.save();ctx.translate(w*.66,h*.86);ctx.scale(1,.17);const sh=ctx.createRadialGradient(0,0,0,0,0,h*.39);sh.addColorStop(0,'#000a');sh.addColorStop(1,'#0000');ctx.fillStyle=sh;ctx.fillRect(-h*.5,-h*.5,h,h);ctx.restore();
  const n=high?360:210,m=high?64:38,vertices=[],faces=[];
  const angle=Math.sin(time*tau)*.28;
  for(let i=0;i<=n;i++){
    const t=i/n*tau,p=path(t),tangent=norm(path(t+.001).map((x,j)=>x-p[j]));
    const normal=norm(cross(tangent,[0,0,1])),binormal=norm(cross(tangent,normal));
    for(let j=0;j<=m;j++){
      const v=j/m*tau,nor=add(mul(normal,Math.cos(v)),mul(binormal,Math.sin(v)));
      const pos=rotate(add(p,mul(nor,.57)),.68+Math.sin(time*tau)*.08,.22+angle,-.47);
      const surface=rotate(nor,.68+Math.sin(time*tau)*.08,.22+angle,-.47);
      const scale=h*.155,depth=1/(1-pos[2]*.045);
      vertices.push({x:w*.645+pos[0]*scale*depth,y:h*.47+pos[1]*scale*depth,z:pos[2],normal:surface});
    }
  }
  const shade = ns => {
    const [x,y,z]=norm(ns),rx=2*z*x,ry=2*z*y,rz=2*z*z-1;
    const strip=Math.exp(-Math.pow((rx*.8+rz*.6-.15)/.19,2));
    const window=Math.exp(-Math.pow((ry+.28)/.32,2))*Math.exp(-Math.pow((rx-.4)/.8,2));
    const rim=Math.pow(1-Math.abs(z),3)*.45;
    const ceiling=Math.exp(-Math.pow((ry-.85)/.25,2))*.55;
    const value=Math.min(1,.07+strip*.7+window*.6+ceiling+rim);
    return Math.round(25+value*220);
  };
  for(let i=0;i<n;i++) for(let j=0;j<m;j++){
    const a=i*(m+1)+j,b=a+m+1,c=b+1,d=a+1;
    const p=[vertices[a],vertices[b],vertices[c],vertices[d]];
    faces.push({p,z:p.reduce((v,q)=>v+q.z,0)/4});
  }
  faces.sort((a,b)=>a.z-b.z);
  for(const {p} of faces){
    const values=p.map(q=>shade(q.normal));
    const dx1=p[1].x-p[0].x,dy1=p[1].y-p[0].y,dx3=p[3].x-p[0].x,dy3=p[3].y-p[0].y;
    const det=dx1*dy3-dx3*dy1;
    const gx=((values[1]-values[0])*dy3-(values[3]-values[0])*dy1)/det;
    const gy=(dx1*(values[3]-values[0])-dx3*(values[1]-values[0]))/det;
    const len=gx*gx+gy*gy,lo=Math.min(...values),hi=Math.max(...values);
    const color=v=>`rgb(${v},${v},${Math.round(v*.98)})`;
    if(Number.isFinite(len)&&len>.0001&&Math.abs(det)>.001&&hi>lo){
      const gradient=ctx.createLinearGradient(p[0].x+gx*(lo-values[0])/len,p[0].y+gy*(lo-values[0])/len,p[0].x+gx*(hi-values[0])/len,p[0].y+gy*(hi-values[0])/len);
      gradient.addColorStop(0,color(lo));gradient.addColorStop(1,color(hi));ctx.fillStyle=gradient;
    }else ctx.fillStyle=color(Math.round(values.reduce((v,q)=>v+q,0)/4));
    ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.55;
    ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);for(let i=1;i<4;i++)ctx.lineTo(p[i].x,p[i].y);ctx.closePath();ctx.fill();ctx.stroke();
  }
  // Fine original grain to keep the studio-like black from looking flat.
  ctx.fillStyle='#ffffff05';for(let i=0;i<1400;i++){const x=(Math.sin(i*127.1)*43758.54)%1*w,y=(Math.sin(i*311.7)*92758.54)%1*h;ctx.fillRect(Math.abs(x),Math.abs(y),1,1);}
}
function renderDrum(ctx,w,h,time){
  ctx.fillStyle='#0b0b0b';ctx.fillRect(0,0,w,h);
  const cx=w*.65,cy=h*.47,phase=time*tau;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-.24+Math.sin(phase)*.06);ctx.scale(1,.78);
  for(let i=28;i>0;i--){
    const r=h*(.025+i*.0165),pulse=Math.sin(phase*2-i*.31)*h*.009;
    const color=Math.round(70+Math.pow(Math.sin(i*.3-phase)*.5+.5,2)*180);
    const grad=ctx.createLinearGradient(-r,-r,r,r);grad.addColorStop(0,'#444');grad.addColorStop(.35,`rgb(${color},${color},${color})`);grad.addColorStop(.55,'#f6f6ef');grad.addColorStop(.7,'#555');grad.addColorStop(1,'#222');
    ctx.strokeStyle=grad;ctx.lineWidth=h*.005;ctx.beginPath();ctx.ellipse(Math.sin(phase-i*.15)*h*.012,Math.cos(phase+i*.1)*h*.008,r+pulse,r+pulse,0,0,tau);ctx.stroke();
  }
  ctx.restore();
}
const still=createCanvas(1920,1200),sc=still.getContext('2d');renderNode(sc,1920,1200,0,true);writeFileSync('public/media/hero.jpg',still.toBuffer('image/jpeg',93));
renderNode(sc,1920,1200,.1,true);writeFileSync('public/media/node-poster.jpg',still.toBuffer('image/jpeg',90));renderDrum(sc,1920,1200,.1);writeFileSync('public/media/drum-up-poster.jpg',still.toBuffer('image/jpeg',90));
async function movie(id,draw){
  const w=1280,h=720,fps=24,frames=192,canvas=createCanvas(w,h),ctx=canvas.getContext('2d');
  const proc=spawn(ffmpeg,['-y','-f','rawvideo','-pix_fmt','rgba','-s',`${w}x${h}`,'-r',String(fps),'-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',`public/media/${id}-preview.mp4`],{stdio:['pipe','ignore','pipe'],windowsHide:true});
  let error='';proc.stderr.on('data',d=>error+=d.toString());
  for(let frame=0;frame<frames;frame++) { draw(ctx,w,h,frame/frames); const buffer=Buffer.from(ctx.getImageData(0,0,w,h).data);if(!proc.stdin.write(buffer))await once(proc.stdin,'drain');if(frame%48===0)console.log(`${id}: ${frame}/${frames}`); }
  proc.stdin.end();const [code]=await once(proc,'close');if(code!==0)throw new Error(error);
  await new Promise((resolve,reject)=>{const p=spawn(ffmpeg,['-y','-i',`public/media/${id}-preview.mp4`,'-f','lavfi','-i',id==='node'?'sine=frequency=110:sample_rate=44100:duration=8':'sine=frequency=65:sample_rate=44100:duration=8','-af',id==='node'?'volume=0.2,afade=t=in:d=1,afade=t=out:st=7:d=1':'tremolo=f=3:d=0.9,volume=0.35,afade=t=in:d=0.5,afade=t=out:st=7:d=1','-c:v','copy','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',`public/media/${id}-film.mp4`],{stdio:'ignore',windowsHide:true});p.on('close',c=>c===0?resolve():reject(new Error('Film encoding failed')));});
  console.log(`${id}: complete`);
}
await movie('node',renderNode);await movie('drum-up',renderDrum);
