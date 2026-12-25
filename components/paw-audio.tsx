'use client'
import {useEffect,useRef,useState} from 'react'
let ctx:AudioContext|undefined
function context(){if(!ctx)ctx=new AudioContext();if(ctx.state==='suspended')void ctx.resume();return ctx}
function note(c:AudioContext,f:number,t:number,d:number,v:number){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.02);return o}
export function tick(){try{const c=context();note(c,780,c.currentTime,.045,.025)}catch{}}
export function WelcomeMusic(){const [playing,setPlaying]=useState(false);const nodes=useRef<OscillatorNode[]>([]);const timer=useRef<ReturnType<typeof setTimeout>|null>(null);const stop=()=>{nodes.current.forEach(n=>{try{n.stop()}catch{}});nodes.current=[];if(timer.current)clearTimeout(timer.current);setPlaying(false)}
const start=()=>{try{const c=context();setPlaying(true);const melody=[60,64,67,72,71,67,64,62,65,69,74,72,69,65,64,60];const t=c.currentTime+.05;nodes.current=melody.map((m,i)=>note(c,440*2**((m-69)/12),t+i*.72,1.3,.025));timer.current=setTimeout(()=>setPlaying(false),13000)}catch{}}
useEffect(()=>{let enabled=true;try{enabled=localStorage.getItem('pawsmile.music')!=='off'}catch{};const first=()=>{if(enabled)start()};if(enabled)window.addEventListener('pointerdown',first,{once:true});return()=>{window.removeEventListener('pointerdown',first);nodes.current.forEach(n=>{try{n.stop()}catch{}});if(timer.current)clearTimeout(timer.current)}},[])
return <button type="button" aria-label={playing?'음악 끄기':'음악 재생'} className="grid size-11 place-items-center text-xl" onPointerDown={e=>e.stopPropagation()} onClick={()=>{try{localStorage.setItem('pawsmile.music',playing?'off':'on')}catch{};if(playing)stop();else start()}}>{playing?'♫':'♪'}</button>}
