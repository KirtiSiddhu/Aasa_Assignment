# Aura - Inventory & Order Management System

A modern, high-performance web application designed for complex inventory management, focusing on accurate unit conversions and precision pricing. 

## Features

- **Role-Based Access Control:** Secure authentication for Admins and Users using NextAuth.
- **Dynamic Unit Conversion:** 
  - Weight: Manage inventory in grams (g) while allowing users to order in kg.
  - Volume: Manage inventory in milliliters (mL) while allowing users to order in L.
  - Count: Discrete item counting.
- **Precision Pricing:** Prices are stored in `DECIMAL(15, 4)` to eliminate floating-point errors and maintain exact value across massive or microscopic orders.
- **Quotation System:** Users can browse products and place quotations, calculating the exact converted cost on the fly. Admins can review these quotations, seeing both the requested units and the underlying base unit draw.
- **Premium UI:** Built with Tailwind CSS and Framer Motion for a sleek, glassmorphic aesthetic.

## Tech Stack

- **Frontend:** Next.js (App Router), React, Tailwind CSS, Lucide React
- **Backend:** Next.js Server Actions, Drizzle ORM
- **Database:** Neon Serverless PostgreSQL
- **Authentication:** NextAuth.js (Credentials Provider + bcryptjs)

## Unit Storage Strategy & Conversions

To ensure absolute precision:
1. **Database Truth:** All quantities and prices in the database are stored relative to their **Base Unit** (`g` for WEIGHT, `mL` for VOLUME, `units` for COUNT). 
2. **Pricing Structure:** The `basePrice` field represents the cost of exactly 1 base unit (e.g., 1 gram or 1 milliliter).
3. **Data Types:** PostgreSQL `DECIMAL(15, 4)` is used for all quantities and prices. This gives us immense scale (billions) and high precision (four decimal places) without JS float rounding bugs.
4. **Client Conversion:** When a user selects "kg", the UI multiplies their input by 1000 to send the `baseQuantity` (grams) to the server. The server verifies this against the base price.
5. **Admin Visibility:** The Admin order review panel explicitly shows both the "Requested Unit" (e.g., 2 kg) and the "Base Draw" (e.g., 2000 g), ensuring complete transparency.

## Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- A Neon PostgreSQL Database URL

### 2. Environment Variables
Create a `.env.local` file in the root directory:
```env
DATABASE_URL="postgresql://username:password@ep-something.neon.tech/neondb?sslmode=require"
NEXTAUTH_SECRET="your-secret-string-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Installation
```bash
npm install
```

### 4. Database Setup
Push the schema to Neon:
```bash
npx drizzle-kit push
```
Seed the initial admin user:
```bash
node init-db.js
node seed-admin.js
```

### 5. Run Development Server
```bash
npm run dev
```

## Vercel Deployment

1. Push your code to a GitHub repository.
2. Go to Vercel and import the repository.
3. In the Environment Variables section, add:
   - `DATABASE_URL` (Your Neon connection string)
   - `NEXTAUTH_SECRET` (A strong random string)
   - `NEXTAUTH_URL` (Your production URL, e.g., `https://your-app.vercel.app`)
4. Click Deploy. Vercel will automatically build the Next.js app and serve it on the Edge.

## Test Credentials
- **Role:** Admin
- **Email:** admin@example.com
- **Password:** admin123
