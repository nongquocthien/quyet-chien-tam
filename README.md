# Quyết Chiến Tiền Thưởng (3600 Đường) - Full Mã Nguồn

Mã nguồn hoàn chỉnh game slot quay hũ **Quyết Chiến Tiền Thưởng** (HTML5 / CSS3 / Vanilla JavaScript), mô phỏng đầy đủ cơ chế **3600 Đường thắng**, **Khung Vàng hóa WILD**, **Sụp đổ nhân hệ số**, **Vòng Quay Miễn Phí (x3)** và **Tính Năng Mua**.

## Cấu trúc thư mục

```text
quyet_chien_source/
├── index.html          # Giao diện chính của game (tỷ lệ 9:16 chuẩn mobile & desktop)
├── README.md           # Tài liệu hướng dẫn
├── css/
│   └── style.css       # Giao diện, hiệu ứng quay, sụp đổ, khung vàng & popup
├── js/
│   ├── config.js       # Cấu hình 3600 đường, bảng trả thưởng, mức cược, hệ số nhân
│   ├── audio.js        # Âm thanh hiệu ứng Web Audio API (không cần file ngoài)
│   ├── engine.js       # Thuật toán tính thưởng Ways-to-Win, Gold Frame -> WILD, Cascade
│   └── main.js         # Điều khiển UI, Turbo, Auto, Mua Tính Năng, Free Spins
└── assets/
    ├── symbols/        # 9 biểu tượng tách nền (J, Q, K, A, SCATTER, Mũ, Rượu, Súng, Cao bồi)
    └── ui/             # Khung bảng quay, thanh nhân, nút Mua, nền sa mạc
```

## Cách chạy game

1. Giải nén toàn bộ thư mục.
2. Mở trực tiếp file `index.html` bằng trình duyệt bất kỳ (Chrome, Edge, Safari, Firefox), hoặc chạy local server:
   ```bash
   python3 -m http.server 8080
   ```
   rồi truy cập `http://localhost:8080`.

## Logic game đã tích hợp

- **Cấu trúc guồng 3-4-5-5-4-3**: Tổng cộng $3 \times 4 \times 5 \times 5 \times 4 \times 3 = 3600$ đường thắng từ trái sang phải.
- **Khung Vàng hóa WILD**: Các biểu tượng trên cột 3 và cột 4 có tỷ lệ xuất hiện khung vàng. Khi tham gia tổ hợp thắng, chúng sẽ biến thành `WILD` cho lượt sụp đổ tiếp theo thay vì biến mất.
- **Sụp đổ nhân hệ số (Cascade Multiplier)**: Mỗi lần thắng liên tiếp trong một lượt quay sẽ tăng hệ số (`x1 -> x2 -> x3 -> x4 -> x5 -> x6`, tối đa `x6`).
- **Vòng Quay Miễn Phí (Free Spins)**: Quay trúng từ 3 `SCATTER` trở lên nhận 10 lượt miễn phí (+1 lượt mỗi `SCATTER` thêm), khởi đầu ngay ở mức nhân **x3**, tối đa **x10**.
- **Tính Năng Mua**: Cho phép mua thẳng Vòng Quay Miễn Phí với giá `17x` mức cược hiện tại.
- **RTP đã cân (10/12/2026)**: mô phỏng Node 200.000 ván x2 lần cho RTP toàn game **~94,7%** (ván thường ~47%, vòng miễn phí ~47%), tỉ lệ kích hoạt FS ~3,2%, mua tính năng RTP ~93%.
