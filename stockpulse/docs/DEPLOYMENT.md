# Deployment Guide — StockPulse Production

## Architecture

```
Customer → Vercel CDN → React SPA
                │
                ▼ HTTPS /api/*
           Render.com → Spring Boot 3
                │
                ▼ TLS connection
           Neon PostgreSQL
                │
           Cloudinary CDN ← product images
```

**Monthly cost at launch: £0** (all free tiers)

---

## Step 1: Database (Neon) — 5 min

1. https://neon.tech → Sign up → New Project → `stockpulse`
2. Copy connection string
3. Open **SQL Editor**:
   - Paste `database/schema.sql` → Run
   - Paste `database/seed.sql` → Run
4. Verify: `SELECT count(*) FROM products;` → should return 12

---

## Step 2: Cloudinary (Images) — 3 min

1. https://cloudinary.com → Sign up (free: 25GB)
2. Dashboard → copy: Cloud Name, API Key, API Secret

---

## Step 3: Backend on Render — 10 min

1. Push code to GitHub
2. Render.com → New Web Service → Connect repo
3. Settings:
   - Root: `backend`
   - Runtime: Java
   - Build: `./mvnw clean package -DskipTests`
   - Start: `java -jar target/stockpulse-1.0.0.jar`
4. Environment variables:

| Key | Value |
|-----|-------|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://ep-xxx.neon.tech/stockpulse?sslmode=require` |
| `SPRING_DATASOURCE_USERNAME` | (from Neon) |
| `SPRING_DATASOURCE_PASSWORD` | (from Neon) |
| `APP_JWT_SECRET` | Run: `openssl rand -base64 64` |
| `APP_CORS_ALLOWED_ORIGINS` | `https://stockpulse.vercel.app` |
| `CLOUDINARY_CLOUD_NAME` | (from step 2) |
| `CLOUDINARY_API_KEY` | (from step 2) |
| `CLOUDINARY_API_SECRET` | (from step 2) |

Test: `https://your-app.onrender.com/api/health`

---

## Step 4: Frontend on Vercel — 5 min

1. Vercel.com → Import repo → Root: `frontend`
2. Environment: `VITE_API_URL` = your Render URL
3. Deploy

---

## Step 5: Update CORS

Go back to Render → update `APP_CORS_ALLOWED_ORIGINS` to your actual Vercel URL.

---

## Custom Domain

1. Buy domain (Namecheap ~£8/year)
2. Vercel: Settings → Domains → Add
3. Update Render CORS with new domain

---

## Monitoring

- **Render**: Logs tab for backend errors
- **Vercel**: Deployment logs for frontend
- **Neon**: Monitoring tab for slow queries
- **Cloudinary**: Media Library for uploaded images

---

## Scaling Path

| Users | Action | Cost |
|-------|--------|------|
| 0-500 | Free tiers | £0/mo |
| 500-2K | Render Starter | £7/mo |
| 2K-5K | Neon Launch | £19/mo |
| 5K+ | Dedicated infra | £50+/mo |
