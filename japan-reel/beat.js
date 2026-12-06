// Synthesises an original 120 BPM backing track (no samples) -> beat.wav
const fs=require('fs');const SR=44100,DUR=22.5,N=Math.round(SR*DUR);const L=new Float32Array(N);
const cuts=[2,5,8,11,14,17,20];const beat=0.5;
let seed=1;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff*2-1};
const add=(t0,len,fn)=>{const s=Math.floor(t0*SR);for(let i=0;i<len*SR&&s+i<N;i++)L[s+i]+=fn(i/SR);};
// miyako-bushi flavoured scale: E F A B C
const scale=[329.63,349.23,440,493.88,523.25,659.25];const riff=[0,2,3,5,4,3,2,1];
for(let b=0;b*beat<DUR;b++){const t=b*beat;const intro=t<2;
  if(!intro||b%2===0) add(t,0.35,x=>Math.sin(2*Math.PI*(45+90*Math.exp(-x*28))*x)*Math.exp(-x*7)*0.9);      // kick
  if(b%2===1&&!intro) add(t,0.2,x=>rnd()*Math.exp(-x*22)*0.35+Math.sin(2*Math.PI*190*x)*Math.exp(-x*30)*0.3); // clap/snare
  for(const o of [0,0.25]) add(t+o,0.05,x=>rnd()*Math.exp(-x*90)*0.12);                                      // hats
  for(const o of [0,0.25]){const n=scale[riff[(b*2+(o?1:0))%8]];                                              // pluck
    add(t+o,0.3,x=>(Math.sin(2*Math.PI*n*x)+0.4*Math.sin(4*Math.PI*n*x))*Math.exp(-x*12)*0.16);}
  const bass=[82.41,82.41,110,98][Math.floor(b/4)%4]; if(!intro) add(t,0.45,x=>Math.sin(2*Math.PI*bass*x)*Math.min(1,x*80)*Math.exp(-x*4)*0.3);
}
for(const c of cuts) add(c-0.35,0.45,x=>rnd()*Math.sin(Math.PI*x/0.45)**2*0.22); // whoosh into each cut
add(DUR-1.2,1.2,x=>0); for(let i=0;i<N;i++){const f=Math.min(1,(N-i)/(SR*0.8));L[i]=Math.tanh(L[i]*1.1)*0.85*f;}
const buf=Buffer.alloc(44+N*2);buf.write('RIFF',0);buf.writeUInt32LE(36+N*2,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16);
buf.writeUInt16LE(1,20);buf.writeUInt16LE(1,22);buf.writeUInt32LE(SR,24);buf.writeUInt32LE(SR*2,28);buf.writeUInt16LE(2,32);buf.writeUInt16LE(16,34);
buf.write('data',36);buf.writeUInt32LE(N*2,40);for(let i=0;i<N;i++)buf.writeInt16LE(Math.round(Math.max(-1,Math.min(1,L[i]))*32767),44+i*2);
fs.writeFileSync(process.argv[2]||'beat.wav',buf);console.log('wav ok');
