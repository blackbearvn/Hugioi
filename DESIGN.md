---
name: Hư Giới
description: "Dạ Nguyệt Tiên Các: cảnh tu tiên, khung kim cổ và điều khiển rõ ràng."
colors:
  primary: "#c9a24e"
  gold: "#e6bd5c"
  jade: "#62b49d"
  jade-bright: "#7fe0ae"
  cinnabar: "#d0553d"
  danger: "#ff8f7a"
  cyan: "#9cc4ff"
  ink: "#0c1013"
  slate: "#161c21"
  rule: "#2c363d"
  paper: "#ebe2cd"
  dim: "#a5a99f"
  navy-bg: "#070b14"
  navy-panel: "#0f1727"
  cool-text: "#e4ebf5"
  cool-muted: "#a9b9d0"
  field-bg: "#06080b"
  gold-ink: "#3b2a0c"
  kit-paper: "#eadfc3"
  chat-ink: "#352719"
  chat-muted: "#65513c"
typography:
  display:
    fontFamily: '"Fz Truyen Ky","Noto Serif","Source Serif 4",Georgia,serif'
    fontSize: "clamp(34px,4.6vw,52px)"
    fontWeight: 400
    lineHeight: 1.05
  headline:
    fontFamily: '"Fz Truyen Ky","Noto Serif","Source Serif 4",Georgia,serif'
    fontSize: "clamp(32px,3.4vw,42px)"
    fontWeight: 400
    lineHeight: 1.15
  title:
    fontFamily: '"Fz Truyen Ky","Noto Serif","Source Serif 4",Georgia,serif'
    fontSize: "26px"
    fontWeight: 400
    lineHeight: 1.2
  tab:
    fontFamily: '"Fz Truyen Ky","Noto Serif","Source Serif 4",Georgia,serif'
    fontSize: "21px"
    fontWeight: 400
    lineHeight: 1.2
  body:
    fontFamily: '"Be Vietnam Pro","Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",Arial,sans-serif'
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: '"Be Vietnam Pro","Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",Arial,sans-serif'
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.55
  button-kit:
    fontFamily: '"Be Vietnam Pro","Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",Arial,sans-serif'
    fontSize: "15px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.01em"
rounded:
  none: "0px"
  fine: "2px"
  compact: "3px"
  tag: "6px"
  input-base: "9px"
  legacy-card: "14px"
  pill: "30px"
spacing:
  micro: "4px"
  control-gap: "6px"
  field-gap: "7px"
  action-gap: "8px"
  compact: "10px"
  row: "12px"
  content-compact: "14px"
  content: "24px"
  section: "26px"
  column: "40px"
components:
  button-primary:
    textColor: "{colors.gold-ink}"
    typography: "{typography.button-kit}"
    rounded: "{rounded.none}"
    padding: "4px 0"
  button-secondary:
    textColor: "{colors.kit-paper}"
    rounded: "{rounded.none}"
    padding: "4px 0"
  button-danger:
    textColor: "#ffb9aa"
    rounded: "{rounded.none}"
    padding: "4px 0"
  button-auth:
    backgroundColor: "{colors.primary}"
    textColor: "#1a1409"
    rounded: "{rounded.fine}"
  button-creation:
    textColor: "{colors.gold-ink}"
    rounded: "{rounded.compact}"
    padding: "4px 0"
    height: "52px"
  field-auth:
    backgroundColor: "{colors.field-bg}"
    textColor: "{colors.paper}"
    rounded: "{rounded.fine}"
    padding: "12px 14px"
  field-base:
    backgroundColor: "#101217"
    textColor: "{colors.cool-text}"
    rounded: "{rounded.input-base}"
    padding: "10px 12px"
  card-page:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0px"
  tag:
    backgroundColor: "#191d26"
    textColor: "#b5b8be"
    rounded: "{rounded.tag}"
    padding: "2px 7px"
  quest-tab:
    backgroundColor: "transparent"
    textColor: "{colors.dim}"
    padding: "4px"
  quest-tab-active:
    textColor: "#f3dca2"
  modal:
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "18px 14px 14px"
    width: "min(560px,100%)"
  inventory-slot:
    backgroundColor: "transparent"
    rounded: "{rounded.none}"
    padding: "2px"
  chat-message-paper:
    textColor: "{colors.chat-ink}"
    rounded: "{rounded.none}"
    padding: "4px 0 3px"
  chat-message-own:
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "4px 0 3px"
  switch:
    rounded: "{rounded.none}"
    width: "46px"
    height: "22px"
