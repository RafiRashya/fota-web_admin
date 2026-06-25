# SHM-FOTA Admin SPA

Single Page Application dashboard admin untuk monitoring SHM dan manajemen FOTA.

## Stack

- React + Vite + TypeScript
- Tailwind CSS + DaisyUI
- React Router v6
- Axios + Interceptor refresh token
- Recharts

## Menjalankan

```bash
cd web-admin
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173` dan backend di `http://localhost:3000`.

## Fitur Utama

- Login JWT
- Auto refresh access token saat 401
- Dashboard overview telemetry dengan grafik Recharts
- Upload firmware menggunakan `multipart/form-data`
- Tabel riwayat OTA

## Environment Backend yang dibutuhkan

- `JWT_SECRET`
- `ACCESS_TOKEN_TTL` (contoh `15m`)
- `REFRESH_TOKEN_TTL` (contoh `168h`)

