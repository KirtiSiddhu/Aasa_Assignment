import { db } from "@/db";
import { products } from "@/db/schema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Package } from "lucide-react";
import OrderForm from "./OrderForm";

export default async function PlaceOrderPage() {
  const session = await getServerSession(authOptions);
  
  // Fetch all products
  const availableProducts = await db.select().from(products).orderBy(products.name);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Place Quotation</h1>
        <p className="text-slate-500 mt-1">Select products and units to request a quote.</p>
      </div>

      {availableProducts.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center flex flex-col items-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
            <Package className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-1">No products available</h3>
          <p className="text-slate-500">The administrator hasn't added any products yet.</p>
        </div>
      ) : (
        <OrderForm products={availableProducts} />
      )}
    </div>
  );
}