---

# Design System: Hư Giới

## Overview

**Creative North Star: "Dạ Nguyệt Tiên Các"**

Một tiên các dưới ánh trăng: huyền ảo, tĩnh tại và có trang sức kim cổ. Cảnh sơn thủy, kiến trúc và nhân vật tạo thế giới; chữ thư pháp, mực tối và điểm đồng nối giao diện với thế giới ấy. Người chơi vẫn đọc tên, tài nguyên và hành động bằng các cụm điều khiển gọn, có thứ bậc.

Cảnh là lớp chính; HUD bán trong suốt nằm phía trước, còn cửa sổ nổi được phân tách bằng bóng tối rõ rệt. Triết lý thành phần đã xác nhận là **“Ornate frames, quiet content, clear actions”**: khung có hoa văn, nội dung yên, hành động rõ. Giữ khác biệt giữa khung ngoài trang trí và các phần nội dung phẳng bên trong.

**Key Characteristics:**
- Cảnh nền và nhân vật là tài nguyên hình ảnh thật; lớp phủ mực giúp chữ đọc được.
- Tiêu đề bút lông đi cùng nội dung sans-serif hỗ trợ tiếng Việt.
- Đồng Cổ và Kim Sa dẫn mắt; Ngọc Bích và Chu Sa mang ý nghĩa trạng thái theo ngữ cảnh.
- Khung ảnh co giãn chín vùng, ô phẩm chất và công tắc minh họa tạo dấu ấn game.
- Mật độ gọn; danh sách và thông số thường dùng đường phân cách thay vì thẻ lồng nhau.

Ghi nhận ngày 2026-12-01 từ thứ tự stylesheet trong `index.html`, các tệp `css/`, `client/ui/layout.js` và ảnh Chromium ở 1440×900, 390×844. Đã xem đăng nhập, cảnh tu luyện, hành trang và cài đặt. Đây là bản chụp hệ thống hiện hành; không phải thiết kế thay thế. Các tên màu và ẩn dụ trên do chủ dự án xác nhận.

## Colors

Màu mực lam và giấy ngà giữ nền tĩnh; sắc kim ấm làm điểm nhấn trên cảnh và khung tối. Giá trị trong frontmatter là lớp token chuẩn, còn các tên dưới đây giải thích cách dùng.

### Primary
- **Đồng Cổ** (`primary`): điểm nhấn của đăng nhập, menu, đường gạch chân và viền chức năng. Đồng bộ các biến bronze có tiền tố theo màn hình.
- **Kim Sa** (`gold`): số liệu quan trọng, trạng thái và chữ nhấn ở các thành phần dùng bảng màu nền tảng. Khác Đồng Cổ; không thay thế hai màu hàng loạt.

### Secondary
- **Ngọc Bích** (`jade`): trạng thái thuận lợi và thành phần có sắc ngọc trong các trang nội dung.
- **Ngọc Bích sáng** (`jade-bright`): biến ngọc của lớp nền tảng; giữ theo ngữ cảnh kế thừa.
- **Lam Nguyệt** (`cyan`): liên kết và thông tin lạnh trong lớp nền tảng.

### Tertiary
- **Chu Sa** (`cinnabar`): dấu chọn, thông báo và điểm nhấn cảnh báo trong hệ màu trang.
- **San Hô cảnh báo** (`danger`): chữ lỗi/cảnh báo của lớp nền tảng. Màu chữ trên nút nguy hiểm của bộ ảnh là một biến riêng trong component token.

