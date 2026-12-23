# H2T Thiên Cơ — 1.1 Hardening Preview

**Current instructions: see the v1.1 section below and v1.0 RC deployment instructions. Earlier sections are historical release notes, not the current security configuration.**

## v0.1 — integration preview

Giao diện tiếng Việt, FastAPI adapter cho 3 CLI nguồn, AI hợp luận tùy chọn. Đây là bản nền, chưa phải SaaS hoàn chỉnh. 

## Coolify
Tạo Git repository từ thư mục này, tạo resource Dockerfile, cổng 8000, domain tùy chọn. Thiết lập AI_API_KEY, AI_MODEL, AI_BASE_URL ở environment runtime. Build cần truy cập GitHub và PyPI. Có thể đặt build arg ENGINE_REF thành commit đã duyệt thay cho main. Docker giữ nguyên repository và LICENSE MIT của upstream.

Chạy local: `docker compose up --build`. Mở http://localhost:8000. Không mở ra Internet công cộng trước khi bổ sung xác thực, giới hạn tần suất, quota AI và HTTPS. API hiện không có xác thực. AI key chỉ ở server. 

## Input
Do chưa tải được source upstream trong môi trường tạo ZIP, chưa xác minh schema input từng engine. UI nhận JSON nguyên bản, không tự đoán cấu trúc. Xem SKILL.md và ví dụ trong thư mục references/scripts của engine đã clone. Sơ đồ chỉ là bố cục tham chiếu, kết quả thật hiển thị JSON. AI dùng kết quả engine và SKILL.md, cần kiểm định thêm. Không có lưu tài khoản, DB, Redis, admin hay biểu đồ an sao hoàn chỉnh. In PDF bằng trình duyệt.

## Kiểm tra
`python -m py_compile app.py` và kiểm tra cú pháp JS. Chưa build Docker, chưa test các engine thật hay AI vì thiếu mạng và API key. Trước production chạy pytest upstream và kiểm tra fixtures cho múi giờ Việt Nam, âm lịch, tiết khí, giờ Tý, tháng nhuận, trường phái.

Nguồn: https://github.com/fanzr-arch/numerologist_skills (MIT). Thiết kế theo H2T và phương pháp unslop của Damir Sokolovsky (@heydamir), CC BY 4.0.

## v0.2 — Dual Engine preview
Engine B uses Renhuai123/ziwei-doushu `lib/ziwei/chart-entry.ts` and its true solar chart entry point, with explicit standard UTC offset, longitude and late Zi rule. Both MIT repositories are cloned during Docker build; set ENGINE_REF and ZIWEI_REF to reviewed commit hashes for reproducibility. No dataset imported. No automatic DST conversion. Python engine input remains native JSON; ensure both inputs represent the same birth and school before comparing. The UI shows raw A and B separately; no automatic equivalence assertion. Do not expose publicly without authentication and rate limits. Upstream build and calculation not verified in this environment (DNS unavailable).

## v0.3 — Celestial UI preview
Adds dedicated DESIGN.md, engraved chart center, second chart display, linked palace selection, structural comparison of major stars when both engines supply the explicitly supported 12-palace schema, collapsible raw output, print and persisted theme on the dual page. Unknown Engine A schema is not guessed. The original JSON inputs remain separate; no verified shared adapter, fortune cycles or dataset integration. No browser/Docker/upstream execution verification in this environment. The custom celestial seal is not the official H2T Orbit or Nagi asset.

## v0.4 — Tàng Kinh Các (preview)
- `/knowledge.html`: 25 mục từ Việt–Hán, lọc theo bộ môn, tìm không dấu, mã mục từ và xuất xứ.
- `GET /api/knowledge?q=tu+vi&mode=tuvi`: truy xuất theo từ khóa có trọng số, không sử dụng embeddings.
- `/api/reading`: bổ sung tối đa 12 mục từ khớp dữ liệu lá số; trả `sources` cùng luận giải. Mục từ là ghi chú H2T tự biên soạn chưa thẩm định, link GitHub chỉ là tham khảo kỹ thuật, không phải trích dẫn cổ thư.
- Chưa nhập dataset upstream, chưa có vector database, RAG ngữ nghĩa, quản trị thư viện, xác thực, hoặc kiểm chứng đầu ra LLM. Giữ nguyên giới hạn engine và triển khai v0.3. Chỉ dùng thử nội bộ.

## v0.5 — Intelligence / Vấn Thiên Cơ

