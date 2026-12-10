// Điều khiển giao diện & vòng lặp quay game Quyết Chiến Tiền Thưởng
(() => {
  const engine = new SlotEngine();

  const state = {
    balance: parseFloat(localStorage.getItem('qc_balance')) || GAME_CONFIG.INITIAL_BALANCE,
    betIndex: GAME_CONFIG.DEFAULT_BET_INDEX,
    isSpinning: false,
    turbo: false,
    auto: false,
    freeSpins: 0,
    roundTotalWin: 0,
    lastWin: 0,
    grid: engine.generateGrid()
  };

  // DOM refs
  const reelGridEl = document.getElementById('reel-grid');
  const balanceEl = document.getElementById('balance-value');
  const betEl = document.getElementById('bet-value');
  const lastWinEl = document.getElementById('last-win-value');
  const totalWinValueEl = document.getElementById('total-win-value');
  const currentMultEl = document.getElementById('current-mult-badge');
  const fsBannerEl = document.getElementById('freespin-banner');
  const fsCountEl = document.getElementById('freespin-count');
  const spinBtn = document.getElementById('btn-spin');
  const spinArrowsEl = document.getElementById('spin-icon-arrows');
  const spinFsEl = document.getElementById('spin-fs-counter');
  const turboBtn = document.getElementById('btn-turbo');
  const autoBtn = document.getElementById('btn-auto');
  const winFloatEl = document.getElementById('win-popup-float');

  const sleep = (ms) => new Promise((res) => setTimeout(res, state.turbo ? ms * 0.45 : ms));
  const currentBet = () => GAME_CONFIG.BET_LEVELS[state.betIndex];
  const formatMoney = (n) => `₫${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  function saveBalance() {
    localStorage.setItem('qc_balance', state.balance.toFixed(2));
  }

  function updateHUD() {
    balanceEl.textContent = formatMoney(state.balance);
    betEl.textContent = formatMoney(currentBet());
    lastWinEl.textContent = formatMoney(state.lastWin);
    totalWinValueEl.textContent = state.roundTotalWin.toFixed(2);
    document.getElementById('buy-price-text').textContent = formatMoney(
      currentBet() * GAME_CONFIG.BUY_FEATURE_COST_MULT
    );

    if (state.freeSpins > 0) {
      fsBannerEl.classList.remove('hidden');
      fsCountEl.textContent = state.freeSpins;
      spinArrowsEl.classList.add('hidden');
      spinFsEl.classList.remove('hidden');
      spinFsEl.textContent = state.freeSpins;
    } else {
      fsBannerEl.classList.add('hidden');
      spinArrowsEl.classList.remove('hidden');
      spinFsEl.classList.add('hidden');
    }
  }

  function updateMultiplierDisplay(mult) {
    currentMultEl.textContent = `x${mult}`;
    document.querySelectorAll('.mult-item:not(.active-center)').forEach((el) => {
      const m = parseInt(el.dataset.mult, 10);
      el.classList.toggle('lit', mult >= m);
    });
  }

  function renderGrid(grid, winningCells = new Set(), exploding = false) {
    reelGridEl.innerHTML = '';
    grid.forEach((col, c) => {
      const colEl = document.createElement('div');
      colEl.className = 'reel-col';
      colEl.dataset.col = c;

      col.forEach((cell, r) => {
        const cellEl = document.createElement('div');
        cellEl.className = 'symbol-cell';
        if (cell.goldFrame) cellEl.classList.add('gold-frame');
        if (cell.justDropped) cellEl.classList.add('dropping');

        const key = `${c},${r}`;
        if (winningCells.has(key)) {
          cellEl.classList.add(exploding ? 'exploding' : 'winning');
        }

        if (cell.id === 'WILD') {
          const wildDiv = document.createElement('div');
          wildDiv.className = 'wild-badge';
          wildDiv.innerHTML = '<span class="wild-star">★</span><span>WILD</span>';
          cellEl.appendChild(wildDiv);
        } else {
          const img = document.createElement('img');
          img.src = GAME_CONFIG.SYMBOLS[cell.id].img;
          img.alt = GAME_CONFIG.SYMBOLS[cell.id].name;
          cellEl.appendChild(img);
        }

        colEl.appendChild(cellEl);
      });

      reelGridEl.appendChild(colEl);
    });
  }

  function showFloatWin(amount) {
    winFloatEl.textContent = `+${formatMoney(amount)}`;
    winFloatEl.classList.remove('hidden');
    winFloatEl.style.animation = 'none';
    void winFloatEl.offsetWidth;
    winFloatEl.style.animation = '';
  }

  function showBigWinModal(amount) {
    return new Promise((resolve) => {
      const ratio = amount / currentBet();
      let title = 'THẮNG LỚN';
      if (ratio >= 50) title = 'NỔ HŨ SIÊU CẤP!';
      else if (ratio >= 25) title = 'SIÊU THẮNG!';

      document.getElementById('bigwin-title').textContent = title;
      document.getElementById('bigwin-amount').textContent = formatMoney(amount);
      const modal = document.getElementById('modal-bigwin');
      modal.classList.remove('hidden');
      soundFX.playBigWin();

      const closeBtn = document.getElementById('btn-bigwin-close');
      const handler = () => {
        modal.classList.add('hidden');
        closeBtn.removeEventListener('click', handler);
        resolve();
      };
      closeBtn.addEventListener('click', handler);

      if (state.auto) {
        setTimeout(handler, 1800);
      }
    });
  }

  async function doSpin(isBuyFeature = false) {
    if (state.isSpinning) return;

    const bet = currentBet();
    const isFreeSpin = state.freeSpins > 0;

    if (!isFreeSpin && !isBuyFeature) {
      if (state.balance < bet) {
        alert('Số dư không đủ! Hãy giảm mức cược hoặc tải lại trang để nạp lại.');
        state.auto = false;
        autoBtn.classList.remove('active');
        return;
      }
      state.balance = +(state.balance - bet).toFixed(2);
    } else if (isFreeSpin) {
      state.freeSpins--;
    }

    state.isSpinning = true;
    state.roundTotalWin = 0;
    spinBtn.classList.add('spinning');
    soundFX.playSpinStart();
    saveBalance();
    updateHUD();

    const multSchedule = isFreeSpin ? GAME_CONFIG.FREE_MULTIPLIERS : GAME_CONFIG.BASE_MULTIPLIERS;
    let cascadeStep = 0;
    updateMultiplierDisplay(multSchedule[0]);

    // Hiệu ứng quay từng cột
    document.querySelectorAll('.reel-col').forEach((c) => c.classList.add('spinning'));
    await sleep(480);

    state.grid = engine.generateGrid(isBuyFeature ? 3 : 0);
    renderGrid(state.grid);

    for (let c = 0; c < 6; c++) {
      soundFX.playReelStop(c);
      await sleep(55);
    }

    // Vòng lặp sụp đổ (Cascade)
    while (true) {
      const mult = multSchedule[Math.min(cascadeStep, multSchedule.length - 1)];
      updateMultiplierDisplay(mult);

      const result = engine.evaluateWays(state.grid, bet, mult);

      if (result.totalWin > 0) {
        soundFX.playWin(cascadeStep);
        renderGrid(state.grid, result.winningCells, false);
        showFloatWin(result.totalWin);

        state.roundTotalWin = +(state.roundTotalWin + result.totalWin).toFixed(2);
        state.lastWin = state.roundTotalWin;
        state.balance = +(state.balance + result.totalWin).toFixed(2);
        saveBalance();
        updateHUD();

        await sleep(650);
        renderGrid(state.grid, result.winningCells, true);
        await sleep(260);

        state.grid = engine.applyCascade(state.grid, result.winningCells);
        renderGrid(state.grid);
        cascadeStep++;
        await sleep(320);
      } else {
        // Kiểm tra Scatter khi hết chuỗi sụp đổ
        if (result.scatterCount >= 3) {
          const gained =
            GAME_CONFIG.FREE_SPINS_BASE +
            (result.scatterCount - 3) * GAME_CONFIG.FREE_SPINS_EXTRA_PER_SCATTER;
          state.freeSpins += gained;
          soundFX.playScatter();
          updateHUD();
          await sleep(600);
        }
        break;
      }
    }

    if (state.roundTotalWin >= bet * 15) {
      await showBigWinModal(state.roundTotalWin);
    }

    state.isSpinning = false;
    spinBtn.classList.remove('spinning');
    updateHUD();

    if (state.freeSpins > 0 || state.auto) {
      setTimeout(() => doSpin(false), state.turbo ? 220 : 500);
    }
  }

  // Render Bảng Trả Thưởng
  function buildPaytable() {
    const body = document.getElementById('paytable-body');
    const itemsHtml = Object.values(GAME_CONFIG.SYMBOLS)
      .filter((s) => s.img)
      .map((s) => {
        const p = s.payouts;
        const payStr = p[3]
          ? `3: x${p[3]} | 4: x${p[4]} | 5: x${p[5]} | 6: x${p[6]}`
          : '3+ kích hoạt 10 Vòng Miễn Phí';
        return `
          <div class="pt-item">
            <img src="${s.img}" alt="${s.name}" />
            <div class="pt-info">
              <strong>${s.name}</strong>
              <span>${payStr}</span>
            </div>
          </div>`;
      })
      .join('');

    body.innerHTML = `
      <div class="paytable-grid">${itemsHtml}</div>
      <div class="pt-rules">
        <p><strong>• 3600 Đường:</strong> Tính thưởng liên tiếp từ cột trái sang phải (3 đến 6 cột).</p>
        <p><strong>• Khung Vàng hóa WILD:</strong> Biểu tượng có khung vàng ở cột 3 & 4 khi thắng sẽ biến thành WILD cho lượt sụp đổ tiếp theo.</p>
        <p><strong>• Hệ số nhân:</strong> Mỗi lần sụp đổ thắng tăng hệ số (x1 → x2 → x3 → x4 → x5 → x6). Vòng quay miễn phí bắt đầu ở mức <strong>x3</strong>, tối đa x10.</p>
      </div>`;
  }

  // Event Listeners
  spinBtn.addEventListener('click', () => doSpin(false));
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      doSpin(false);
    }
  });

  document.getElementById('btn-bet-up').addEventListener('click', () => {
    if (state.isSpinning || state.freeSpins > 0) return;
    state.betIndex = Math.min(state.betIndex + 1, GAME_CONFIG.BET_LEVELS.length - 1);
    updateHUD();
  });

  document.getElementById('btn-bet-down').addEventListener('click', () => {
    if (state.isSpinning || state.freeSpins > 0) return;
    state.betIndex = Math.max(state.betIndex - 1, 0);
    updateHUD();
  });

  turboBtn.addEventListener('click', () => {
    state.turbo = !state.turbo;
    turboBtn.classList.toggle('active', state.turbo);
  });

  autoBtn.addEventListener('click', () => {
    state.auto = !state.auto;
    autoBtn.classList.toggle('active', state.auto);
    if (state.auto && !state.isSpinning) doSpin(false);
  });

  document.getElementById('btn-sound').addEventListener('click', (e) => {
    soundFX.enabled = !soundFX.enabled;
    if (!soundFX.enabled) soundFX.stopSpinEffect();
    e.currentTarget.textContent = soundFX.enabled ? '🔊' : '🔇';
  });

  // Nút bật/tắt nhạc nền (tách riêng với âm thanh hiệu ứng)
  const musicBtn = document.getElementById('btn-music');
  const refreshMusicBtn = () => { musicBtn.textContent = soundFX.musicEnabled ? '🎵' : '🔇'; };
  refreshMusicBtn();
  musicBtn.addEventListener('click', () => {
    soundFX.toggleMusic();
    refreshMusicBtn();
  });

  // Nhạc nền chỉ phát sau lần chạm đầu tiên (mobile chặn autoplay)
  document.addEventListener('pointerdown', () => soundFX.startMusic(), { once: true });

  // Buy Feature Modal
  const buyModal = document.getElementById('modal-buy');
  document.getElementById('btn-buy-feature').addEventListener('click', () => {
    if (state.isSpinning || state.freeSpins > 0) return;
    buyModal.classList.remove('hidden');
  });
  document.getElementById('btn-buy-cancel').addEventListener('click', () => buyModal.classList.add('hidden'));
  document.getElementById('btn-buy-confirm').addEventListener('click', () => {
    const cost = +(currentBet() * GAME_CONFIG.BUY_FEATURE_COST_MULT).toFixed(2);
    if (state.balance < cost) {
      alert('Số dư không đủ để mua tính năng!');
      return;
    }
    state.balance = +(state.balance - cost).toFixed(2);
    saveBalance();
    buyModal.classList.add('hidden');
    doSpin(true);
  });

  // Paytable Modal
  const paytableModal = document.getElementById('modal-paytable');
  document.getElementById('btn-menu').addEventListener('click', () => paytableModal.classList.remove('hidden'));
  document.getElementById('btn-paytable-close').addEventListener('click', () => paytableModal.classList.add('hidden'));

  // Khởi tạo
  buildPaytable();
  renderGrid(state.grid);
  updateMultiplierDisplay(1);
  updateHUD();
})();
