const { Client } = require('pg');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

async function main() {
  await client.connect();
  console.log("Connected to Neon DB");

  // Create Enums
  await client.query(`
    DO $$ BEGIN
      CREATE TYPE role AS ENUM ('ADMIN', 'USER');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE dimension AS ENUM ('WEIGHT', 'VOLUME', 'COUNT');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE order_status AS ENUM ('QUOTATION', 'CONFIRMED', 'FULFILLED', 'CANCELLED');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;
  `);

  // Create Tables
  await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role role NOT NULL DEFAULT 'USER'
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      sku TEXT UNIQUE,
      dimension dimension NOT NULL,
      base_price DECIMAL(15, 4) NOT NULL,
      stock DECIMAL(15, 4) NOT NULL DEFAULT '0'
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      status order_status NOT NULL DEFAULT 'QUOTATION',
      total_price DECIMAL(15, 4) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(id),
      ordered_unit TEXT NOT NULL,
      ordered_quantity DECIMAL(15, 4) NOT NULL,
      base_quantity DECIMAL(15, 4) NOT NULL,
      unit_price_at_time DECIMAL(15, 4) NOT NULL,
      total_price DECIMAL(15, 4) NOT NULL
    );
  `);
  
  console.log("Schema created");
  await client.end();
}

main().catch(console.error);
