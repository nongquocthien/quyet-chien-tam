// Âm thanh game: CHỈ nhạc nền của Thiện + hiệu ứng quay 3 giây cắt từ nhạc đó.
// Đã xoá toàn bộ tone tổng hợp Web Audio theo lệnh Thiện.
class SoundEngine {
  constructor() {
    this.enabled = true;
    // Hiệu ứng bấm quay: 3 giây đầu của nhạc nền (assets/spin.mp3, cắt từ file gốc)
    this.spinAudio = null;
    this.spinVolume = 0.65;
    // Nhạc nền: file gốc Thiện gửi (assets/nhac-nen.mp3, 165 giây, phát lặp)
    this.bgmAudio = null;
    this.bgmVolume = 0.4;
    this.bgmDuckVolume = 0.09;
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
      // Đảm bảo không kẹt ở mức thấp nếu trước đó tắt nhạc lúc đang duck.
      a.volume = this.bgmVolume;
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
    if (this.bgmDuckTimer) { clearTimeout(this.bgmDuckTimer); this.bgmDuckTimer = null; }
    this.bgmAudio.volume = this.bgmDuckVolume;
  }

  // Trả nhạc nền về 0,4 khi vòng quay kết thúc thật (main.js gọi ở cuối doSpin).
  // Không dùng timer 3 giây tự trả nữa: trước đây mỗi lần quay (tự quay/turbo)
  // đều reset timer nên nhạc nền kẹt mãi ở mức thấp suốt chuỗi quay.
  restoreBgm() {
    if (this.bgmDuckTimer) { clearTimeout(this.bgmDuckTimer); this.bgmDuckTimer = null; }
    if (this.bgmAudio && !this.bgmAudio.paused) this.bgmAudio.volume = this.bgmVolume;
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
  // Hiệu ứng là 3 giây đầu của chính nhạc nền nên hạ nhạc nền xuống 0,09
  // cho nhạc quay (0,65) nổi rõ; nhạc nền trả lại 0,4 khi vòng quay kết thúc
  // (restoreBgm() gọi ở cuối doSpin trong main.js).
  playSpinEffect() {
    if (!this.enabled) return;
    this.duckBgm();
    try {
      const a = this.initSpinAudio();
      a.pause();
      a.currentTime = 0;
      // Trình duyệt chặn phát trước khi có tương tác thì im lặng, không tone dự phòng.
      a.play().catch(() => {});
    } catch (e) {}
  }

  stopSpinEffect() {
    if (this.spinAudio) {
      this.spinAudio.pause();
      this.spinAudio.currentTime = 0;
    }
    this.restoreBgm();
  }

  // ĐÃ XOÁ toàn bộ hiệu ứng âm thanh tổng hợp (tone Web Audio) theo lệnh Thiện:
  // chỉ giữ nhạc nền của Thiện (assets/nhac-nen.mp3) + hiệu ứng quay 3 giây
  // cắt từ chính nhạc đó. Các hàm dưới đây giữ nguyên tên để main.js không
  // lỗi, nhưng không phát ra tiếng gì nữa.
  init() {}

  playTone() {}

  playSpinStart() {
    // Hiệu ứng bấm quay = 3 giây đầu nhạc nền (assets/spin.mp3, âm lượng 0.65).
    this.playSpinEffect();
  }

  playReelStop() {}

  playWin() {}

  playBigWin() {}

  playScatter() {}
}

const soundFX = new SoundEngine();
