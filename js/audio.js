// Crisp inline SVG icon set & generative Web Audio ambient piano soundscape

const icons = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  more: '<circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  pin: '<path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>',
  soundoff: '<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/>',
  soundon: '<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  fit: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M8 9H6v2M16 15h2v-2"/>',
  full: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  shrink: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6z"/><path d="M9 3v15M15 6v15"/>',
  prev: '<path d="M15 6l-6 6 6 6"/>',
  next: '<path d="M9 6l6 6-6 6"/>',
  play: '<polygon points="7 5 19 12 7 19 7 5" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  close: '<path d="M18 6L6 18M6 6l12 12"/>',
  spin: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  top: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  foot: '<circle cx="13" cy="5" r="2"/><path d="M10 21l2-7 3 2v5M7 13l3-4 4 2 3 3"/>',
  slide: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M11 4v16M14 12h4M16 10l2 2-2 2"/>',
  air: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8"/>',
  robot: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.2"/><path d="M12 4v2"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1.1 1.2 1.2 2.1h4.6c.1-.9.5-1.6 1.2-2.1A6 6 0 0 0 12 3z"/>',
  drapesopen: '<path d="M3 4h18M5 4v16M19 4v16M5 10c2 2 2 6 0 10M19 10c-2 2-2 6 0 10"/>',
  drapesclose: '<path d="M3 4h18M5 4v16M12 4v16M19 4v16M5 4c2 5 2 11 0 16M19 4c-2 5-2 11 0 16"/>',
};

export function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || ''}</svg>`;
}

export function hydrateIcons(root = document) {
  root.querySelectorAll('i[data-icon]').forEach(el => {
    el.innerHTML = icon(el.dataset.icon);
  });
}

export function createSoundscape() {
  let ctx, out, next, timer, step = 0;
  const voicing = [
    [45, 52, 59, 61, 64, 69],
    [42, 49, 56, 57, 61, 64],
    [38, 45, 52, 57, 61, 66],
    [40, 47, 54, 56, 59, 64],
    [37, 44, 52, 56, 59, 64],
    [38, 45, 52, 54, 57, 61],
    [35, 42, 50, 54, 57, 61],
    [40, 47, 54, 57, 59, 64],
  ];
  const part = [0, null, 2, 3, 5, null, 4, null, 1, null, 2, null, 4, 3, null, null];

  function note(key, at, velocity) {
    const f0 = 440 * (2 ** ((key - 69) / 12));
    for (const [ratio, vol, dur] of [[1, 1, 5.2], [2.002, 0.18, 2.3], [3.007, 0.05, 1.5], [0.998, 0.2, 5.8]]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f0 * ratio;
      const amp = velocity * vol;
      gain.gain.setValueAtTime(0.00001, at);
      gain.gain.linearRampToValueAtTime(amp, at + 0.028);
      gain.gain.exponentialRampToValueAtTime(0.00001, at + dur);
      osc.connect(gain);
      gain.connect(out);
      osc.start(at);
      osc.stop(at + dur + 0.08);
    }
  }

  function schedule() {
    if (next < ctx.currentTime) next = ctx.currentTime + 0.04;
    while (next < ctx.currentTime + 0.75) {
      const k = part[step % part.length];
      const chord = voicing[Math.floor(step / 16) % voicing.length];
      if (k !== null) note(chord[k], next, k === 0 ? 0.14 : 0.07);
      next += 0.50;
      step++;
    }
  }

  return async function setAudio(on) {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      out = ctx.createGain();
      out.gain.value = 0;
      out.connect(ctx.destination);
      const delay = ctx.createDelay(2);
      const fb = ctx.createGain();
      delay.delayTime.value = 0.72;
      fb.gain.value = 0.24;
      out.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      fb.connect(ctx.destination);
    }
    clearInterval(timer);
    if (on) {
      await ctx.resume();
      next = ctx.currentTime + 0.08;
      schedule();
      timer = setInterval(schedule, 260);
    }
    out.gain.cancelScheduledValues(ctx.currentTime);
    out.gain.setTargetAtTime(on ? 0.56 : 0, ctx.currentTime, 0.2);
    return on;
  };
}
