import { db } from '@/db';
import { products, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import BuyerOrderForm from './BuyerOrderForm';

export default async function BuyerOrderPage({ searchParams }: { searchParams: Promise<{ productId?: string }> }) {
  const resolvedParams = await searchParams;
  const allProducts = await db
    .select({ product: products, seller: users })
    .from(products)
    .innerJoin(users, eq(products.sellerId, users.id))
    .orderBy(products.name);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Place Quotation</h1>
        <p className="text-slate-500 mt-1">Select a product, choose your unit, and get an instant price.</p>
      </div>
      <BuyerOrderForm products={allProducts.map(r => r.product)} preselectedId={resolvedParams.productId} />
    </div>
  );
}
