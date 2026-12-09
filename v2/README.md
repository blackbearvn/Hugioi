# Hư Giới v2

Monorepo cho nền tảng mới của Hư Giới. Bản cũ ở thư mục gốc vẫn chạy độc lập; thư mục này
được dựng song song để chuyển đổi từng bước, không làm gãy bản đang phát hành.

## Stack

- **Ngôn ngữ:** TypeScript strict, Node.js >= 24
- **Web:** React 19, Vite, React Router, TanStack Query, Zustand, Motion
- **API:** Fastify 5, Zod, Postgres
- **Dữ liệu:** Postgres (giữ Supabase), Drizzle sẽ thêm khi port schema
- **Engine:** package thuần, deterministic, dùng chung client + server
- **Nội dung:** schema Zod, validate trong CI, có version
- **Hạ tầng dự kiến:** Cloudflare Workers Static Assets cho web, Fly.io/Render cho API,
  Supabase cho Postgres/Auth, R2/CDN cho asset

## Bắt đầu

```bash
cd v2
npx pnpm@10.34.9 install
cp .env.example .env
set -a && . ./.env && set +a
pnpm dev
```

- Web: <http://127.0.0.1:5173>
- API: <http://127.0.0.1:8787/api/health>

Nếu máy đã có pnpm 10, dùng `pnpm` thay cho `npx pnpm@10.34.9`.

## Lệnh

| Lệnh | Công dụng |
| --- | --- |
| `pnpm dev` | Chạy web + API song song qua Turbo |
| `pnpm build` | Build toàn bộ workspace |
| `pnpm typecheck` | Kiểm tra TypeScript toàn bộ package |
| `pnpm test` | Chạy Vitest |
| `pnpm check` | Typecheck + test |
| `pnpm web:dev` | Chỉ chạy web |
| `pnpm api:dev` | Chỉ chạy API |

### Công cụ port dữ liệu

| Lệnh | Công dụng |
| --- | --- |
| `node tools/port-data.mjs` | Sinh lại `packages/content/src/data/*.ts` từ `data/` legacy |
| `node tools/legacy-golden.mjs` | Sinh lại golden parity từ engine legacy vào `packages/engine/test/golden/` |

## Cấu trúc

```text
v2/
  apps/
    web/        React + Vite, giao diện và định tuyến
    api/        Fastify, health check, cấu hình, kết nối Postgres
  packages/
    engine/     Luật game thuần, test được, không phụ thuộc DOM/mạng
    content/    Dữ liệu + schema nội dung, kiểm tra version/id/order
  tools/        Script port dữ liệu và sinh golden parity
```

## Trạng thái chuyển đổi

- [x] Phase 0: monorepo, web shell, API health, engine/content mầm
- [ ] Phase 1: chuyển `engine/` + `data/` cũ vào `packages/engine` + `packages/content`
  - [x] `data/balance.js` → `packages/content/src/data/balance.ts`
  - [x] `data/body.js` → `packages/content/src/data/body.ts`
  - [x] `data/roots.js` → `packages/content/src/data/roots.ts` + `roots.ts`
  - [x] quality helpers từ `data/schema.js` → `packages/content/src/quality.ts`
  - [x] `data/formulas.js` → `packages/engine/src/formulas.ts` (có parity test)
  - [x] test toàn vẹn dữ liệu tĩnh trong `packages/content/test/data.test.ts`
  - [ ] `data/character.js`, `catalog.js`, `schema.js` đầy đủ
  - [ ] `engine/state/player.js` + các `engine/rules/*`
- [ ] Phase 2: port PlayerService/repository sang Fastify, giữ schema DB và command protocol
- [ ] Phase 3: chuyển từng màn hình sang React, giữ feature flag để rollback
- [ ] Phase 4: cắt bản cũ, bật realtime/observability

## Parity với bản cũ

Mỗi module port sang `packages/engine` được khóa bằng bộ probe chung:

1. `packages/engine/test/probes.mjs` định nghĩa đầu vào cho từng hàm.
2. `node tools/legacy-golden.mjs` chạy probe trên engine legacy và ghi golden.
3. Test `formulas-parity.test.ts` chạy đúng bộ probe đó trên bản port và so khớp tuyệt đối.

Khi sửa công thức có chủ đích, chạy lại golden và xem diff trước khi commit.

## Nguyên tắc

- Client chỉ gửi **ý định**; server quyết định thời gian, RNG, phần thưởng và giao dịch.
- Engine không đọc DOM, không gọi mạng, không dùng timer hay random ẩn.
- Nội dung game nằm trong dữ liệu có schema, không hard-code trong UI.
- Không thêm dependency lớn nếu chưa có nhu cầu rõ ràng.
