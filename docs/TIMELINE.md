# Mercantor — Timeline phát triển

Nhật ký tiến trình dự án theo ngày, từ lúc dựng dự án (19/08/2026) đến 09/11/2026.

**Nguồn:** lịch sử chat với Claude Code (một phiên duy nhất, 19/08 → 09/11), git log của nhánh `main` và các nhánh khác, `docs/DECISIONS.md` (D-001 → D-054) và trạng thái code hiện tại. Mọi giờ đều theo **giờ Việt Nam (GMT+7)**. Mã commit ghi trong ngoặc. Những việc không để lại commit (thao tác trên database production, tài liệu gửi đi, deploy) được ghi từ lịch sử chat.

## Tổng quan

| | |
|---|---|
| Thời gian | 19/08/2026 → 09/11/2026, 29 ngày có hoạt động |
| Commit trên `main` | 82, commit đầu `877ed58` (06/09), commit cuối `59074ca` (21/10); đã push hết lên `origin/main` |
| Nhánh phụ | `feature/vietinbank-ocr-import`: 3 commit ngày 10/09, tách khỏi `main` vì làm nhầm dự án |
| Quyết định kỹ thuật | 54 mục trong `docs/DECISIONS.md` |
| Production | Web trên Vercel (`mercantor.co`), DB Supabase Postgres, worker trên Railway |

| Giai đoạn | Thời gian | Nội dung chính |
|---|---|---|
| 0. Dựng dự án | 19/08 | Dựng "Relay" (AHN × SHOPLINE Migration Portal) từ requirement và docs của AHN Orbit |
| 1. Hoàn thiện brief | 03/09 → 06/09 | Test, email, upload file, change request, SLA, analytics; commit đầu tiên |
| 2. Customer-facing | 06/09 → 08/09 | Đổi tên thành Mercantor, bảo mật, multi-tenant, OAuth Slack/ClickUp |
| 3. Lên production | 09/09 → 11/09 | Vercel + Supabase + Railway, sửa lỗi deploy, đồng bộ ClickUp hai chiều |
| 4. Phân quyền và hoá đơn | 13/09 → 18/09 | Platform admin, ẩn số tiền với SHOPLINE, tự tính hoá đơn, role Designer |
| 5. Site QA và giao diện | 21/09 → 05/10 | Site QA, chụp before/after tự động, kiểm tra chính tả bằng Gemini, đại tu UI |
| 6. Merchant portal | 07/10 → 16/10 | Bảo mật/E2E, merchant chưa có project, quản lý merchant, project demo, sửa portal theo file đề xuất |
| 7. Chỉnh Site QA | 21/10 → 22/10 | Check trên link after, khung before/after, dọn dữ liệu demo |

---

## Giai đoạn 0 — Dựng dự án

### 19/08/2026
- **Yêu cầu:** dựa vào docs của dự án cũ (AHN Orbit), dựng lại một dự án mới theo requirement, ưu tiên UI/UX vì hướng tới khách hàng quan trọng.
- Dựng **Relay — AHN × SHOPLINE Migration Portal**:
  - monorepo pnpm gồm `apps/web` (Next.js 15, React 19), `apps/worker` (BullMQ) và 9 package;
  - Postgres 17 + Prisma (27 model), Redis, đăng nhập email/mật khẩu với session lưu trong DB.
- Docs cũ được chuyển vào `docs/_legacy-ahn-orbit/`. Ghi 25 quyết định nền tảng D-001 → D-025: stage machine, tính SLA và thời gian trễ theo người chịu trách nhiệm, health, quyền xem comment, outbox, tiền lưu bằng đơn vị nhỏ nhất…
- Đưa 8 URL để chụp screenshot giới thiệu: dashboard, project overview, timeline, scope, access, blockers, handoff, billing/introduction.
- Lúc này dự án chưa có git.

*20/08 → 02/09: không có hoạt động.*

## Giai đoạn 1 — Hoàn thiện brief

### 03/09/2026
- Bắt đầu lại theo danh sách việc trong `docs/HANDOFF.md`, làm liên tục theo các lệnh "tiếp tục theo plan":
  - bộ integration test chạy server action thật trên Postgres thật (D-026);
  - email cho 4 loại thông báo quan trọng, đi qua outbox (D-027);
  - upload file lên S3/MinIO, kiểm tra loại file thật bằng byte đầu file (D-028 → D-030);
  - change request có định giá, duyệt và tạo dòng hoá đơn (D-031);
  - trả lời theo thread, nút đính kèm trong comment, trang approvals của portal thành một pipeline (D-032 → D-034);
  - sửa thẻ link lồng nhau (D-035), tạo task ClickUp từ issue (D-036).
