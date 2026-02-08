# SiteForge: Website Builder Company Profile MVP

SiteForge adalah platform SaaS Website Builder yang ditargetkan untuk UMKM/company profile. MVP ini memungkinkan pengguna untuk mendaftar, membuat "Site" dari template, mengedit halaman menggunakan section presets, mempublikasikan situs, dan menyajikannya secara statis melalui subdomain.

## Fitur MVP

1.  **User Authentication:** Registrasi dan login pengguna.
2.  **Site Management:** Pengguna dapat membuat dan mengelola beberapa situs company profile.
3.  **Page Editor (Section-based):** Mengedit halaman menggunakan preset section (Hero, About, Services, Gallery, FAQ, Contact, Footer).
4.  **Publishing:** Menerbitkan situs yang menghasilkan file statis.
5.  **Static Site Hosting:** Situs yang diterbitkan live di subdomain `https://{slug}.domainku.com`.

## Tech Stack

*   **Frontend Admin/Editor:** React, Vite, TypeScript, TailwindCSS, React Query
*   **Backend API:** NestJS (TypeScript), MongoDB (Mongoose), JWT Auth (Access + Refresh)
*   **Monorepo Tool:** pnpm workspace
*   **Static Hosting:** Cloudflare R2 (S3-compatible)
*   **Public Routing:** Cloudflare Worker (subdomain → folder R2)

## Arsitektur Monorepo

Proyek ini disusun sebagai monorepo menggunakan pnpm workspace:

*   `/apps`
    *   `/api`: NestJS API backend
    *   `/admin`: React frontend editor/admin dashboard
    *   `/worker`: Cloudflare Worker untuk routing
*   `/packages`
    *   `/shared`: Shared types, DTOs, dan utilitas lainnya

## Panduan Pengembangan Lokal

Ikuti langkah-langkah ini untuk menjalankan proyek secara lokal di mesin Anda.

### Prasyarat

*   **Node.js (v18 atau lebih baru)**
*   **pnpm (v8 atau lebih baru):** `npm install -g pnpm`
*   **Docker & Docker Compose:** Diperlukan untuk menjalankan MongoDB.

### 1. Jalankan MongoDB dengan Docker Compose

Navigasi ke root monorepo dan jalankan:

```bash
docker compose up -d
```

Ini akan memulai instance MongoDB di port `27017`.

### 2. Instal Dependensi

Dari root monorepo, instal semua dependensi untuk semua proyek:

```bash
pnpm install
```

### 3. Build Shared Package

Bangun paket `shared` agar `apps/api` dan `apps/admin` dapat mengimpornya dengan benar:

```bash
pnpm --filter @siteforge/shared build
```

### 4. Konfigurasi Environment Variables

Setiap aplikasi memerlukan file `.env` sendiri. Salin file `.env.example` yang relevan dan isi dengan nilai yang sesuai.

*   **`apps/api/.env`**:
    ```
    MONGODB_URI=mongodb://localhost:27017/siteforge
    JWT_SECRET=your_super_secret_jwt_key # Ganti dengan string acak yang kuat
    JWT_ACCESS_TOKEN_EXPIRATION_TIME=1h
    JWT_REFRESH_TOKEN_EXPIRATION_TIME=7d
    CLOUDFLARE_R2_ACCOUNT_ID=your_cloudflare_r2_account_id
    CLOUDFLARE_R2_ACCESS_KEY_ID=your_cloudflare_r2_access_key_id
    CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_cloudflare_r2_secret_access_key
    CLOUDFLARE_R2_BUCKET_NAME=siteforge-sites
    ```
    _CATATAN: Pastikan Anda telah mendapatkan kredensial R2 dari Cloudflare Dashboard (lihat bagian Deployment untuk detail)._

*   **`apps/admin/.env`**:
    ```
    VITE_API_BASE_URL=http://localhost:3000
    ```

*   **`apps/worker/.env`**: (Biasanya tidak diperlukan untuk `wrangler dev` karena konfigurasi ada di `wrangler.toml`, tetapi bisa berguna untuk referensi). Anda juga perlu memperbarui `wrangler.toml` di `apps/worker` dengan `account_id` Anda.