Mở `/intelligence.html` hoặc lập lá số ở trang chính rồi nhấn luận giải để chuyển dữ liệu qua sessionStorage (xóa bản chuyển tiếp khi mở trang AI). Có thể nhập JSON đã xuất, chọn một bộ môn hoặc Tam thuật hợp luận (cần đủ ba lá số). Dữ liệu và hội thoại được gửi đến provider chỉ sau khi người dùng đồng ý. Lịch sử giữ trong bộ nhớ trang, tối đa 12 lượt tin gửi lại; xuất JSON thủ công. Không có tài khoản hay lưu hồ sơ server.

Cấu hình Coolify: Dockerfile, port 8000. Thêm biến `AI_ACCESS_TOKEN` bằng chuỗi ngẫu nhiên mạnh (ví dụ `openssl rand -hex 32`), cung cấp mã này riêng cho người được phép dùng AI. Dùng HTTPS và bảo vệ toàn bộ ứng dụng bằng access proxy/VPN nếu thử trên Internet. API key chỉ đặt trên máy chủ. `AI_API_KEY`, `AI_MODEL`, `AI_BASE_URL` cấu hình provider chính; `AI_SECONDARY_API_KEY`, `AI_SECONDARY_MODEL`, `AI_SECONDARY_BASE_URL` cấu hình provider phụ (tùy chọn). Chỉ hỗ trợ giao thức Chat Completions; không tự phát hiện model. Không đưa token/key vào Git. Không để AI_BASE_URL trỏ tới máy chủ không tin cậy.

`AI_CACHE=0` mặc định; bật 1 nếu chấp nhận giữ tối đa 32 kết quả trong RAM trong phiên tiến trình, TTL truy xuất 10 phút (mục hết hạn có thể tồn tại đến khi bị thay thế). Không lưu đĩa. Token là số provider báo, cache hit không tính lượt gọi mới; chưa tính tiền hoặc lưu thống kê toàn hệ thống. Prompt có phiên bản trong mã, chưa có trang quản trị prompt. Endpoint cũ `/api/reading` cũng yêu cầu X-AI-Access; giao diện cũ chuyển sang trang AI. Hạn chế đồng thời 2 cuộc gọi AI mỗi tiến trình, không thay thế rate limit hay xác thực toàn bộ hệ thống.

Kiểm thử: `python -m unittest discover -s tests -v` (cần httpx trong môi trường test). Test dùng AI mock, không gọi mạng hoặc engine thật. Các mục từ chưa được chuyên gia thẩm định; nguồn hiển thị là mục đã truy xuất, không chứng minh từng câu do AI sinh. Chưa kiểm thử Docker build, provider thật, engine thật, hay trình duyệt. Preview nội bộ.

## v0.6 — Thiên Cơ Lịch
`/calendar.html`, GET `/api/calendar/month?year=2026&month=2`, POST `/api/calendar/solar-time`. Vietnamese lunar calendar fixed UTC+7 using approximate astronomical series; solar terms sampled at local noon, not exact crossing times. Limited spot checks only. True solar time approximate; user supplies historical offset and longitude. Timeline accepts explicitly imported manual JSON; no automatic major/minor fortune calculation. No new dependencies.

## v0.7 — Linh Xà Thiên Cơ
`/signature.html`: real H2T Nagi B module (12 poses) and Orbit Signature registry (32 icons). Navigation uses Orbit icons; AI request emits actual loading/success/error events to the mascot. User can hide artwork; reduced motion is honored. Original approved mascot palette retained, not a new illustrated character.

## v1.0 RC — Cloud (single instance, invitation only)
Deploy with HTTPS, persistent volume `/app/data`, port 8000. Set `H2T_INVITE_CODE` to a random secret of at least 24 characters, `H2T_ADMIN_EMAIL` to your actual admin email, `H2T_COOKIE_SECURE=1`. Registration is disabled by default. To provision the reserved admin account, open the container terminal and run `python cloud.py`; type a unique password (12–128 characters). This command is interactive and does not put passwords in environment variables. For local HTTP testing only set `H2T_COOKIE_SECURE=0`. All application APIs except health/login/register now require an account; AI additionally requires the existing AI access token and consent. Existing API clients must send `X-H2T-Request: 1` for mutations and retain session cookie. No cross-origin API access is configured.
SQLite WAL, owner-scoped profiles, server-side sessions, scrypt password hashes, invite-only member registration, admin lock/unlock, logout, export/delete profile and delete member account. Maximum 100 profiles per account. Back up the SQLite database using SQLite backup API (do not copy only the main file during writes); protect the backup as personal data. No migration from other storage is needed for old stateless versions. Cloud requires one app instance. Do not expose public until reverse-proxy request limits, per-account AI limits, password reset, email verification, monitoring, security and deployment tests are complete. No payments, PostgreSQL, Redis, password reset, subscriptions, or email verification. Data at rest not encrypted by app. Engine and provider integration remain unverified against upstream. Account deletion does not erase backups or remote AI provider copies. HTTPS and secure storage are operator responsibilities.