- Tổng kết những gì đã làm.

### 04/09/2026
- Test cho processor của worker (D-037).
- Tự động gửi yêu cầu duyệt khi đổi stage (D-038).
- Gửi Slack DM cho thông báo khẩn (D-039).
- Xuất CSV danh sách project (D-040).
- Bảng ghi nhận vi phạm SLA chính thức (D-041).

### 06/09/2026
- 04:28: biểu đồ xu hướng trong Analytics (D-042).
- **05:01: commit đầu tiên** "Initial commit: Relay portal, Phase 1 + Phase 2 complete" (`877ed58`, 294 file, khoảng 53.600 dòng).
- 05:30: rà soát thủ công D-031 → D-042, sửa 5 lỗi (D-043, `9ce2fd4`).
- 20:28: rà toàn bộ requirement. Việc cần làm thủ công đưa vào `TODO.md`, việc để nâng cấp sau đưa vào `FUTURE-WORK.md` (`56f76c9`).

## Giai đoạn 2 — Customer-facing

### 07/09/2026
- Khởi động lại server để đăng nhập. Soạn kế hoạch thuyết trình demo.
- Sửa lỗi click menu trên navbar bị đứng (D-044, `b9ca2af`).
- Thêm UI nối project với Slack và ClickUp (D-045, `c877be4`). Lấy `CLICKUP_TEAM_ID`, gợi ý tên các channel Slack và danh sách status ClickUp cần tạo.
- Sửa lỗi lượt retry outbox âm thầm hỏng do dấu hai chấm trong job id của BullMQ (D-046, `1ac1633`). Đây là lý do stage đổi trên app mà task ClickUp không chuyển.
- Modal mở lệch góc trên trái → căn giữa (D-047, `5dc11fd`). Menu user của merchant bị tràn khỏi màn hình (D-048, `caa4592`).
- **Đổi tên sản phẩm Relay → Mercantor** (D-049, `6e88a71`).
- Rà bảo mật, sửa 2 lỗ hổng thật và thêm security header (D-050, `fc7394f`).
- **Chuyển thành sản phẩm customer-facing** (D-051, `1098c6f`): tự tạo tài khoản, mời người dùng, giới hạn số lần đăng nhập.
- **Multi-tenant** (D-052, `276762a`): mỗi agency là một Organization riêng, tự nhập key tích hợp và key được mã hoá trong DB.
- 23:57: nút **"Connect" bằng OAuth** cho Slack và ClickUp, không cần dán token (D-053, `2f9e788`).

### 08/09/2026
- Rà quyền của mọi server action và API route, đóng 5 chỗ rò dữ liệu giữa các tổ chức (D-054, `908d015`).

## Giai đoạn 3 — Lên production

### 09/09/2026
- Liệt kê các biến env cần cho production.
- **Deploy worker lên Railway** (`119ade7` → `72cedd7`, 9 commit trong buổi sáng): cấu hình IaC, Dockerfile, Prisma generate khi cài đặt, healthcheck `/api/health`, `PORT`.
- Ghi lại các lỗi thường gặp khi dùng Supabase: pooler, IPv6, pgbouncer (`40fd9cc`).
- **Lỗi 500 trên Vercel** (`/set-password`): thiếu Prisma engine cho runtime `rhel-openssl-3.0.x`. Sửa bằng `binaryTargets` (`f828212`) rồi `outputFileTracingIncludes` (`930e28b`), sau đó kiểm tra trên production bằng script `verify-production`.
- Production: tạo tài khoản `phong@ahnmedia.com` (AHN_ADMIN). Xác nhận schema Supabase đã khớp local. **Không ghi đè** production bằng DB local vì DB local chỉ có dữ liệu demo và rác từ test. Giải thích luồng tạo dữ liệu thật: tài khoản SHOPLINE, merchant, gán project.
- Viết **user guide tiếng Anh** cho cả Merchant, AHN và SHOPLINE, gộp trong một file, có kèm tài khoản mẫu (`docs/merchant-guide.html`).
- Đẩy dữ liệu mẫu lên production để test.
- Web phản hồi chậm vì Vercel chạy ở Mỹ (iad1) → chuyển region sang Singapore (`7f575f8`, `291f80c`).
- 20:05: đổi 3 tài khoản demo trên production thành `ahn@demo.com`, `shopline@demo.com`, `merchant@demo.com` (mật khẩu chung `Demo123@`).

