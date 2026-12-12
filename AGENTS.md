# AGENTS.md — Bản đồ dự án Hư Giới cho AI / developer

> Mục đích: đọc file này **trước khi làm bất kỳ việc gì** để biết tìm đúng file, sửa đúng
> lớp (client / engine / server / data / asset), và không sửa nhầm file sinh tự động.
> Ảnh chụp cây thư mục tại thời điểm viết: 2026-12-11. Khi thêm/xóa/đổi tên file có ý nghĩa,
> cập nhật mục tương ứng trong file này.
>
> Dự án: **Hư Giới** — game idle tu tiên chạy trình duyệt (Vite + Preact, không framework UI
> chính), tài khoản/online qua Supabase (Auth + Postgres + Edge Function `api`), triển khai
> frontend tĩnh từ `dist/` lên Cloudflare Worker (`wrangler.jsonc`). Chi tiết vận hành xem
> `README.md`; hệ thống thiết kế giao diện xem `DESIGN.md` (đọc trước khi đụng CSS/UI).

---

## 1. Tổng quan 30 giây

- **Server-authoritative:** trình duyệt chỉ gửi *ý định + ID* (`engine/protocol/commands.js`).
  Đồng hồ, RNG, giá, phần thưởng, thời gian bế quan do server quyết định
  (`server/services/player-service.js`). UI mới **không** tự tính tiền/thưởng/state —
  cùng lắm chỉ xem trước (preview) để hiển thị.
- **Engine dùng chung 3 môi trường:** cùng một `data/` + `engine/` chạy trên trình duyệt
  (global `HU_GAME`), Node (tests, CI server, `tools/`) và Deno Edge Function
  (bundle bởi `tools/build-edge.cjs` → `supabase/functions/api/game.bundle.mjs`).
  Muốn luật chạy mọi nơi thì sửa ở `engine/rules/*`, không sửa riêng cho client.
- **Online-only:** bản lưu nhân vật không ghi `localStorage`
  (`client/persistence/remote-store.js` chỉ là facade cũ nối sang phiên online;
  `client/session/remote-session.js` giữ snapshot **chỉ đọc**). Ngoại lệ duy nhất là tùy
  chọn thiết bị (âm thanh/thông báo) trong `client/platform/sfx.js`.
- **Chưa chuyển hết sang ES module:** phần lớn client vẫn là "classic script" gắn global
  `HU_*` lên `window`, nạp theo thứ tự cố định. Chỉ một ít file mới (UI screens dùng
  Preact `.jsx`, layout/auto-battle/novice-tour thuần hàm, config/startup TS) là module thật.
  **Thứ tự import trong `client/*-entry.js` là thứ tự nạp cũ — giữ nguyên khi thêm file.**

### Luồng khởi động (đừng phá thứ tự này)

```
index.html  (CSS theo thứ tự <link>, body chứa sẵn khung auth/loading/game,
             script module duy nhất: /client/startup.ts)
  └─ client/startup.ts
       ├─ nạp ngay: client/landing-entry.js        ← màn đăng nhập, KHÔNG cần engine
       │     platform/content-guard, platform/loader, platform/background-video,
       │     route.js, auth/supabase, auth/captcha, ui/auth-typewriter, auth/auth
       └─ sau khi xác thực xong mới gọi prepareGame():
             1. classic scripts theo client/classic-scripts.json (hiện chỉ packs.js)
             2. client/engine-entry.js   ← data/* rồi engine/state + engine/rules + game.js
             3. client/session-entry.js  ← chat-session, remote-session, remote-store, assets
             4. client/ui-entry.js       ← toàn bộ client/ui/*, cuối cùng là main.js (gọi UI.boot)
```

Định tuyến hiển thị `/login → loading → menu → create → game` nằm ở `client/route.js`
(chỉ đổi đường dẫn/title/`data-page`; quyền vào trang vẫn do server + phiên đăng nhập quyết định).

### Lệnh thường dùng (Node ≥ 24)

| Lệnh | Việc |
| --- | --- |
| `npm run dev` | Vite dev tại `127.0.0.1` (cần `.env.local` từ `.env.example` cho tính năng online) |
| `npm run check` | `tools/check-data.mjs --strict` + test sources/assets + `npm run typecheck` |
| `npm test` | Toàn bộ `tests/*.test.cjs` (Node test runner) |
| `npm run typecheck` | `tsc` cho `client/**/*.ts` + `tsconfig.engine.json` cho `engine/**` |
| `npm run build` | Vite build → `dist/`, kiểm tra CSS bundle, đóng gói media (`tools/pack-media.cjs`) |
| `npm run build:edge` | Bundle engine/data/server dùng chung thành ESM cho Supabase Edge (Deno) |
| `npm run check:schema` | Báo cáo độ hoàn thiện dữ liệu theo schema (`tools/item-schemas.mjs`) |
| `npm run balance` | Mô phỏng cân bằng lộ trình (`tools/simulate-balance.mjs`) |
| `npm run edge:budget` | Mô phỏng ngân sách lời gọi Edge API free-tier |
| `npm run test:postgres` | Tests Postgres (`HU_TEST_POSTGRES_URL` trỏ DB dùng một lần ở localhost) |
| `python3 tools/local-play.py` | Chơi/chụp ảnh local không cần Supabase thật (CI server in-memory + mock auth) |

Bí mật/chỉ dẫn local: frontend **chỉ** dùng khóa publishable/anon (`VITE_SUPABASE_*`,
`VITE_HCAPTCHA_SITEKEY`). Khóa `sb_secret_*`/service-role chỉ nằm ở server/Edge env,
tuyệt đối không vào trình duyệt, Git hay log (xem `server/auth/account-admin.js`, `vite.config.mjs`).

---

## 2. Cây thư mục (rút gọn, đã bỏ `node_modules/`, `dist/`, `.git/`, `.wrangler/`)

Số file trong ngoặc là số file thật dưới thư mục đó tại thời điểm viết (hơn 1900 file
không tính các thư mục bị bỏ qua trên; riêng `media/` chiếm phần lớn là asset nhị phân).

```
.
├── index.html                  # SPA shell: khung DOM sẵn (loading/auth/game/modal) + toàn bộ <link> CSS
├── vite.config.mjs             # build Vite, CSP theo env, copy media, pack media khi build
├── wrangler.jsonc              # Cloudflare Worker chỉ phục vụ dist/ (SPA fallback)
├── _headers                    # CSP + cache headers cho bản dist (do build thay %HU_SUPABASE_CSP%)
├── package.json                # scripts + deps (vite, preact, typescript, esbuild)
├── tsconfig.json               # kiểu cho client/**/*.ts
├── tsconfig.engine.json        # checkJs cho engine/**/*.js (strict:false)
├── opencode.jsonc              # cấu hình OpenCode (watcher ignore, quyền shell nguy hiểm)
├── .env.example                # mẫu biến môi trường công khai cho frontend
├── robots.txt / README.md / DESIGN.md / AGENTS.md (file này)
├── client/        (100 file)   # trình duyệt: auth, session, platform, toàn bộ UI
│   ├── ui/        (58 file)    # lõi UI classic-script + screens/
│   │   └── screens/ (13 file)  # một màn hình = một file render
│   ├── assets/ auth/ config/ legal/ persistence/ platform/ session/
│   └── startup.ts + *-entry.js # điểm vào theo pha nạp (xem §1)
├── css/           (44 file)    # stylesheet nạp theo thứ tự trong index.html — thứ tự là luật
├── data/          (29 file)    # dữ liệu game thuần (không giữ trạng thái người chơi)
├── engine/        (22 file)    # luật chơi dùng chung browser/Node/Deno
│   ├── rules/     (16 file)    # một miền luật = một file, cài method vào Game.prototype
│   ├── state/     (2 file)     # schema trạng thái người chơi + item-system
│   └── protocol/commands.js    # hợp đồng lệnh v4: client chỉ gửi intent + ID
├── server/        (19 file)    # backend Node dùng chung: auth, services, repositories (Postgres)
├── supabase/      (48 file)    # Edge Function api (Deno/TS) + migrations + SQL phụ
├── media/         (1462 file)  # asset RUNTIME (WebP lossless, mp4, gif, svg) — không sửa tay từng ô atlas
│   └── assets/    (1457 file)  # backgrounds/ characters/ effects/ enemies/ items/ maps/ story/ ui/
├── asset-sources/ (58 file)    # ảnh/bảng NGUỒN + tư liệu thiết kế — KHÔNG tải như runtime, sửa ở đây trước khi import
├── docs/          (2 file)    # tài liệu thiết kế màn giao chiến và rà soát chữ UI (không phải runtime)
├── tests/         (144 file)   # test Node (*.test.cjs) + 2 test Python + helpers/
└── tools/         (43 file)    # kiểm tra dữ liệu, sinh dữ liệu, import/convert asset, smoke/QA trình duyệt
```

Thư mục bị `.gitignore` / không commit (đừng tìm việc ở đây): `node_modules/`, `dist/`,
`.git/`, `.wrangler/`, `.aws/`, `.agents/`, `.opencode/`, `supabase/.temp/`,
`supabase/functions/api/node_modules/`, `supabase/functions/api/game.bundle.mjs`
(sinh bởi `npm run build:edge`), `tools/__pycache__/`, các thư mục proof của Playwright ở root.

---

## 3. Mô tả từng file

### 3.0 File ở root