### Neutral
- **Mực Dạ Lam** (`ink`), **Phiến Lam** (`slate`), **Đường Mực** (`rule`): nền trang, lớp bề mặt và đường chia.
- **Giấy Ngà** (`paper`), **Tro Trầm** (`dim`): chữ chính và thông tin phụ trên các màn dùng hệ mực ấm.
- **Dạ Lam nền tảng** (`navy-bg`, `navy-panel`), **Sương Lam** (`cool-text`, `cool-muted`): hệ màu nền tảng còn được dùng và kế thừa trong game.
- **Lòng ô mực** (`field-bg`): nền ô đăng nhập. **Mực trên kim** (`gold-ink`) và **Giấy trên lam** (`kit-paper`): chữ trên hai loại nút minh họa.
- **Mực trên giấy chat** (`chat-ink`, `chat-muted`): nội dung và thời gian trên khung giấy ngà được cắt từ ảnh chủ dự án cung cấp; không dùng chữ sáng của nền lam trên giấy này.

**The Contextual Palette Rule.** Đọc token theo màn hình: biến màu mực/giấy/ngọc trong trang có thể ghi đè biến nền tảng cùng tên. Giữ đúng phạm vi biến khi tái sử dụng thành phần.

Màu tài nguyên và phẩm chất tiếp tục theo gradient và ảnh hiện có. Các dải tám sắc độ trong sidecar là mẫu tham khảo được sinh cho bảng màu, chưa phải scale đang triển khai trong CSS.

## Typography

**Display Font:** Fz Truyen Ky, với chuỗi serif dự phòng trong token. Font được nhúng từ `media/fonts/fz-truyen-ky.woff2`.

**Body Font:** chuỗi Be Vietnam Pro → Segoe UI → system-ui và các sans-serif dự phòng. Mã hiện tại chỉ khai báo stack này; không có tệp Be Vietnam Pro trong `media/fonts/`. Vì vậy không coi sự có mặt của font này trên mọi thiết bị là bảo đảm.

**Character:** Chữ bút lông tạo khí chất ở tên nhân vật, tên cảnh giới, tiêu đề nhóm và tab. Nội dung, nhãn form, số liệu và các hành động nhỏ giữ sans-serif dễ quét. Không có một font mono chung cho toàn hệ thống.

### Hierarchy
- **Display:** tên nhân vật, dùng token `display`; thu phóng theo chiều rộng.
- **Headline:** tiêu đề đăng nhập co giãn fluid theo chiều cao khung nhìn, khoảng (26–40px) trên desktop và (30–36px) trên mobile; không dùng breakpoint riêng cho từng màn.
- **Title:** tiêu đề nhóm nội dung phẳng, dùng token `title`; nhóm nhỏ trong popup có biến thể (22px).
- **Tab:** tab nhân vật trên desktop dùng token `tab`; ở màn hẹp có biến thể (18px) hoặc được thay bằng dropdown sans-serif.
- **Body / Label:** dùng token tương ứng. Thông tin phụ thường ở khoảng (12–14px); nhãn HUD dày có thể nhỏ hơn. Đoạn giới thiệu trang có giới hạn dòng (70ch) nơi CSS đã quy định.
- **Button:** nút bộ ảnh vàng dùng token `button-kit`; nút lam/nguy hiểm dùng trọng lượng (750). Nút đăng nhập là biến thể thư pháp, thường (24px) và thay đổi khi màn thấp.

**The Calligraphy and Data Rule.** Giữ thư pháp cho các vai trò đã có; số liệu, nội dung dài và nhãn điều khiển nhỏ theo sans-serif của thành phần tương ứng. Không suy từ font tiêu đề thành font cho toàn trang.

## Layout

Bố cục chơi là một cảnh phủ viewport với các lớp điều khiển neo theo layout. `client/ui/layout.js` quyết định bằng tỉ lệ rộng/cao: dưới (0.85) là portrait; wide khi rộng ít nhất (900px) và tỉ lệ ít nhất (1.15), hoặc rộng ít nhất (700px), cao không quá (520px), tỉ lệ ít nhất (1.5); các trường hợp còn lại là landscape. Chiều cao không quá (560px) kích hoạt nhiều quy tắc gọn riêng. Không thay logic này bằng một breakpoint mobile duy nhất.

