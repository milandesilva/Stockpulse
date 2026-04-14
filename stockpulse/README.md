# StockPulse — Inventory & Budget SaaS

Production-grade inventory management with expiry tracking, pricing analytics,
budget tools, and role-based access. Multi-tenant architecture.

## Stack

| Layer | Tech | Host |
|-------|------|------|
| Database | PostgreSQL 15 | Neon (free) |
| Backend | Spring Boot 3 + Java 17 | Render (free) |
| Frontend | React 18 + Vite + Tailwind | Vercel (free) |
| Auth | JWT + BCrypt + Spring Security | Backend |
| Images | Cloudinary | CDN |

## Quick Start

```bash
# 1. Database (run in Neon SQL Editor)
database/schema.sql
database/seed.sql

# 2. Backend
cd backend
cp src/main/resources/application-example.properties application.properties
# Edit with your DB + Cloudinary credentials
./mvnw spring-boot:run

# 3. Frontend
cd frontend
cp .env.example .env
npm install && npm run dev
```

## Default Login
- owner@demo.stockpulse.app / Stockpulse2024!

## Docs
- [Production Roadmap](docs/PRODUCTION_ROADMAP.md) — what's built vs what's needed
- [Deployment Guide](docs/DEPLOYMENT.md) — step-by-step cloud deploy