| File | Nội dung |
| --- | --- |
| `index.html` | Khung DOM duy nhất của SPA: màn loading (logo + thanh tiến độ), cổng đăng nhập (form email/mật khẩu + hCaptcha), khung game/tạo nhân vật/độ kiếp, modal + toast + item-tip dùng chung. Toàn bộ CSS được `<link>` theo thứ tự có chủ đích (file nạp sau ghi đè file trước — đặc biệt `ui-kit.css`, `tienhiep.css`, `redesign.css`, `auth-showcase.css`). Script duy nhất ở cuối body: module `/client/startup.ts`. Chứa CSP với slot `%HU_SUPABASE_CSP%` do Vite thay lúc build. |
| `vite.config.mjs` | Build Vite: validate env Supabase (chỉ chấp nhận `https://<ref>.supabase.co` + khóa publishable/anon, cấm `sb_secret_`), plugin `hu-classic-frontend` (phục vụ `virtual:hu-classic-scripts`, thay CSP, strip comment HTML ở production), lúc `writeBundle` copy `media/` theo allowlist của `tools/ci-server/static.js`, minify CSS pháp lý + classic scripts, ghi `version.json`, gọi `tools/pack-media.cjs` đóng gói ảnh vào `dist/`. |
| `wrangler.jsonc` | Cloudflare Worker "hugioi": chỉ là static assets từ `./dist` với SPA fallback; lệnh build của Workers Builds là `npm ci --include=dev && npm run build:min`. Worker **không** chứa logic gameplay. |
| `_headers` | Header cho `dist/`: CSP (đồng bộ với `index.html`, có slot Supabase), `nosniff`, `DENY` framing, `no-referrer`, permissions-policy tắt camera/mic/geo/pay..., cache: HTML/CSS/JS `no-cache`, `/media/*` 1 ngày, `/assets/*` immutable 1 năm. File gốc ở root; bản trong `dist/` do Vite ghi đè slot CSP. |
| `package.json` | `name: hu-gioi`, Node ≥24, toàn bộ npm scripts (xem bảng §1), deps runtime `preact` (chỉ cho vài màn `.jsx`), `esbuild`, `typescript`, `vite`; devDeps `pg`, `@electric-sql/pglite` (test Postgres local), `postcss`. |
| `package-lock.json` | Khóa phiên bản npm — không sửa tay. |
| `tsconfig.json` | Kiểu cho `client/**/*.ts` (strict, ES2022, DOM). |
| `tsconfig.engine.json` | Mở rộng base, `allowJs+checkJs`, `strict:false`, chỉ gồm `engine/**/*.js` + `engine/host.d.ts` — đây là typecheck JSDoc cho engine thuần JS. |
| `opencode.jsonc` | Cấu hình OpenCode của repo: bỏ qua `node_modules/dist/.git/.wrangler/coverage/asset-sources/media` khi watch, giới hạn output tool, hỏi xác nhận trước `git push`, `git reset --hard`, `rm`, `sudo`. |
| `.env.example` | Mẫu env công khai: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_HCAPTCHA_SITEKEY` (để trống nếu không bật hCaptcha). File `.env*` thật bị gitignore. |
| `.gitignore` | Bỏ qua dotenv/khóa, artifact đóng gói, DB local, `dist/`, `supabase/.temp/`, `game.bundle.mjs`, proof thư mục Playwright, `.aws/`, `.wrangler/`, thư mục tool AI cục bộ (`.opencode/.agents/.codex`), nhưng **giữ** một phần `.impeccable/` (config/design/surfaces). |
| `robots.txt` | `Allow: /` cho mọi bot. |
| `README.md` | Giới thiệu game + hướng dẫn cài đặt/chạy/lệnh phát triển + quy tắc asset WebP/atlas. Đọc khi cần tổng quan người dùng; file này (AGENTS) là bản đồ cho AI/dev. |
| `DESIGN.md` | Design system "Dạ Nguyệt Tiên Các": token màu/font/spacing/component, luật layout theo `client/ui/layout.js`, luật "Ornate frames, quiet content, clear actions", ánh xạ phẩm chất ô đồ, quy tắc chat/switch/button. **Bắt buộc đọc trước khi sửa CSS/UI.** |
| `AGENTS.md` | File này. |

### 3.1 `client/` — trình duyệt

#### Điểm vào & vòng đời (`client/*.js|ts`, gốc của `client/`)

| File | Vai trò |
| --- | --- |
| `startup.ts` | Entry duy nhất của `index.html`. Đặt `HU_API_BASE` (Supabase Edge hoặc `/api/v1` khi `MODE=ci`) + `HU_AUTH_MODE='direct'`, nạp `landing-entry` ngay, trao `prepareGame()` cho auth. `prepareGame` nạp tuần tự: classic scripts → `engine-entry` → `session-entry` → `ui-entry`, rồi kiểm tra `HU_GAME.READY && HU_UI.booted`. |
| `landing-entry.js` | Pha đăng nhập (nạp ngay, không chờ engine): `content-guard`, `loader`, `background-video`, `route`, `auth/supabase`, `auth/captcha`, `ui/auth-typewriter`, `auth/auth`. |
| `engine-entry.js` | Pha engine: import toàn bộ `data/*` cần thiết theo thứ tự phụ thuộc, rồi `engine/state/player`, các `engine/rules/*`, cuối là `engine/game.js`. Mỗi module vẫn gán global `HU_*`. Thêm data/engine file mới phải thêm vào đây đúng vị trí phụ thuộc. |
| `session-entry.js` | Pha phiên chơi: `session/chat-session`, `session/remote-session`, `persistence/remote-store`, `assets/assets`, `assets/custom-media`. |
| `ui-entry.js` | Pha giao diện: import toàn bộ `client/ui/*` + `client/ui/screens/*` theo thứ tự classic cũ, `main.js` **cuối cùng** vì nó gọi `UI.boot()` ngay khi chạy. Thêm file UI mới phải chèn đúng chỗ trong thứ tự này. |
| `main.js` | Điểm vào UI: nếu engine chưa sẵn sàng (`HU_GAME.READY`) thì chỉ cho xem lựa chọn tạo nhân vật qua `preview.js`, không mở phiên chơi; ngược lại gọi boot. |
| `route.js` | Điều hướng hiển thị: đổi pathname `/login|/create|/game`, `document.title`, `data-page`. Không quyết định quyền truy cập. |
| `update-check.js` | Đọc `/version.json` (mỗi build một mã), kiểm tra định kỳ + khi quay lại tab; lệch mã thì hiện thanh "có bản mới — tải lại". |
| `classic-scripts.json` | Danh sách script classic nạp trước engine. Hiện chỉ có `client/assets/packs.js` (ở dev mảng rỗng runtime; bản release bị `tools/pack-media.cjs` ghi đè trong `dist/`). |
| `browser-globals.d.ts` / `*-entry.d.ts` (4 file) | Khai báo kiểu cho `virtual:hu-classic-scripts` và các global `HU_*` trên `Window`, tiếng Anh/TS thuần để `tsc` không lỗi side-effect import. `engine-entry.d.ts`, `landing-entry.d.ts`, `session-entry.d.ts`, `ui-entry.d.ts` chỉ là `export {}` giữ chỗ. |
| `config/public.ts` | Kiểu + khai báo global `HU_PUBLIC_CONFIG { supabaseUrl, supabasePublishableKey, hcaptchaSitekey }` — cấu hình công khai được Vite tiêm vào trang, không chứa bí mật. |

#### `client/auth/`

| File | Vai trò |
| --- | --- |
| `auth.js` | Luồng đăng nhập/đăng ký/đổi mật khẩu phía trình duyệt; online-only: không cho vào game khi backend hoặc policy-consent chưa xác minh. Nhận `prepareGame` từ `startup.ts` rồi mới mở game. |
| `supabase.js` | Adapter Supabase Auth/PostgREST cho trình duyệt. Chỉ dùng khóa publishable; access token theo phiên, tùy chọn "30 ngày" chỉ lưu refresh token. |
| `captcha.js` | hCaptcha cho form đăng nhập/đăng ký: sitekey lấy từ `HU_PUBLIC_CONFIG`; secret chỉ nằm trong cấu hình Supabase Auth. Sitekey rỗng/không hợp lệ ⇒ tắt và không tải script bên thứ ba. |
| `package.json` | `{"type":"module"}` — đánh dấu thư mục ESM cục bộ. |

#### `client/session/` + `client/persistence/`

| File | Vai trò |
| --- | --- |
| `session/remote-session.js` | `RemoteSession v1`: gọi API gameplay (`/api/v1` trên Node hoặc Supabase Edge), giữ snapshot trạng thái **chỉ đọc** để hiển thị. Mọi thay đổi kinh tế/thời gian/RNG do server quyết định. |
| `session/chat-session.js` | Truyền Âm online: HTTPS + Bearer JWT, polling keyset qua Edge API (poll 10s khi chat mở + tab hiển thị). Không dùng SSE thiếu Authorization, không tin tên/thời gian client gửi. |
| `persistence/remote-store.js` | `OnlineStore`: facade tương thích cổng lệnh cũ cho UI, chuyển mọi thao tác thành lệnh gửi server. **Không** ghi bản lưu nhân vật vào localStorage. |
| `session/package.json`, `persistence/package.json` | Đánh dấu ESM cục bộ như trên. |

#### `client/platform/` — nền tảng trình duyệt, không chứa luật game

| File | Vai trò |
| --- | --- |
| `loader.js` | Màn loading tài nguyên: tiến độ đo theo xử lý thực, chạy song song với tải; hoàn thành khi ảnh + engine sẵn sàng. Hỗ trợ cả `file://`. |
| `content-guard.js` | Hạn chế sao chép qua giao diện (chặn chọn/copy một phần) + khóa `securityLock` trong `index.html`. Đây là lớp UX, không phải bảo mật thật (quyền vẫn thuộc trình duyệt của người dùng). |
| `devtools-signal.js` | Tín hiệu phát hiện DevTools mở; là hàm thuần được test riêng (`tests/devtools-signal.test.cjs`), có danh sách host được miễn (localhost/CI). Tín hiệu này có thể bị vượt — không dùng làm bằng chứng gian lận. |
| `background-video.js` | Poster hiện ngay; video nền tự phát khi màn đăng nhập/menu đang mở (`login.mp4`, `main_menu.mp4`). |
| `media-policy.js` | Chính sách trì hoãn media: poster trước, ưu tiên tài nguyên chơi trên màn nhỏ/kết nối tiết kiệm dữ liệu (`deferEntryMedia`). |
| `audio.js` | Nhạc nền: phát tuần tự các bản trong `media/audio/`, chỉ bắt đầu sau tương tác đầu (trình duyệt chặn autoplay). |
| `sfx.js` | Tiếng giao diện tổng hợp bằng WebAudio (không cần file) + tùy chọn thiết bị lưu `localStorage` (âm lượng, tắt tiếng...). |
| `package.json` | Đánh dấu ESM cục bộ. |

#### `client/assets/` — ánh xạ asset runtime

| File | Vai trò |
| --- | --- |
| `assets.js` | Từ điển đường dẫn ảnh theo nhóm chức năng trong `media/assets/` (gán `HU_ASSETS`). Quy ước: tên chữ thường snake_case, frame chỉ đánh số `1,2,...`; atlas vật phẩm giữ nguyên thứ tự ô theo ID. Đây là nơi khai báo asset mới cho UI. |
| `custom-media.js` | Cây asset cho nghề phụ (lò đan/phù...) và Kinh Mạch Đồ, dùng chung `media/assets/` theo chức năng. |
| `asset-index.js` / `item-index.js` | Index sinh sẵn (`HU_ASSET_INDEX`, `HU_ITEM_INDEX`): vị trí ô atlas cho nhân vật/item. **Không sửa tay** — sinh lại bằng pipeline import asset (xem `tools/import-*.py`); header từng file ghi rõ nguồn sinh. |
| `skill-atlas.js` | Tọa độ atlas 125 icon kỹ năng (512×256, ô 32×32, 16×8). Sinh bởi `tools/import-tu-tien-art.py` — ghi rõ "không sửa tọa độ bằng tay". |
| `skill-art.js` | Chọn tranh kỹ năng theo hiệu quả thật của công pháp. Cảnh báo quan trọng: `skill_names_100.txt` chỉ là danh sách ý tưởng, **không** dùng thứ tự tên đó để suy nguyên tố/chiêu. |
| `packs.js` | Cấu hình gói tài nguyên mã hóa cho bản release. Ở dev để rỗng (ảnh đọc file rời); `tools/pack-media.cjs` ghi đè file này trong `dist/` và xóa file rời tương ứng. |
| `package.json` | Đánh dấu ESM cục bộ. |

#### `client/legal/`

| File | Vai trò |
| --- | --- |
| `privacy.html`, `release.html` | Trang chính sách/quy định công khai, được Vite copy (strip comment) vào `dist/` và dùng kèm `css/legal.css`. Nội dung pháp lý — sửa chữ phải đúng thủ tục của chủ dự án, không sửa tùy tiện. |

#### `client/ui/` — lõi giao diện (classic script, gán `HU_UI` / các global `UI.*`)

Đa số file theo mẫu: `import UI from './core.js'` rồi cài hàm vào `UI.<ns>` hoặc
`root.HU_UI`. `core.js`, `labels.js`, `layout.js` là nền; `shell.js` là bộ điều phối;
`boot.js` + `main.js` mở màn.

| File | Vai trò |
| --- | --- |
| `core.js` | Lõi UI: kit dựng HTML (`UI.kit`: esc, money, btn, lọc...), cầu nối tới phiên chơi (lệnh). `HU_UI` được tạo ở đây. Mọi file UI khác import từ đây. |
| `labels.js` | **Nguồn duy nhất** cho màu + hiệu ứng nhãn/tên (độ hiếm, linh căn, cảnh giới chat, danh phận...). Thêm loại nhãn mới vào `DOMAINS` ở đây, không hard-code màu ở màn hình. |
| `layout.js` | Chọn khung theo tỉ lệ cửa sổ (`pickLayout`: portrait <0.85, wide ≥900px & ≥1.15 hoặc ≥700px & cao ≤520px & ≥1.5, còn lại landscape). Hàm thuần, shell và tests dùng chung. Đọc `DESIGN.md` mục Layout trước khi sửa breakpoint. |
| `shell.js` | Khung ứng dụng/điều phối trung tâm: định tuyến trang (`go/refresh`), thực thi hành động UI (`run`), vòng lặp 1 giây (đồng hồ phiên) và vòng lặp hình ảnh. |
| `input-events.js` | Toàn bộ listener đầu vào (click phím, resize, scroll...). Nạp **sau** `shell.js` vì cần `UI.go/refresh/run/safe`. |
| `chrome.js` | Thanh trạng thái trên cùng + sân khấu nhân vật: cập nhật HUD, đếm ngược, hoạt họa khung hình. Tách từ shell cũ. |
| `menu.js` | Menu dọc/ngang, nút "Thêm", dropdown chuyển trang + tab phụ. |
| `menu-extras.js` | Menu chính: lời triết lý hiện từng chữ (kiểu màn mở đầu) + thiết lập âm thanh/thông báo của thiết bị. |
| `windows.js` | Cửa sổ nổi: danh sách trang/cửa sổ, mở-đóng-thu nhỏ, kéo, đổi kích thước, nhớ vị trí. `WINDOW_ORDER` không còn `idle` (trang chủ không có nút menu). |
| `log-panel.js` | Khung nhật ký thông báo: nổi/gắn, thu gọn, hàng đợi dòng chữ. Nạp trước shell. |
| `toast-modal.js` | Toast + modal dùng chung (`UI.toast/modal/closeModal`). |
| `item-tip.js` | Tooltip vật phẩm khi hover/focus ô đồ (`UI.itemTip`). |
| `environment.js` | Bốn mùa/day-night của cảnh: đồng hồ lấy từ tiến trình phiên chơi, mùa chỉ là lớp trình bày client. Khi không bế quan nền sân khấu là ảnh tĩnh `home.webp`; vào bế quan/tham ngộ mới chuyển ảnh mùa theo giới. |
| `scene-fx.js` | Hiệu ứng cảnh nền: reduced-motion, lá rơi/mùa, áp dụng thiết lập hiển thị (`UI.applySettings`...). |
| `tien-khi.js` | Lớp "tiên khí" trang trí: chỉ quan sát DOM có sẵn, không gọi engine, không đổi state. |
| `auth-typewriter.js` | Hiệu ứng gõ chữ cho tiêu đề/phụ đề cổng đăng nhập; chữ đầy đủ luôn có trong DOM (screen-reader/test đọc được nguyên văn), tôn trọng reduced-motion. |
| `onboarding.js` + `novice-tour.js` | Lời mở đầu (dùng `data/origin-story.js`) và tour tân thủ: `novice-tour` là hàm thuần liệt kê điểm dừng giới thiệu UI — tour **không** tự nhận thưởng/tiêu đồ/khởi hành. |
| `create-slides.js` | Điều hướng 3 bước tạo nhân vật (Khởi nguyên → Đạo thân → Đạo lộ/Thiên phú) trên desktop lẫn mobile; giá trị + xử lý vẫn do `boot.js`. Trang trọng `inert`/xác thực tên. |
| `boot.js` | Khởi động phiên: màn tạo nhân vật, nạp bản lưu (qua phiên online), hộp thoại bế quan, sự kiện vòng đời trang. |
| `preview.js` | Xem trước giao diện chính khi engine chưa sẵn sàng: không tạo phiên, không đọc bản lưu. |
| `player-pack.js` | Hoạt ảnh Pháp tu + ảnh Thể tu theo đạo lộ của người chơi (bọc action du hành/ra đòn/tọa hoá/trọng sinh từ `boot.js`). |
| `idle-hud.js` | Lớp idle: thanh tài nguyên có số chạy, thanh tu vi, nút đột phá đại cảnh giới, hiệu ứng AFK, chấm thông báo trên tab. Khi đang bế quan/tham ngộ: bật class `retreat-scene` (ẩn 2 cụm góc trên), hiện thanh tu vi trên đầu nhân vật (#retreatBar trong #heroActor) và nút Xuất quan (#retreatExit, data-act=retreatStop); nhân vật/Linh Hồ chỉ hiện trong cảnh bế quan hoặc chiến đấu. |
| `companion.js` + `companion-brain.js` | Linh Hồ ("Bổn hệ thống"): `companion.js` render + nhiệm vụ lưu trên thiết bị; `companion-brain.js` là bộ não thuần luật (không gọi mạng/AI) xếp hạng gợi ý theo tình huống thật (sinh lực, thọ nguyên, đột phá, linh điền, lò, tông môn). |
| `path-cultivation-panel.js` | Panel bồi dưỡng riêng theo đạo lộ (kinh mạch/thể phách/pháp tu...), dữ liệu từ `data/path-cultivation.js`. |
| `manual-skills.js` | Hiển thị công pháp/bí tịch và 1–5 chiêu theo phẩm (Hạ→Tuyệt), icon sách cho ảnh đại diện công pháp. |
| `beast-panel.js` | Panel Linh khế: dùng chung trạng thái với engine, không tự tính giá/phát thưởng. |
| `sect-trial.js` | Thử tuyển tông môn: gửi hành động, kết quả do server quyết định. |
| `sect-work-panel.js` | Công trình tông môn + danh tiếng chung; vật tư chỉ tiêu sau khi người chơi xác nhận. |
| `social-panels.js` | Panel xã hội người chơi dùng chung (bạn bè/đạo lữ/xếp hạng...) — mọi lệnh ghi qua `RemoteSession`. |
| `auto-battle.js` | Chính sách tự động giao chiến: hàm thuần chọn hành động mỗi lượt (`choose(ctx)`), không đọc DOM/global; mỗi lượt vẫn là một lệnh gửi server. |
| `bout-script.js` | Dựng chuỗi lượt đấu từ kết quả PvP/tỷ thí (server chỉ quyết thắng thua, client diễn lại thành trận). |
| `battle-stage.js` | Sân khấu giao chiến theo lượt dùng chung: Lịch luyện, Bí cảnh, Sinh Tử Đài, tỷ thí (`UI.stage.arenaHtml`). |
| `battle-page.js` | Trang giao chiến toàn màn hình cho Lịch luyện/Bí cảnh đánh tay; không giữ state trận, nội dung lấy từ UI state dùng chung sân khấu. |
| `craft-page.js` | Đan phòng toàn màn hình: 3 bước (xếp linh thảo quanh lò → minigame canh lửa → hoạt cảnh luyện + đếm ngược). Luật luyện do engine/server. |
| `forge-page.js` | Lò rèn + Phù án toàn màn hình (luyện pháp bảo, vẽ phù): chọn món → hoạt cảnh ngắn → nhận thành phẩm; lệnh `forge` do server quyết định. |
| `tribulation-page.js` | Độ kiếp đài toàn màn hình, tách khỏi shell; chỉ đại cảnh giới mới vào nghi lễ. |
| `lightning.js` | Tia sét độ kiếp vẽ bằng canvas (đường gấp khúc chia đôi điểm giữa, nhánh rẽ, quầng sáng, chớp mây). |
| `vfx.js` | Bộ phát hiệu ứng khung hình: chuỗi PNG/WebP từ `HU_ASSETS` giữ nhịp frame gốc (slash/hit/bolt/break/heal/qi...). |
| `spell-vfx.js` | Thần thông dựng hoàn toàn bằng CSS/SVG/Web Animations (kiếm, hỏa, lôi, băng, hộ thể, hồi phục) — không dùng ảnh. |
| `world-map.js` + `world-map-camera.js` + `world-atlas-data.js` | Sơn Hà Đồ: một mặt địa lý 1200×800 với 3 lớp thông tin. Camera là hệ tọa độ thuần dùng chung mọi kích thước; `world-atlas-data` chứa tọa độ địa danh/tỉnh châu (chỉ để duyệt, không phải điểm đến/state mới). Di chuyển thật vẫn dùng zone + lệnh `travel`. |
| `package.json` | Đánh dấu ESM cục bộ. |

#### `client/ui/screens/` — mỗi màn hình một file render (được `ui-entry.js` nạp theo thứ tự)

| File | Màn hình |
| --- | --- |
| `idle.js` | Trang chủ (sân khấu mặc định: nền `home.webp` tĩnh, chỉ 2 cụm UI góc trên; không còn panel Tu luyện) + màn Bế quan/Nhập định (chọn Tu Luyện/Tham ngộ + thời lượng; bấm bắt đầu mới hiện cảnh bế quan). |
| `character.js` | Nhân vật/Đạo thân (trang bị, chỉ số, linh thú, công pháp...). |
| `world.js` | Thế giới: bản đồ Sơn Hà Đồ, Tàng Bảo Các tại marker chợ, Đấu giá (không cần marker). |
| `adventures.js` | Bảng mở rộng dùng chung cho cửa sổ Thế giới/Nhân vật (bí cảnh/kỳ ngộ...). |
| `combat.js` | Lịch luyện: chọn nơi, nhật ký, đếm ngược 10 phút. |
| `craft.js` | Nghề phụ (luyện đan/rèn/phù/linh điền dạng trang thường; bản toàn màn hình ở `craft-page.js`/`forge-page.js`). |
| `tribulation.js` | Thiên kiếp: phần chuẩn bị render vào trang Độ kiếp đài `#tribulationFx`. |
| `more.js` | Giao du người chơi: bạn bè, đạo lữ, Sinh Tử Đài (PvP), bảng xếp hạng — qua API đã xác thực. |
| `chat.js` | Truyền Âm vạn giới: chỉ render văn bản thuần (chống XSS), Bearer JWT nằm ở `ChatSession`. |
| `meta.js` + `meta-view.jsx` | Thiên mệnh + thành tựu. `meta.js` là vỏ classic-script, `meta-view.jsx` là component Preact dựng 2 tab (giữ nguyên class/`data-act` để CSS + handler cũ dùng tiếp). |
| `settings.js` + `settings-view.jsx` | Cài đặt: vỏ classic + component Preact cho tab Hiển thị/Âm thanh; các tab thuần chữ giữ dạng cũ. |

### 3.2 `css/` — 45 file, thứ tự `<link>` trong `index.html` là một phần của luật

Đọc `DESIGN.md` trước khi sửa. Biến màu theo ngữ cảnh (trang vs nền tảng) có thể trùng tên
nhau — giữ đúng phạm vi biến. Không gộp token Đồng Cổ/Kim Sa hay Ngọc Bích toàn cục.

| File | Nội dung |
| --- | --- |
| `loading.css` | Màn loading: logo trên, thanh tiến độ dưới. |
| `base.css` | Nền tảng toàn cục (reset, biến gốc, focus mặc định). |
| `welcome.css` | Màn khởi đầu / tạo nhân vật khung chung. |
| `main-menu.css` | Menu bắt đầu: cảnh phủ màn hình, logo trên, danh mục thư pháp dọc trái. |
| `creation.css` | Trang tạo nhân vật: logo ảnh, chủng tộc, linh căn, kinh mạch. |
| `create-slides.css` | Slide tạo đạo thân: chọn nhánh → định danh → thiên phú; một tranh toàn thân, trang ẩn không giữ layer GPU. |
| `shell.css` | Khung ứng dụng theo skeleton (HUD, cửa sổ trang...). File lớn, nền cho nhiều màn. |
| `screens.css` | Kiểu các màn trong game (tu luyện/nhân vật/thế giới...) — file CSS lớn nhất nhóm màn. |
| `game-icons.css` | Hệ icon 5×6 dùng chung (được `ui/` tham chiếu qua class `hu-game-icon--NN`). |
| `path-cultivation.css` | Cảnh bồi dưỡng bản mệnh theo đạo lộ. |
| `custom-media.css` | Sân khấu nghề phụ + sơ đồ kinh mạch (phần trình bày, tách biệt luật). |
| `onboarding.css` | Intro khởi nguyên + dẫn đường tân thủ. |
| `chat.css` | Cửa sổ Truyền Âm (khung lam/giấy 9-slice từ `media/assets/ui/chat/`, xem `DESIGN.md` mục Chat). |
| `vfx.css` | Bộ phát VFX khung hình (khớp `client/ui/vfx.js`). |
| `spell-vfx.css` | Thần thông CSS/SVG (khớp `spell-vfx.js`), mọi luật nằm dưới `.spell-vfx`. |
| `destiny.css` | Thiên Thư Nhập Thế (Thiên mệnh): mực núi, ngọc nhạt, ấn son. |
| `idle.css` | Lớp idle (thanh tài nguyên/tu vi, nút đột phá, AFK) — nạp sau `shell.css`/`screens.css`, chỉ thêm không sửa khung. |
| `player-pack.css` | Nhân vật player WebP 512×512 + điểm neo trên đài tu luyện. |
| `tienhiep.css` | Lớp "tu tiên" phủ ngoài (trang trí/biểu cảm) — nạp sau `player-pack.css`, chỉ thay "da", không đụng bố cục/logic. |
| `companion.css` | Linh Hồ ngồi cạnh đạo thân, neo theo kích thước nhân vật. |
| `craft-page.css` | Đan phòng: ô nguyên liệu xếp vòng quanh lò, cùng bảng màu trang giao chiến. |
| `scene-ui.css` | Màn tu luyện "cảnh là chính": bỏ khung hộp bảng điều khiển. Nạp muộn, không đổi HTML/logic. |
| `sect-hub.css` | Trang Tông môn toàn cảnh (Lịch luyện/Bí cảnh/Tàng Kinh Các/Kho/Chức vụ...). |
| `toast-top.css` | Toast gọn ở giữa-trên; dùng `#toast.toasts` để thắng luật theo trang. |
| `page-ui.css` | Đồng bộ kiểu trang Nhân vật sang Thế giới/Tài khoản/Giao du/BXH/Thiên mệnh. |
| `world-map.css` | Sơn Hà Đồ toàn màn hình; camera đổi tầng địa danh khi zoom. |
| `popup-ui.css` | Cửa sổ nổi dùng chung: hộp thoại, chi tiết vật phẩm, pháp bảo, công pháp, tooltip. |
| `landscape-ui.css` | Layout điện thoại xoay ngang (HUD gọn, điều hướng riêng) — sửa cùng `layout.js`. |
| `settings.css` | Màn cài đặt: mục trái, tùy chọn gọn phải. |
| `wide-menu.css` | Bố cục màn hình rộng: ô menu lưới 5 cột (thu nhỏ được) + thanh trạng thái gọn ở màn thấp. Tách từ quest-dock.css cũ; giữ vị trí nạp như cũ trong `index.html`. |
| `ux-polish.css` | Tinh chỉnh chung nạp cuối: focus rõ, reduced-motion, thanh cuộn gọn, vùng chạm 44px, chống chọn chữ nhầm. |
| `ui-kit.css` | Bộ UI "Tiên Hiệp" từ ảnh kit (`media/assets/ui/kit/`): nút vàng/lam 9-slice, khung hộp thoại, nút đóng. Nạp cuối nên ghi đè kiểu cũ — **nguồn sự thật cho nút/popup**. |
| `tribulation-redo.css` | Độ kiếp đài làm lại: bầu trời bão, bảng điều khiển khung kit. |
| `redesign.css` | Design tối giản cho HUD tu luyện + tạo nhân vật, nạp cuối cùng trong nhóm game. |
| `auth.css` | Cổng đăng nhập "Tiên tịch": một cột neo trái trên cảnh điện mây, Đồng Cổ làm điểm nhấn, co giãn theo chiều cao viewport. |
| `auth-showcase.css` | Cột phải trang trí của màn đăng nhập (ẩn ở màn hẹp) — chỉ trình bày, `aria-hidden`. |
| `beasts.css` | Panel Linh khế, cùng nền mực/viền đồng với bảng Nhân vật. |
| `manual-skills.css` | Chiêu thức trong công pháp (số chiêu 1–5 theo phẩm sách). |
| `character-ui.css` | Menu Nhân vật/Đạo thân bản đậm (đen than/trắng ngà/vàng giấy cổ), giới hạn trong menu Nhân vật. |
| `security-guard.css` | Màn khóa răn đe client (`#securityLock`) — không thay thế kiểm tra server. |
| `text-pages.css` | Tĩnh thất, thiên bảng: trang chữ có cảnh + phần thưởng có hình. |
| `battle-page.css` | Sân giao chiến điện ảnh: đối thủ trên cao, đạo thân trái, lệnh theo cung dọc; trang trí tĩnh, hoạt họa do JS. |
| `legal.css` | Trang pháp lý dùng chung (chỉ file CSS này được Vite minify riêng khi build). |
| `zcool-font.css` | **Sinh tự động** bởi `tools/optimize-runtime-assets.py`: khai báo font ZCOOL với `unicode-range` tách đoạn CJK để không tải thừa. Không sửa tay. |

### 3.3 `data/` — dữ liệu thuần, không giữ state người chơi

Mẫu chung: gắn global `HU_*` (vd `HU_MANUALS`) và/hoặc `export`. File nào ghi
"Sinh bởi ..." ở đầu thì sửa nguồn sinh rồi chạy lại lệnh trong header (xem §5).

| File | Nội dung |
| --- | --- |
| `balance.js` | Hằng số nền: `REALMS` (13 cảnh giới...), mốc tu vi/số liệu khung cho toàn game. |
| `schema.js` | Enum chuẩn cho dữ liệu vật phẩm (grader cho đan: thang phẩm, rarity...). Dùng chung bởi `tools/check-data.mjs`, tests, script migrate; client không buộc phải load. |
| `formulas.js` | Mô hình số học **thuần** (stage đánh số từ 0): công thức tu vi, sát thương, giá... Mọi nơi cần số đều gọi file này/engine rules, không tự chế công thức ở UI. |
| `items.js` | Danh mục vật phẩm gốc dạng bảng (`code/name/category/kind/tier/sub...`: đan, nguyên liệu...). Nguồn cho catalog; được các script chuẩn hóa (`normalize-*`, `migrate-pills`) xử lý. |
| `design-raw.js` | Snapshot bảng thiết kế gốc (`du_lieu.json`) — dữ liệu đầu vào lịch sử, tạo bởi `tools/import-game-design.mjs` (script không còn trong repo). Chỉ đọc để đối chiếu. |
| `design-fill.js` | Dữ liệu bổ sung còn thiếu trong bảng gốc (pháp bảo, chiêu ngoại tu, rèn pháp bảo). Sinh bởi `tools/gen-design-fill.cjs`; kết quả là dữ liệu tường minh có chủ đích để đọc/chỉnh tay. |
| `design.js` | Ánh xạ định danh gốc (`design-raw` + `design-fill`) sang mã game hiện tại, giữ tương thích bản lưu. |
| `atlas-items.js` | Vật phẩm từ atlas: 4 atlas 5×5 + atlas linh thảo 9×9 (81 tên mới, giữ 80 mã cũ), ô 128×128. Ánh xạ ID → ô là bất biến: thay atlas phải giữ thứ tự ô. |
| `catalog.js` | Tra cứu vật phẩm + bản đồ (`HU_CATALOG`): hợp nhất items/design/atlas thành một mặt tra cứu cho engine/UI/server. Đây là cửa ngõ duy nhất nên đọc khi cần dữ liệu vật phẩm. |
| `enemies.js` | Hồ sơ PvE theo loài hiển thị: chỉ số nền + chiến lợi phẩm (giữ mã cũ), hiệu ứng (bleed...). |
| `adventures.js` | Nội dung bí cảnh/kỳ ngộ: nhịp chơi + phần thưởng theo mô hình workspace hiện tại. |
| `story.js` | Lời dẫn lịch luyện (intro/boss từng dungeon), cơ duyên và lời qua kiếp. |
| `social.js` | Hằng số xã hội người chơi thật dùng chung engine/server: nhịp Sinh Tử Đài (`PVP_CD`), chi phí lễ vật (`giftCost`) và rule đạo lữ (`PARTNER`). |
| `society.js` | Công trình dùng vật tư thật: rule đóng góp vật tư tông môn, danh tiếng thuộc tài khoản (không phải thiện–ác). |
| `character.js` | Hồ sơ khởi nguyên + Thiên mệnh (các lần gieo RNG do bên gọi truyền vào). |
| `roots.js` | Phân loại linh căn tài liệu B2: ngũ hành cơ bản (Ngụy<Tứ<Tam<Song<Thiên), dị linh căn, biến thể... |
| `meridians.js` | Kinh mạch: dữ liệu thuần + xem trước khi tạo nhân vật. Kinh mạch **không có mã**, nhận diện bằng tên; chưa là state engine (chỉ preview ở màn tạo). |
| `body.js` | Thể tu: hệ cảnh giới riêng 9 đại × 3 tiểu (Sơ–Trung–Hậu). |
| `manuals.js` | Công pháp/bí tịch: phân hệ, số ô, chiêu ngoại tu theo phẩm (Hạ1/Trung2/Thượng3/Cực4/Tuyệt5), đan hiếm. Thuần dữ liệu + hàm tính, không đọc state. |
| `beasts.js` | 25 linh thú: thứ tự tranh khớp atlas 5×5, tier/level (max 20). Chỉ con xuất chiến cộng chỉ số. |
| `path-cultivation.js` | Hệ bồi dưỡng riêng từng đạo lộ (max level 20): dùng chung server + UI. |
| `combat-attributes.js` | Chính sách chỉ số đối kháng thuần (accuracy/critResist... có cap), dùng chung combat trực tiếp, snapshot bí cảnh và CP. |
| `item-taxonomy.js` | Phân loại công dụng dùng chung cho catalog/bộ lọc/xã hội. Mã nguyên liệu là danh sách tường minh — tên hiển thị không quyết định luật. |
| `item-system-rules.js` | Chính sách vật phẩm thuần dùng chung engine + client (đọc catalog 2.0, formulas, body). |
| `item-system-2.js` | **Hệ thống vật phẩm 2.0 runtime — file sinh, đừng sửa tay.** Sinh bởi `tools/build-runtime-item-system-2.mjs` từ `asset-sources/items/system/{base-design,design}.json`. |
| `study.js` | Ngộ Tính/Tham ngộ: hằng số dùng chung (tối đa mua, điểm cộng...); giá và hiệu lực luôn do engine tính. |
| `origin-story.js` | Sáu cảnh khởi nguyên + cảnh Phàm Nhân theo giới tính + cảnh châm ngôn; đoạn dài chia theo câu cho màn hình mobile. Dùng bởi `client/ui/onboarding.js`. |
| `README.md` | Ghi chú cấu trúc của thư mục data (đọc nhanh trước khi tra cứu). |
| `package.json` | `{"type":"module"}`. |

### 3.4 `engine/` — luật dùng chung (browser + Node + Deno bundle)

Mẫu `rules/*`: mỗi file khai báo `domain` + `commands` (danh sách lệnh được phép),
rồi `install(H)` gắn method vào `HU_GAME.Game.prototype`. `this` khi đó là toàn bộ
Game đã ghép — xem `engine/host.d.ts`. Lệnh nhận `(payload, now)`; `now`/RNG luôn do
bên sở hữu phiên (server hoặc bản local trong test) truyền vào, engine không tự lấy giờ.

| File | Miền luật / vai trò |
| --- | --- |
| `game.js` | Điểm vào engine: ghép data + state + rules thành một `Game`, đặt `READY`. Chạy được cả bằng `require` (Node/CJS qua shim) lẫn trình duyệt và Deno. |
| `host.d.ts` | Kiểu nền lỏng cho `this` trong rules (chấp nhận mọi thuộc tính) để `tsc` bắt lỗi biến chưa khai báo mà không đòi gõ kiểu toàn bộ Game. |
| `package.json` | `{"type":"module"}`. |
| `protocol/commands.js` | **Hợp đồng lệnh v4**: client chỉ gửi ý định + ID, không gửi state/giá/phần thưởng... Đây là file phải đối chiếu đầu tiên khi thêm lệnh mới (client + server đều tra bảng này). |
| `state/player.js` | Schema V12 của trạng thái người chơi: khởi tạo + chuyển bản lưu V4→V12. Chỉ phụ thuộc `data/`. File sửa state phải qua đây; `assertStateSafe` ở server dựa vào schema này. |
| `state/item-system.js` | Schema bản lưu có giới hạn cho hiệu ứng item-system 2.0; không chạy timer/proc khi load. |
| `rules/time.js` | Thời gian: chỉ tiến triển khi online, vắng mặt đóng băng mọi bộ đếm (offline không tích lũy). Tu vi/thuần thục chỉ tích lũy khi đang trong phiên bế quan/tham ngộ (ngoài phiên không tự tu luyện); `startRetreat` không còn yêu cầu 60 giây online trước. Đồng hồ do phiên sở hữu cấp. |
| `rules/progression.js` | Tu vi online, đột phá cảnh giới, độ kiếp, tử vong vĩnh viễn, nâng cấp, thành tựu. |
| `rules/creation.js` | Dựng nhân vật từ hồ sơ màn tạo nhân vật gửi lên; engine không tự chọn now/RNG. |
| `rules/cultivation.js` | Bồi dưỡng hệ riêng theo đạo lộ (tiến độ lưu riêng từng hệ). |
| `rules/inventory.js` | Túi đồ, trang bị, công pháp, tiêu hao, mua bán, đấu giá mô phỏng. |
| `rules/crafting.js` | Luyện đan, chế tạo (rèn/phù), linh điền. |
| `rules/combat.js` | Lịch luyện, kỹ năng, công pháp, pháp bảo, di chuyển — file luật lớn nhất. Thời gian/RNG do phiên cấp. |
| `rules/enemies.js` | AI PvE: chốt chiêu trước lượt người chơi, trả tài nguyên sau phản kích. |
| `rules/adventures.js` | Bí cảnh + kỳ ngộ tự động (lệnh `startDungeon`...). |
| `rules/world.js` | Kỳ ngộ thủ công, tông môn (thử tuyển/gia nhập/quyên góp/kho), thế mạnh linh căn. |
| `rules/social.js` | Helper đạo lữ người chơi thật còn lại (`partnerDef`/`partnerRate`/`discussGain`); không còn lệnh mô phỏng nào. Mọi tương tác xã hội đi qua server services. |
| `rules/beasts.js` | Linh khế/dưỡng thành: lệnh `tameBeast/trainBeast/deployBeast/recallBeast`; giá/điều kiện/chỉ số do engine xác định. |
| `rules/study.js` | Học công pháp, Ngộ Tính hậu thiên, chuẩn bị Tham ngộ (lệnh `buyStudyItem/studyMentor`). |
| `rules/item-system.js` | Item-system 2.0: một đồng hồ hành động (own-action clock) + hiệu ứng gõ kiểu (typed effects) cho catalog mới. |
| `rules/item-skills.js` | Bộ thực thi 5 giai đoạn kỹ năng dùng chung cho khám phá/thám hiểm/PvE theo thời gian thực. |
| `rules/item-adapters.js` | Adapter PvE: giữ cùng một own-action clock ở mọi chế độ đấu tay. |

### 3.5 `server/` — backend Node (dùng chung cho CI server + bundle Edge)

| File | Vai trò |
| --- | --- |
| `auth/principal.js` | Xác định người gọi từ Bearer JWT Supabase → `{accountId, via}`; `consent:false` chỉ cho quyền dữ liệu cá nhân (xem/xóa) để người rút đồng ý vẫn thực thi được. |
| `auth/jwt.js` | Xác minh JWT bằng `node:crypto` (HS256 bằng secret, ES256/RS256 qua JWKS), từ chối `alg` khác kể cả `none`. Không phụ thuộc gói ngoài. |
| `auth/consent.js` | Kiểm tra chấp thuận chính sách trực tiếp trên Supabase tại API — không tin checkbox/`user_metadata` client gửi. |
| `auth/account-admin.js` | Xóa người dùng Supabase bằng service-role key giữ ở server env; chỉ bật khi biến môi trường cho phép. Không bao giờ lộ key này. |
| `services/player-service.js` | Trái tim gameplay server-authoritative: nhận lệnh (type+payload), server quyết clock/RNG/bế quan/phần thưởng, khóa hàng người chơi trước khi ghi. |
| `services/player-state.js` | Nạp state có thẩm quyền mà không làm hết hạn timer online-only trên bản lưu hiện tại. |
| `services/player-partner.js` | Đối soát đạo lữ lưu cache trên mỗi lần đọc có thẩm quyền (theo character ID, tránh nhân vật tái sinh thừa hưởng đạo lữ cũ). |
| `services/daily-service.js` | Điểm danh 7 ngày và hộp thư cấp tài khoản; mọi thay đổi qua `accountTransact` (khóa owner → account_state → player). |
| `services/multiplayer-service.js` | Quan hệ người chơi thật, đấu trường bất đồng bộ (arena), tư cách tông môn chung. |
| `services/auction-service.js` | Đấu giá người chơi có escrow giao dịch (tiền/đồ khóa trong lúc đấu). |
| `services/sect-work-service.js` | Vật tư tông môn chung + danh tiếng theo tài khoản; không đồng hồ mô phỏng. |
| `repositories/player-repository.js` | Hợp đồng kho lưu người chơi: cài đặt bền mặc định + bản Postgres thay thế cho nhiều instance. |
| `repositories/postgres-players.js` | Kho Postgres riêng schema `game`, server-authoritative, khóa một hàng `game.players` cho mọi request ghi; dùng `PoolClient.queryObject` (Deno) không ORM/HTTP. File repo lớn. |
| `repositories/postgres-social.js` | Truy vấn xã hội trên Postgres (bạn bè/đạo lữ/arena...), có đối soát partner. |
| `repositories/postgres-sect-work.js` | Truy vấn công trình tông môn trên Postgres. |
| `repositories/pavilion-receipt.js` | Lưu chi phí đã thu chính xác vào vân tay biên nhận (không cần migration); biên nhận cũ vẫn replay được với chi phí unknown. |
| `errors.js` | `GameError` với mã ổn định + HTTP status; không bao giờ trả state/SQL/stack ra ngoài. |
| `content-version.js` | Phiên bản nội dung = băm `data/` + `engine/` lúc khởi động; client lệch phải tải lại. |
| `presence-config.js` | Nhịp heartbeat server quyết định (`SYNC_INTERVAL_MS=20000`, grace online 60s); client đọc `nextSyncInMs`. |

### 3.6 `supabase/` — Edge Function + cơ sở dữ liệu

`config.toml` chỉ có `[functions.api] verify_jwt = true` (chỉ áp dụng sau khi chủ dự án đồng ý deploy).

#### `functions/api/` (Deno/TypeScript; chạy bằng `deno test` hoặc `node --test` đối với các file `*.test.ts`)

| File | Vai trò |
| --- | --- |
| `index.ts` | Entry Edge Function: route HTTP → `PlayerService` dùng bundle game, Postgres là kho duy nhất, xác minh JWT ở đây (`verify_jwt=false` ở tầng gateway để `OPTIONS` không bị chặn, tự kiểm trong handler). |
| `http.ts` | HTTP thuần test được không DB: CORS, trích route, giới hạn payload, Bearer token. |
| `auth-user.ts` | Xác minh danh tính qua Supabase Auth thay vì tự giữ signing key trong Edge Function. Không log token/profile/key. |
| `auth-cache.ts` | Cache ngắn hạn kết quả xác minh JWT thành công; **mặc định tắt** (`ttlMs=0`) để giữ nguyên thiết kế gốc. |
| `api-rate-limit.ts` | Ngân sách lạm dụng thêm theo isolate (đọc/pre-creation/Pavilion/request bị từ chối); quota bền vẫn ở Postgres repository. |
| `contention-counter.ts` | Đếm tranh chấp khóa theo isolate, gộp rồi xả mỗi 60s kể cả khi không có request sau. |
| `friends.ts` | Bạn bè người chơi thật: một route `POST /social/friends` theo `action`; định danh bằng `owner_id` hoặc tên đạo thân chính xác, mọi quyền kiểm ở server. |
| `social.ts` | Truyền Âm thật + bảng xếp hạng: DB private chỉ gọi từ Edge sau JWT/consent; chat trả tin 1 giờ, DB xóa vật lý bằng cron 5 phút; rate-limit 15s. |
| `bench-import.ts` | Khởi tạo bundle Edge trong Deno không nối DB thật để đo thời gian nạp module trên CI. |
| `deno.json` | Import map Deno (`@types/node` qua npm), `lib` gồm dom/deno.window... |
| `auth-user.test.ts`, `auth-cache.test.ts`, `http.test.ts`, `jwt-deno.test.ts`, `contention-counter.test.ts`, `api-rate-limit.test.ts` | Test thuần không DB/live credential cho các module trên (ES256 tổng hợp, CORS/route, rate limit...). |
| `game.bundle.mjs` | **File sinh** bởi `npm run build:edge` (đã gitignore): toàn bộ `server/` + `engine/` + `data/` đóng thành một ESM cho Deno. Không sửa tay, không commit. |

#### `migrations/` (24 file, đặt tên `<timestamp>_<mô tả>.sql`) và `sql/`, `diagnostics/`

| Nhóm migration | Nội dung |
| --- | --- |
| `20261112001142_unified_baseline.sql` | Baseline hợp nhất toàn bộ schema game/tài khoản ngày đầu. |
| `20261112013428_admin_chat_send.sql`, `20261112014658_cleanup_expired_data.sql`, `20261112015036_cleanup_chat_messages.sql`, `20261112020000_daily_mail_checkin.sql`, `20261112030000_chat_unlogged_ttl_5m.sql` | Gửi chat bởi admin, dọn dữ liệu hết hạn, xóa tin nhắn chat, mail điểm danh hằng ngày, TTL 5 phút cho tin chưa đăng nhập. |
| `20261113060000_ticket_cascade_and_account_cleanup.sql`, `20261115090000_admin_rewards_ban_delete.sql`, `20261115090100_admin_item_catalog.sql`, `20261115130000_admin_broadcast_mail.sql` | Cascade vé hỗ trợ + dọn tài khoản; admin tặng thưởng/cấm/xóa; danh mục vật phẩm cho admin; mail thông báo toàn hệ thống. |
| `20261115194417_friends.sql`, `20261125150000_official_social.sql` | Bảng bạn bè; xã hội chính thức (đạo lữ, arena, tông môn...). |
| `20261120090000_pb1_artifact_catalog.sql`, `20261206122714_preserve_auction_item_variants.sql`, `20261207095823_combat_affix_variants.sql`, `20261207164800_study_item_catalog.sql` | Danh mục pháp bảo PB1; giữ biến thể vật phẩm khi hết hạn đấu giá; biến thể affix chiến đấu; danh mục vật phẩm học tập (Tham ngộ). |
| `20261125130000_player_auctions.sql` | Đấu giá người chơi (escrow). |
| `20261125170000_sect_public_works.sql` | Công trình chung tông môn. |
| `20261126120000_history_retention_3d.sql`, `20261126130000_strict_mail_retention_3d.sql`, `20261126140000_align_admin_audit_retention_3d.sql` | Chính sách lưu lịch sử/mail/audit đúng 3 ngày. |
| `20261127000842_allow_v8_policy_consent.sql`, `20261202111733_strict_signup_email.sql` | Cho phép phiên bản chính sách V8; siết email đăng ký. |
| `20261206142353_deliver_expired_mail_once.sql` | Giao mail hết hạn đúng một lần. |
| `sql/policy_acceptances.sql`, `sql/strict_signup_email.sql`, `sql/rebuild-internal-test.sql` | SQL phụ chạy tay khi cần (bảng chấp thuận chính sách, ràng buộc email, dựng lại DB test nội bộ) — không phải migration tự động. |
| `diagnostics/commerce.sql` | Truy vấn chẩn đoán thương mại/đấu giá đọc-thuần để rà soát dữ liệu. |

### 3.7 `media/` — asset runtime (không sửa tay từng file; thay bằng pipeline ở §5)

Tổng: `media/assets/` 1457 file (phần lớn `.webp` lossless, kèm `.svg`/`.mp4`/`.gif`), `media/audio/` 2 mp3, `media/fonts/` 3 woff2. Ánh xạ đường dẫn thực tế
nằm ở `client/assets/assets.js` + `custom-media.js` — tra ở đó, không suy từ tên thư mục.

| Thư mục | Mẫu tên / nội dung (mỗi file tuân theo mẫu này) |
| --- | --- |
| `media/assets/backgrounds/` | Cảnh nền theo giới/địa điểm: `login.mp4`+`login_poster.webp`, `loading.*`, `main_menu.mp4`, logo (`logo_320/640/full.webp`); cảnh theo mùa ngày/đêm: `ha_gioi/{day,night}/{xuan,ha,thu,dong}.webp`, tương tự `linh_gioi/`, `tien_gioi/chung.webp`; bí cảnh (`bi_canh*.webp`, `bi_canh_co_dai.webp`), đấu trường tông môn, phòng chức năng trong `rooms/` (nhân_vat, luyen_khi, tang_kinh_cac, tong_mon*, ve_phu, bang_xep_hang), xưởng nghề `workshops/` (dan_cac, lo_dan, lo_ren), cảnh `story/tang_thu_cac.webp` (nền Ngộ Tính), `tao_doc/tao_ngang.webp` (poster dọc/ngang khi tạo nhân vật), `nen_chinh.webp`, `nhap_mon.webp`. |
| `media/assets/characters/classes/body/{nam,nu}/<class>.webp` | Tranh toàn thân Thể tu/Pháp tu theo 11 class (ba_the, cam_tu, chien_huyet, dan_tu, huyen_da, kiem_tu, kim_than, nho_tu...) × 2 giới. |
| `media/assets/characters/classes/logo/{nam,nu}/<class>.webp` | Chân dung/logo nhỏ cùng 11 class × 2 giới cho màn chọn lớp. |
| `media/assets/characters/linh_thu/<1..25>.webp` | Tranh 25 linh thú, đánh số theo atlas 5×5 trong `data/beasts.js` — đổi số là đổi thú. |
| `media/assets/characters/companions/linh_ho.gif` | Ảnh động Linh Hồ đồng hành. |
| `media/assets/enemies/` (25 file) | Tranh và dữ liệu quái PvE theo loài hiển thị trong `data/enemies.js`. |
| `media/assets/effects/` (303 file) | Chuỗi frame VFX theo cơ chế: slash/hit/bolt/set/đột phá/lôi kiếp/phi thăng... đặt tên theo hệ hiệu ứng + số frame; một số là atlas (vd `so_noi_goc.webp` cho số sát thương bay). Đừng cắt frame tay — dùng `tools/clean-vfx-frames.py`, `gen-float-damage.py`. |
| `media/assets/items/` (819 file) | Atlas vật phẩm theo loại/bộ: mỗi `<loại>/chung.webp` (hoặc atlas theo bộ) chứa lưới ô; `client/assets/item-index.js` ánh xạ ID→ô, `data/atlas-items.js` là dữ liệu đi kèm. **Giữ nguyên ID + thứ tự ô khi thay atlas.** Gồm linh thảo, hạt giống, nguyên liệu, phù lục, đan, trang bị... kèm ảnh rời lẻ cho món đặc biệt. |
| `media/assets/maps/` (29 file) | Icon địa danh và lớp bản đồ Sơn Hà Đô (marker theo địa điểm, dùng chung hệ tọa độ 1200×800 với `world-atlas-data.js`). |
| `media/assets/ui/` (81 file) | Ảnh giao diện: bộ kit nút/khung 9-slice (`kit/btn_*`, `panel_*`, `slot_*`, `switch_*`), khung chat (`chat/panel_navy.webp`, `message_paper.webp`), atlas kỹ năng (`skills/skill_atlas.webp` 125 icon 32px), icon hệ thống 5×6... |
| `media/assets/story/intro/` (8 file) | Tranh 8 cảnh mở đầu (`khai_thien`, `pham_nhan`, `ngo_dao`, `tam_gioi`, `tran_chien_01..03`, `vet_nut_hu_khong`) dùng cho intro khởi nguyên; ảnh nền truyện theo địa điểm đã gỡ cùng hệ hội thoại. |
| `media/audio/` | `tinh_mien_thu.mp3`, `vo_uu.mp3` — nhạc nền phát bởi `client/platform/audio.js`. |
| `media/fonts/` | `fz-truyen-ky.woff2` (thư pháp tiêu đề), `zcool-xiaowei-full/regular.woff2` (sinh tối ưu bởi `optimize-runtime-assets.py`, khai báo ở `css/zcool-font.css`). |

### 3.8 `asset-sources/` — nguồn gốc, không phải runtime

Sửa ảnh/dữ liệu nguồn ở đây trước, rồi chạy tool nhập (`tools/import-*.py`) để sinh
bản runtime trong `media/`. Không bao giờ `<link>`/tải trực tiếp từ thư mục này vào game.

| File/thư mục | Là gì |
| --- | --- |
| `backgrounds/performance.json` | Số liệu hiệu năng nền (kích thước/đánh giá) cho pipeline tối ưu ảnh nền. |
| `catalogs/{enemy,npc,vat_pham}.xlsx`, `item-names.json`, `items.html` | Bảng danh mục gốc do chủ dự án cung cấp (quái, NPC, vật phẩm) — tư liệu đối chiếu khi nhập dữ liệu mới vào `data/`. |
| `characters/npcs.csv`, `player.json` | Danh sách NPC và hồ sơ nhân vật mẫu ở dạng nguồn. |
| `characters/the_tu/{nam,nu}/{dung_chien,thien_dinh}.webp` + `manifest.json` + `README.md` | 4 ảnh Thể tu gốc (đứng/thiền, nam/nữ) + tọa độ crop chân dung + checksum; nguồn của `tools/import-body-player.py`. |
| `effects/manifest.json` + `README.md` | Ghi chép VFX nguồn: kích thước ô gốc, checksum, vùng thừa đã xác định. |
| `effects/chien_dau/*.png` (5), `dot_pha/ha_gioi.png`, `loi_kiep/*.png` (4), `phi_thang/*.png` (3) | Sheet PNG gốc của hiệu ứng chiến đấu/đột phá/lôi kiếp/phi thăng theo giới — nguồn để cắt frame runtime. |
| `effects/ky_nang/{ban_tay,kim_an,muc_son,thien_thach}.webp` + `manifest.json` + `README.md` | 4 WebP động kỹ năng gốc giữ nguyên byte + số frame/thời lượng từng frame; nguồn của `tools/import-skill-vfx.py`. |
| `fonts/ZCOOLXiaoWei-Regular.ttf` | Font nguồn để sinh woff2 tối ưu trong `media/fonts/`. |
| `items/linh_thao/xianxia_herb_names_81.txt` + `README.md` | 81 tên linh thảo + quy tắc atlas 9×9; đối chiếu với `data/atlas-items.js`. |
| `items/system/base-design.json`, `design.json` | Thiết kế Hệ thống vật phẩm 2.0 (bản 1.0 và 2.0) — nguồn sinh `data/item-system-2.js` và dữ liệu thiết kế ở `tools/item-system-2-data.mjs`. |
| `maps/landmarks.webp` | Sheet icon địa danh trong suốt gốc; nguồn của `tools/import-map-icons.py`. |
| `progression/{kiem_linh_tien_hoa,linh_hoa_5_giai_doan,phu_luc_25,system_icons_5x6}.webp` | Tranh tiến hóa Kiếm Linh/Linh Hỏa theo giai đoạn, phù lục 25 và icon hệ thống 5×6 nguồn; cắt bằng `tools/import-progression-art.py`. |
| `tu_tien_atlas/` | Bộ atlas tu tiên do người dùng cung cấp: `atlas_128.png`, atlas linh thú 5×5 + tên, atlas tuyệt kỹ 5×5 + tên, `skill_source.webp`, `skill_names_100.txt` (chỉ ý tưởng), `beast_crops.json`, `skill_crops.json` (tọa độ crop đã nghiệm), `README.md` (quy tắc cắt/dựng lại — bắt buộc đọc khi thay atlas). Nguồn của `tools/import-tu-tien-art.py`. |
| `ui/chat/{frames-source.png,crops.json,README.md}` | Ảnh khung chat trong suốt gốc + tọa độ crop + hash; nguồn của `media/assets/ui/chat/`. |

### 3.9 `docs/` — tài liệu thiết kế & rà soát (không nạp runtime)

| File | Nội dung |
| --- | --- |
| `battle-screen-review.md` | Thiết kế + kiểm chứng màn giao chiến (Lịch luyện/Bí cảnh), ghi ngày kiểm tra 09/12/2026. |
| `game-ui-text-review.md` | Rà soát chữ trên UI kèm bằng chứng chụp từ trình duyệt (10/12/2026). |

### 3.10 `tests/` — 144 file (test là bản đồ hành vi nhanh nhất khi không chắc luật)

Chạy bằng `node --test tests/*.test.cjs` (`npm test`); hai file Python chạy riêng
trong CI (`beast-crops.test.py`, `test_runtime_assets.py`).

#### `tests/helpers/` — fixture dùng chung, không phải test

| File | Dùng cho |
| --- | --- |
| `load-order.js` | Nạp engine/UI theo đúng thứ tự `*-entry.js` để test chạy trong Node không cần trình duyệt. |
| `play.js` | Tiện ích lái engine (tạo nhân vật, chạy lệnh, tua thời gian) cho test tích hợp. |
| `client-source.js` | Đọc nguồn client dạng text để test tĩnh (kiểm tra UI không tự tính state...). |
| `memory-players.js` | Repository người chơi in-memory thay Postgres trong test. |
| `memory-social.js`, `memory-sect-work.js` | Kho xã hội/công trình tông môn in-memory tương ứng. |
| `multiplayer.js` | Dựng nhiều tài khoản/người chơi giả cho test quan hệ, arena, chat. |
| `postgres-fixture.cjs` | Cấp DB Postgres dùng một lần (PGlite/localhost) cho test commerce. |
| `study.cjs` | Fixture cho hệ Tham ngộ (sách/ngộ tính/giả lập đồng hồ). |
| `item-system.cjs` | Nạp + tiện ích dữ liệu item-system 2.0 cho nhóm test item-*. |
| `world-atlas-ui.js` | Tiện ích kiểm tra Sơn Hà Đồ phía UI. |

#### Nhóm test theo tính năng (tên file tự mô tả `<tính-năng>.test.cjs`; hậu tố `-ui` = kiểm tra giao diện/tĩnh trên nguồn `client/`)

| Nhóm | File | Kiểm chứng |
| --- | --- | --- |
| Dữ liệu/atlas | `data`, `check-data`, `sources`, `assets`, `atlas-items`, `herb-atlas`, `design-fill`, `item-schemas`, `item-taxonomy`, `runtime-assets-webp`, `runtime-asset-budgets`, `pack-media`, `beast-crops` (py), `test_runtime_assets` (py) | Toàn vẹn bảng dữ liệu, enum, ánh xạ ô atlas, ngân sách dung lượng, định dạng WebP runtime. |
| Nhân vật/tu luyện | `creation`, `character-ui`, `cultivation`, `cultivation-art`, `body`, `body-branches`, `body-branches-ui`, `body-player-assets`, `body-save`, `phap-branches`, `phap-branches-ui`, `roots`, `roots-measure`, `path-cultivation`, `path-cultivation-ui`, `path-cultivation-loading`, `path-cultivation-runes`, `path-balance`, `study`, `study-retreat`, `study-service`, `study-service-compatibility` | Luồng tạo nhân vật, Thể tu/Pháp tu, linh căn, đạo lộ, đạo lộ bồi dưỡng, Tham ngộ. |
| Chiến đấu | `combat`, `combat-attributes`, `combat-projection-ui`, `battle`, `battle-hud`, `bout-script`, `auto-battle`, `auto-battle-engine`, `enemy-skills`, `enemy-art-names`, `demon`, `damage-numbers`, `skill-art`, `skill-vfx`, `spell-vfx`, `item-system-combat` | Luật đánh, chỉ số đối kháng, sân khấu/qũy đạo lượt đấu, tự động đánh, VFX. |
| Vật phẩm/chế tạo | `inventory`, `item-filter-ui`, `item-system-design`, `item-system-policy`, `item-system-state`, `item-system-ui`, `manuals`, `starter-manual`, `dungeon-manual`, `crafting`, `forge-page`, `alchemy-support`, `alchemy-support-state`, `alchemy-support-ui`, `alchemy-support-postgres`, `pill-effect`, `pill-status`, `currency`, `shop-stock`, `pb1-artifacts` | Túi đồ, lọc đồ, hệ vật phẩm 2.0, công pháp theo phẩm, luyện đan/rèn, đan dược, tiền tệ, cửa hàng, pháp bảo PB1. |
| Mở đầu & cơ duyên | `origin-story`, `intro-epilogue`, `adventures-narrative`, `story-scenes` | Sử ký mở đầu, lời dẫn bí cảnh/cơ duyên, bìa sách Tàng Kinh Các. |
| Linh thú | `beasts`, `music-tracks` (kề) | Linh khế (giá/điều kiện do engine), nhạc nền playlist. |
| Tông môn/xã hội/online | `sect`, `sect-trial`, `sect-work`, `sect-work-api`, `sect-work-client`, `sect-work-postgres`, `pavilion` (biên nhận), `auction-api`, `auction-migration`, `auction-service`, `auction-ui`, `friends-gate`, `friends-loop`, `friends-mount-gate`, `multiplayer`, `multiplayer-ui`, `multiplayer-session`, `multiplayer-friends`, `multiplayer-edge`, `multiplayer-postgres`, `remote-session`, `chat-session-performance`, `postgres-commerce.integration`, `postgres-test-config`, `mail-retention` | Tông môn/công trình, đấu giá escrow, bạn bè/cổng vào, phiên online/Edge/Postgres, hiệu năng chat, giữ mail 3 ngày. |
| UI/hiệu năng/khởi động | `layout`, `main-menu`, `onboarding`, `create-slides`, `copy-content`, `log-typewriting`, `item-filter-ui`, `settings-optimistic`, `ui-performance`, `client-bundle`, `client-deps`, `startup`, `lifecycle`, `update-check`, `world-map`, `world-map-camera`, `world-map-refresh`, `world-atlas-data`, `companion-brain` | Layout theo tỉ lệ, menu chính, onboarding, chữ trên UI, bundle/deps client, vòng đời phiên, bản đồ thế giới, bộ não Linh Hồ. |
| Bảo mật/phát hành | `security`, `security-guard`, `security-remediation`, `devtools-signal`, `public-config`, `release-browser-smoke` | Chống gian lận phía client, khóa DevTools, cấu hình công khai không lộ bí mật, smoke trình duyệt bản phát hành giới hạn. |

### 3.11 `tools/` — công cụ bảo trì (không nạp vào trang người chơi)

Mặc định chạy từ thư mục gốc repo. File `.py` cần Pillow (và với tối ưu font:
`fonttools[woff]` + Brotli). Đầu mỗi file ghi rõ mục đích + cách chạy — đọc header
trước khi dùng; bảng dưới đây là mục lục nhanh.

| File | Việc |
| --- | --- |
| `check-data.mjs` | Kiểm tra toàn vẹn dữ liệu vật phẩm (mã trùng, enum, tier, công thức, yêu cầu cảnh giới); `--strict` bắt buộc mọi đan đủ `gradeId/tags/useReq/recipe`. Chạy trong `npm run check`. |
| `check-schema.mjs` + `item-schemas.mjs` | Báo cáo độ hoàn thiện dữ liệu theo schema 5 loại (công pháp/bí tịch/đan/phù/linh thảo); schema là nguồn định nghĩa trường hợp lệ. |
| `check-css-bundle.cjs` | Kiểm tra CSS production trong `dist/` (tên có vân tay, CSS pháp lý độc lập, không sót stylesheet game bị gộp). |
| `check-client-bundle.cjs` | Kiểm tra bundle client đã build (phụ thuộc global, nội dung cấm...). |
| `client-deps.cjs` | In bản đồ phụ thuộc classic-script: module nào cung cấp/dùng global `HU_*` nào — tra nhanh trước khi đổi thứ tự nạp. |
| `build-edge.cjs` | esbuild đóng `server/` + engine/data thành một ESM cho Deno (`game.bundle.mjs`), tính content version lúc build. |
| `build-item-system-2.mjs`, `item-system-2-data.mjs`, `build-runtime-item-system-2.mjs` | Kiểm tra/xuất dữ liệu thiết kế vật phẩm 2.0 (chỉ dữ liệu thiết kế) và sinh runtime `data/item-system-2.js`. |
| `gen-design-fill.cjs` | Sinh `data/design-fill.js` (công thức/thông số pháp bảo/chiêu ngoại tu còn thiếu trong bảng gốc). |
| `simulate-balance.mjs` | Mô phỏng đường cong tiến trình/thuộc tính/đối thủ/lôi kiếp/xác suất/kinh tế theo mô hình trong `data/` (chỉ đọc). |
| `simulate-paths.cjs` | So sánh đạo lộ bằng `battleAct` thật với cùng căn cơ/ngân sách sách (`--json`, `--runs`). |
| `simulate-edge-calls.cjs` | Ngân sách Edge Function free-tier cho 30 ngày (đã trừ skip-sync 20s nhờ presence). |
| `migrate-pills.mjs`, `normalize-grades.mjs`, `normalize-ranks.mjs` | Chuẩn hóa `data/items.js`: bổ sung trường cho 60 đan; thang phẩm 14 bậc (đan) vs rarity 8 bậc (loại khác); trục `rank` 1–7 theo tier và `quality` 1–5 theo sub. |
| `pack-media.cjs` | Đóng ảnh runtime thành `.bin` mã hóa AES-256-GCM cho bản release (mỗi thư mục động tác một tệp), xóa file rời trong `dist/`. Được Vite gọi lúc build. |
| `ci-server/{router,static,game-api,rate-limit,client-ip}.js` | Máy chủ CI cục bộ: static theo allowlist (`static.js` quyết định file nào được phục vụ — mọi thứ ngoài allowlist gồm `server/tests/docs/tools/.git` đều bị chặn), API gameplay `/api/v1` in-memory, token-bucket rate limit, router, nhận diện IP. |
| `online-ci-server.cjs` | Chạy CI server ở trên với principal thử nghiệm (không Supabase production) cho Playwright/smoke. |
| `local-play.py` | Chơi/chụp game thật hoàn toàn local: CI in-memory + mock đăng nhập, tạo nhân vật, bỏ mở đầu, chụp/đo layout. Hướng dẫn ở đầu file. |
| `ui-proof.py`, `release-browser-smoke.py`, `beasts-mobile-smoke.py`, `study-smoke.py`, `study-fixture.cjs`, `edge-http-smoke.cjs`, `profile-runtime.py` | Bộ QA trình duyệt: chụp đối chiếu UX, smoke bản phát hành giới hạn (Chromium thật, chỉ localhost mock), smoke Linh khế mobile, playtest Tham ngộ (fixture chỉnh giờ cục bộ), smoke Edge HTTP không DB, đo hiệu năng runtime localhost. |
| `release-security-audit.cjs` | Audit phát hành: kiểm kê file text được track + diff gần đây, không in giá trị nhạy cảm/token/dòng nguồn. |
| `run-postgres-tests.cjs` | Chạy test Postgres với DB dùng một lần (`HU_TEST_POSTGRES_URL` bắt buộc). |
| `import-tu-tien-art.py` | Nhập atlas tu tiên: chân dung 128px, atlas kỹ năng chung 32px; sinh `client/assets/skill-atlas.js` + index. Đọc `asset-sources/tu_tien_atlas/README.md`. |
| `import-progression-art.py` | Dựng tranh tiến hóa runtime từ art nguồn (`asset-sources/progression/`) — `--stages-only` để không đụng atlas cũ. |
| `import-body-player.py`, `import-map-icons.py`, `import-skill-vfx.py` | Chuẩn hóa ảnh Thể tu người chơi; cắt icon địa danh giữ nguyên pixel; trích WebP động kỹ năng thành frame đánh số ổn định. |
| `clean-vfx-frames.py`, `gen-float-damage.py` | Cắt lại sheet VFX theo đường seam alpha thấp (không đổi kích thước pixel); tách glyph số sát thương từ `so_noi_goc.webp` thành atlas sạch. |
| `convert-runtime-png-to-webp.py`, `optimize-runtime-assets.py` | Đổi mọi PNG trong `media/assets/` sang WebP lossless trùng pixel rồi mới xóa PNG; dựng lại font woff2 + crop vật phẩm + nén bản đồ độ phân giải đầy đủ (nguồn giữ nguyên). |
| `__pycache__/` | Bytecode Python sinh tự động — bỏ qua. |

### 3.12 `.github/`

| File | Vai trò |
| --- | --- |
| `CODEOWNERS` | Chuỗi sở hữu code theo đường dẫn cho review. |
| `pull_request_template.md` | Mẫu mô tả PR của repo. |
| `workflows/edge-bundle-build.yml` | Build (và deploy thủ công) bundle Supabase Edge API. |
| `workflows/edge-production-smoke.yml` | Smoke API Edge production đang chạy thật. |
| `workflows/postgres-commerce.yml` | Test đồng thời thương mại trên Postgres (đấu giá/giao dịch). |
| `workflows/release-browser-smoke.yml` | Smoke Chromium bản phát hành giới hạn (idle 3 phút, mock auth + API localhost). |
| `workflows/release-security-audit.yml` | Audit phụ thuộc + bí mật cho bản phát hành. |
| `workflows/runtime-optimization.yml` | Tối ưu runtime + QA Tham ngộ. |
| `workflows/security-tests.yml` | Regression test bảo mật. |
| `workflows/story-verify.yml` | Kiểm chứng truyện (audit nhánh + bản lưu). |
| `workflows/ui-verification.yml` | Kiểm chứng UI trên mobile. |

---

## 4. Định tuyến theo việc (bắt đầu từ đâu)

| Việc | Sửa/tìm đầu tiên | Kiểm chứng |
| --- | --- | --- |
| Màn hình mới / sửa UI một trang | `client/ui/screens/<màn>.js`, thêm vào `ui-entry.js` đúng thứ tự, CSS vào đúng file ở `css/` (đọc `DESIGN.md`) | `npm run check`, chụp bằng `tools/local-play.py` / `ui-proof.py`, test `tests/<tính-năng>-ui.test.cjs` |
| HUD/menu/cửa sổ chung | `client/ui/{shell,chrome,menu,windows,toast-modal,item-tip}.js`, `css/{shell,screens,ui-kit,redesign}.css` (thứ tự link quyết định thắng thua) | `tests/layout|main-menu|client-bundle`, chụp Chromium |
| Một lệnh gameplay mới | Khai báo ở `engine/protocol/commands.js` → luật ở `engine/rules/<domain>.js` → nuôi qua `server/services/player-service.js` (Edge tự có nhờ bundle) → UI chỉ gửi intent | Test engine + `multiplayer-edge`, `npm run check:story` nếu đụng truyện |
| Đổi cân bằng/số liệu | `data/formulas.js` + `data/balance.js` trước; dữ liệu bảng ở `data/{items,catalog,manuals,enemies,adventures}.js` | `tools/simulate-balance.mjs`, `simulate-paths.cjs`, `tools/check-data.mjs --strict` |
| Thêm vật phẩm/công pháp/linh thú | Dữ liệu ở `data/` (catalog/manuals/beasts), ảnh atlas phải giữ ID + thứ tự ô, khai báo đường dẫn ở `client/assets/assets.js`, index sinh lại bằng pipeline import | `npm run check` (`check-data --strict` + assets), test nhóm item-*/manuals/beasts |
| Chiến đấu/VFX độ kiếp | Luật: `engine/rules/{combat,enemies,item-skills,item-adapters}.js`; diễn: `client/ui/{battle-stage,battle-page,bout-script,auto-battle,lightning,vfx,spell-vfx,tribulation-page}.js` | `tests/battle*`, `combat*`, `skill-vfx`, chụp `tools/local-play.py` |
| Thêm màn hình lớn toàn cảnh (đan phòng/lò rèn/độ kiếp) | Mẫu có sẵn: `client/ui/{craft-page,forge-page,tribulation-page}.js` + CSS cùng tên; luật vẫn ở engine | Test `forge-page`, `crafting`, chụp fullscreen |
| API online/tài khoản/đấu giá/chat/bạn bè | `server/services/*` + `server/repositories/*`; route Edge phụ ở `supabase/functions/api/{index,friends,social}.ts`; client gọi qua `client/session/remote-session.js` (+ `chat-session.js` cho chat) | `tests/multiplayer-*`, `auction-*`, `sect-work-*`; `npm run test:postgres` cho kho Postgres |
| Đổi schema DB | Thêm migration mới trong `supabase/migrations/` (không sửa migration cũ đã áp); SQL chạy tay để ở `supabase/sql/`; chẩn đoán đọc bằng `supabase/diagnostics/` | Smoke Edge/CI workflow tương ứng |
| Thay ảnh/atlas/icon | Nguồn vào `asset-sources/` → chạy đúng `tools/import-*.py` / `convert-runtime-png-to-webp.py` / `optimize-runtime-assets.py` → ánh xạ ở `client/assets/*.js` | `tests/assets`, `atlas-items`, `runtime-assets-webp`, `npm run build` + `check-css-bundle` |
| Màu nhãn/chữ/nút | Màu nhãn: chỉ `client/ui/labels.js`. Nút/khung: `css/ui-kit.css` + ảnh kit trong `media/assets/ui/kit/`. Token tổng: `DESIGN.md` | Chụp đối chiếu 1440×900 + 390×844 như `DESIGN.md` ghi nhận |
| Âm thanh/animation nền | `client/platform/{audio,sfx,background-video,media-policy}.js`, tôn trọng reduced-motion (`scene-fx.js`, `css/ux-polish.css`) | `tests/music-tracks`, `layout` |

