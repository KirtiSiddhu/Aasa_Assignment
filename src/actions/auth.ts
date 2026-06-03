'use server';

import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export async function registerUser(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!name || !email || !password) {
    throw new Error('All fields are required.');
  }

  const existingUser = await db.select().from(users).where(eq(users.email, email));
  if (existingUser.length > 0) {
    throw new Error('User with this email already exists.');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = crypto.randomUUID();

  const requestedRole = formData.get('role') as string;
  const role = requestedRole === 'SELLER' ? 'SELLER' : 'BUYER';

  await db.insert(users).values({
    id: userId,
    name,
    email,
    password: hashedPassword,
    role,
  });

  return { success: true };
}
