const { Client } = require('pg');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: '.env.local' });

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

async function main() {
  await client.connect();
  console.log("Connected to Neon DB");

  const hashedPassword = await bcrypt.hash('admin123', 10);
  const id = 'admin_user_id_123';
  const name = 'Admin User';
  const email = 'admin@example.com';
  const role = 'ADMIN';

  await client.query(
    `INSERT INTO users (id, name, email, password, role) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING`,
    [id, name, email, hashedPassword, role]
  );
  
  console.log("Admin user seeded: admin@example.com / admin123");
  await client.end();
}

main().catch(console.error);
