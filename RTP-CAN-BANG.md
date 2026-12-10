# Quyết Chiến Tiền Thưởng (bản `quyet-chien-3-play`) — Ghi chép cân RTP + 2 sửa giao diện

> Cập nhật: 10/12/2026. Bản mới port từ file Drive `Quyet_Chien_Tien_Thuong_Full_Code_Va_Anh.zip`
> (nguồn giải nén `~/workspace/quyet-chien-3/`), giữ tùy biến của Thiện (nhạc nền, ảnh WILD
> nền trong suốt, biển gỗ hệ số, cụm nút quay, bảng SCATTER, màn chờ 0–100%, màn tổng
> thắng, 6 ảnh popup thắng lớn/siêu thắng/nổ hũ). Link chơi thử:
> https://quyet-chien-tam.vercel.app/ (repo tạm `nongquocthien/quyet-chien-tam`).
> KHÔNG đụng web Man98 live, KHÔNG push repo Man98.

## 1. Luật game giữ nguyên 100% PG (không đổi cơ chế)

- Lưới 3-4-5-5-4-3 = **3600 đường**, tính từ trái sang phải, cần 3+ biểu tượng liên tiếp.
- Sụp đổ nhân **đôi** sau mỗi lần thắng: ván thường `x1 → x2 → x4 → … → x1024`;
  vòng quay miễn phí (FS) bắt đầu **x8**, tối đa x1024.
- **Khung Vàng → WILD**: chỉ cột 3–4 (index 2, 3), tỉ lệ **22%**/ô, ô khung vàng tham
  gia tổ hợp thắng thì hóa WILD ở lại cho lượt sụp đổ tiếp theo.
- **SCATTER → FS**: 3+ SCATTER = **10 lượt + 2 lượt mỗi SCATTER thêm**; retrigger
  trong FS cộng theo cùng công thức.
- **Mua tính năng: 75× cược** (ép đủ 3 SCATTER trên 3 cột khác nhau để vào FS ngay).
- Mức cược 0,20 → 100 (9 mức, mặc định 0,40); số dư mặc định 1.000 (localStorage).

## 2. Cân RTP — chỉ chỉnh bảng trả thưởng + trọng số SCATTER

### Vì sao phải cân mạnh

- Bản gốc chưa cân, đo bằng mô phỏng Node bám đúng `js/engine.js` + vòng lặp
  `doSpin()` trong `js/main.js` (script `/tmp/qc3_rtp_sim.js`, PRNG mulberry32 có
  seed, cược = 1): **RTP tổng ~53.000–71.000%** (30.000 ván: 53.380%; 100.000 ván:
  70.809%; FS kích hoạt ~8,2–8,4%; trung bình ~67–85 lượt FS/lần kích hoạt do
  retrigger; thắng lớn nhất ~115.000–130.000× cược; RTP mua tính năng ~9.400–10.200%).
  (Lưu ý: con số "56.879%" trong task giao là **56.879% theo cách viết VN = 56.879 phần
  trăm** — tức ~56.879%, khớp khoảng đo trên, không phải 56,879%.)
- Nguyên nhân: hệ số nhân đôi tới x1024 + retrigger FS làm đuôi phân phối thắng
  phình rất to; chỉ giảm bảng trả mới kéo RTP về được mà không đổi cơ chế.

### Thay đổi duy nhất trong `js/config.js`

| Hạng mục | Trước | Sau |
|---|---|---|
| SCATTER weight | 3 | **1** (tỉ lệ kích hoạt FS ~8,4% → ~0,56%; lượt FS/lần kích ~70 → ~10,8) |
| Bảng trả thưởng | gốc | **×0,0325** toàn bộ (làm tròn 4 chữ số thập phân) |
| Khung Vàng, thang nhân, FS x8, mua 75× | — | **không đổi** |

Bảng trả sau cân (× cược, theo số cuộn liên tiếp 3/4/5/6):