### 10/09/2026
- Làm tính năng **import giao dịch VietinBank từ ảnh chụp (OCR)** (`6f790fc`, `1589794`, `ec4f392`). Sau đó phát hiện **làm nhầm dự án**: tính năng được tách sang nhánh `feature/vietinbank-ocr-import`, `main` trở về trạng thái trước đó.

### 11/09/2026
- Khi key riêng của tổ chức không dùng được thì dùng key trong environment (`9622fbe`). Đã kiểm tra với các tài khoản lỗi key và không có key.
- **Đồng bộ status ClickUp hai chiều**: kéo task trên ClickUp thì stage trên Mercantor đổi theo, giới hạn trong các stage project đã chọn (`d91373b`, webhook `5efcba1`).

*12/09: không có hoạt động.*

## Giai đoạn 4 — Phân quyền và hoá đơn

### 13/09/2026
- Asset có **thông số yêu cầu** (loại file, kích thước, dung lượng tối đa) do AHN nhập và merchant nhìn thấy (`a65a0cf`).
- **SHOPLINE không còn xem được invoice** (`9691d23`).
- Màn hình **cấu hình nền tảng** cho PLATFORM_ADMIN (`421485b`, `16dcc20`).

### 14/09/2026
- Ẩn ô "Has AHN been paid?" (`818e554`) và chặn số tiền hoá đơn lộ ra cho SHOPLINE qua activity feed (`ecc575e`).
- Production: tạo `admin@demo.com` làm platform admin.
- PLATFORM_ADMIN tạo tài khoản, sửa, khoá và gửi lại link (`fe7825a`, `bf0f334`). Sau đó **thu hẹp PLATFORM_ADMIN** chỉ còn quản trị nền tảng và tài khoản, không xem project, invoice hay delivery (`a0433d5`).
- **Tạm tắt email giới thiệu** gửi cho merchant (`179a5a7`). Đến nay vẫn đang tắt.
- **Dọn database production:** xoá 7 project demo, các tổ chức và tài khoản test, log và invoice cũ. Giữ lại `admin@`, `ahn@`, `shopline@`, `merchant@demo.com`.
- Admin của tổ chức sửa được role của nhân viên mình (`5105067`). Production: `ahn@demo.com` thành AHN organization admin, đổi tên thành "AHN Admin".
- Ô chọn người hiển thị "Role – Tên" (`9efb369`). Cập nhật của AHN mặc định là nội bộ (INTERNAL_AHN); thêm sửa comment (`639c4de`).

*15/09: không có hoạt động.*

### 16/09/2026
- Theo góp ý của Bryan và Maggie (hoá đơn đang bắt nhập quá nhiều):
  - tự tính % theo giá trị hợp đồng và sửa lỗi crash khi đánh dấu PAID (`7dc13ef`);
  - tự điền tên milestone và số hoá đơn theo dạng `[mã project]-0001` (`d04a687`);
  - trạng thái hoá đơn suy ra từ số tiền đã trả, bỏ dropdown chọn tay (`f8489c0`).
- Sửa cấu hình tracing để deploy không vượt giới hạn 12 serverless function của gói Vercel Hobby (`d0cd895`).

### 17/09/2026
- Thêm **role AHN Designer** và tab Design trên trang People (`8793fad`). Tạo tài khoản cho Lynn (`mylinh@ahnmedia.com`).
- Thêm trường designer khi assign người vào project (`e8d2af1`).
- Sửa được ngày bắt đầu của project (`6035755`).
- Xoá được invoice, nhưng không xoá được invoice đã trả (`dc44a24`).
- Sửa Outstanding = 0 sai ở PRJ-0008 (`f074c53`).

