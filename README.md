# 🐾 PawFood — Website bán thức ăn & đồ dùng cho thú cưng

Cửa hàng thương mại điện tử (pet food e-commerce) bằng **tiếng Việt**, giá **VND**.
Bán thức ăn, snack, vitamin & phụ kiện cho chó, mèo, hamster, chim, cá... hỗ trợ
**giao định kỳ (subscription)**, hồ sơ thú cưng & gợi ý khẩu phần, có khu **quản trị**.

Giao diện hiện đại, dễ thương chuẩn xu hướng **2026**: tông pastel ấm, bo góc lớn,
glassmorphism, micro-interactions, **dark mode**, mobile-first.

> **Trạng thái: ✅ HOÀN TẤT TẤT CẢ 6 PHASE** — đầy đủ tính năng khách hàng (catalog, lọc,
> hồ sơ thú cưng, gợi ý khẩu phần, giỏ hàng, checkout, đơn hàng, subscription, thông báo)
> và khu quản trị (dashboard, sản phẩm/kho, đơn, mã giảm giá, người dùng, đánh giá, blog).
> `npm run build`, `tsc --noEmit` và `vitest` đều xanh.
>
> ⚠️ App truy vấn PostgreSQL ở runtime. Để chạy đầy đủ: cắm `DATABASE_URL` (Neon/Supabase
> free), `db push` rồi `db seed`. Build production không cần DB (các trang đọc DB đều render
> động — `force-dynamic`).

---

## 🧱 Tech stack

| Lớp | Công nghệ |
|---|---|
| Frontend | **Next.js 14 (App Router)** + TypeScript + **Tailwind CSS** |
| UI | shadcn/ui (Radix primitives) + **lucide-react** + **Framer Motion** |
| Font | **Be Vietnam Pro** + Inter (hỗ trợ tiếng Việt) |
| State/Data | **TanStack Query** + **Zustand** (giỏ hàng) |
| Backend | Next.js API Routes + **Prisma ORM** |
| Database | **PostgreSQL** (Neon / Supabase) |
| Auth | **Auth.js (NextAuth v5)** — Email/Password + Google, role customer/admin |
| Thanh toán | Stripe (+ adapter để sẵn cho MoMo/VNPay/ZaloPay qua env) |
| Storage | S3-compatible (AWS S3 / Supabase Storage / R2) |
| Email | Resend |
| Test | **Vitest** |
| Deploy | Vercel |

### Ghi chú lựa chọn thay thế
- **shadcn/ui**: các UI primitive (`button`, `card`, `input`, `badge`, `dropdown-menu`,
  `avatar`...) được tạo trực tiếp trong `src/components/ui` theo đúng quy ước shadcn
  (không chạy CLI tương tác). Có thể bổ sung thêm component bằng `npx shadcn@latest add ...`.
- **NextAuth v5 (Auth.js)** dùng chiến lược **JWT** để provider Credentials hoạt động
  cùng Google + Prisma Adapter.

---

## 🎨 Design System

Khai báo trong `src/app/globals.css` (CSS variables HSL) + `tailwind.config.ts`:

- **Màu**: Mint `--primary` (xanh bạc hà), Cam đào `--secondary`, Vàng kem `--accent`,
  nền kem ấm. Dark mode tông nâu-tím ấm.
- **Bo góc**: `--radius: 1rem`, dùng nhiều `rounded-2xl/3xl`.
- **Shadow mềm**: `shadow-soft`, `shadow-soft-lg`, `shadow-glow`.
- **Animation**: `animate-fade-up`, `animate-float`, `animate-wiggle`, `animate-shimmer`.
- **Tiện ích**: `.glass`, `.glass-card` (glassmorphism), `.text-gradient`, `.chip`,
  `.container-app`.

---

## 🚀 Cài đặt & chạy