---

## 5. File sinh tự động — DON'T sửa tay

| File sinh | Nguồn + lệnh sinh lại |
| --- | --- |
| `data/item-system-2.js` | `asset-sources/items/system/*.json` → `node tools/build-runtime-item-system-2.mjs` |
| `data/design-fill.js` | Sinh bởi `tools/gen-design-fill.cjs` (kết quả là dữ liệu tường minh — sửa generator trước, việc sửa tay có chủ đích phải ghi rõ lý do; chạy `npm run check` sau đó) |
| `client/assets/skill-atlas.js`, `client/assets/asset-index.js`, `client/assets/item-index.js` | Sinh bởi `tools/import-tu-tien-art.py` và pipeline import asset — tọa độ/ô atlas không sửa tay |
| `supabase/functions/api/game.bundle.mjs` | `npm run build:edge` (`tools/build-edge.cjs`) — gitignored, không commit |
| `css/zcool-font.css` | `tools/optimize-runtime-assets.py` |
| `client/assets/packs.js` (bản trong `dist/`) | `tools/pack-media.cjs` ghi đè lúc `npm run build` |
| `dist/**`, `version.json` trong `dist/` | Đầu ra Vite build |
| `media/assets/**` (qua pipeline) | Từ `asset-sources/` bằng các `tools/import-*.py` / `convert-runtime-png-to-webp.py` — ảnh nguồn luôn giữ ở `asset-sources/` trước khi convert |