### 18/09/2026
- Sửa tiếp lỗi Outstanding ở trang Invoices tổng (`be9b68a`). Thêm dòng Total Invoicing (`05883eb`). Làm rõ khoản quá hạn và phần chênh lệch giữa outstanding và số đã xuất hoá đơn (`4684a13`).
- Conversation hiển thị giờ UTC tuyệt đối kèm "time ago" (`c1fcce2`).
- Sửa và gỡ người trên trang People, có permission riêng (`0dbddb2`).
- Production: `bryan@ahnmedia.com` và `maggie@ahnmedia.com` thành PLATFORM_ADMIN, đã gửi email mời.
- Next step có thể giao cho nhiều team cùng lúc (`5316b9c`).
- Production bị down: đẩy song song bản đã sửa để chạy lại.
- Tab trình duyệt hiển thị tên project thay cho mã (`bca6307`).

*19/09 → 20/09: không có hoạt động.*

## Giai đoạn 5 — Site QA và giao diện

### 21/09/2026
- **Worker trên Railway không deploy được** từ 13:26 ("Free plan deployments must be serverless"). Đã bật lại cờ serverless và redeploy nhưng không hết lỗi; nhiều khả năng do giới hạn của gói tài khoản Railway. Đã chuyển lại cho người dùng xử lý.
- Trả lời câu hỏi của người dùng SHOPLINE về cách xem file của từng project.

*22/09 → 27/09: không có hoạt động.*

### 28/09/2026
- Nhận requirement **Site QA** (tham khảo trang projects của powercommerce) → lập plan Phase 1 làm thủ công trước, chưa thêm hạ tầng mới.
- **Site QA** (`c0d884e`): danh sách trang của storefront, quy trình xử lý finding, before/after, performance.
- **Chụp before/after tự động** bằng headless browser (`5e92a73`).
- Audit UI/UX theo `UI_UX_IMPROVEMENT.md` → **thiết kế lại trang project quanh status band** (`261033d`), chỉnh thêm sau buổi review UX (`4caef99`).

### 29/09/2026
- Audit UI/UX toàn hệ thống (48 route, nhiều cỡ màn hình), mới dừng ở bước đề xuất.
- **Hero cho project** với ảnh cover và biểu đồ (`ebad72f`).
- **Kiểm tra chính tả và ngữ pháp storefront bằng Gemini** (`1aaec50`).
- Vượt qua trang mật khẩu của storefront (`56f4fcc`), làm lại theo 2 file HTML Collective Hub để mở modal mật khẩu của Shopline (`50cf967`).
- **Sự cố production:** code được deploy trước khi chạy migration (thiếu cột `Project.coverImageKey`). Được người dùng đồng ý, đã chạy `prisma migrate deploy` cho 2 migration còn thiếu.

*30/09: không có hoạt động.*

### 01/10/2026
- Tab Conversation **đính kèm được ảnh**: dán, kéo-thả, xem trước, hiển thị thumbnail.

### 02/10/2026
- Làm lại **trang tổng quan portal của merchant**: banner, before/after, thẻ việc cần làm. Commit `2a1500f` gồm cả phần ảnh trong Conversation của ngày 01/10.

### 03/10/2026
- Sửa lỗi ngày giờ khi tạo project (vi phạm ràng buộc `Project_target_after_start`) (`0f89103`).

### 05/10/2026
- Bryan muốn có bản rút gọn của Mercantor để theo dõi hội viên và đối tác → lập plan cho **app mới AHN Partnerships**, chạy ở thư mục riêng, không thuộc repo này.
- Sửa thông tin cơ bản của merchant trong Settings của project (`1542de5`). Commit này làm hỏng build vì có hàm không async trong file `'use server'`; đã sửa ở `1fedc07`.
- **Đại tu giao diện toàn app** bằng skill design-taste-frontend (`edf20c5`) và thêm `docs/DESIGN-SYSTEM.md`. Không có migration.

## Giai đoạn 6 — Merchant portal

### 07/10/2026
- Rà **bảo mật và E2E**, sửa 6 lỗi:
  - CSP chặn mọi thao tác upload từ trình duyệt;
  - open redirect khi đăng nhập;
  - và các lỗi khác.
- Thêm bộ smoke test bảo mật. Code được commit cùng đợt 13/10.

### 13/10/2026
- Production: gắn `merchant@demo.com` vào project Projo (PRJ-0002).
- Các trang portal (access, assets, approvals, activity) xử lý được trường hợp **merchant chưa có project** thay vì sập (`8a413ab`, gồm cả các bản sửa bảo mật ngày 07/10).