### 1. Yêu cầu
- Node.js ≥ 18 (khuyến nghị 20+)
- Một PostgreSQL database (local, hoặc [Neon](https://neon.tech) / [Supabase](https://supabase.com))

### 2. Cài dependencies
```bash
npm install
```

### 3. Cấu hình môi trường
```bash
cp .env.example .env
```
Mở `.env` và điền tối thiểu:
- `DATABASE_URL` — chuỗi kết nối PostgreSQL
- `AUTH_SECRET` — tạo bằng `npx auth secret` hoặc `openssl rand -base64 32`
- (Tùy chọn) `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` để bật đăng nhập Google

### 4. Khởi tạo database + dữ liệu mẫu
```bash
npm run db:push      # đẩy schema lên DB (hoặc: npm run db:migrate để tạo migration)
npm run db:seed      # nạp dữ liệu mẫu (thương hiệu, danh mục, ~26 sản phẩm, coupon, tài khoản)
```

### 5. Chạy dev
```bash
npm run dev
```
Mở http://localhost:3000

### 🔑 Tài khoản demo (sau khi seed)
| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `admin@pawfood.vn` | `admin123` |
| Khách hàng | `khachhang@pawfood.vn` | `user123` |

Tài khoản khách có sẵn 1 hồ sơ thú cưng (chó Corgi "Milu", 11kg) & 1 địa chỉ mặc định.

---

## 📜 Scripts

| Lệnh | Mô tả |
|---|---|
| `npm run dev` | Chạy môi trường phát triển |
| `npm run build` | Build production (tự `prisma generate`) |
| `npm run start` | Chạy bản build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Kiểm tra TypeScript |
| `npm run test` | Chạy test (Vitest) |
| `npm run db:push` | Đồng bộ schema → DB |
| `npm run db:migrate` | Tạo & chạy migration |
| `npm run db:seed` | Nạp dữ liệu mẫu |
| `npm run db:studio` | Mở Prisma Studio |

---

## 🧪 Test

```bash
npm run test
```
Phase 1 có sẵn test cho **logic lõi** (thuần hàm, không cần DB):
- `tests/cart.test.ts` — tính tổng giỏ hàng (tạm tính, phí ship, mã giảm giá, subscription).
- `tests/ration.test.ts` — gợi ý khẩu phần ăn theo cân nặng/giai đoạn/loài thú cưng.

---

## 🗂️ Cấu trúc thư mục

```
prisma/
  schema.prisma        # Mô hình dữ liệu đầy đủ (User, Product, Order, Subscription...)
  seed.ts              # Dữ liệu mẫu tiếng Việt
src/
  app/
    (shop)/            # Nhóm route có Header + Footer
      layout.tsx
      page.tsx         # Trang chủ (hero, danh mục, banner subscription)
    (auth)/            # Đăng nhập / đăng ký
      dang-nhap/ dang-ky/
    api/auth/          # NextAuth handler + register
    layout.tsx         # Root: font, Providers, Toaster
    globals.css        # Design system (màu, dark mode, tiện ích)
    providers.tsx      # Session + React Query + Theme
  components/
    ui/                # shadcn primitives
    layout/            # header.tsx, footer.tsx
    brand/             # logo.tsx (paw mark)
    auth/              # google-button.tsx
    theme-*.tsx        # dark mode
  lib/
    auth.ts            # Cấu hình Auth.js v5
    prisma.ts          # Prisma client singleton
    cart.ts            # Logic tính giỏ hàng (đã test)
    ration.ts          # Logic gợi ý khẩu phần (đã test)
    format.ts          # Định dạng VND / ngày
    nav.ts             # Danh mục loài & nhu cầu
    validations/       # Zod schema
  store/
    cart.ts            # Zustand store giỏ hàng (persist localStorage)
tests/                 # Vitest
```

---

## ☁️ Deploy Vercel

1. Push code lên GitHub.
2. Import repo vào [Vercel](https://vercel.com), framework tự nhận **Next.js**.
3. Thêm Environment Variables (từ `.env.example`): `DATABASE_URL`, `AUTH_SECRET`,
   `AUTH_GOOGLE_ID/SECRET`, `STRIPE_*`...
4. Database production: dùng Neon/Supabase. Chạy `npx prisma migrate deploy` (hoặc
   `db push`) trước/khi deploy.
5. Deploy 🎉

---

## 🔄 Giao định kỳ (Subscription) & Cron

- Khách chọn **“Đăng ký giao định kỳ”** ở trang sản phẩm → khi đặt hàng, hệ thống tạo
  bản ghi `Subscription` (giảm 10%).
- Quản lý gói tại `/tai-khoan/dinh-ky`: đổi chu kỳ (2/4/6 tuần), tạm dừng, tiếp tục, huỷ.
- **Tự đặt lại**: endpoint `GET /api/cron/subscriptions` quét các gói tới hạn → tự tạo đơn,
  trừ kho, dời ngày kế tiếp & gửi thông báo nhắc. Đã cấu hình **Vercel Cron** (`vercel.json`,
  chạy 01:00 hằng ngày). Bảo vệ bằng `CRON_SECRET` (tuỳ chọn).
- Chạy thủ công: `curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/subscriptions`

## 🛡️ Khu quản trị (`/admin`)

Chỉ tài khoản `ADMIN` truy cập (chặn ở layout). Bao gồm:
Tổng quan (biểu đồ doanh thu 7 ngày + đơn theo trạng thái + cảnh báo tồn kho, recharts),
Sản phẩm (CRUD + biến thể + ẩn/hiện), Quản lý kho (sửa tồn nhanh), Đơn hàng (đổi trạng thái,
hoàn kho khi huỷ), Mã giảm giá, Người dùng (đổi vai trò), Đánh giá (xoá), Blog (CRUD).

## 🛣️ Lộ trình (Roadmap)

- [x] **Phase 1** — Khởi tạo + design system + layout + auth + Prisma schema + seed
- [x] **Phase 2** — Trang chủ động + danh mục/lọc theo loài + trang sản phẩm + tìm kiếm
- [x] **Phase 3** — Hồ sơ thú cưng + gợi ý sản phẩm/khẩu phần + wishlist
- [x] **Phase 4** — Giỏ hàng + checkout + thanh toán (Stripe/COD + adapter VN) + theo dõi đơn + review
- [x] **Phase 5** — Subscription giao định kỳ + thông báo nhắc mua lại
- [x] **Phase 6** — Dashboard admin (sản phẩm/kho/đơn/thống kê) + blog + hoàn thiện UI

---

© 2026 PawFood. Made with 🐾 và Next.js.
