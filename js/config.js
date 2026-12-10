// Cấu hình chuẩn 100% logic game Quyết Chiến Tiền Thưởng (3600 Đường)
// ĐÃ CÂN RTP (10/12/2026): RTP toàn game ~94-96% (mô phỏng Node 200.000 ván x2 lần).
// Bảng trả thưởng x0.0895 so với bản gốc; hệ số sụp đổ tăng chậm x1->x6 (FS x3->x10);
// SCATTER weight 3->2; Khung Vàng 22%->8%; mua tính năng 75x->17x; +1 lượt mỗi SCATTER thêm.
const GAME_CONFIG = {
  REEL_ROWS: [3, 4, 5, 5, 4, 3], // 3 * 4 * 5 * 5 * 4 * 3 = 3600 đường thắng
  TOTAL_WAYS: 3600,
  GOLD_FRAME_REELS: [2, 3], // Cột 3 và Cột 4 (index 2, 3) có thể xuất hiện Khung Vàng
  GOLD_FRAME_CHANCE: 0.08,
  BUY_FEATURE_COST_MULT: 17,
  FREE_SPINS_BASE: 10,
  FREE_SPINS_EXTRA_PER_SCATTER: 1,
  INITIAL_BALANCE: 1000,
  BET_LEVELS: [0.2, 0.4, 1, 2, 5, 10, 20, 50, 100],
  DEFAULT_BET_INDEX: 1, // ₫0.40
  BASE_MULTIPLIERS: [1, 2, 3, 4, 5, 6],
  FREE_MULTIPLIERS: [3, 4, 5, 6, 8, 10],

  SYMBOLS: {
    CAOBOI: {
      id: 'CAOBOI',
      name: 'Cao Bồi',
      img: 'assets/symbols/09_Cao_Boi.png',
      weight: 5,
      payouts: { 3: 0.1342, 4: 0.2685, 5: 0.537, 6: 1.074 }
    },
    SUNGLUC: {
      id: 'SUNGLUC',
      name: 'Súng Lục',
      img: 'assets/symbols/08_Sung_Luc.png',
      weight: 6,
      payouts: { 3: 0.0895, 4: 0.179, 5: 0.358, 6: 0.716 }
    },
    MU: {
      id: 'MU',
      name: 'Mũ Cao Bồi',
      img: 'assets/symbols/06_Mu_Cao_Boi.png',
      weight: 8,
      payouts: { 3: 0.0671, 4: 0.1342, 5: 0.2685, 6: 0.537 }
    },
    RUOU: {
      id: 'RUOU',
      name: 'Rượu Whiskey',
      img: 'assets/symbols/07_Ruou_Whiskey.png',
      weight: 9,
      payouts: { 3: 0.0447, 4: 0.0895, 5: 0.179, 6: 0.358 }
    },
    A: {
      id: 'A',
      name: 'Chữ A',
      img: 'assets/symbols/04_A.png',
      weight: 12,
      payouts: { 3: 0.0268, 4: 0.0537, 5: 0.1074, 6: 0.2238 }
    },
    K: {
      id: 'K',
      name: 'Chữ K',
      img: 'assets/symbols/03_K.png',
      weight: 13,
      payouts: { 3: 0.0224, 4: 0.0447, 5: 0.0895, 6: 0.179 }
    },
    Q: {
      id: 'Q',
      name: 'Chữ Q',
      img: 'assets/symbols/02_Q.png',
      weight: 14,
      payouts: { 3: 0.0179, 4: 0.0358, 5: 0.0716, 6: 0.1342 }
    },
    J: {
      id: 'J',
      name: 'Chữ J',
      img: 'assets/symbols/01_J.png',
      weight: 15,
      payouts: { 3: 0.0134, 4: 0.0268, 5: 0.0537, 6: 0.1074 }
    },
    SCATTER: {
      id: 'SCATTER',
      name: 'SCATTER',
      img: 'assets/symbols/05_SCATTER.png',
      weight: 2,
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
