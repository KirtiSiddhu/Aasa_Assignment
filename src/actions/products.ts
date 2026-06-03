'use server';

import { db } from '@/db';
import { products } from '@/db/schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function createProduct(formData: FormData) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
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

  revalidatePath('/seller');
  revalidatePath('/admin/products');
}
