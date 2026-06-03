const { Client } = require('pg');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

async function main() {
  await client.connect();
  console.log("Connected to Neon DB");

  // Drop existing tables and types to start fresh
  await client.query(`
    DROP TABLE IF EXISTS order_items CASCADE;
    DROP TABLE IF EXISTS orders CASCADE;
    DROP TABLE IF EXISTS products CASCADE;
    DROP TABLE IF EXISTS users CASCADE;
    DROP TYPE IF EXISTS role CASCADE;
    DROP TYPE IF EXISTS dimension CASCADE;
    DROP TYPE IF EXISTS order_status CASCADE;
  `);

  // Create Enums
  await client.query(`
    CREATE TYPE role AS ENUM ('ADMIN', 'SELLER', 'BUYER');
    CREATE TYPE dimension AS ENUM ('WEIGHT', 'VOLUME', 'COUNT');
    CREATE TYPE order_status AS ENUM ('QUOTATION', 'CONFIRMED', 'FULFILLED', 'CANCELLED');
  `);

  // Create Tables
  await client.query(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role role NOT NULL DEFAULT 'BUYER'
    );

    CREATE TABLE products (
      id TEXT PRIMARY KEY,
      seller_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT,
      sku TEXT UNIQUE,
      dimension dimension NOT NULL,
      base_price DECIMAL(15, 4) NOT NULL,
      stock DECIMAL(15, 4) NOT NULL DEFAULT '0'
    );

    CREATE TABLE orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status order_status NOT NULL DEFAULT 'QUOTATION',
      total_price DECIMAL(15, 4) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      ordered_unit TEXT NOT NULL,
      ordered_quantity DECIMAL(15, 4) NOT NULL,
      base_quantity DECIMAL(15, 4) NOT NULL,
      unit_price_at_time DECIMAL(15, 4) NOT NULL,
      total_price DECIMAL(15, 4) NOT NULL
    );
  `);
  
  console.log("New 3-Role Schema created successfully");
  await client.end();
}

main().catch(console.error);
