/**
 * ヒーローの電鍵。短く押すとトン、長く押すとツー。
 * 直近の打鍵が SOS（・・・―――・・・）の先頭からどこまで合っているかを数え、印を光らせる。
 */
const TARGET = '...---...';
const DASH_THRESHOLD_MS = 220;
const TONE_HZ = 700;
const TONE_GAIN = 0.12;

/** 打鍵列の末尾が、SOS の先頭から何打ぶん合っているかを返す。 */
export function matchedCount(seq: string, target: string = TARGET): number {
  for (let n = Math.min(target.length, seq.length); n > 0; n--) {
    if (seq.endsWith(target.slice(0, n))) return n;
  }
  return 0;
}

type AudioCtor = typeof AudioContext;

function createTone() {
  let ctx: AudioContext | null = null;
  let osc: OscillatorNode | null = null;
  return {
    start() {
      try {
        const Ctor: AudioCtor | undefined =
          window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
        if (!Ctor) return;
        ctx ??= new Ctor();
        const gain = ctx.createGain();
        gain.gain.value = TONE_GAIN;
        gain.connect(ctx.destination);
        osc = ctx.createOscillator();
        osc.frequency.value = TONE_HZ;
        osc.connect(gain);
        osc.start();
      } catch {
        // 音が出せない環境でも、印とゲージだけで打てるようにする。
        osc = null;
      }
    },
    stop() {
      osc?.stop();
      osc = null;
    },
  };
}

export function initSosKey(root: HTMLElement): void {
  const button = root.querySelector<HTMLButtonElement>('[data-key-button]');
  const fill = root.querySelector<HTMLElement>('[data-gauge-fill]');
  const result = root.querySelector<HTMLElement>('[data-key-result]');
  const marks = Array.from(root.querySelectorAll<HTMLElement>('[data-mark]'));
  if (!button || !fill || !result) return;

  const tone = createTone();
  let seq = '';
  let pressedAt: number | null = null;

  const render = () => {
    const count = matchedCount(seq);
    marks.forEach((mark, i) => mark.classList.toggle('is-lit', i < count));
    result.hidden = count !== TARGET.length;
  };

  const press = () => {
    if (pressedAt !== null) return;
    // 9 打そろったあとの次の 1 打は、最初からやり直す。
    if (matchedCount(seq) === TARGET.length) {
      seq = '';
      render();
    }
    pressedAt = performance.now();
    tone.start();
    button.classList.add('is-down');
    fill.classList.add('is-down');
  };

  const release = () => {
    if (pressedAt === null) return;
    const symbol = performance.now() - pressedAt < DASH_THRESHOLD_MS ? '.' : '-';
    pressedAt = null;
    tone.stop();
    button.classList.remove('is-down');
    fill.classList.remove('is-down');
    seq = (seq + symbol).slice(-TARGET.length);
    render();
  };

  const isKey = (e: KeyboardEvent) => e.key === ' ' || e.key === 'Enter';

  button.addEventListener('pointerdown', e => {
    button.setPointerCapture(e.pointerId);
    press();
  });
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('contextmenu', e => e.preventDefault());
  button.addEventListener('keydown', e => {
    if (!isKey(e)) return;
    e.preventDefault();
    if (!e.repeat) press();
  });
  button.addEventListener('keyup', e => {
    if (!isKey(e)) return;
    e.preventDefault();
    release();
  });
  button.addEventListener('blur', release);
}
