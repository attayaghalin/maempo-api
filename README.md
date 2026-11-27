# 🍱 MaemPO API — Food Pre-Order Backend Service

RESTful API untuk layanan pemesanan makanan berbasis *pre-order* (PO) dengan manajemen kuota stok harian, pembagian hak akses (*Role-Based Access Control*), transaksi atomik, *caching* Redis, dan simulasi *payment gateway webhook*. Proyek ini dibuat untuk penugasan seleksi Backend Open Recruitment OmahTI 2026.

## 🔗 Tautan Penting
- **Base URL (Production):** `https://maempo-api-production.up.railway.app`
- **Dokumentasi API (Postman):** [Lihat Dokumentasi Postman](https://documenter.getpostman.com/view/50132494/2sBYPwWXCR)

## 🛠️ Tech Stack & Fitur Utama
- **Runtime & Framework:** Node.js, Express 5
- **Database & ORM:** PostgreSQL (Neon), Prisma ORM
- **Caching & Rate Limiting:** Redis (Upstash / `ioredis`), `express-rate-limit`
- **Security & Validation:** JWT (`jsonwebtoken`), `bcrypt`, `helmet`, `cors`, Zod Schema Validation
- **Fitur Unggulan:**
  - Autentikasi & otorisasi berbasis peran (`ADMIN` & `CUSTOMER`).
  - *Atomic database transaction* (`prisma.$transaction` + conditional `updateMany`) untuk mencegah *race condition* stok.
  - *Cache-aside pattern* dengan Redis beserta *cache invalidation* otomatis menggunakan `SCAN` non-blocking.
  - Simulasi *Payment Webhook* dengan verifikasi *secret signature* dan *idempotency check*.

## 📂 Struktur Proyek
```text
maempo-api/
├── prisma/
│   ├── schema.prisma        # Definisi skema & relasi tabel
│   └── seed.js              # Seeding akun Admin awal
├── src/
│   ├── config/              # Konfigurasi koneksi Prisma & Redis
│   ├── middlewares/         # Auth JWT, Role Guard, Zod Validator, Rate Limiter, Error Handler
│   ├── modules/             # Modul fitur (auth, menus, orders, webhooks)
│   ├── utils/               # Helper response, JWT, password hashing, custom ApiError
│   └── app.js               # Konfigurasi Express app & registrasi route
├── server.js                # Entry point aplikasi
├── .env.example             # Template environment variables
└── package.json
```

## 🚀 Cara Menjalankan Secara Lokal

1. **Clone repositori dan masuk ke direktori proyek:**
   ```bash
   git clone [https://github.com/attayaghalin/maempo-api.git](https://github.com/attayaghalin/maempo-api.git)
   cd maempo-api
   ```

2. **Instal seluruh dependencies:**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables:**
   Salin file `.env.example` menjadi `.env` dan isi seluruh kredensial yang dibutuhkan:
   ```bash
   cp .env.example .env
   ```

4. **Migrasi Database & Seeding Akun Admin:**
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run seed
   ```

5. **Jalankan Server Development:**
   ```bash
   npm run dev
   ```
   Server akan berjalan pada `http://localhost:5000`.

## 🔑 Akun Demo untuk Pengujian
- **Admin:** `attayaghalin@gmail.com` / `Admin123`
- **Customer:** Dapat dibuat langsung melalui endpoint `POST /api/auth/register`