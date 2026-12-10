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
  const winBoardEl = document.getElementById('win-board');
  const winBoardValueEl = document.getElementById('win-board-value');
  const currentMultEl = document.getElementById('current-mult-badge');
  const fsBannerEl = document.getElementById('freespin-banner');
  const fsCountEl = document.getElementById('freespin-count');
  const spinBtn = document.getElementById('btn-spin');
  const spinArrowsEl = document.getElementById('spin-icon-arrows');
  const spinFsEl = document.getElementById('spin-fs-counter');
  const turboBtn = document.getElementById('btn-turbo');
  const autoBtn = document.getElementById('btn-auto');
  const winFloatEl = document.getElementById('win-popup-float');

  // ---- Màn chờ: preload tài nguyên THẬT, % = số tài nguyên đã tải xong / tổng số.
  // % chỉ tăng khi 1 tài nguyên tải xong (load) hoặc tải lỗi (error) — không
  // chạy theo thời gian, không có số giả. Đủ 100% mới mờ màn chờ và gọi
  // initGame() để vào game. Tài nguyên lỗi vẫn tính là xong để game không
  // kẹt mãi ở màn chờ (trình duyệt đã cache lỗi đó, vào game vẫn chạy).
  const loadingScreenEl = document.getElementById('loading-screen');
  const loadingBarFillEl = document.getElementById('loading-bar-fill');
  const loadingBarEl = document.getElementById('loading-bar');
  const loadingPercentEl = document.getElementById('loading-percent');
  const LOADING_IMAGE_URLS = [
    'assets/ui/man-cho.jpg',
    'assets/ui/man-tong-thang.jpg',
    ...Object.values(GAME_CONFIG.SYMBOLS).map((s) => s.img).filter(Boolean),
    'assets/ui/05_Nen_Game_Sa_Mac_Trong.png',
    'assets/ui/06_Bien_Go_He_So.png',
    'assets/ui/01_Khung_Bang_Quay_Trong.png',
    'assets/ui/03_Nut_Tinh_Nang_Mua.png',
    'assets/ui/07_Nut_Turbo.png',
    'assets/ui/08_Nut_Tru.png',
    'assets/ui/09_Nut_Quay_Go.png',
    'assets/ui/10_Nut_Cong.png',
    'assets/ui/11_Nut_Auto.png',
    'assets/ui/12_Bang_SCatter.png',
    'assets/popups/02_THANG_LON.png',
    'assets/popups/03_SIEU_THANG.png',
    'assets/popups/04_NO_HU_SIEU_CAP.png'
  ];
  const LOADING_AUDIO_URLS = ['assets/nhac-nen.mp3', 'assets/spin.mp3'];
  const LOADING_TOTAL = LOADING_IMAGE_URLS.length + LOADING_AUDIO_URLS.length;
  let loadingDoneCount = 0;
  let loadingEntered = false;

  function updateLoadingProgress() {
    const pct = Math.round((loadingDoneCount / LOADING_TOTAL) * 100);
    loadingBarFillEl.style.width = `${pct}%`;
    loadingBarEl.setAttribute('aria-valuenow', String(pct));
    loadingPercentEl.textContent = `${pct}%`;
    if (loadingDoneCount >= LOADING_TOTAL) enterGame();
  }

  // Mỗi tài nguyên có chốt an toàn 15 giây: quá 15 giây chưa xong thì tính
  // là xong (để không kẹt màn chờ vì 1 file chậm/lỗi mạng); % vẫn chỉ tăng
  // khi tài nguyên đó settle, không tăng theo đồng hồ.
  function preloadOneImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      let done = false;
      const finish = () => { if (!done) { done = true; clearTimeout(timer); resolve(); } };
      const timer = setTimeout(finish, 15000);
      img.onload = finish;
      img.onerror = finish;
      img.src = src;
    });
  }

  function preloadOneAudio(src) {
    return new Promise((resolve) => {
      const a = new Audio();
      let done = false;
      const finish = () => { if (!done) { done = true; clearTimeout(timer); resolve(); } };
      const timer = setTimeout(finish, 15000);
      a.addEventListener('canplaythrough', finish, { once: true });
      a.addEventListener('error', finish, { once: true });
      a.preload = 'auto';
      a.src = src;
      try { a.load(); } catch (e) { finish(); }
    });
  }

  function enterGame() {
    if (loadingEntered) return;
    loadingEntered = true;
    loadingScreenEl.classList.add('done');
    setTimeout(() => {
      loadingScreenEl.classList.add('hidden');
      initGame();
    }, 450);
  }

  function startLoading() {
    if (!loadingScreenEl || !loadingBarFillEl || !loadingPercentEl) {
      initGame();
      return;
    }
    updateLoadingProgress(); // 0%
    LOADING_IMAGE_URLS.forEach((src) => {
      preloadOneImage(src).then(() => { loadingDoneCount++; updateLoadingProgress(); });
    });
    LOADING_AUDIO_URLS.forEach((src) => {
      preloadOneAudio(src).then(() => { loadingDoneCount++; updateLoadingProgress(); });
    });
  }
  startLoading();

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
    // Bảng THẮNG: số tiền thắng của lượt quay hiện tại, sáng lên khi có thắng
    winBoardValueEl.textContent = formatMoney(state.roundTotalWin);
    winBoardEl.classList.toggle('has-win', state.roundTotalWin > 0);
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
          // Ảnh WILD Thiện gửi (assets/wild.png, nền trong suốt)
          cellEl.classList.add('wild-cell');
          const img = document.createElement('img');
          img.className = 'wild-img';
          img.src = GAME_CONFIG.SYMBOLS.WILD.img;
          img.alt = 'WILD';
          cellEl.appendChild(img);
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

  // Hiệu ứng hiện/ẩn chung cho mọi modal (mua tính năng, bảng trả thưởng,
  // TỔNG THẮNG): chỉ opacity (overlay) + transform/opacity (thẻ bên trong,
  // qua CSS .show/.closing). Hiện ~0,3–0,4s, ẩn ~0,25s. Chỉ đổi cách hiện/ẩn,
  // không đổi khi nào hiện/ẩn. SCATTER đã có sẵn cặp .show/.closing riêng
  // nên tự hưởng luôn hiệu ứng mờ overlay này, không cần sửa thêm.
  function showModal(modal) {
    modal.classList.remove('hidden');
    modal.classList.remove('closing');
    void modal.offsetWidth; // reflow để transition hiện chạy lại từ đầu
    modal.classList.add('show');
  }

  function hideModal(modal, done) {
    modal.classList.remove('show');
    modal.classList.add('closing');
    setTimeout(() => {
      modal.classList.add('hidden');
      modal.classList.remove('closing');
      if (done) done();
    }, 250);
  }

  // Banner thắng lớn theo cấp (ảnh mới trong gói: assets/popups/):
  // thắng >= 100x cược -> NỔ HŨ SIÊU CẤP, >= 50x -> SIÊU THẮNG,
  // >= 15x -> THẮNG LỚN. Hiện splash ngang giữa màn ~1,1 giây rồi mới
  // vào màn TỔNG THẮNG. Chỉ transform/opacity (GPU), không filter nặng.
  function showWinTierSplash(amount) {
    const bet = currentBet();
    let src = null;
    if (amount >= bet * 100) src = 'assets/popups/04_NO_HU_SIEU_CAP.png';
    else if (amount >= bet * 50) src = 'assets/popups/03_SIEU_THANG.png';
    else if (amount >= bet * 15) src = 'assets/popups/02_THANG_LON.png';
    if (!src) return Promise.resolve();
    return new Promise((resolve) => {
      const el = document.createElement('img');
      el.className = 'win-tier-splash';
      el.src = src;
      el.alt = 'Thắng lớn';
      document.body.appendChild(el);
      requestAnimationFrame(() => el.classList.add('show'));
      setTimeout(() => {
        el.classList.add('closing');
        setTimeout(() => { el.remove(); resolve(); }, 260);
      }, 1100);
    });
  }

  function showBigWinModal(amount) {
    return new Promise(async (resolve) => {
      await showWinTierSplash(amount);
      // Màn TỔNG THẮNG dùng ảnh man-tong-thang.jpg (chữ TỔNG THẮNG + nút
      // THU THẬP đã in sẵn trong ảnh): chỉ ghi số tiền thắng thật của ván
      // vào #bigwin-amount (dấu phẩy hàng nghìn, 2 số thập phân, không ₫).
      document.getElementById('bigwin-amount').textContent =
        amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const modal = document.getElementById('modal-bigwin');
      showModal(modal);
      soundFX.playBigWin();

      const closeBtn = document.getElementById('btn-bigwin-close');
      const handler = () => {
        hideModal(modal, resolve);
        closeBtn.removeEventListener('click', handler);
      };
      closeBtn.addEventListener('click', handler);

      if (state.auto) {
        setTimeout(handler, 1800);
      }
    });
  }

  // Bảng chúc mừng SCATTER (ảnh Thiện gửi: assets/ui/bang-scatter.jpg):
  // hiện lên khi trúng 3+ SCATTER rồi TỰ ĐỘNG vào vòng quay miễn phí sau
  // hiệu ứng hiện; nút BẮT ĐẦU trên bảng chỉ để vào ngay. Hiệu ứng chỉ
  // animate transform/opacity (GPU), không filter nặng.
  let scatterAutoTimer = null;
  function showScatterBoard(gained) {
    return new Promise((resolve) => {
      // Số thật của game đè lên bảng: số lượt vừa trúng + hệ số khởi điểm FS (x8 theo logic PG)
      document.getElementById('scatter-spins-text').textContent = `${gained} VÒNG QUAY`;
      document.getElementById('scatter-mult-text').textContent = `x${GAME_CONFIG.FREE_MULTIPLIERS[0]}`;
      const overlay = document.getElementById('modal-scatter');
      const board = overlay.querySelector('.scatter-board');
      const startBtn = document.getElementById('btn-scatter-start');
      let finished = false;

      const finish = () => {
        if (finished) return;
        finished = true;
        if (scatterAutoTimer) {
          clearTimeout(scatterAutoTimer);
          scatterAutoTimer = null;
        }
        startBtn.removeEventListener('click', finish);
        overlay.classList.remove('show');
        overlay.classList.add('closing');
        setTimeout(() => {
          overlay.classList.add('hidden');
          overlay.classList.remove('closing');
          resolve();
        }, 260);
      };

      overlay.classList.remove('hidden');
      void board.offsetWidth; // reflow để hiệu ứng hiện chạy lại từ đầu
      overlay.classList.add('show');
      startBtn.addEventListener('click', finish);
      // Tự động bắt đầu FS sau khi bảng hiện xong (~1,8 giây)
      scatterAutoTimer = setTimeout(finish, 1800);
    });
  }

  // 1 ô biểu tượng dùng chung cho lưới thường và dải cuộn
  function makeSymbolCell(cell) {
    const cellEl = document.createElement('div');
    cellEl.className = 'symbol-cell';
    if (cell.goldFrame) cellEl.classList.add('gold-frame');
    if (cell.id === 'WILD') {
      cellEl.classList.add('wild-cell');
      const img = document.createElement('img');
      img.className = 'wild-img';
      img.src = GAME_CONFIG.SYMBOLS.WILD.img;
      img.alt = 'WILD';
      cellEl.appendChild(img);
    } else {
      const img = document.createElement('img');
      img.src = GAME_CONFIG.SYMBOLS[cell.id].img;
      img.alt = GAME_CONFIG.SYMBOLS[cell.id].name;
      cellEl.appendChild(img);
    }
    return cellEl;
  }

  // Hiệu ứng cuộn mượt khi quay: mỗi cột là 1 dải (strip) dài 3x số hàng,
  // xếp [ô kết quả ở trên cùng][2 hàng ô ngẫu nhiên ở dưới]. Dải trượt từ
  // dưới lên bằng translate3d (GPU, chỉ transform/opacity), profile
  // easeInOutCubic — tăng tốc đầu, chạy nhanh giữa, giảm tốc đáp êm —
  // các cột dừng lần lượt (cột sau muộn hơn cột trước), khi đáp có nhịp
  // nảy nhẹ (settle bounce) rồi mới renderGrid(finalGrid) — khớp đúng vị
  // trí ô kết quả nên không bị nhảy hình. Vòng lặp rAF dùng delta time
  // (dt kẹp tối đa 50ms để chống giật khi tab bị ẩn/chuyển), không dùng
  // filter blur/brightness.
  function spinReels(finalGrid) {
    return new Promise((resolve) => {
      const cols = Array.from(reelGridEl.querySelectorAll('.reel-col'));
      const baseMs = state.turbo ? 320 : 560;
      const staggerMs = state.turbo ? 60 : 110;
      const settleMs = state.turbo ? 90 : 150;
      const strips = [];

      cols.forEach((colEl, c) => {
        const rows = GAME_CONFIG.REEL_ROWS[c];
        const strip = document.createElement('div');
        strip.className = 'reel-strip';
        finalGrid[c].forEach((cell) => strip.appendChild(makeSymbolCell(cell)));
        for (let i = 0; i < rows * 2; i++) {
          strip.appendChild(makeSymbolCell(engine.randomSymbol(c)));
        }
        colEl.innerHTML = '';
        colEl.appendChild(strip);

        // Căn dải sao cho ô kết quả đáp đúng vị trí ô thường trong lưới
        const colH = colEl.clientHeight || 1;
        const cellH = (strip.children[0] && strip.children[0].offsetHeight) || colH / rows;
        const visibleH = rows * cellH + (rows - 1) * 3;
        strip.style.top = `${Math.max(0, (colH - visibleH) / 2)}px`;
        const travel = Math.max(strip.scrollHeight - colH, 1);
        strip.style.transform = `translate3d(0, ${-travel}px, 0)`;
        strips.push({ strip, travel, duration: baseMs + c * staggerMs, elapsed: 0, settleElapsed: 0, settled: false });
      });

      let last = performance.now();
      const tick = (now) => {
        // Delta time: kẹp 50ms để 1 frame giật (tab ẩn, GC) không nhảy vọt
        const dt = Math.min(Math.max(now - last, 0), 50);
        last = now;
        let allDone = true;
        strips.forEach((s) => {
          if (s.settled) return;
          s.elapsed += dt;
          const p = Math.min(s.elapsed / s.duration, 1);
          if (p < 1) {
            allDone = false;
            // easeInOutCubic: tăng tốc (đầu) -> nhanh nhất (giữa) -> giảm tốc (cuối)
            const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
            s.strip.style.transform = `translate3d(0, ${(-s.travel * (1 - eased)).toFixed(2)}px, 0)`;
            // Nhẹ nhàng mờ đi lúc chạy nhanh nhất (thay cho blur, chỉ opacity)
            const speed = p < 0.5 ? 12 * p * p : 3 * Math.pow(-2 * p + 2, 2);
            s.strip.style.opacity = (1 - 0.12 * Math.min(speed / 3, 1)).toFixed(3);
          } else {
            // Đáp: nảy nhẹ xuống rồi về 0 (chỉ transform, ~150ms)
            s.settleElapsed += dt;
            const q = Math.min(s.settleElapsed / settleMs, 1);
            if (q >= 1) {
              s.strip.style.transform = 'translate3d(0, 0, 0)';
              s.strip.style.opacity = '1';
              s.settled = true;
            } else {
              allDone = false;
              const bump = 7 * Math.sin(Math.PI * q) * (1 - q * 0.4);
              s.strip.style.transform = `translate3d(0, ${bump.toFixed(2)}px, 0)`;
              s.strip.style.opacity = '1';
            }
          }
        });
        if (allDone) {
          renderGrid(finalGrid);
          resolve();
        } else {
          requestAnimationFrame(tick);
        }
      };
      requestAnimationFrame(tick);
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
    // Lượt này có trúng SCATTER không — để tách riêng 2 màn: lượt trúng
    // SCATTER chỉ hiện bảng SCATTER rồi vào FS, KHÔNG chen màn TỔNG THẮNG.
    let triggeredScatter = false;
    updateMultiplierDisplay(multSchedule[0]);

    // Hiệu ứng cuộn mượt từng cột (rAF + delta time, dừng lần lượt)
    state.grid = engine.generateGrid(isBuyFeature ? 3 : 0);
    await spinReels(state.grid);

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
          triggeredScatter = true;
          const gained =
            GAME_CONFIG.FREE_SPINS_BASE +
            (result.scatterCount - 3) * GAME_CONFIG.FREE_SPINS_EXTRA_PER_SCATTER;
          state.freeSpins += gained;
          soundFX.playScatter();
          updateHUD();
          // Hiện bảng chúc mừng SCATTER rồi TỰ ĐỘNG vào vòng quay miễn phí
          await showScatterBoard(gained);
        }
        break;
      }
    }

    // Màn TỔNG THẮNG chỉ ở lượt thắng thường/thắng lớn KHÔNG trúng SCATTER.
    // Lượt trúng SCATTER đã hiện bảng SCATTER + vào FS nên không hiện thêm
    // màn này chen vào (tiền thắng vẫn đã cộng vào số dư và thanh TỔNG THẮNG).
    if (!triggeredScatter && state.roundTotalWin >= bet * 15) {
      await showBigWinModal(state.roundTotalWin);
    }

    state.isSpinning = false;
    spinBtn.classList.remove('spinning');
    updateHUD();
    // Vòng quay kết thúc: trả nhạc nền về 0,4 (kể cả tự quay/turbo).
    soundFX.restoreBgm();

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
        const payStr = s.id === 'WILD'
          ? 'Thay thế mọi biểu tượng (trừ SCATTER)'
          : p[3]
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
        <p><strong>• Hệ số nhân:</strong> Mỗi lần sụp đổ thắng nhân đôi hệ số (x1 → x2 → x4 → x8 → ... → x1024). Vòng quay miễn phí bắt đầu ở mức <strong>x8</strong>, tối đa x1024.</p>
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
    showModal(buyModal);
  });
  document.getElementById('btn-buy-cancel').addEventListener('click', () => hideModal(buyModal));
  document.getElementById('btn-buy-confirm').addEventListener('click', () => {
    const cost = +(currentBet() * GAME_CONFIG.BUY_FEATURE_COST_MULT).toFixed(2);
    if (state.balance < cost) {
      alert('Số dư không đủ để mua tính năng!');
      return;
    }
    state.balance = +(state.balance - cost).toFixed(2);
    saveBalance();
    hideModal(buyModal);
    doSpin(true);
  });

  // Paytable Modal
  const paytableModal = document.getElementById('modal-paytable');
  document.getElementById('btn-menu').addEventListener('click', () => showModal(paytableModal));
  document.getElementById('btn-paytable-close').addEventListener('click', () => hideModal(paytableModal));

  // Khởi tạo game — CHỈ chạy sau khi màn chờ preload đủ 100%
  // (enterGame() gọi sau khi màn chờ mờ dần), không chạy ngay khi tải trang.
  function initGame() {
    buildPaytable();
    renderGrid(state.grid);
    updateMultiplierDisplay(1);
    updateHUD();
  }
})();
