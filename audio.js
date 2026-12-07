const boxingSound = (() => {
  let context;
  let master;
  let enabled = true;
  try { enabled = localStorage.getItem('boxing-sound') !== 'off'; } catch {}
  const clips = new Map();
  const AudioEngine = window.AudioContext || window.webkitAudioContext;

  function unlock() {
    if (!AudioEngine) return;
    if (!context) {
      context = new AudioEngine();
      master = context.createGain();
      master.gain.value = enabled ? .7 : 0;
      master.connect(context.destination);
      for (const name of ['round-1', 'round-2', 'round-3', 'fight']) {
        fetch('audio/' + name + '.wav')
          .then(response => response.arrayBuffer())
          .then(data => context.decodeAudioData(data))
          .then(buffer => clips.set(name, buffer))
          .catch(() => {});
      }
    }
    if (enabled && context.state === 'suspended') context.resume().catch(() => {});
  }

  function toggle() {
    enabled = !enabled;
    try { localStorage.setItem('boxing-sound', enabled ? 'on' : 'off'); } catch {}
    unlock();
    if (master) master.gain.setTargetAtTime(enabled ? .7 : 0, context.currentTime, .015);
    return enabled;
  }

  function tone(start, end, duration, volume, type = 'sine') {
    const now = context.currentTime;
    const wave = context.createOscillator();
    const gain = context.createGain();
    wave.type = type;
    wave.frequency.setValueAtTime(start, now);
    wave.frequency.exponentialRampToValueAtTime(end, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(.001, now + duration);
    wave.connect(gain).connect(master);
    wave.start(now);
    wave.stop(now + duration);
  }

  function burst(frequency, duration, volume) {
    const now = context.currentTime;
    const size = Math.ceil(context.sampleRate * duration);
    const buffer = context.createBuffer(1, size, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / size) ** 2;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.value = frequency;
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(master);
    source.start(now);
  }

  function hit(move, blocked) {
    if (!enabled || context?.state !== 'running') return;
    const sound = blocked ? [207, 110, 810, .07] : {
      jab: [165, 77, 1370, .09],
      hook: [118, 49, 950, .14],
      upper: [95, 39, 720, .19]
    }[move];
    const [start, end, texture, duration] = sound;
    tone(start, end, duration, blocked ? .19 : .43);
    burst(texture, duration, blocked ? .23 : .49);
  }

  function bell() {
    if (!enabled || context?.state !== 'running') return;
    tone(786, 779, .76, .32);
    tone(1212, 1209, .53, .16);
    tone(1770, 1768, .38, .09);
  }

  function announce(name) {
    if (!enabled || context?.state !== 'running' || !clips.has(name)) return;
    const source = context.createBufferSource();
    source.buffer = clips.get(name);
    source.connect(master);
    source.start();
  }

  return { unlock, toggle, hit, bell, announce, isEnabled: () => enabled };
})();