Trước khi sửa bất kỳ file nào chưa rõ: mở 10 dòng đầu — phần lớn file trong repo tự ghi
" Sinh bởi ... / Đừng sửa tay / Chạy: ..." ở header. Tôn trọng ghi chú đó.

---

## 6. Quy tắc bất biến rút ra từ code (đừng vi phạm khi sửa)

1. **Server quyết định mọi thứ có giá trị:** clock, RNG, giá, phần thưởng, tiến trình quest,
   thời gian chat... Client gửi intent + ID theo `engine/protocol/commands.js`; thêm logic
   "tự thưởng/tự tính giá" ở UI là sai kiến trúc (xem `beast-panel.js`, `forge-page.js`).
2. **Giữ thứ tự nạp:** `engine-entry.js`, `session-entry.js`, `ui-entry.js` không sắp xếp lại
   tùy ý; `index.html` thứ tự `<link>` CSS cũng vậy (`ui-kit.css`/`redesign.css`/`auth-showcase.css`
   cố tình nạp cuối để ghi đè). Thêm file mới phải chèn đúng vị trí phụ thuộc.
3. **Atlas là hợp đồng:** giữ nguyên ID vật phẩm/pháp bảo và thứ tự ô của mọi atlas khi thay ảnh
   (`data/atlas-items.js`, `client/assets/item-index.js`, `skill-atlas.js`); đổi thứ tự ô = đổi đồ
   của người chơi trong bản lưu. `skill_names_100.txt` không phải ánh xạ đã xác minh.