- **Desktop wide:** bảng trạng thái góc trên trái, menu lưới năm cột góc trên phải và bảng nhiệm vụ góc dưới trái. Menu rộng (268px), bảng trạng thái rộng (278px) trong trạng thái desktop đã kiểm tra; màn thấp có biến thể hẹp hơn. Cảnh vẫn phủ toàn màn hình.
- **Portrait:** trạng thái gọn ở đầu, điều hướng ở đáy, nội dung trang cuộn riêng. Điều hướng trang và tab phụ có dropdown. Chừa safe-area và chỗ cho điều khiển cố định.
- **Landscape:** dùng các quy tắc HUD gọn và điều hướng riêng trong `css/landscape-ui.css`; chưa kiểm tra trực quan layout này trong lượt ghi nhận.
- **Trang nội dung:** vùng nhân vật có max-width (1120px), lề ngang desktop (24px), lề hẹp (14px). Các nhóm phẳng thường cách nhau bằng token `section`, không phải một lưới 8px bắt buộc.
- **Đăng nhập:** cảnh video phủ toàn màn hình; cột tiên tịch rộng (400px) neo trái, logo ở đầu cột và biểu mẫu tự canh giữa; phần bên phải để trống cho cảnh. Tiêu đề và phụ đề chạy hiệu ứng typewriting, tôn trọng reduced-motion. Khoảng cách, cỡ chữ và chiều cao điều khiển co giãn fluid theo chiều cao viewport (`clamp()` + `svh`), nên biểu mẫu luôn vừa màn hình desktop mà không cần breakpoint theo từng kích thước; về một cột khi rộng không quá (740px).
- **Tải ban đầu:** poster đăng nhập và logo responsive hiện trước. Video đăng nhập bắt đầu sau tương tác đầu tiên; CAPTCHA chuẩn bị khi tương tác với form và vẫn là điều kiện gửi khi đã bật. Dữ liệu, engine và giao diện game chỉ nạp sau khi xác thực tài khoản và chính sách, trước khi mở menu. Ảnh cảnh, nhân vật và hiệu ứng được tải theo lúc dùng, không chờ toàn bộ manifest trước màn đăng nhập.
- **Tạo nhân vật:** ở chiều rộng không quá (760px), hoặc landscape cao không quá (520px), dùng bốn bước “Khởi nguyên / Đạo thân / Đạo lộ / Thiên phú”. Chỉ bước hiện hành tương tác được; giữ hành vi `inert` và xác thực tên.

Spacing frontmatter ghi các giá trị dùng lại đã quan sát; padding theo component vẫn là thẩm quyền ở từng vị trí. Các vùng chạm coarse-pointer có quy tắc tối thiểu (44px), đôi khi mở rộng bằng pseudo-element mà không đổi kích thước nhìn thấy.

## Elevation & Depth

Cảnh dẫn dắt chiều sâu; HUD bán trong suốt và lớp mực giữ chữ ở phía trước. Cửa sổ dùng bóng tối cấu trúc để tách lớp, còn nhiều phần nội dung bên trong không có bóng hoặc nền riêng. Texture giấy, viền kim và gradient tài nguyên là những vật liệu đang có, không phải yêu cầu phủ chúng lên mọi vùng trống.

### Shadow Vocabulary
- **Khung đăng nhập:** `0 20px 70px #0009`, đi cùng kính mờ desktop (14px) và lớp nền bán trong suốt.
- **Menu / bảng nhiệm vụ desktop:** `0 6px 22px #0009`.
- **Khung cửa sổ bộ ảnh:** `filter: drop-shadow(0 16px 36px #000c)`.
- **Hộp thoại bộ ảnh:** `filter: drop-shadow(0 18px 40px #000c)`; bóng box-shadow thông thường được tắt trong quy tắc kit, nhưng một số selector trạng thái đặc hiệu hơn vẫn có bóng riêng.

**The Framed Outside, Quiet Inside Rule.** Dùng vật liệu và bóng theo khung ngoài đang có; phần nội dung trang dùng tiêu đề, đường kẻ và khoảng trống. Không phục hồi bóng/thẻ bo của CSS cũ vào những phần đã được làm phẳng.

Chuyển động phản hồi thường ở (150–220ms), popup vào khoảng (260ms), chuyển trang có biến thể (350ms). Cảnh có chuyển động môi trường dài hơn. Giữ `prefers-reduced-motion`, `reduced-motion` và `device-reduced-motion` theo các module hiện có; lớp tinh chỉnh chung rút animation/transition về (.01ms) khi giảm chuyển động.

