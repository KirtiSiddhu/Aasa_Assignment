import { db } from '@/db';
import { products } from '@/db/schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import { notFound, redirect } from 'next/navigation';
import SellerEditProductForm from './SellerEditProductForm';

export default async function SellerEditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  const sellerId = (session?.user as any)?.id;
  const role = (session?.user as any)?.role;
  if (role !== 'SELLER') redirect('/login');

  const { id } = await params;
  const [product] = await db.select().from(products).where(eq(products.id, id));

  if (!product) notFound();
  if (product.sellerId !== sellerId) redirect('/seller');

  return (
    <div className="max-w-2xl mx-auto">
      <SellerEditProductForm product={product} />
    </div>
  );
}
