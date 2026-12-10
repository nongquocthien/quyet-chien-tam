// Cấu hình chuẩn 100% logic game Quyết Chiến Tiền Thưởng (3600 Đường)
// CÂN RTP 10/12/2026 (xem RTP-CAN-BANG.md): giữ nguyên cơ chế PG — nhân đôi
// x1->x1024, FS bắt đầu x8, mua tính năng 75x, Khung Vàng 22% hoá WILD,
// SCATTER vào FS (10 + 2 lượt/SCATTER thêm). Chỉ chỉnh: SCATTER weight 3->1
// và toàn bộ bảng trả thưởng x0.0325 (bản gốc chưa cân đo RTP ~53.000-71.000%
// do đuôi FS/hệ số nhân x1024; sau cân về ~95%).
const GAME_CONFIG = {
  REEL_ROWS: [3, 4, 5, 5, 4, 3], // 3 * 4 * 5 * 5 * 4 * 3 = 3600 đường thắng
  TOTAL_WAYS: 3600,
  GOLD_FRAME_REELS: [2, 3], // Cột 3 và Cột 4 (index 2, 3) có thể xuất hiện Khung Vàng
  GOLD_FRAME_CHANCE: 0.22,
  BUY_FEATURE_COST_MULT: 75,
  FREE_SPINS_BASE: 10,
  FREE_SPINS_EXTRA_PER_SCATTER: 2,
  INITIAL_BALANCE: 1000.0,
  BET_LEVELS: [0.20, 0.40, 1.00, 2.00, 5.00, 10.00, 20.00, 50.00, 100.00],
  DEFAULT_BET_INDEX: 1, // ₫0.40
  BASE_MULTIPLIERS: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024],
  FREE_MULTIPLIERS: [8, 16, 32, 64, 128, 256, 512, 1024],

  SYMBOLS: {
    CAOBOI: {
      id: 'CAOBOI',
      name: 'Cao Bồi',
      img: 'assets/symbols/09_Cao_Boi.png',
      weight: 5,
      payouts: { 3: 0.0488, 4: 0.0975, 5: 0.195, 6: 0.39 }
    },
    SUNGLUC: {
      id: 'SUNGLUC',
      name: 'Súng Lục',
      img: 'assets/symbols/08_Sung_Luc.png',
      weight: 6,
      payouts: { 3: 0.0325, 4: 0.065, 5: 0.13, 6: 0.26 }
    },
    MU: {
      id: 'MU',
      name: 'Mũ Cao Bồi',
      img: 'assets/symbols/06_Mu_Cao_Boi.png',
      weight: 8,
      payouts: { 3: 0.0244, 4: 0.0488, 5: 0.0975, 6: 0.195 }
    },
    RUOU: {
      id: 'RUOU',
      name: 'Rượu Whiskey',
      img: 'assets/symbols/07_Ruou_Whiskey.png',
      weight: 9,
      payouts: { 3: 0.0163, 4: 0.0325, 5: 0.065, 6: 0.13 }
    },
    A: {
      id: 'A',
      name: 'Chữ A',
      img: 'assets/symbols/04_A.png',
      weight: 12,
      payouts: { 3: 0.0098, 4: 0.0195, 5: 0.039, 6: 0.0813 }
    },
    K: {
      id: 'K',
      name: 'Chữ K',
      img: 'assets/symbols/03_K.png',
      weight: 13,
      payouts: { 3: 0.0081, 4: 0.0163, 5: 0.0325, 6: 0.065 }
    },
    Q: {
      id: 'Q',
      name: 'Chữ Q',
      img: 'assets/symbols/02_Q.png',
      weight: 14,
      payouts: { 3: 0.0065, 4: 0.013, 5: 0.026, 6: 0.0488 }
    },
    J: {
      id: 'J',
      name: 'Chữ J',
      img: 'assets/symbols/01_J.png',
      weight: 15,
      payouts: { 3: 0.0049, 4: 0.0098, 5: 0.0195, 6: 0.039 }
    },
    SCATTER: {
      id: 'SCATTER',
      name: 'SCATTER',
      img: 'assets/symbols/05_SCATTER.png',
      weight: 1,
      payouts: {}
    },
    WILD: {
      id: 'WILD',
      name: 'WILD',
      img: null,
      weight: 1,
      payouts: {}
    }
  }
};
