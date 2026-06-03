'use server';

import { db } from '@/db';
import { orders, orderItems, products, notifications, users } from '@/db/schema';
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
  const buyerName = session.user.name || 'A buyer';

  const productArr = await db.select().from(products).where(eq(products.id, productId));
  if (!productArr[0]) throw new Error('Product not found');
  const product = productArr[0];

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

  // Notify the seller
  await db.insert(notifications).values({
    id: crypto.randomUUID(),
    userId: product.sellerId,
    title: 'New Quotation Received',
    message: `${buyerName} placed an order for ${orderedQuantity} ${orderedUnit} of ${product.name}.`,
  });

  revalidatePath('/buyer/orders');
  revalidatePath('/seller/orders');
  revalidatePath('/admin/orders');
  revalidatePath('/admin');
}

export async function updateOrderStatus(orderId: string, status: 'APPROVED' | 'REJECTED' | 'COMPLETED' | 'CONFIRMED' | 'CANCELLED') {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const sellerName = session?.user?.name || 'A seller';
  if (role !== 'ADMIN' && role !== 'SELLER') throw new Error('Unauthorized');

  let dbStatus: any = 'QUOTATION';
  if (status === 'APPROVED' || status === 'CONFIRMED') dbStatus = 'CONFIRMED';
  if (status === 'COMPLETED') dbStatus = 'FULFILLED';
  if (status === 'REJECTED' || status === 'CANCELLED') dbStatus = 'CANCELLED';

  await db.update(orders).set({ status: dbStatus }).where(eq(orders.id, orderId));

  // Notify the buyer
  const orderDetails = await db.select({
    buyerId: orders.userId,
    productName: products.name
  })
  .from(orders)
  .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
  .innerJoin(products, eq(orderItems.productId, products.id))
  .where(eq(orders.id, orderId));

  if (orderDetails.length > 0) {
    const detail = orderDetails[0];
    let msg = '';
    if (dbStatus === 'CONFIRMED') msg = `Your order for ${detail.productName} was approved.`;
    else if (dbStatus === 'FULFILLED') msg = `Your order for ${detail.productName} has been fulfilled.`;
    else if (dbStatus === 'CANCELLED') msg = `Your order for ${detail.productName} was rejected/cancelled.`;
    
    await db.insert(notifications).values({
      id: crypto.randomUUID(),
      userId: detail.buyerId,
      title: 'Order Status Updated',
      message: msg,
    });
  }
  
  revalidatePath('/admin/orders');
  revalidatePath('/admin');
  revalidatePath('/seller/orders');
  revalidatePath('/seller');
}