| Biểu tượng | 3 | 4 | 5 | 6 | Weight |
|---|---|---|---|---|---|
| Cao Bồi | 0,0488 | 0,0975 | 0,195 | 0,39 | 5 |
| Súng Lục | 0,0325 | 0,065 | 0,13 | 0,26 | 6 |
| Mũ | 0,0244 | 0,0488 | 0,0975 | 0,195 | 8 |
| Rượu | 0,0163 | 0,0325 | 0,065 | 0,13 | 9 |
| A | 0,0098 | 0,0195 | 0,039 | 0,0813 | 12 |
| K | 0,0081 | 0,0163 | 0,0325 | 0,065 | 13 |
| Q | 0,0065 | 0,013 | 0,026 | 0,0488 | 14 |
| J | 0,0049 | 0,0098 | 0,0195 | 0,039 | 15 |
| SCATTER | — | | | | 1 |
| WILD | — (thay thế mọi biểu tượng trừ SCATTER) | | | | 1 |

### Kết quả mô phỏng bản đã cân (cược = 1, đúng logic game thật)

| Lần chạy | Ván | RTP tổng | RTP ván thường | RTP FS | Kích hoạt FS | Lượt FS/lần kích | Thắng lớn nhất |
|---|---|---|---|---|---|---|---|
| Seed 12345 | 100.000 | 92,80% | 67,28% | 25,51% | 0,595% | 10,80 | 2.346× |
| Seed 999 | 100.000 | 91,18% | 69,36% | 21,82% | 0,574% | 10,73 | 2.068× |
| Seed 7 | 500.000 | 94,41% | 66,33% | 28,08% | 0,555% | 10,77 | 3.622× |
| Seed 12345 | 500.000 | 96,23% | 70,09% | 26,15% | 0,556% | 10,85 | 4.013× |
| **Gộp 1.200.000 ván** | | **94,76%** | | | | | |

- **Kết luận: RTP tổng ~94,8% (gộp 1,2 triệu ván), trong khoảng mục tiêu 94–96%.**
  Hai lần chạy 100.000 ván riêng lẻ rơi xuống 91–93% — đó là nhiễu mẫu nhỏ do đuôi
  thắng lớn (x1024) làm phương sai cao, không phải lỗi cân: hai lần chạy 500.000
  ván cho 94,41% / 96,23%, gộp 1,2 triệu ván = 94,76%.
- **Mua tính năng (giữ giá 75×, 20.000 lần mua × 2 seed): RTP mua ~68,5–69,2%**
  (trung bình thắng ~51–52× cược/lần mua, thắng lớn nhất ~4.300–5.900×).
  Giá mua KHÔNG hạ theo lệnh — ghi đúng con số thật.
- Kiểm chứng chéo: cùng script mô phỏng chạy trên bản `quyet-chien-2-clean` (đã cân
  kiểu cũ) cho 95,19–96,81% (100.000 ván × 2), khớp số 94,75–95,35% mà worker 15
  đã đo trước đây — script mô phỏng đã được xác thực là bám đúng logic game.
- Lưu ý kỹ thuật: `engine.js` làm tròn mỗi khoản thắng về 2 chữ số thập phân
  (`toFixed(2)`) nên ở mức cược thấp (vd 0,20–0,40) một số thắng lẻ rất nhỏ sẽ
  tròn về 0,00 và chuỗi sụp đổ dừng sớm hơn so với mô phỏng ở cược = 1; RTP thực
  tế khi chơi ở cược nhỏ có thể thấp hơn vài phần trăm so với số mô phỏng ở cược 1.

## 3. Hai sửa giao diện theo lệnh Thiện (10/12/2026, chỉ sửa 2 việc này)