### 5. Jalankan Semua Aplikasi

Dari root monorepo, jalankan perintah berikut. Ini akan memulai API, admin frontend, dan Cloudflare Worker secara paralel.

```bash
pnpm dev
```

*   **API (NestJS):** `http://localhost:3000`
*   **Admin (React):** `http://localhost:5173`
*   **Worker (Cloudflare):** `http://localhost:8787`

### 6. Pengujian Worker Lokal (Opsional)

Untuk menguji Cloudflare Worker secara lokal dengan simulasi subdomain:

1.  **Modifikasi hosts file:**
    *   Di Windows: Edit `C:\Windows\System32\drivers\etc\hosts`
    *   Di Linux/macOS: Edit `/etc/hosts`
    *   Tambahkan baris: `127.0.0.1 your-site-slug.localhost` (ganti `your-site-slug` dengan slug yang ingin Anda uji).
2.  Akses Worker melalui `http://your-site-slug.localhost:8787/`.
3.  Alternatif (menggunakan path): Akses `http://localhost:8787/site/your-site-slug/`

## Panduan Deployment

### Prasyarat Umum untuk Deployment

*   Akun **Cloudflare** aktif (untuk Worker, R2, DNS).
*   Akun **Render** (untuk Backend) atau server **Ubuntu** (untuk self-hosting).
*   Akun **Vercel** (untuk Admin Frontend).
*   **Git** terinstal.

### 1. Konfigurasi Cloudflare R2 & API Token

1.  **Buat R2 Bucket:** Di Cloudflare Dashboard, buat bucket bernama `siteforge-sites`.
2.  **Buat R2 API Token:**
    *   Buka **"My Profile"** -> **"API Tokens"** -> **"Create Token"**.
    *   Pilih template **"Edit Cloudflare R2 Storage"** atau buat token kustom dengan izin **"Edit"** untuk R2.
    *   Catat `Access Key ID` dan `Secret Access Key`.
    *   Catat `Account ID` Anda (dari halaman ringkasan R2 bucket).
    *   Variabel-variabel ini (`CLOUDFLARE_R2_ACCOUNT_ID`, `CLOUDFLARE_R2_ACCESS_KEY_ID`, `CLOUDFLARE_R2_SECRET_ACCESS_KEY`, `CLOUDFLARE_R2_BUCKET_NAME`) perlu diatur di lingkungan backend dan worker Anda.

### 2. Deployment Backend (NestJS)

#### a) Menggunakan Render (Direkomendasikan)

Lihat bagian "Deployment Backend (NestJS) ke Render" di `LANGKAH 8` sebelumnya untuk detail. Pastikan semua variabel lingkungan diatur di Render.

#### b) Menggunakan Ubuntu Server (tanpa Docker)

1.  **Prasyarat Server Ubuntu:**
    *   Node.js (v18+) dan pnpm terinstal.
    *   MongoDB terinstal dan berjalan.
    *   Nginx terinstal.
    *   PM2 terinstal (`npm install -g pm2`).
2.  **Clone Repositori:**
    ```bash
    git clone <your-repo-url>
    cd SiteForge
    ```
3.  **Instal Dependensi & Build:**
    ```bash
    pnpm install
    pnpm --filter @siteforge/shared build
    pnpm --filter api build
    pnpm --filter admin build # Jika ingin melayani admin secara statis dari Nginx
    ```
4.  **Konfigurasi Environment Variables:**
    *   Buat file `.env` di `apps/api/` (misalnya, `/home/ubuntu/SiteForge/apps/api/.env`) dan isi dengan kredensial MongoDB (pointing ke instance lokal atau eksternal), JWT secrets, dan kredensial R2 Anda.
5.  **Start API dengan PM2:**
    ```bash
    cd apps/api
    pm2 start dist/main.js --name siteforge-api
    pm2 save
    ```