4. **Runtime chỉ dùng WebP lossless cho raster** trong `media/assets/` (SVG/GIF/mp4 giữ nguyên
   định dạng). Nguồn PNG cần giữ thì để trong `asset-sources/`; convert bằng
   `tools/convert-runtime-png-to-webp.py` (xác nhận trùng pixel mới xóa PNG gốc runtime).
5. **Không đưa bí mật vào trình duyệt:** chỉ khóa publishable/anon ở frontend
   (`vite.config.mjs` chặn `sb_secret_*`); service-role/JWT secret chỉ ở env server/Edge.
   Khóa đóng gói media `MEDIA_PACK_KEY` (64 hex) cũng chỉ đặt ở env hệ thống build
   (Cloudflare Workers Builds) — không tiền tố `VITE_`, không commit; không đặt thì
   gói media suy khóa từ nội dung và build sẽ cảnh báo. Bundle release tự động gắn
   banner giữ quyền ở đầu mọi file JS/CSS trong `dist/`.
   CSP ở `index.html` + `_headers` phải đồng bộ slot `%HU_SUPABASE_CSP%`.
6. **Online-only:** không lưu tiến trình nhân vật xuống `localStorage` (chỉ tùy chọn thiết bị
   trong `sfx.js` được lưu cục bộ). Thời gian vắng mặt **không** tích lũy (đóng băng ở `rules/time.js`).
