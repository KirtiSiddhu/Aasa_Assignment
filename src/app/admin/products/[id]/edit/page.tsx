import { db } from '@/db';
import { products } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import AdminEditProductForm from './AdminEditProductForm';

export default async function AdminEditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product] = await db.select().from(products).where(eq(products.id, id));
  if (!product) redirect('/admin/products');

  return (
    <div className="max-w-2xl mx-auto">
      <AdminEditProductForm product={product} />
    </div>
  );
}
