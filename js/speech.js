/* audio: the whole app speaks with one voice, the device's Chinese voice, at one speed (Settings › Sound).
   slow: a slower replay (0.65 × the speed). The utterance is kept in a variable so the browser does not
   drop it half-way (Safari can cut speech short when the object is garbage-collected). */
let UTT=null,LASTSAY={t:'',at:0};
/* iPhone/iPad silent switch: iOS mutes speechSynthesis (and Web Audio) when the ring/silent switch is on, while an
   <audio> element plays in the "playback" session, which the switch does not mute. So on iOS/iPadOS only (iPadOS reports
   itself as a Mac with touch) the app asks for the playback session and keeps a tiny looping clip of true silence playing
   from the first tap; speech then plays in silent mode too. The clip is paused when the page is hidden (no media control
   is left behind) and started again on the next tap or before the next sentence. No MediaSession metadata is set. */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let SILENT=null;
function silentClip(){
  // 0.5 s of 8-bit mono silence at 8 kHz as a WAV file, made here so no extra file has to be downloaded or cached
  const n=4000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),w=(o,t)=>{for(let i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i)};
  w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);
  const a=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));
  a.loop=true;a.preload='auto';a.setAttribute('playsinline','');a.setAttribute('webkit-playsinline','');a.setAttribute('x-webkit-airplay','deny');a.disableRemotePlayback=true;
  return a;
}
function unmuteIOS(){
  if(!IOS||document.hidden)return;
  try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(e){}
  try{if(!SILENT)SILENT=silentClip();if(SILENT.paused){const p=SILENT.play();if(p&&p.catch)p.catch(()=>{})}}catch(e){}
}
if(IOS){
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  for(const ev of ['touchend','pointerup','click','keydown'])document.addEventListener(ev,unmuteIOS,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&SILENT)try{SILENT.pause()}catch(e){}});
  addEventListener('pagehide',()=>{if(SILENT)try{SILENT.pause()}catch(e){}});
}
function sayText(t,slow){
  if(!('speechSynthesis' in window)||!t)return;
  // one tap can reach two handlers (a row and the tap-to-hear on its characters): the second would cut the first off
  const now=Date.now();if(t===LASTSAY.t&&now-LASTSAY.at<400&&!slow)return;LASTSAY={t,at:now};
  const u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';if(voice)u.voice=voice;u.rate=(state.rate||.8)*(slow?.65:1);
  UTT=u;u.onend=u.onerror=()=>{if(UTT===u)UTT=null};
  unmuteIOS();speechSynthesis.cancel();speechSynthesis.speak(u);
}
function stopAudio(){HT_PLAY=null;RD_PLAY=null;try{speechSynthesis.cancel()}catch(e){}UTT=null}
// a character with several readings is read through a homophone (ALT) so the voice says the reading taught here
// two entries with the same writing and a different reading (得 de / děi) would be said alike by the voice: each is said through a text
// that is read the way it is meant (的 is read de; 得去 is read děi qù). A test makes sure no two entries that are written alike sound alike.
const SAYAS={'w:得|de':'的','w:得|děi':'得去'};
const said=x=>SAYAS[x.k]||(x.kind==='c'?(ALT[x.t]||x.s):x.s.replace(/[()…]/g,''));
function speak(x){sayText(said(x))}
function speakSent(s){sayText(s.zh.join(''))}
// pinyin of a word or phrase split into syllables (used by writing and the tone exercises)
const sylsOf=p=>p.replace(/[()…]/g,' ').match(SYL)||[];
/* tap any Chinese text to hear it, except where the sound would give away the answer or the element already plays */
const BYHAN=new Map();for(const x of [...WD,...CH])for(const k of [x.s.replace(/[()…]/g,''),x.t.replace(/[()…]/g,'')])if(!BYHAN.has(k))BYHAN.set(k,x);
document.addEventListener('click',e=>{
  const h=e.target.closest&&e.target.closest('.han');if(!h||h.closest('[data-nosay],.opt,.tbtn,.cell,#card,.mt,[data-rk],[data-ss],.lesson,.acct,.seal,.wbox,.tdiff,.wsheet .wprompt'))return;
  const t=[...h.textContent].filter(c=>isHan(c)||isPunct(c)).join('');if(!t.replace(/[，。？！、,.?!]/g,''))return;
  const x=BYHAN.get(t);x?speak(x):sayText(t);
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ss]');if(b){e.stopPropagation();speakSent(SENTS.get(b.dataset.ss))}},true);


/* "Can't listen now": an exercise that needs sound has a small "Can't listen now" link under its answers (only in practice:
   Your path, Learn and the listening trainers; never in the Final test, the chapter tests or the HSK and phonetics
   practice tests, so a test stays complete). Tapping it skips the exercise without a mistake and switches listening
   exercises off for 15 minutes; Settings › Sound switches them off for good. Both are kept in this browser only
   (ic-listenoff: until when, ic-listen: false when off for good), like the other per-device preferences, not in the synced progress. */
const LISTEN_PAUSE=15*60*1000;
const listenOff=()=>store.get('ic-listen',true)===false;                       // switched off for good in Settings
const listenPaused=()=>!listenOff()&&(+store.get('ic-listenoff',0)||0)>Date.now(); // off for 15 minutes
const listenOn=()=>!listenOff()&&!listenPaused();
const SPEAKER_OFF='<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z"/><path d="M13.5 7.5l4 5M17.5 7.5l-4 5"/></svg>';
const nlBtn=()=>`<button class="link nolisten" id="nolisten" type="button">Can't listen now</button>`;
function listenPause(){stopAudio();store.set('ic-listenoff',Date.now()+LISTEN_PAUSE);listenToast();lchipSync()}
function listenResume(){store.set('ic-listenoff',0);store.set('ic-listen',true);const t=$('lsnt');if(t)t.remove();lchipSync()}
function listenToast(){let d=$('lsnt');if(d)d.remove();d=document.createElement('div');d.id='lsnt';d.className='toast';d.setAttribute('role','status');
  d.innerHTML='<span>Listening exercises off for 15 min</span><button type="button" id="lsnton">Turn on</button>';
  document.body.appendChild(d);trTree(d);$('lsnton').onclick=()=>{listenResume();if(LISTEN_BACK)LISTEN_BACK()};
  clearTimeout(listenToast.tm);listenToast.tm=setTimeout(()=>{if(d.isConnected)d.remove()},6000)}
/* while listening is paused, the top bar of a practice session (a card marked .lmix) shows a crossed-out speaker; a tap turns it back on */
function lchipSync(){const b=M()&&M().querySelector('.bar');if(!b)return;const c=b.querySelector('.lchip');
  const want=listenPaused()&&!!M().querySelector('.lmix');if(!want){if(c)c.remove();return}if(c)return;
  b.querySelector('.count').insertAdjacentHTML('beforebegin',`<button class="lchip" type="button" data-listenon aria-label="Listening exercises are off. Turn them on" title="Listening exercises are off. Turn them on">${SPEAKER_OFF}</button>`)}
document.addEventListener('click',e=>{if(!e.target.closest('[data-listenon]'))return;e.preventDefault();listenResume()});
/* a mode that is only about listening cannot skip to another kind of exercise: there the round ends, politely.
   back: what the way back opens; again: starts the mode again once listening is on. LISTEN_BACK lets the toast's
   "Turn on" restart such a round straight away. */
let LISTEN_BACK=null;
function listenStop(again,backHtml){LISTEN_BACK=null;
  const forGood=listenOff();
  open(bar(0,'')+`<div class="card nlcard lmixstop"><span class="nlic" aria-hidden="true">${SPEAKER_OFF}</span><p class="eyebrow">${forGood?'Listening exercises are off':'Listening exercises off for 15 min'}</p>
    <h2>${forGood?'Listening is switched off':'No listening for now'}</h2>
    <p class="hint">${forGood?'You switched the listening exercises off in Settings › Sound. This exercise is all about listening.':'This exercise is all about listening, so the round ends here. Nothing counts as a mistake. Come back when you can listen.'}</p>
    <div class="btns">${backHtml||'<button class="btn ghost" data-home type="button">‹ Home</button>'}<button class="btn" id="nlon" type="button">Turn on listening</button></div></div>`);
  $('nlon').onclick=()=>{listenResume();again()};
  if(!forGood)LISTEN_BACK=()=>{if($('nlon'))again()}}