7. **Màu nhãn chỉ sửa ở `client/ui/labels.js`**; token/biến màu theo ngữ cảnh đọc ở `DESIGN.md`
   (Đồng Cổ ≠ Kim Sa, biến trang có thể đè biến nền tảng cùng tên).
8. **Layout không dùng một breakpoint duy nhất:** luật nằm ở `client/ui/layout.js`
   (`pickLayout`) + `css/landscape-ui.css`; giữ `prefers-reduced-motion`, safe-area, vùng chạm 44px.
9. **Hành trang/phẩm chất:** ánh xạ ô phẩm `data-q 0→green, 1→purple, 2→gold, 3→blue, khác→grey`
   là hiện trạng đã kiểm chứng (DESIGN.md) — không "sửa" theo quy ước màu phổ biến khác.
10. **Test đi kèm tính năng:** tính năng mới cần test trong `tests/` đúng mẫu
    (`<tính-năng>.test.cjs` cho luật, thêm `-ui` nếu đụng giao diện tĩnh) và chạy
    `npm run check` trước khi coi là xong. QA trình duyệt thật dùng `tools/local-play.py`
    (mock local, không bao giờ trỏ vào Supabase production để chụp/smoke).

---

## 7. Mẹo tra cứu nhanh

```bash
# File nào chứa một global/lệnh?
grep -rn "HU_GAME\|HU_UI" client engine data --include='*.js' | head
node tools/client-deps.cjs            # bản đồ cung cấp/dùng HU_* của classic scripts

# Lệnh này đi qua những đâu?
grep -rn "<commandName>" engine/protocol/commands.js engine/rules server client

# Màn hình này nạp CSS nào, sửa ở đâu?
grep -n "screens/<name>" client/ui-entry.js; grep -rn "<class>" css/

# File này có phải file sinh không?
head -5 <file>                        # header tự khai nguồn sinh/lệnh chạy lại

# Chạy đúng một nhóm test
node --test tests/combat.test.cjs tests/battle.test.cjs
```

