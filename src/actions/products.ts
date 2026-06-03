'use server';

import { db } from '@/db';
import { products, users, notifications } from '@/db/schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { eq, sql } from 'drizzle-orm';

export async function createProduct(formData: FormData) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const sellerName = session?.user?.name || 'A seller';
  if (role !== 'ADMIN' && role !== 'SELLER') throw new Error('Unauthorized');

  const sellerId = (session?.user as any)?.id;
  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const sku = formData.get('sku') as string;
  const dimension = formData.get('dimension') as 'WEIGHT' | 'VOLUME' | 'COUNT';
  const basePrice = formData.get('basePrice') as string;
  const stock = formData.get('stock') as string;

  if (!name || !dimension || !basePrice || !stock) throw new Error('Missing required fields');

  await db.insert(products).values({
    id: crypto.randomUUID(),
    sellerId,
    name,
    description: description || null,
    sku: sku || null,
    dimension,
    basePrice,
    stock,
  });

  // Notify all BUYERS
  const allBuyers = await db.select({ id: users.id }).from(users).where(eq(users.role, 'BUYER'));
  
  if (allBuyers.length > 0) {
    const notifs = allBuyers.map(b => ({
      id: crypto.randomUUID(),
      userId: b.id,
      title: 'New Product Available',
      message: `${sellerName} just added ${name} to the marketplace.`,
    }));
    await db.insert(notifications).values(notifs);
  }

  revalidatePath('/seller');
  revalidatePath('/admin/products');
  revalidatePath('/admin/inventory');
  revalidatePath('/buyer');
}

export async function updateProduct(id: string, formData: FormData) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const dimension = formData.get('dimension') as 'WEIGHT' | 'VOLUME' | 'COUNT';
  const basePrice = formData.get('basePrice') as string;
  const stock = formData.get('stock') as string;

  await db.update(products)
    .set({ name, description, dimension, basePrice, stock })
    .where(eq(products.id, id));

  revalidatePath('/admin/products');
  revalidatePath('/admin/inventory');
  revalidatePath('/buyer');
}

export async function deleteProduct(id: string) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== 'ADMIN') throw new Error('Unauthorized');

  await db.delete(products).where(eq(products.id, id));

  revalidatePath('/admin/products');
  revalidatePath('/admin/inventory');
  revalidatePath('/buyer');
}

export async function updateStock(productId: string, quantityToAdd: string) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== 'ADMIN') throw new Error('Unauthorized');

  await db.update(products)
    .set({ stock: sql`${products.stock} + ${quantityToAdd}` })
    .where(eq(products.id, productId));

  revalidatePath('/admin/inventory');
  revalidatePath('/admin/products');
}