## Shapes

Khung chức năng thường vuông hoặc chỉ bo nhẹ theo `none`, `fine`, `compact`. Hình dáng nhìn thấy của nút, popup và ô vật phẩm đến từ ảnh khung chín vùng; CSS radius bằng không không có nghĩa là vẽ một hình chữ nhật phẳng thay ảnh. Nút vàng/lam dùng vùng viền (10px 26px); popup dùng (26px), giảm còn (20px) trên màn hẹp. Giữ các lát và góc ảnh đúng tỉ lệ.

Bo tròn vẫn có chủ đích ở chip, nút điều hướng trang dạng viên, các lớp thẻ cũ và một số HUD. Các token `legacy-card`, `pill`, `input-base` mô tả các biến thể còn tồn tại, không phải chỉ thị chuẩn hóa mọi màn thành cùng một radius. Không đổi tên/nội suy phẩm chất từ hình dáng hay thứ tự màu.

## Components

### Buttons

**Cảm giác:** khung kim cổ, chữ rõ và phản hồi có độ nảy nhỏ.

- **Chính:** bảng vàng của bộ ảnh, chữ Mực trên kim. Ảnh `btn_gold_up / hover / down / off.webp` là bốn trạng thái; dùng border-image với slice (29 72 fill), width (10px 26px), padding theo token `button-primary`.
- **Phụ:** cùng cấu trúc nhưng dùng bộ `btn_navy_*`, chữ Giấy trên lam. Nút nguy hiểm dùng khung lam và chữ đỏ nhạt, không đổi thành nút đỏ đặc.
- **Hover / Active:** nhấc lên (1px) khi hover, hạ xuống (1px) khi nhấn; trạng thái khóa đổi sang ảnh off. Nút full-width của kit có min-height (52px).
- **Đăng nhập:** biến thể riêng, nền Đồng Cổ phẳng, bo nhẹ, thư pháp; không áp khung ảnh game cho form này.
- **Tạo nhân vật:** biến thể `button-creation` giữ góc (3px) theo quy tắc ngữ cảnh đã kiểm tra, dù nút kit chung khai báo radius bằng không.
- **Focus:** giữ outline vàng và outline-offset theo ngữ cảnh; toàn cục dùng (2px / 2px), màn đăng nhập có ghi đè riêng.

### Chips / Tags

Tag nhỏ có viền, nền lam tối, radius và padding theo token `tag`. Pill trạng thái có biến thể Kim Sa/Ngọc Bích. Không coi mọi tag là bộ lọc hoặc tự thêm trạng thái chọn nếu chức năng hiện tại không có.

### Cards / Containers

**Cảm giác:** phần nội dung yên bên trong khung có trang sức.

Trong các trang nhân vật, thế giới, nhiệm vụ, nghề phụ và cài đặt, card là nhóm phẳng: nền trong suốt, không bóng, không viền bao, padding theo `card-page`. Tiêu đề thư pháp có đường kẻ dưới; hàng chỉ số/danh sách thường dùng đường chấm, nhãn trái và giá trị phải. Thẻ nền tảng còn xuất hiện ở ngữ cảnh khác; sao chép thành phần cùng ngữ cảnh trước khi chọn biến thể.

### Inputs / Fields

Ô đăng nhập của cổng tiên tịch dùng nền mực, viền Đồng Cổ mảnh, bo góc (12px), min-height fluid (36–48px theo chiều cao viewport); focus đổi viền Đồng Cổ sáng và thêm bóng viền (3px). Nút chính và nút phụ bo góc (10px) để đồng bộ với ô nhập. Ô/select nền tảng dùng `field-base`, có radius lớn hơn; không áp radius form đăng nhập cho mọi bộ lọc. Ghi chú lỗi giữ gần trường bằng màu cảnh báo; trạng thái khóa giữ hành vi native và quy tắc của thành phần.

### Navigation