Verification: 19 local automated tests passed, including regression, cross-account profile isolation and admin authorization. Chromium browser navigation was attempted but blocked by environment policy (ERR_BLOCKED_BY_ADMINISTRATOR); no browser end-to-end or visual QA claim. Docker binary unavailable here; upstream builds and live AI calls not verified. Legacy /api/reading also requires explicit consent. The Vấn Thiên Cơ screen can pass a draft to Thư phòng for review and explicit storage consent.

## v1.1 — Production Hardening Preview
Upgrade from 1.0 RC without replacing the persistent database; the additional request_usage table is created automatically. Back up before upgrading. Still invitation-only, single instance. Not production certified.

- Owner-only profile update (`PUT /api/cloud/profiles/{id}`), account/profile JSON export (`GET /api/cloud/export`), password rotation (`POST /api/cloud/password`) with all older sessions revoked.
- Persistent per-account daily request budgets: `H2T_AI_DAILY_LIMIT=20`, `H2T_ENGINE_DAILY_LIMIT=120`. UTC midnight rollover. The count covers authenticated POST attempts, including invalid requests, failures and cache hits; dual chart is one request. These are not monetary or token quotas. A limit of zero disables that category. `/api/cloud/usage` and the account page expose current counts.
- Additional per-IP login throttle, security response headers, and Docker liveness healthcheck. Proxy address handling must be verified on Coolify. Use external reverse-proxy rate limits, request-body size limits and HTTPS before any public rollout.
- Backup command: `python backup.py /app/data/backups/thienco-YYYYMMDD.sqlite3`. Supply a unique filename; no overwrite. Uses SQLite online backup API, integrity check and mode 0600. Backups contain personal data and password hashes. Restrict access, encrypt offsite, define retention, and test restoration in a separate environment. To restore, stop all app processes, preserve the existing DB and WAL/SHM files, restore a verified backup to a fresh DB location with correct permissions, then restart. Never replace a live SQLite database.
- 25 local automated tests passed, including the previous 19. Engine/AI calls remain mocked or unavailable in tests. No Docker runtime here; GitHub DNS unavailable. No real upstream engine, AI provider, or end-to-end browser validation. No payment, email verification/recovery, encryption at rest, shared cross-instance quotas, or security audit. Existing raw engine input adapters and dataset limitations remain.

## 1.2 Knowledge Pro (preview)

Ke thua 1.1, them `/knowledge-admin.html` (quan tri vien), CRUD tai lieu van ban thuan, ban nhap/xuat ban, xac nhan quyen su dung, nguon HTTPS va giay phep. Toi da 200 tai lieu, 12.000 ky tu/tai lieu. 25 muc tu goc van giu nguyen. Tai lieu da xuat ban duoc dung chung cho thanh vien; khong nhap du lieu rieng tu hay tai lieu khong co quyen phan phoi. Quyen do admin tu xac nhan, khong phai xac minh phap ly.

API `/api/knowledge-pro/documents` chi admin; tat ca ghi thay doi can header CSRF hien co. `/api/knowledge` tra `method` de phan biet lexical va hybrid. AI truy xuat theo la so va cau hoi, toi da 12 muc, moi noi dung cat toi 1800 ky tu; danh sach nguon la danh sach truy xuat, khong dam bao tung menh de duoc nguon chung minh. Tai lieu nhap vao la du lieu, khong phai lenh cho model.

Mac dinh lexical (khong can GPU, khong goi embedding API). Tuy chon semantic: build arg `H2T_ENABLE_EMBEDDINGS=1`, dat mot model Sentence Transformers da duoc kiem tra giay phep trong thu muc `/app/data/embeddings` tren volume, env `H2T_EMBEDDING_MODEL_PATH=/app/data/embeddings`. Khong tu dong tai model, CPU only, local_files_only, trust_remote_code=False. Neu khong co model/dependency hoac encode loi, quay ve lexical. Hybrid 65% lexical + 35% cosine; chi danh chi muc title/aliases/2000 ky tu dau, khong chia chunk, toi da 225 muc, vector cache RAM. Khong phai kho RAG quy mo lon; can danh gia relevance va latency tren model that. Model embeddings khong dong goi.

Coolify Dockerfile port 8000, volume /app/data, HTTPS. Backup DB truoc khi nang cap. Table knowledge_docs tu khoi tao, giu schema tai khoan cu. Build arg tuy chon cung co trong compose, default 0. Kiem thu: 31 tests pass (25 hoi quy + 6 moi); semantic test mock, chua chay model that, Docker, engine upstream, AI online hoac browser. Chua production.
