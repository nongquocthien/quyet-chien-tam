// Cấu hình logic game Quyết Chiến Tiền Thưởng (3600 Đường) — KHÔI PHỤC 100% PG
// Cơ chế PG (Wild Bounty Showdown): lưới 3-4-5-5-4-3; cascade nhân ĐÔI mỗi lần thắng
// x1->x2->x4->x8->x16->x32->x64->x128->x256->x512->x1024 (ván thường và FS đều nhân đôi);
// FS bắt đầu x8, 10 lượt + 2 lượt mỗi SCATTER thêm; Khung Vàng cột 3-4 hoá WILD;
// SCATTER 3+ vào FS; mua tính năng 75x vào FS.
// CÂN RTP (10/12/2026, mô phỏng Node nạp trực tiếp config.js + engine.js, logic y như main.js):
// CHỈ chỉnh số liệu, không đổi cơ chế: bảng trả thưởng = bản gốc x0.051;
// SCATTER weight 3->1; Khung Vàng 22%->12%. RTP toàn game ~94-96% (xem báo cáo bàn giao).
// Lưu ý: giá mua 75x giữ nguyên theo PG nên RTP mua tính năng (~60-70%) thấp hơn RTP
// ván thường — muốn mua ~95% phải hạ giá mua, tức lệch PG (chưa làm, chờ Thiện chốt).
const GAME_CONFIG = {
  REEL_ROWS: [3, 4, 5, 5, 4, 3], // 3 * 4 * 5 * 5 * 4 * 3 = 3600 đường thắng
  TOTAL_WAYS: 3600,
  GOLD_FRAME_REELS: [2, 3], // Cột 3 và Cột 4 (index 2, 3) có thể xuất hiện Khung Vàng
  GOLD_FRAME_CHANCE: 0.12,
  BUY_FEATURE_COST_MULT: 75,
  FREE_SPINS_BASE: 10,
  FREE_SPINS_EXTRA_PER_SCATTER: 2,
  INITIAL_BALANCE: 1000,
  BET_LEVELS: [0.2, 0.4, 1, 2, 5, 10, 20, 50, 100],
  DEFAULT_BET_INDEX: 1, // ₫0.40
  BASE_MULTIPLIERS: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024],
  FREE_MULTIPLIERS: [8, 16, 32, 64, 128, 256, 512, 1024],

  SYMBOLS: {
    CAOBOI: {
      id: 'CAOBOI',
      name: 'Cao Bồi',
      img: 'assets/symbols/09_Cao_Boi.png',
      weight: 5,
      payouts: { 3: 0.0765, 4: 0.153, 5: 0.306, 6: 0.612 }
    },
    SUNGLUC: {
      id: 'SUNGLUC',
      name: 'Súng Lục',
      img: 'assets/symbols/08_Sung_Luc.png',
      weight: 6,
      payouts: { 3: 0.051, 4: 0.102, 5: 0.204, 6: 0.408 }
    },
    MU: {
      id: 'MU',
      name: 'Mũ Cao Bồi',
      img: 'assets/symbols/06_Mu_Cao_Boi.png',
      weight: 8,
      payouts: { 3: 0.0383, 4: 0.0765, 5: 0.153, 6: 0.306 }
    },
    RUOU: {
      id: 'RUOU',
      name: 'Rượu Whiskey',
      img: 'assets/symbols/07_Ruou_Whiskey.png',
      weight: 9,
      payouts: { 3: 0.0255, 4: 0.051, 5: 0.102, 6: 0.204 }
    },
    A: {
      id: 'A',
      name: 'Chữ A',
      img: 'assets/symbols/04_A.png',
      weight: 12,
      payouts: { 3: 0.0153, 4: 0.0306, 5: 0.0612, 6: 0.1275 }
    },
    K: {
      id: 'K',
      name: 'Chữ K',
      img: 'assets/symbols/03_K.png',
      weight: 13,
      payouts: { 3: 0.0128, 4: 0.0255, 5: 0.051, 6: 0.102 }
    },
    Q: {
      id: 'Q',
      name: 'Chữ Q',
      img: 'assets/symbols/02_Q.png',
      weight: 14,
      payouts: { 3: 0.0102, 4: 0.0204, 5: 0.0408, 6: 0.0765 }
    },
    J: {
      id: 'J',
      name: 'Chữ J',
      img: 'assets/symbols/01_J.png',
      weight: 15,
      payouts: { 3: 0.0077, 4: 0.0153, 5: 0.0306, 6: 0.0612 }
    },
    SCATTER: {
      id: 'SCATTER',
      name: 'SCATTER',
      img: 'assets/symbols/05_SCATTER.png',
      weight: 1,
      payouts: {  }
    },
    WILD: {
      id: 'WILD',
      name: 'WILD',
      img: 'assets/wild.png',
      weight: 1,
      payouts: {  }
    }
  }
};
