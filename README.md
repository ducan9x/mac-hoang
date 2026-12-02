# Mặc Hoang

Bản chơi thử tu tiên trên bản đồ thủy mặc.

## Mốc 1

Luồng chơi:

1. Nhập hạt giống và **Tạo thế giới**
2. Mở bản đồ thủy mặc (preset `macHoang`)
3. **Vào cổng Thanh Khê Trấn** → bản đồ con
4. Đi tới **Dược Đường**
5. **Lưu ván**, tải lại, xác nhận đúng thế giới / bản đồ con / vị trí / thời gian

Quy tắc thời gian: xem bản đồ miễn phí; chỉ di chuyển mới tốn giờ khắc.

## Bộ sinh bản đồ (Fantasy Map Generator)

Worldgen gọi pipeline của repo [ducan9x/Fantasy-Map-Generator](https://github.com/ducan9x/Fantasy-Map-Generator).

- **Commit đã dùng:** `300e794f3ace0dcbac891407d7bad3bcb5cdd375`
- **Ghi chú commit:** *Add macHoang style preset and related configurations*
- File pin: `vendor/fmg-commit.txt`

Mặc định server tìm FMG tại `../Fantasy-Map-Generator` (cùng workspace) hoặc `vendor/Fantasy-Map-Generator`. Có thể ghi đè bằng biến `FMG_ROOT`.

```bash
# Nếu chưa có bản FMG local:
git clone https://github.com/ducan9x/Fantasy-Map-Generator.git vendor/Fantasy-Map-Generator
cd vendor/Fantasy-Map-Generator
git checkout 300e794f3ace0dcbac891407d7bad3bcb5cdd375
npm ci
```

## Công nghệ

- Frontend: Vue 3 + TypeScript (Vite)
- Backend: Fastify + TypeScript
- Lưu ván: SQLite (`data/mac-hoang.sqlite`)

## Chạy local

```bash
npm install
npm run build -w @mac-hoang/shared
npm run dev
```

- Web: http://127.0.0.1:5174
- API: http://127.0.0.1:8787

## Kiểm thử

```bash
npm run test -w @mac-hoang/shared
npm run test -w @mac-hoang/server
npm run test -w @mac-hoang/web
```
