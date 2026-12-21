// ================= calm music & sounds (made live with Web Audio, no files) =================
// slow tempo, soft major-seventh chords, a sparse pentatonic melody, a breeze and the odd bird
const AU = { ctx: null, master: null, music: null, sfx: null, bus: null, next: 0, step: 0, timer: 0, bird: 6, musicOn: true, sfxOn: true };
try { const p = JSON.parse(localStorage.getItem('nongtrai_audio') || 'null'); if (p) { AU.musicOn = p.m; AU.sfxOn = p.s; } } catch (e) {}
const saveAudio = () => { try { localStorage.setItem('nongtrai_audio', JSON.stringify({ m: AU.musicOn, s: AU.sfxOn })); } catch (e) {} };
const BPM = 66, BEAT = 60 / BPM;
const CHORDS = [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 59]]; // Cmaj7, Am7, Fmaj7, G
const PENTA = [72, 74, 76, 79, 81, 84];
const hz = m => 440 * 2 ** ((m - 69) / 12);
function audioInit() {
  if (AU.ctx) return true;
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
  const c = AU.ctx = new A();
  AU.master = c.createGain(); AU.master.gain.value = 0.9; AU.master.connect(c.destination);
  AU.music = c.createGain(); AU.music.gain.value = 0; AU.music.connect(AU.master);
  AU.sfx = c.createGain(); AU.sfx.gain.value = 0.35; AU.sfx.connect(AU.master);
  // soft room reverb
  const len = c.sampleRate * 3.2, ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6; }
  const rev = c.createConvolver(); rev.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.5; rev.connect(wet); wet.connect(AU.music);
  const warm = c.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 2400; warm.connect(AU.music); warm.connect(rev);
  AU.bus = warm;
  // breeze: filtered noise that swells slowly
  const nb = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const ns = c.createBufferSource(); ns.buffer = nb; ns.loop = true;
  const nf2 = c.createBiquadFilter(); nf2.type = 'bandpass'; nf2.frequency.value = 500; nf2.Q.value = 0.6;
  const ng = c.createGain(); ng.gain.value = 0.025;
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 0.018; lfo.connect(lg); lg.connect(ng.gain); lfo.start();
  ns.connect(nf2); nf2.connect(ng); ng.connect(AU.music); ns.start();
  AU.next = c.currentTime + 0.2;
  AU.timer = setInterval(schedule, 150);
  return true;
}
function tone(freq, t, dur, vol, type = 'sine', attack = 0.01, dest = AU.bus) {
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
}
let lastNote = 2;
function schedule() {
  const c = AU.ctx; if (!c || !AU.musicOn || c.state !== 'running') return;
  while (AU.next < c.currentTime + 1.2) {
    const t = AU.next, bar = Math.floor(AU.step / 4) % CHORDS.length, beat = AU.step % 4, ch = CHORDS[bar];
    if (beat === 0) {
      for (const m of ch) { tone(hz(m), t, BEAT * 4.6, 0.045, 'triangle', 1.2); tone(hz(m) * 1.003, t, BEAT * 4.6, 0.03, 'sine', 1.4); }
      tone(hz(ch[0] - 12), t, BEAT * 3.5, 0.09, 'sine', 0.3);
    }
    if (beat === 2) tone(hz(ch[0] - 12 + 7), t, BEAT * 1.8, 0.05, 'sine', 0.2);
    if (Math.random() < (beat === 0 ? 0.8 : 0.45)) {
      lastNote = Math.max(0, Math.min(PENTA.length - 1, lastNote + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
      const f = hz(PENTA[lastNote]);
      tone(f, t, 2.2, 0.07, 'sine', 0.008); tone(f * 2, t, 0.8, 0.012, 'sine', 0.005); // soft bell
    }
    AU.next += BEAT; AU.step++;
  }
  AU.bird -= 0.15;
  if (AU.bird <= 0) {
    AU.bird = 7 + Math.random() * 10;
    const t = c.currentTime + 0.1, base = 2600 + Math.random() * 1200;
    for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) {
      const o = c.createOscillator(), g = c.createGain(), s0 = t + i * 0.13;
      o.frequency.setValueAtTime(base, s0); o.frequency.exponentialRampToValueAtTime(base * 1.35, s0 + 0.06); o.frequency.exponentialRampToValueAtTime(base * 0.9, s0 + 0.1);
      g.gain.setValueAtTime(0, s0); g.gain.linearRampToValueAtTime(0.018, s0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, s0 + 0.11);
      o.connect(g); g.connect(AU.music); o.start(s0); o.stop(s0 + 0.14);
    }
  }
}
function sfx(kind) {
  if (!AU.sfxOn || !AU.ctx || AU.ctx.state !== 'running') return;
  const t = AU.ctx.currentTime + 0.01, d = AU.sfx;
  if (kind === 'pop') { tone(880, t, 0.18, 0.25, 'sine', 0.005, d); tone(1320, t + 0.05, 0.16, 0.15, 'sine', 0.005, d); }
  else if (kind === 'coin') { tone(988, t, 0.25, 0.25, 'triangle', 0.005, d); tone(1319, t + 0.09, 0.4, 0.22, 'triangle', 0.005, d); }
  else if (kind === 'up') { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.07, 0.35, 0.18, 'sine', 0.005, d)); }
  else if (kind === 'thud') tone(140, t, 0.15, 0.35, 'sine', 0.003, d);
}
function setMusic(on) {
  AU.musicOn = on; saveAudio(); paintAudio();
  if (!audioInit()) return;
  const c = AU.ctx, g = AU.music.gain;
  if (c.state === 'suspended') c.resume();
  g.cancelScheduledValues(c.currentTime); g.setValueAtTime(g.value, c.currentTime);
  g.linearRampToValueAtTime(on ? 0.85 : 0, c.currentTime + (on ? 3 : 0.8));
  if (on) AU.next = Math.max(AU.next, c.currentTime + 0.1);
}
function paintAudio() {
  $('musicBtn').textContent = `🎵 Nhạc: ${AU.musicOn ? 'bật' : 'tắt'}`; $('musicBtn').setAttribute('aria-pressed', AU.musicOn);
  $('sfxBtn').textContent = `🔔 Tiếng: ${AU.sfxOn ? 'bật' : 'tắt'}`; $('sfxBtn').setAttribute('aria-pressed', AU.sfxOn);
}
$('musicBtn').onclick = () => setMusic(!AU.musicOn);
$('sfxBtn').onclick = () => { AU.sfxOn = !AU.sfxOn; saveAudio(); paintAudio(); if (audioInit() && AU.ctx.state === 'suspended') AU.ctx.resume(); sfx('pop'); };
paintAudio();

