// Máy trạng thái & thuật toán tính thưởng 3600 Đường + Khung Vàng -> WILD + Cascade
class SlotEngine {
  constructor() {
    this.pool = this.buildWeightedPool();
  }

  buildWeightedPool() {
    const list = [];
    Object.values(GAME_CONFIG.SYMBOLS).forEach((sym) => {
      for (let i = 0; i < sym.weight; i++) {
        list.push(sym.id);
      }
    });
    return list;
  }

  randomSymbol(colIndex, allowScatter = true) {
    let id;
    do {
      id = this.pool[Math.floor(Math.random() * this.pool.length)];
    } while (!allowScatter && id === 'SCATTER');

    const canGoldFrame =
      GAME_CONFIG.GOLD_FRAME_REELS.includes(colIndex) &&
      id !== 'SCATTER' &&
      id !== 'WILD';

    return {
      id,
      goldFrame: canGoldFrame && Math.random() < GAME_CONFIG.GOLD_FRAME_CHANCE
    };
  }

  // Tạo bảng quay 6 cột (3-4-5-5-4-3)
  generateGrid(forceScatterCount = 0) {
    const grid = GAME_CONFIG.REEL_ROWS.map((rows, colIndex) => {
      const col = [];
      for (let r = 0; r < rows; r++) {
        col.push(this.randomSymbol(colIndex, true));
      }
      return col;
    });

    // Nếu mua tính năng, đảm bảo đủ 3 SCATTER trên 3 cột khác nhau
    if (forceScatterCount > 0) {
      const chosenCols = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, forceScatterCount);
      chosenCols.forEach((c) => {
        const r = Math.floor(Math.random() * grid[c].length);
        grid[c][r] = { id: 'SCATTER', goldFrame: false };
      });
    }

    return grid;
  }

  // Đánh giá toàn bộ 3600 đường từ trái sang phải
  evaluateWays(grid, betAmount, multiplier) {
    const winningCells = new Set(); // "col,row"
    const wins = [];
    let totalWin = 0;

    const firstCol = grid[0];
    const starterIds = [...new Set(firstCol.map((c) => c.id))].filter(
      (id) => id !== 'SCATTER' && id !== 'WILD'
    );

    starterIds.forEach((symId) => {
      let consecutiveCols = 0;
      let waysCount = 1;
      const matchedCoords = [];

      for (let c = 0; c < grid.length; c++) {
        const colMatches = [];
        for (let r = 0; r < grid[c].length; r++) {
          const cell = grid[c][r];
          if (cell.id === symId || cell.id === 'WILD') {
            colMatches.push(`${c},${r}`);
          }
        }
        if (colMatches.length > 0) {
          consecutiveCols++;
          waysCount *= colMatches.length;
          matchedCoords.push(...colMatches);
        } else {
          break;
        }
      }

      if (consecutiveCols >= 3) {
        const payoutFactor = GAME_CONFIG.SYMBOLS[symId].payouts[consecutiveCols] || 0;
        if (payoutFactor > 0) {
          const amount = +(betAmount * payoutFactor * waysCount * multiplier).toFixed(2);
          totalWin = +(totalWin + amount).toFixed(2);
          wins.push({ symId, consecutiveCols, waysCount, amount });
          matchedCoords.forEach((coord) => winningCells.add(coord));
        }
      }
    });

    // Đếm SCATTER trên toàn bảng
    let scatterCount = 0;
    grid.forEach((col) => {
      col.forEach((cell) => {
        if (cell.id === 'SCATTER') scatterCount++;
      });
    });

    return {
      totalWin,
      wins,
      winningCells,
      scatterCount
    };
  }

  // Thực hiện sụp đổ (Cascade) & biến Khung Vàng thắng thành WILD
  applyCascade(grid, winningCells) {
    const nextGrid = grid.map((col, c) => {
      const remaining = [];
      for (let r = 0; r < col.length; r++) {
        const key = `${c},${r}`;
        const cell = col[r];
        if (winningCells.has(key)) {
          // Nếu có Khung Vàng -> Biến thành WILD và ở lại!
          if (cell.goldFrame) {
            remaining.push({ id: 'WILD', goldFrame: false, justTransformed: true });
          }
          // Ngược lại: nổ biến mất
        } else {
          remaining.push({ ...cell, justTransformed: false });
        }
      }

      const targetRows = GAME_CONFIG.REEL_ROWS[c];
      const missing = targetRows - remaining.length;
      const newCells = [];
      for (let i = 0; i < missing; i++) {
        const fresh = this.randomSymbol(c, true);
        fresh.justDropped = true;
        newCells.push(fresh);
      }
      return [...newCells, ...remaining];
    });

    return nextGrid;
  }
}
