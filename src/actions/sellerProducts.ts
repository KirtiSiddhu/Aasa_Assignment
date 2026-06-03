'use server';

import { db } from '@/db';
import { products } from '@/db/schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';

export async function updateSellerProduct(id: string, formData: FormData) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const sellerId = (session?.user as any)?.id;

  if (role !== 'SELLER' && role !== 'ADMIN') throw new Error('Unauthorized');

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const dimension = formData.get('dimension') as string;
  const basePrice = formData.get('basePrice') as string;
  const stock = formData.get('stock') as string;

  // Verify ownership
  const [existing] = await db.select().from(products).where(eq(products.id, id));
  if (!existing) throw new Error('Product not found');
  if (role === 'SELLER' && existing.sellerId !== sellerId) throw new Error('Unauthorized');

  await db.update(products)
    .set({ name, description, dimension: dimension as any, basePrice, stock })
    .where(eq(products.id, id));

  revalidatePath('/seller');
  revalidatePath('/admin/products');
  revalidatePath('/buyer');
}