1. **Hình game TO full màn nhưng KHÔNG tràn 2 bên** (`css/style.css`):
   - `.reel-frame-wrapper` đổi từ `min(96%, …)` sang `min(96vw, …)` (tính theo
     viewport thật, không theo % của flex cha) + `max-width` trừ `safe-area` 2 bên
     và 8px + `max(220px, …)` chống calc âm khi màn hình thấp; `.reel-stage` thêm
     `overflow: hidden`, `html` thêm `overflow-x: hidden`, `.game-container` thêm
     `max-width: 100dvw`. Chữ "3600 ĐƯỜNG" in ở 2 góc trên của ảnh khung
     (`assets/ui/01_Khung_Bang_Quay_Trong.png`) giờ luôn nằm trong màn hình, biểu
     tượng 2 bên không bị cắt. Nút quay ở `.controls-bar` (flex-shrink: 0, padding
     safe-area) luôn thấy được trong 100dvh.
   - Kiểm tra bằng công thức: 390×844 → khung 374px; 430×932 → 413px; 360×740 →
     304px; 768×1024 → 552px — đều nhỏ hơn chiều rộng màn hình. Chưa kiểm chứng
     bằng ảnh chụp trình duyệt thật (máy này không có Chromium/Playwright).
2. **BỎ viền vàng oval dày quanh biểu tượng thắng/khung vàng** (`css/style.css`):
   - `.symbol-cell.winning`, `.symbol-cell.gold-frame`, `.symbol-cell.wild-cell`:
     bỏ hẳn `border: 2px solid #ffd700/#ffe270`, chỉ giữ nền vàng nhạt + phát sáng
     nhẹ (`box-shadow` mờ). Đối chiếu ảnh Thiện gửi: viền oval vàng quanh mũ hồng
     ở cột 3 đã bỏ hẳn kiểu viền đó. (Cách sửa giống bản live `quyet-chien-2-clean`
     đã làm trước đây theo lệnh "Không có viền vàng nha".)

## 4. Deploy

- Đẩy lên repo tạm `nongquocthien/quyet-chien-tam` (nhánh main) qua GitHub API
  (Contents API, 16 file đổi/thêm, không clone repo), Vercel tự deploy →
  https://quyet-chien-tam.vercel.app/
- **Sự cố deploy (10/12/2026, ~15:14–15:22 +07):** sau khi push xong 16 file
  (commit cuối `d7fe3a7d`, 15:17), Vercel KHÔNG tự tạo deployment mới dù repo đã
  nhận đủ commit — deployment mới nhất vẫn là bản cũ `5ee3f084` (15:09, bản
  2-clean: lưới 74%, mua 17×). Đã kích hoạt deploy tay qua Vercel API
  (`create_deployment`, target production, từ commit `d7fe3a7d`):
  deployment `dpl_9FAAfuq3J61PUNPfT71SGgEAdyXY`, trạng thái **READY**,
  alias `quyet-chien-tam.vercel.app`.
- **Kiểm chứng live (sau deploy tay):**
  - `GET /` → **200** (9.026 bytes).
  - `js/config.js` trên live = bản đã cân: `GOLD_FRAME_CHANCE: 0.22`,
    `BUY_FEATURE_COST_MULT: 75`, `FREE_MULTIPLIERS: [8, 16, 32, 64, 128, 256,
    512, 1024]`, `BASE_MULTIPLIERS` nhân đôi tới x1024, payouts `0.0488…`,
    `FREE_SPINS_EXTRA_PER_SCATTER: 2`. Tải file live về so byte-identical với
    local, chạy mô phỏng trên chính file live: RTP tổng **92,80%** (100.000
    ván, seed 12345 — khớp lần chạy local cùng seed).
  - `css/style.css` trên live: `.winning`/`gold-frame`/`wild-cell` đều
    `border: none`; khung `min(96vw, max(220px, calc((100dvh - 390px) * 0.87)))`.
  - Assets trên live đều **200**: `nhac-nen.mp3`, `spin.mp3`, `wild.png`,
    popups `02_THANG_LON` / `03_SIEU_THANG` / `04_NO_HU_SIEU_CAP`,
    `man-cho.jpg`, `man-tong-thang.jpg`, `12_Bang_SCatter.png`.
  - Chưa kiểm chứng chơi/quay thật trên trình duyệt (subagent không dùng được
    trình duyệt live): cần Thiện hoặc agent trình duyệt mở link, bấm quay vài
    ván, kiểm tra nhạc nền + popup thắng + khung không tràn trên iPhone thật.
