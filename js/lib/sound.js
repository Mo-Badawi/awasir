// مؤثرات صوتية خفيفة تُولَّد في المتصفح، دون ملفات صوتية.
import { settings } from './settings.js';

let ctx;
const audio = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());

// كل مؤثر: نغمات متتالية [التردد، البداية بالثواني، المدة، نوع الموجة]
const SOUNDS = {
  tap: [[660, 0, 0.05, 'sine']],
  select: [[523, 0, 0.12, 'triangle'], [784, 0.08, 0.22, 'triangle']],
  open: [[392, 0, 0.08, 'sine'], [523, 0.06, 0.12, 'sine']],
  close: [[523, 0, 0.08, 'sine'], [392, 0.06, 0.1, 'sine']],
  success: [[523, 0, 0.1, 'triangle'], [659, 0.09, 0.1, 'triangle'], [784, 0.18, 0.25, 'triangle']],
  error: [[220, 0, 0.14, 'sawtooth'], [196, 0.12, 0.2, 'sawtooth']],
  toggle: [[880, 0, 0.04, 'square']],
};

export function play(name) {
  if (!settings.get('sound')) return;
  const notes = SOUNDS[name];
  if (!notes) return;
  try {
    const a = audio();
    if (a.state === 'suspended') a.resume();
    const vol = Math.max(0, Math.min(1, settings.get('volume'))) * 0.18;
    const now = a.currentTime;
    for (const [freq, at, dur, type] of notes) {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, now + at);
      g.gain.exponentialRampToValueAtTime(vol * (type === 'sawtooth' || type === 'square' ? 0.35 : 1), now + at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + at + dur);
      o.connect(g).connect(a.destination);
      o.start(now + at); o.stop(now + at + dur + 0.02);
    }
  } catch { /* الصوت غير متاح: لا بأس */ }
}
