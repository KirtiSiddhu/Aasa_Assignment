'use server';

import { db } from "@/db";
import { orders, orderItems, products } from "@/db/schema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export async function placeQuotation(productId: string, orderedUnit: string, orderedQuantity: string, baseQuantity: string, unitPriceAtTime: string, totalPrice: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  const userId = (session.user as any).id;

  // Verify product exists and get it
  const productArr = await db.select().from(products).where(eq(products.id, productId));
  const product = productArr[0];
  if (!product) throw new Error("Product not found");

  // Create Order
  const orderId = crypto.randomUUID();
  await db.insert(orders).values({
    id: orderId,
    userId,
    status: 'QUOTATION',
    totalPrice: totalPrice,
  });

  // Create Order Item
  await db.insert(orderItems).values({
    id: crypto.randomUUID(),
    orderId,
    productId,
    orderedUnit,
    orderedQuantity: orderedQuantity.toString(),
    baseQuantity: baseQuantity.toString(),
    unitPriceAtTime: unitPriceAtTime.toString(),
    totalPrice: totalPrice.toString(),
  });

  revalidatePath('/dashboard');
}