Menu đầu game là danh sách chữ thư pháp trên cảnh; hover/focus có vạch Chu Sa bên trái và chữ kim sáng. Trong game, desktop dùng lưới biểu tượng góc trên phải; portrait dùng thanh đáy. Trang nội dung có hàng điều hướng/back, đổi thành menu thả xuống ở layout không-wide. Tab nội dung desktop dùng gạch chân; tab nhiệm vụ dùng chữ sans-serif, chữ vàng và gạch chân khi chọn. Giữ text/ARIA hiện hành cùng tín hiệu màu.

### Dialogs / Floating Windows

Hộp thoại dùng ảnh `panel_navy_md.webp`, lớp shade tối và tiêu đề thư pháp. Nút đóng dùng `btn_close.webp`. Chi tiết vật phẩm canh trái và có hàng thông số; hộp xác nhận có thể canh giữa. Cửa sổ nổi và trang toàn màn hình có các selector riêng; giữ kích thước, hành vi cuộn và độ đặc hiệu của từng loại.

### Inventory / Equipment

Ô túi dùng ảnh nền khung phẩm chất; hover/focus tăng brightness (1.22), chọn dùng `slot_select.webp`. Ánh xạ hiện tại là `data-q=0 → green`, `1 → purple`, `2 → gold`, `3 → blue`; các trường hợp khác dùng grey. Ô trang bị dùng `slot_base.webp`. Giữ ID, vị trí atlas, hình vật phẩm và số lượng; không suy chất lượng theo một quy ước màu phổ biến khác.

### Chat

Khung Truyền Âm dùng hai hình chữ nhật cắt nguyên bản từ ảnh trong suốt do chủ dự án cung cấp ngày 2026-12-01. `media/assets/ui/chat/panel_navy.webp` là khung lam cho cửa sổ và tin của người chơi; `message_paper.webp` là khung giấy ngà cho tin nhận. Cả hai là WebP lossless, dùng border-image chín vùng để góc mây và viền vàng không bị kéo giãn theo nội dung. Nguồn, tọa độ crop và hash nằm tại `asset-sources/ui/chat/`.

Chữ tin nhận dùng `chat-ink`, thời gian dùng `chat-muted`; tên/cảnh giới giữ hệ nhãn hiện hành trên một nền lam nhỏ để bảo đảm đọc được. Tin của người chơi và tin quản trị dùng khung lam với chữ sáng. Giữ bố cục trái/phải, trạng thái chờ gửi, kênh, nhật ký, composer, kéo/đổi cỡ và hành vi bàn phím. Màn hẹp hoặc thấp dùng lát viền nhỏ hơn; không kéo nguyên ảnh để thay cơ chế co giãn.

### Switches

Công tắc là input checkbox/role switch với kích thước theo token `switch`; dùng ảnh `switch_off / on / disabled.webp`. Hover tăng brightness (1.15). Giữ checked, disabled, nhãn và thao tác bàn phím; không thay bằng hình trang trí không tương tác.

## Do's and Don'ts

### Do:
- **Do** lấy giao diện đã render và thứ tự stylesheet trong `index.html` làm bằng chứng khi CSS có nhiều lớp ghi đè.
- **Do** giữ cảnh làm nền chính, lớp điều khiển đọc được và khung ngoài mang trang sức đúng ngữ cảnh.
- **Do** dùng thư pháp cho tiêu đề và sans-serif cho nội dung/số liệu theo vai trò đang có.
- **Do** dùng ảnh kit cùng đủ trạng thái, bảo toàn tỉ lệ lát viền và ánh xạ phẩm chất.
- **Do** giữ focus bàn phím, safe-area, vùng chạm và tùy chọn giảm chuyển động.

### Don't:
- **Don't** dùng gradient đỏ cũ làm nút chính chỉ vì thấy khai báo sớm trong stylesheet; bộ ảnh nạp cuối đang thay thế nó.
- **Don't** thêm thẻ bo, bóng hoặc nền vào các nhóm nội dung đã được làm phẳng.
- **Don't** gom Đồng Cổ/Kim Sa hay Ngọc Bích theo trang/nền tảng thành một token chung mà không kiểm tra phạm vi.
- **Don't** coi font Be Vietnam Pro là tài nguyên đã được nhúng, hoặc đổi toàn bộ chữ thành thư pháp.
- **Don't** đảo màu phẩm chất, đổi atlas hay thay khung minh họa bằng một border CSS gần giống.
