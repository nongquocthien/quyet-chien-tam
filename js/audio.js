// Bộ tổng hợp âm thanh Web Audio API thuần JS
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    // Hiệu ứng bấm quay: 3 giây đầu của nhạc nền (assets/spin.mp3, cắt từ file gốc)
    this.spinAudio = null;
    this.spinVolume = 0.45;
    // Nhạc nền: file gốc Thiện gửi (assets/nhac-nen.mp3, 165 giây, phát lặp)
    this.bgmAudio = null;
    this.bgmVolume = 0.4;
    this.bgmDuckVolume = 0.15;
    this.bgmDuckTimer = null;
    this.musicEnabled = localStorage.getItem('qc_music') !== 'off';
  }

  initBgm() {
    if (!this.bgmAudio) {
      this.bgmAudio = new Audio('assets/nhac-nen.mp3');
      this.bgmAudio.loop = true;
      this.bgmAudio.preload = 'auto';
      this.bgmAudio.volume = this.bgmVolume;
    }
    return this.bgmAudio;
  }

  // Nhạc nền chỉ phát sau lần chạm đầu tiên (mobile chặn autoplay).
  startMusic() {
    if (!this.musicEnabled) return;
    try {
      const a = this.initBgm();
      if (a.paused) a.play().catch(() => {});
    } catch (e) {}
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    localStorage.setItem('qc_music', this.musicEnabled ? 'on' : 'off');
    if (!this.musicEnabled) {
      if (this.bgmAudio) this.bgmAudio.pause();
      if (this.bgmDuckTimer) { clearTimeout(this.bgmDuckTimer); this.bgmDuckTimer = null; }
    } else {
      this.startMusic();
    }
    return this.musicEnabled;
  }

  duckBgm() {
    if (!this.bgmAudio || this.bgmAudio.paused) return;
    this.bgmAudio.volume = this.bgmDuckVolume;
    if (this.bgmDuckTimer) clearTimeout(this.bgmDuckTimer);
    this.bgmDuckTimer = setTimeout(() => {
      if (this.bgmAudio && !this.bgmAudio.paused) this.bgmAudio.volume = this.bgmVolume;
      this.bgmDuckTimer = null;
    }, 3000);
  }

  initSpinAudio() {
    if (!this.spinAudio) {
      this.spinAudio = new Audio('assets/spin.mp3');
      this.spinAudio.preload = 'auto';
      this.spinAudio.volume = this.spinVolume;
    }
    return this.spinAudio;
  }

  // Phát hiệu ứng quay 3 giây: phát lại từ đầu mỗi lần bấm quay.
  // Hiệu ứng là 3 giây đầu của chính nhạc nền nên hạ nhạc nền xuống 0,15
  // trong 3 giây cho khỏi chồng tiếng, rồi trả lại 0,4.
  playSpinEffect() {
    if (!this.enabled) return;
    this.duckBgm();
    try {
      const a = this.initSpinAudio();
      a.pause();
      a.currentTime = 0;
      a.play().catch(() => {
        // Trình duyệt chặn phát trước khi có tương tác: dùng tone dự phòng
        this.playTone(220, 0.08, 'triangle', 0.12, 0);
        this.playTone(330, 0.1, 'triangle', 0.12, 0.05);
      });
    } catch (e) {
      this.playTone(220, 0.08, 'triangle', 0.12, 0);
      this.playTone(330, 0.1, 'triangle', 0.12, 0.05);
    }
  }

  stopSpinEffect() {
    if (this.spinAudio) {
      this.spinAudio.pause();
      this.spinAudio.currentTime = 0;
    }
    if (this.bgmDuckTimer) { clearTimeout(this.bgmDuckTimer); this.bgmDuckTimer = null; }
    if (this.bgmAudio && !this.bgmAudio.paused) this.bgmAudio.volume = this.bgmVolume;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, duration, type = 'sine', volume = 0.12, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playSpinStart() {
    // Hiệu ứng bấm quay = 3 giây đầu nhạc nền (assets/spin.mp3, âm lượng 0.45).
    // Giữ tone dự phòng trong playSpinEffect khi trình duyệt chặn audio.
    this.playSpinEffect();
  }

  playReelStop(colIndex) {
    this.playTone(130 + colIndex * 18, 0.07, 'square', 0.06, 0);
  }

  playWin(cascadeStep = 0) {
    const base = 440 + Math.min(cascadeStep, 5) * 65;
    this.playTone(base, 0.14, 'triangle', 0.14, 0);
    this.playTone(base * 1.25, 0.16, 'triangle', 0.14, 0.08);
    this.playTone(base * 1.5, 0.22, 'sine', 0.16, 0.16);
  }

  playBigWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, 0.35, 'triangle', 0.18, idx * 0.1);
    });
  }

  playScatter() {
    [587.33, 783.99, 987.77, 1174.66].forEach((f, idx) => {
      this.playTone(f, 0.25, 'sine', 0.15, idx * 0.08);
    });
  }
}

const soundFX = new SoundEngine();