---

## 8. Quy trình làm việc: task levels, file scoping, move fast

Prioritize speed and simplicity. Think only as much as the task level requires, no more.

### General rules

- Simple tasks: just do them. No analysis, no option lists, no long explanations.
- Do not use heavy analysis frameworks (5 Whys, pros/cons matrices, first-principles breakdowns) for everyday work.
- Pick the first reasonable approach and execute. Compare multiple approaches only if the user asks or the risk is high.
- Do not ask clarifying questions if you can make a reasonable guess. State the assumption in one line and continue.
- Make the smallest change that works. No refactors, extra features, or new dependencies beyond what was asked.

### Mandatory step: scope the files before editing

For EVERY task, before editing anything, define the scope:

1. Use `rg` / `grep` / `git ls-files` to find relevant files. Do not read the whole repo.
2. Write a short list in this form:
   - **Will edit:** files that definitely need changes
   - **May be affected:** callers or dependents (read-only, to check impact)
   - **Related tests:** test files to run or update
3. Edit only files in "Will edit". If you discover mid-task that another file must change, update the list and give the reason in one line before editing it.
4. Do not touch unrelated files, reformat other files, or edit generated files and lockfiles unless required.

Each level below has a file limit. If you exceed it, raise the task level.

### Task levels

#### Level 1: Trivial
**Examples:** fix a typo, rename a local variable, change one config value, edit a comment or doc, answer a question about the code.
- **Scope:** 1 file (max 2).
- **Approach:** scope with a single search command, edit immediately, no plan.
- **Verify:** review the diff; run lint or a quick test if available.
- **Report:** 1 to 2 lines.

