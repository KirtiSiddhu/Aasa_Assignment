'use server';

import { db } from '@/db';
import { orders, orderItems, products } from '@/db/schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';

export async function placeQuotation(
  productId: string,
  orderedUnit: string,
  orderedQuantity: string,
  baseQuantity: string,
  unitPriceAtTime: string,
  totalPrice: string
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  const userId = (session.user as any).id;

  const productArr = await db.select().from(products).where(eq(products.id, productId));
  if (!productArr[0]) throw new Error('Product not found');

  const orderId = crypto.randomUUID();

  await db.insert(orders).values({
    id: orderId,
    userId,
    status: 'QUOTATION',
    totalPrice,
  });

  await db.insert(orderItems).values({
    id: crypto.randomUUID(),
    orderId,
    productId,
    orderedUnit,
    orderedQuantity,
    baseQuantity,
    unitPriceAtTime,
    totalPrice,
  });

  revalidatePath('/buyer/orders');
  revalidatePath('/seller/orders');
  revalidatePath('/admin/orders');
}
