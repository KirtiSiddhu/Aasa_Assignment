'use server';

import { db } from "@/db";
import { products } from "@/db/schema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createProduct(formData: FormData) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== 'ADMIN') {
    throw new Error('Unauthorized');
  }

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const sku = formData.get('sku') as string;
  const dimension = formData.get('dimension') as 'WEIGHT' | 'VOLUME' | 'COUNT';
  const basePrice = formData.get('basePrice') as string;
  const stock = formData.get('stock') as string;

  if (!name || !dimension || !basePrice || !stock) {
    throw new Error('Missing required fields');
  }

  await db.insert(products).values({
    id: crypto.randomUUID(),
    name,
    description: description || null,
    sku: sku || null,
    dimension,
    basePrice,
    stock,
  });

  revalidatePath('/dashboard');
}

export async function deleteProduct(id: string) {
  // Implement later
}