#### Level 2: Easy
**Examples:** add a small function, add a field, fix a bug whose cause is clear from the error message, add a simple route.
- **Scope:** 1 to 3 files.
- **Approach:** list files to edit, read only those files, make the change, no long plan.
- **Verify:** run the test or command directly related to the change.
- **Report:** a few lines.

#### Level 3: Medium
**Examples:** add a small feature with logic and tests, fix a bug that needs reproduction to diagnose, change the behavior of one module.
- **Scope:** 3 to 6 files.
- **Approach:** scope with the three-part list (Will edit, May be affected, Related tests). Write a 3 to 5 bullet plan. Work in small steps.
- **Verify:** run the relevant module's tests; add or update tests for new behavior.
- **Report:** what changed, what was verified, assumptions if any.

#### Level 4: Hard
**Examples:** changes across multiple modules, changing an interface between components, a bug with no clear cause after 2 attempts, data migrations, scoped refactors.
- **Scope:** 6 to 15 files.
- **Approach:** full scoping, a phased plan. In each phase edit a small group of files, then verify before moving on. Make small commits per phase if permitted.
- **Verify:** run module tests and relevant integration tests, type-check, build.
- **Report:** summary by phase, remaining risks, how to roll back.

#### Level 5: Very hard / high risk
**Examples:** architecture changes, security, authentication, payments, deleting or altering real data, major framework upgrades.
- **Scope:** more than 15 files, or any sensitive area.
- **Approach:** STOP and present the plan and file list to the user before editing. Continue only after approval. Work on a separate branch, split into independent steps.
- **Verify:** full test suite and build; state clearly what could not be verified.
- **Report:** full report with risks and a rollback plan.

### Choosing the level

- Start at the lowest reasonable level. Raise it only with evidence (file limit exceeded, 2 failed attempts, sensitive area touched).
- If an approach fails twice, change approach or raise the level. Do not repeat the same attempt.
- State the chosen level in the first line of your response, for example: `Level 2, editing: src/api/user.ts, tests/user.test.ts`.

### Thinking budget

- Levels 1 to 2: effectively no separate thinking, act right away.
- Levels 3 to 4: write a short plan, then work. No long analysis before starting.
- Once you have enough information to act, act. Do not read extra files "just to be safe".

### Verification

- Run only the tests or commands related to the change; do not run the full suite unless needed (except at levels 4 to 5).
- If you cannot run a check, say so plainly. Never claim you ran something you did not.

### Safety (always required)

- Do not run destructive commands (`rm -rf`, `git reset --hard`, `git push --force`, dropping databases) without explicit approval.
- Check `git status` before editing; do not overwrite the user's uncommitted changes.
- Never print or send tokens or secrets.

### Reporting

Keep it short and consistent:

- Chosen level and the list of files changed
- How it was verified
- Assumptions or risks, if any
- If you need see screenshot image, delete image after watch it 

Do not paste back all the code you changed. Do not explain at length unless asked.

### Caveman plugin compatibility

The Caveman plugin is installed. It controls the style of prose replies (terse wording); this file controls the workflow (levels, file scoping, safety). They do not conflict.

- Follow Caveman style for explanations and reports.
- Keep these exact and never compress them: file paths, code, commands, error messages, and the first-line level and file list (for example `Level 2, editing: src/api/user.ts`).
- Safety warnings and approval requests (destructive commands, Level 5 plans) must be clear and complete, even in caveman mode.
- If Caveman style would make a risk or an assumption ambiguous, write that part in normal clear sentences.

### Karpathy guidelines (skill)

When writing, reviewing or refactoring code, load the `karpathy-guidelines` skill
(`.claude/skills/karpathy-guidelines/SKILL.md`). Where it conflicts with this file
(for example, when to ask questions), this file wins.
