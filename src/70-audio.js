// Sound: every effect and the lofi loop are synthesised, no audio files.
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
const AU = {
  ctx: null, mute: false, master: null, last: {},
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { }); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = this.mute ? 0 : .6; this.master.connect(this.ctx.destination);
      this.lp = this.ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 1500; this.mg = this.ctx.createGain(); this.mg.gain.value = .5; this.lp.connect(this.mg); this.mg.connect(this.master);
      const b = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.nb = b;
      this.next = this.ctx.currentTime + .2; this.step = 0; setInterval(() => this.music(), 200);
    } catch (e) { this.ctx = null; }
  },
  setMute(m) { this.mute = m; if (this.master) this.master.gain.value = m ? 0 : .6; try { localStorage.setItem('kindlewick_mute', m ? '1' : ''); } catch (e) { } },
  tone(f, dur, type = 'square', vol = .08, slide = 0, at = 0, dest) {
    const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(dest || this.master); o.start(t); o.stop(t + dur + .02);
  },
  noise(dur, vol, freq = 1200, at = 0, type = 'bandpass') {
    const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random() * .5, dur + .02);
  },
  music() {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    const beat = .42, chords = [[48, 52, 55, 59], [45, 48, 52, 55], [41, 45, 48, 52], [43, 47, 50, 52]], scale = [60, 62, 64, 67, 69, 72, 74, 76];
    if (this.next < c.currentTime) this.next = c.currentTime + .1;
    while (this.next < c.currentTime + .5) {
      const s = this.step++, at = this.next - c.currentTime, bar = Math.floor(s / 16) % 4, i = s % 16;
      if (i === 0) for (const n of chords[bar]) { const o = c.createOscillator(), g = c.createGain(), t = this.next; o.type = 'triangle'; o.frequency.value = mf(n + 12); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.05, t + .6); g.gain.linearRampToValueAtTime(.0001, t + beat * 16); o.connect(g); g.connect(this.lp); o.start(t); o.stop(t + beat * 16 + .1); }
      if (i % 8 === 0) this.tone(95, .22, 'sine', .22, -55, at, this.mg);
      if (i % 4 === 2) this.noise(.05, .025, 6000, at, 'highpass');
      if (i % 8 === 4) this.noise(.12, .05, 1800, at);
      if (i % 2 === 0 && Math.random() < .32) this.tone(mf(scale[Math.floor(Math.random() * scale.length)]), .9, 'triangle', .07, 0, at + (Math.random() < .3 ? .03 : 0), this.lp);
      this.next += beat / 2 * (i % 2 ? .9 : 1.1); // a little swing
    }
  }
};
function sfx(n) {
  const a = AU; if (!a.ctx || a.mute || (G && G.offline)) return;
  const now = a.ctx.currentTime; if (now - (a.last[n] || 0) < .05) return; a.last[n] = now;
  switch (n) {
    case 'hit': a.noise(.07, .16, 900); a.tone(180, .06, 'square', .05, -80); break;
    case 'break': a.noise(.16, .2, 500); a.tone(120, .14, 'triangle', .1, -70); break;
    case 'swing': a.noise(.08, .06, 2600); break;
    case 'pick': a.tone(880, .07, 'square', .04, 300); break;
    case 'coin': a.tone(1040, .06, 'square', .05); a.tone(1560, .12, 'square', .05, 0, .06); break;
    case 'hurt': a.tone(220, .2, 'sawtooth', .1, -140); a.noise(.1, .12, 400); break;
    case 'nope': a.tone(140, .14, 'square', .06, -30); break;
    case 'tick': a.tone(660, .04, 'square', .04); break;
    case 'step': a.noise(.03, .025, 700); break;
    case 'shoot': a.tone(520, .14, 'triangle', .06, -300); break;
    case 'build': a.noise(.1, .16, 600); a.tone(260, .1, 'square', .06, 0, .08); a.tone(390, .14, 'square', .06, 0, .16); break;
    case 'done': a.tone(660, .09, 'triangle', .09); a.tone(990, .16, 'triangle', .09, 0, .09); break;
    case 'chest': [523, 659, 784, 1047].forEach((f, i) => a.tone(f, .14, 'square', .05, 0, i * .07)); break;
    case 'level': [523, 659, 784, 1047, 1319].forEach((f, i) => a.tone(f, .2, 'triangle', .09, 0, i * .08)); break;
    case 'chop': a.noise(.09, .2, 380); a.tone(120 + Math.random() * 30, .09, 'triangle', .12, -50); break;
    case 'clink': a.tone(1000 + Math.random() * 300, .05, 'square', .04, -200); a.noise(.05, .13, 2800); break;
    case 'rustle': a.noise(.08, .1, 3500, 0, 'highpass'); break;
    case 'ting': a.tone(1600 + Math.random() * 400, .2, 'triangle', .07); a.noise(.03, .06, 5000, 0, 'highpass'); break;
    case 'crit': a.tone(1320, .08, 'square', .06); a.tone(1760, .16, 'square', .06, 0, .05); break;
    case 'dash': a.noise(.16, .12, 1800); a.tone(300, .14, 'sine', .06, 500); break;
    case 'blaze': a.noise(.6, .16, 500, 0, 'lowpass'); [392, 523, 659, 784, 1047, 1319].forEach((f, i) => a.tone(f, .22, 'sawtooth', .05, 0, i * .05)); break;
    case 'star': a.tone(1800, .5, 'triangle', .08, -1500); a.noise(.35, .25, 300, 0, 'lowpass'); break;
    case 'bite': a.tone(990, .06, 'square', .08); a.tone(990, .06, 'square', .08, 0, .11); break;
    case 'glint': [1568, 2093, 2637, 3136].forEach((f, i) => a.tone(f, .12, 'triangle', .06, 0, i * .06)); break;
    case 'bow': a.tone(520, .09, 'triangle', .08, -260); a.noise(.05, .08, 3000); break;
    case 'zap': a.tone(1400 + Math.random() * 300, .08, 'sawtooth', .04, -700); break;
    case 'slam': a.noise(.2, .28, 220, 0, 'lowpass'); a.tone(90, .2, 'sine', .2, -40); break;
    case 'kindle': a.noise(.7, .14, 300, 0, 'lowpass'); a.tone(196, .6, 'triangle', .1, 200); a.tone(392, .5, 'triangle', .07, 400, .2); break;
  }
}
function note(i) { if (!AU.ctx || AU.mute) return; const sc = [0, 2, 4, 7, 9, 12, 14, 16, 19]; AU.tone(mf(64 + sc[clamp(i, 0, 8)]), .35, 'triangle', .12); }
