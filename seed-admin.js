const { Client } = require('pg');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

dotenv.config({ path: '.env.local' });

const client = new Client({ connectionString: process.env.DATABASE_URL });

async function main() {
  await client.connect();
  console.log('Connected to Neon DB');

  const adminId = 'admin_001';
  const sellerId = 'seller_001';
  const buyerId = 'buyer_001';

  const adminPwd = await bcrypt.hash('admin123', 10);
  const sellerPwd = await bcrypt.hash('seller123', 10);
  const buyerPwd = await bcrypt.hash('buyer123', 10);

  await client.query(`INSERT INTO users (id, name, email, password, role) VALUES ($1, $2, $3, $4, 'ADMIN') ON CONFLICT (email) DO NOTHING`, [adminId, 'Super Admin', 'admin@aura.com', adminPwd]);
  await client.query(`INSERT INTO users (id, name, email, password, role) VALUES ($1, $2, $3, $4, 'SELLER') ON CONFLICT (email) DO NOTHING`, [sellerId, 'Demo Seller', 'seller@aura.com', sellerPwd]);
  await client.query(`INSERT INTO users (id, name, email, password, role) VALUES ($1, $2, $3, $4, 'BUYER') ON CONFLICT (email) DO NOTHING`, [buyerId, 'Demo Buyer', 'buyer@aura.com', buyerPwd]);

  // Seed sample products linked to the seller
  const p = require('uuid');
  const prods = [
    { name: 'Basmati Rice', desc: 'Premium long-grain basmati rice', sku: 'RICE-001', dim: 'WEIGHT', price: '0.0500', stock: '50000' },
    { name: 'Sunflower Oil', desc: 'Refined sunflower cooking oil', sku: 'OIL-001', dim: 'VOLUME', price: '0.1200', stock: '20000' },
    { name: 'Organic Milk', desc: 'Fresh full-cream organic milk', sku: 'MILK-001', dim: 'VOLUME', price: '0.0600', stock: '10000' },
    { name: 'Sugar (Fine)', desc: 'Fine granulated white sugar', sku: 'SUGR-001', dim: 'WEIGHT', price: '0.0400', stock: '80000' },
    { name: 'Notebook (A4)', desc: 'Standard ruled A4 notebook', sku: 'NB-001', dim: 'COUNT', price: '45.0000', stock: '500' },
  ];

  for (const prod of prods) {
    await client.query(
      `INSERT INTO products (id, seller_id, name, description, sku, dimension, base_price, stock)
       VALUES ($1, $2, $3, $4, $5, $6::dimension, $7, $8) ON CONFLICT (sku) DO NOTHING`,
      [p.v4(), sellerId, prod.name, prod.desc, prod.sku, prod.dim, prod.price, prod.stock]
    );
  }

  console.log('Seeded 3 users and 5 sample products');
  console.log('Admin:  admin@aura.com  / admin123');
  console.log('Seller: seller@aura.com / seller123');
  console.log('Buyer:  buyer@aura.com  / buyer123');
  await client.end();
}

main().catch(console.error);