### 14/10/2026
- Viết **customer journey cho merchant không rành công nghệ**, bản tiếng Anh và tiếng Việt (`Merchant-Customer-Journey.docx`, `Merchant-Customer-Journey-VI.docx` trong thư mục Downloads).

### 15/10/2026
- **Sửa và gỡ merchant** khỏi project trong Settings (`b349eb3`), thêm nút tương ứng ở cột Action trên trang People (`e4cfc94`).
- Soạn nháp phần giải trình xin quyền `instagram_manage_messages` cho Meta App Review. Việc này không thuộc Mercantor.

### 16/10/2026
- Sửa lỗi mời lại người đã bị gỡ thì báo "already have account" (`ec4f559`).
- Viết script tạo **project demo** và chạy trên production: **PRJ-0016 "Maple & Thread Apparel (Demo)"**, gán `ahn@`, `shopline@` và `merchant@demo.com`, có dữ liệu ở đủ các trạng thái.
- **Sửa merchant portal theo file "TỔNG KẾT & ĐỀ XUẤT CẢI TIẾN"** (`6de1231`):
  - tiến độ rút từ 17 stage xuống 5 mốc; chỉ hiện một thẻ "Your next step"; chỉ hiện PM và AM;
  - dùng từ ngữ dễ hiểu theo glossary; nút copy email "add us as staff"; nút "I'm stuck on this";
  - merchant duyệt redirect map ngay trên portal; Approvals chỉ còn 3 mốc và chặn duyệt khi chưa được yêu cầu;
  - tab Activity đổi thành Conversation, ô soạn tin đơn giản, lịch sử tóm theo mốc;
  - có unit test và integration test đi kèm.

*17/10 → 20/10: không có hoạt động.*

## Giai đoạn 7 — Chỉnh Site QA

### 21/10/2026
- Check page và check performance **chạy trên link after** (store mới) thay vì store hiện tại; chưa có link after thì không cho check (`fb09b6a`).
- Khung **before/after** (`2935596`, `59074ca`):
  - mặc định ngang theo tỉ lệ desktop; hai ảnh dùng chung một thanh scroll; ẩn thanh kéo bên dưới;
  - thanh chia nằm đúng mép ảnh;
  - card ưu tiên cặp ảnh desktop; ảnh mobile hiển thị theo tỉ lệ điện thoại.
- Production (PRJ-0016): **xoá 27 finding cũ** và **xoá 4 lượt đo performance** cũ (đo trên store hiện tại và một domain cũ, không đo trên link after).

### 22/10/2026
- Soạn tin nhắn gửi sếp mô tả worker của Mercantor (gửi update ra Slack/ClickUp/email, thông báo trong app, tính health, nhắc việc hằng ngày, dọn dẹp) đặt cạnh worker của Social Square.

*23/10 → 08/11: không có hoạt động.*

### 09/11/2026
- Lập timeline này.

---

## Trạng thái hiện tại (09/11/2026)

- Working tree sạch; `main` đã push hết, commit cuối là `59074ca` (21/10).
- Một số việc còn mở:
  - **Worker trên Railway:** lần cuối ghi nhận (21/09) vẫn không deploy được. Cần kiểm tra lại, vì thông báo và đồng bộ Slack/ClickUp/email phụ thuộc vào worker.
  - **Email giới thiệu merchant** vẫn đang tắt (`INTRODUCTION_EMAIL_ENABLED = false` trong `apps/web/src/features/introduction/actions.ts`).
  - **PRJ-0016:** cặp before/after desktop chưa được share cho merchant, nên trang merchant vẫn hiện cặp mobile. Cần chạy lại check page và check performance trên link after để có finding và số liệu mới.
  - **Merchant portal, việc chờ PO quyết định:**
    - câu cam kết thời gian phản hồi (`REPLY_COMMITMENT` đang để trống);
    - công cụ đặt lịch cho "Book a call";
    - trường lưu lý do khi một access item bị Issue (cần migration);
    - email chung của AHN cho ô "add us as staff";
    - link hướng dẫn thêm staff cho các nền tảng ngoài Shopify.
  - Nhánh `feature/vietinbank-ocr-import` vẫn còn trên remote, chưa chuyển sang dự án đúng.