6.  **Konfigurasi Nginx (untuk Reverse Proxy API & Admin):**
    *   Buat file konfigurasi Nginx baru (misalnya, `/etc/nginx/sites-available/siteforge.conf`):
        ```nginx
        server {
            listen 80;
            server_name api.domainku.com; # Ganti dengan subdomain API Anda

            location / {
                proxy_pass http://localhost:3000; # Port API NestJS
                proxy_http_version 1.1;
                proxy_set_header Upgrade $http_upgrade;
                proxy_set_header Connection 'upgrade';
                proxy_set_header Host $host;
                proxy_cache_bypass $http_upgrade;
            }
        }

        # Jika ingin menyajikan admin secara statis dari Nginx
        server {
            listen 80;
            server_name admin.domainku.com; # Ganti dengan subdomain Admin Anda

            root /home/ubuntu/SiteForge/apps/admin/dist; # Path ke build admin
            index index.html;
            try_files $uri $uri/ /index.html;
        }
        ```
    *   Aktifkan konfigurasi dan restart Nginx:
        ```bash
        sudo ln -s /etc/nginx/sites-available/siteforge.conf /etc/nginx/sites-enabled/
        sudo nginx -t
        sudo systemctl restart nginx
        ```
7.  **Sertifikat SSL (Certbot):** Gunakan Certbot untuk mendapatkan sertifikat SSL gratis untuk domain Anda.

#### c) Menggunakan Ubuntu Server (dengan Docker)

1.  **Prasyarat Server Ubuntu:**
    *   Docker dan Docker Compose terinstal.
    *   Nginx terinstal (bisa juga dijalankan dalam container Docker).
2.  **Clone Repositori:**
    ```bash
    git clone <your-repo-url>
    cd SiteForge
    ```
3.  **Konfigurasi Environment Variables:**
    *   Buat file `.env` di root monorepo (misalnya, `/home/ubuntu/SiteForge/.env`) dan isi semua variabel lingkungan yang diperlukan untuk API (MongoDB URI, JWT, R2) dan Admin (API_BASE_URL). Pastikan MONGODB_URI menunjuk ke nama layanan MongoDB di Docker Compose (misalnya, `mongodb://mongodb:27017/siteforge`).
    *   _Contoh `SiteForge/.env` (root monorepo):_
        ```
        MONGODB_URI=mongodb://mongodb:27017/siteforge
        JWT_SECRET=your_super_secret_jwt_key
        JWT_ACCESS_TOKEN_EXPIRATION_TIME=1h
        JWT_REFRESH_TOKEN_EXPIRATION_TIME=7d
        CLOUDFLARE_R2_ACCOUNT_ID=your_cloudflare_r2_account_id
        CLOUDFLARE_R2_ACCESS_KEY_ID=your_cloudflare_r2_access_key_id
        CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_cloudflare_r2_secret_access_key
        CLOUDFLARE_R2_BUCKET_NAME=siteforge-sites

        VITE_API_BASE_URL=http://api.domainku.com # URL publik API Anda
        ```
