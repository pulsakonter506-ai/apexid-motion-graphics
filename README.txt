APEXID AI OFFICE V2 — BACKEND STARTER

Isi paket:
- public/index.html: dashboard mobile-first.
- server.js: backend API dan alur kerja agent APE, XID, REX, NOVA, ATLAS.
- package.json: dependensi Node.js.
- .env.example: contoh konfigurasi rahasia.

PENTING:
Ini adalah starter project, bukan layanan yang sudah online. Untuk menjalankan AI sungguhan, deploy folder ini ke hosting Node.js dan isi API key di bagian Environment/Secrets hosting. Jangan memasukkan API key ke index.html atau mengirimkannya di chat.

Penyedia yang didukung:
- openai
- gemini
- anthropic

Cara menjalankan pada hosting Node.js:
1. Upload/masukkan seluruh file proyek.
2. Jalankan: npm install
3. Atur environment:
   AI_PROVIDER=openai (atau gemini / anthropic)
   AI_API_KEY=API_KEY_MILIK_PENGGUNA
   AI_MODEL= (opsional)
4. Jalankan: npm start
5. Buka URL aplikasi yang diberikan hosting.

Catatan fungsi:
- Setiap agent memanggil model AI secara berurutan dan meneruskan hasilnya ke agent berikutnya.
- REX membuat riset awal berdasarkan pengetahuan model; belum melakukan browsing web.
- Belum ada database permanen, login, sistem izin, antrean pekerjaan, atau kantor 3D.
- Pemanggilan 5 agent dapat memakai kuota/biaya API beberapa kali untuk satu tugas.
- Tambahkan pembatasan akses dan autentikasi sebelum aplikasi dipublikasikan untuk umum.
