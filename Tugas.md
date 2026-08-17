# Laporan Tugas - Implementasi Fitur Riwayat Percakapan (Message History)

Tugas ini menambahkan fitur penyimpanan riwayat percakapan (message history) pada halaman **Chat with AI** yang berbasis Express, Sequelize, dan Google Gemini API. Fitur ini bersifat dinamis dan hanya aktif ketika pengguna mencentang/menyetujui opsi penyimpanan riwayat percakapan.

---

## 1. Kontrak API

Berikut adalah kontrak API untuk fitur chat dan riwayat percakapan:

### A. Kirim Pesan ke AI (CS Bot)
Mengirimkan pertanyaan ke chatbot. Jika opsi `saveHistory` aktif, percakapan akan otomatis disimpan ke database berdasarkan `sessionId`.

*   **Endpoint:** `POST /api/chat`
*   **Auth:** Publik (Tanpa Login)
*   **Request Body:**
    ```json
    {
      "message": "kemeja flanel harganya berapa?",
      "saveHistory": true
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "code": 200,
      "success": true,
      "message": "Berhasil dapat balasan",
      "data": {
        "reply": "[MOCK AI] Halo! Saya adalah customer service otomatis Toko Kita...\n\nProduk yang terdaftar:\n- Kemeja Flanel Kotak-kotak (Rp150.000)\n..."
      }
    }
    ```

### B. Memuat Riwayat Percakapan (Read History)
Mengambil seluruh riwayat percakapan yang disimpan di database untuk session aktif.

*   **Endpoint:** `GET /api/chat/history`
*   **Auth:** Publik (Tanpa Login)
*   **Response (200 OK):**
    ```json
    {
      "code": 200,
      "success": true,
      "message": "Berhasil mengambil riwayat percakapan",
      "data": [
        {
          "id": 1,
          "sessionId": "x7Y9J2...",
          "sender": "user",
          "message": "kemeja flanel harganya berapa?",
          "createdAt": "2026-08-17T15:30:30.000Z",
          "updatedAt": "2026-08-17T15:30:30.000Z"
        },
        {
          "id": 2,
          "sessionId": "x7Y9J2...",
          "sender": "bot",
          "message": "[MOCK AI] Halo! Saya adalah customer service...",
          "createdAt": "2026-08-17T15:30:33.000Z",
          "updatedAt": "2026-08-17T15:30:33.000Z"
        }
      ]
    }
    ```

### C. Menghapus Riwayat Percakapan (Delete History)
Menghapus seluruh riwayat percakapan yang tersimpan di database untuk session aktif.

*   **Endpoint:** `DELETE /api/chat/history`
*   **Auth:** Publik (Tanpa Login)
*   **Response (200 OK):**
    ```json
    {
      "code": 200,
      "success": true,
      "message": "Riwayat percakapan berhasil dihapus",
      "data": null
    }
    ```

---

## 2. Tampilan UI & Fitur Riwayat Percakapan

Halaman frontend chat didesain secara modern dan premium dengan tema gelap (dark mode), glassmorphism, Inter/Outfit Google Fonts, dan micro-animations.

### A. Tampilan Utama Chat Interface
Berikut adalah tampilan antarmuka chat saat pertama kali dimuat:
![Tampilan Chat Utama](assets/chat_ui.png)

### B. Persistensi Riwayat Percakapan
Ketika opsi **"Simpan Riwayat"** diaktifkan, percakapan akan tersimpan di database SQLite/PostgreSQL. Berikut adalah screenshot setelah halaman di-refresh, di mana riwayat percakapan berhasil dimuat kembali secara otomatis dari database:
![Riwayat Percakapan Termuat Kembali](assets/chat_history.png)

### C. Tampilan Katalog Produk
Link "Katalog Produk" di bagian atas halaman chat mengarah ke halaman katalog produk interaktif (`/products.html`) yang memuat data produk secara dinamis dari API:
![Tampilan Katalog Produk](assets/catalog_ui.png)

---

## 3. Cara Menjalankan Project

1.  Salin file `.env.example` menjadi `.env` dan sesuaikan konfigurasinya. Project ini sudah ditambahkan dukungan fallback otomatis menggunakan **SQLite** jika Anda mengisi `DB_DIALECT=sqlite` di file `.env`.
2.  Install dependency project:
    ```bash
    npm install
    ```
3.  Jalankan seeder untuk membuat tabel database dan menginput data admin & produk dummy:
    ```bash
    npm run seed
    ```
4.  Jalankan server pengembangan (development server):
    ```bash
    npm run dev
    ```
5.  Buka browser dan akses **`http://localhost:3000`**.
