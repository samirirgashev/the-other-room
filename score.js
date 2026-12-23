{
  // Which reel are we in, and how far through the film?
  const reels = [...document.querySelectorAll('.reel, .end, .post')];
  const film = document.querySelector('.film');
  const links = [...document.querySelectorAll('.bar nav a')];
  const button = document.getElementById('score');
  const label = key => { button.dataset.says = key; button.querySelector('span').textContent = button.title = say(key); };
  document.addEventListener('wordschange', () => label(button.dataset.says || 'ui.play'));
  if (document.documentElement.lang !== 'en') label('ui.play');
  let here = 'cold', queued = false;

  const look = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    film.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    for (const r of reels) if (r.getBoundingClientRect().top < innerHeight * .5) here = r.id || 'credits';
    for (const a of links) a.classList.toggle('now', a.hash === '#' + here);
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(look); } }, { passive: true });
  addEventListener('resize', look);
  look();

  // The score: a slow pad and a sparse piano, one mood for each reel.
  // Notes are semitones above A2 (110 Hz).
  const MOOD = {
    cold:     { bars: [[0, 7, 15], [-4, 8, 15]], bell: [24, 27, 31, 34], every: 3.4, tone: 700 },
    question: { bars: [[0, 7, 16], [5, 12, 21], [-3, 9, 16]], bell: [24, 28, 31, 33, 36], every: 2.2, tone: 900 },
    boast:    { bars: [[3, 10, 19], [8, 15, 24], [5, 12, 21]], bell: [27, 31, 34, 36, 39], every: 1.2, tone: 1500 },
    winter:   { bars: [[0, 7, 14], [-2, 5, 14]], bell: [26, 31, 38, 43], every: 4.2, tone: 480 },
    bet:      { bars: [[2, 9, 17], [-2, 10, 17], [5, 12, 21]], bell: [26, 29, 33, 36], every: 1.5, tone: 1100 },
    family:   { bars: [[5, 12, 21], [0, 12, 19], [-2, 10, 17]], bell: [29, 33, 36, 40], every: 1.8, tone: 1300 },
    blip:     { bars: [[0, 6, 15], [1, 8, 16]], bell: [24, 25, 30, 31], every: .8, tone: 1000 },
    race:     { bars: [[0, 7, 15], [-4, 8, 15], [-2, 5, 14]], bell: [24, 27, 31, 36], every: .9, tone: 1200 },
    room:     { bars: [[0, 7, 16], [5, 12, 21]], bell: [28, 31, 36, 40], every: 3, tone: 1000 },
    credits:  { bars: [[5, 12, 21], [0, 7, 16]], bell: [28, 33, 36, 40], every: 2.4, tone: 1000 }
  };
  const hz = n => 110 * 2 ** (n / 12);

  const makeBand = ctx => {
    const master = ctx.createGain(), squash = ctx.createDynamicsCompressor();
    const echo = ctx.createDelay(2), back = ctx.createGain(), dark = ctx.createBiquadFilter();
    echo.delayTime.value = .46; back.gain.value = .42; dark.type = 'lowpass'; dark.frequency.value = 1600;
    master.connect(squash).connect(ctx.destination);
    echo.connect(dark).connect(back).connect(echo); dark.connect(master);
    const pad = (n, at, len, tone) => {
      for (const cents of [-5, 5]) {
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = cents;
        f.type = 'lowpass'; f.frequency.setValueAtTime(tone * .5, at); f.frequency.linearRampToValueAtTime(tone, at + len / 2); f.frequency.linearRampToValueAtTime(tone * .5, at + len);
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.05, at + len * .35); g.gain.linearRampToValueAtTime(0, at + len);
        o.connect(f).connect(g).connect(master); o.start(at); o.stop(at + len + .05);
      }
    };
    const bell = (n, at) => {
      for (const [mult, vol, len] of [[1, .13, 2.6], [2, .035, 1.4], [3, .012, .7]]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = hz(n) * mult;
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + len);
        o.connect(g); g.connect(master); g.connect(echo); o.start(at); o.stop(at + len + .05);
      }
    };
    return { master, pad, bell };
  };

  const BAR = 7;
  const conduct = (band, state, until, mood) => {
    while (state.pad < until) { const m = MOOD[mood()]; for (const n of m.bars[state.bar++ % m.bars.length]) band.pad(n, state.pad, BAR + 3, m.tone); state.pad += BAR; }
    while (state.bell < until) { const m = MOOD[mood()]; if (Math.random() < .72) band.bell(m.bell[Math.floor(Math.random() * m.bell.length)], state.bell); state.bell += m.every; }
  };
  // Lets the score be rendered silently, to check its level.
  self.renderScore = async (reel, seconds = 20) => {
    const ctx = new OfflineAudioContext(1, 22050 * seconds, 22050), band = makeBand(ctx);
    conduct(band, { pad: 0, bell: 1, bar: 0 }, seconds, () => reel);
    return (await ctx.startRendering()).getChannelData(0);
  };

  let ctx, band, timer, state;
  button.addEventListener('click', async () => {
    const on = button.getAttribute('aria-pressed') !== 'true';
    try {
      if (!ctx) { ctx = new (self.AudioContext || self.webkitAudioContext)(); band = makeBand(ctx); band.master.gain.value = 0; }
      if (on) {
        await ctx.resume();
        state = { pad: ctx.currentTime + .1, bell: ctx.currentTime + 1.5, bar: 0 };
        const tick = () => conduct(band, state, ctx.currentTime + 1.2, () => here);
        tick(); timer = setInterval(tick, 400);
        band.master.gain.setTargetAtTime(1, ctx.currentTime, .6);
      } else {
        clearInterval(timer); band.master.gain.setTargetAtTime(0, ctx.currentTime, .3);
        setTimeout(() => { if (button.getAttribute('aria-pressed') !== 'true') ctx.suspend(); }, 1500);
      }
    } catch { label('ui.nosound'); return; }
    button.setAttribute('aria-pressed', on);
    label(on ? 'ui.stop' : 'ui.play');
  });
}