4.  **Perbarui `docker-compose.yml` (Opsional):**
    *   `docker-compose.yml` yang ada sudah memiliki MongoDB. Anda bisa menambahkan layanan untuk API dan Admin di sini.
    *   _Contoh tambahan untuk `docker-compose.yml` (di root monorepo):_
        ```yaml
        version: '3.8'
        services:
          mongodb:
            image: mongo:latest
            container_name: siteforge-mongodb
            ports:
              - "27017:27017"
            volumes:
              - mongodb_data:/data/db
            environment:
              MONGO_INITDB_ROOT_USERNAME: root
              MONGO_INITDB_ROOT_PASSWORD: rootpassword
          api:
            build:
              context: .
              dockerfile: apps/api/Dockerfile # Akan kita buat
            container_name: siteforge-api
            environment:
              # Variabel ENV dari .env root monorepo
              MONGODB_URI: ${MONGODB_URI}
              JWT_SECRET: ${JWT_SECRET}
              JWT_ACCESS_TOKEN_EXPIRATION_TIME: ${JWT_ACCESS_TOKEN_EXPIRATION_TIME}
              JWT_REFRESH_TOKEN_EXPIRATION_TIME: ${JWT_REFRESH_TOKEN_EXPIRATION_TIME}
              CLOUDFLARE_R2_ACCOUNT_ID: ${CLOUDFLARE_R2_ACCOUNT_ID}
              CLOUDFLARE_R2_ACCESS_KEY_ID: ${CLOUDFLARE_R2_ACCESS_KEY_ID}
              CLOUDFLARE_R2_SECRET_ACCESS_KEY: ${CLOUDFLARE_R2_SECRET_ACCESS_KEY}
              CLOUDFLARE_R2_BUCKET_NAME: ${CLOUDFLARE_R2_BUCKET_NAME}
            ports:
              - "3000:3000"
            depends_on:
              - mongodb
            networks:
              - app-network
          admin:
            build:
              context: .
              dockerfile: apps/admin/Dockerfile # Akan kita buat
            container_name: siteforge-admin
            environment:
              VITE_API_BASE_URL: ${VITE_API_BASE_URL}
            ports:
              - "5173:5173" # Atau port lain jika Anda menggunakan Nginx sebagai reverse proxy
            networks:
              - app-network
        networks:
          app-network:
            driver: bridge
        volumes:
          mongodb_data:
        ```
5.  **Buat Dockerfile untuk API (`apps/api/Dockerfile`):**
    ```dockerfile
    FROM node:18-alpine
    WORKDIR /app
    COPY package.json pnpm-lock.yaml ./
    COPY apps/api/package.json apps/api/
    COPY packages/shared/package.json packages/shared/
    RUN pnpm install --frozen-lockfile
    COPY . .
    RUN pnpm --filter @siteforge/shared build
    RUN pnpm --filter api build
    CMD ["pnpm", "--filter", "api", "start:prod"]
    EXPOSE 3000
    ```
6.  **Buat Dockerfile untuk Admin (`apps/admin/Dockerfile`):**
    ```dockerfile
    FROM node:18-alpine as builder
    WORKDIR /app
    COPY package.json pnpm-lock.yaml ./
    COPY apps/admin/package.json apps/admin/
    COPY packages/shared/package.json packages/shared/
    RUN pnpm install --frozen-lockfile
    COPY . .
    RUN pnpm --filter @siteforge/shared build
    RUN pnpm --filter admin build

    FROM nginx:stable-alpine
    COPY --from=builder /app/apps/admin/dist /usr/share/nginx/html
    EXPOSE 80
    CMD ["nginx", "-g", "daemon off;"]
    ```
7.  **Jalankan Docker Compose:**
    ```bash
    docker compose up --build -d
    ```
8.  **Konfigurasi Nginx (untuk Reverse Proxy):**
    *   Jika Anda menjalankan Nginx secara terpisah, konfigurasikan seperti di atas, tetapi arahkan `proxy_pass` ke nama layanan Docker Compose (misalnya, `http://api:3000`).

### 3. Deployment Cloudflare Worker & R2

Lihat bagian "Cloudflare Worker (Routing) ke Cloudflare" dan "DNS Wildcard (Cloudflare)" di `LANGKAH 8` sebelumnya untuk detail. Langkah-langkah ini tidak berubah terlepas dari bagaimana backend/admin Anda di-host.

## Prinsip Penting

*   Fokus MVP, jangan over-engineering.
*   Semua kode harus saling konsisten.
*   Jangan bikin fitur di luar scope.
*   Jangan lompat langkah.
*   Setiap bagian HARUS bisa dijalankan.
*   Gunakan asumsi paling aman & umum.
*   Hindari library eksperimental.
*   Gunakan TypeScript dengan benar.

## Batasan Dikenal & Peningkatan Selanjutnya

Lihat bagian `LANGKAH 10: FINAL CHECKLIST` di panduan sebelumnya untuk detail lengkap mengenai Batasan Dikenal dan Ide Peningkatan Selanjutnya.

---
**Penting:** Selalu ganti `domainku.com` dengan domain Anda yang sebenarnya dan isi semua placeholder kredensial.
