import { db } from "@/db";
import { orders, orderItems, products, users } from "@/db/schema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";
import { PackageOpen, Clock, CheckCircle2, XCircle } from "lucide-react";
import { redirect } from "next/navigation";

export default async function AdminOrdersPage() {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Fetch all orders with their items, products, and users
  const allOrders = await db
    .select({
      order: orders,
      user: users,
      item: orderItems,
      product: products,
    })
    .from(orders)
    .innerJoin(users, eq(orders.userId, users.id))
    .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
    .innerJoin(products, eq(orderItems.productId, products.id))
    .orderBy(desc(orders.createdAt));

  // Group by order ID
  const groupedOrders = allOrders.reduce((acc: any, row) => {
    if (!acc[row.order.id]) {
      acc[row.order.id] = {
        order: row.order,
        user: row.user,
        items: [],
      };
    }
    acc[row.order.id].items.push({
      item: row.item,
      product: row.product,
    });
    return acc;
  }, {});

  const ordersList = Object.values(groupedOrders) as any[];

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'QUOTATION': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'FULFILLED': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'CANCELLED': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'QUOTATION': return <Clock className="w-4 h-4" />;
      case 'FULFILLED': return <CheckCircle2 className="w-4 h-4" />;
      case 'CANCELLED': return <XCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Manage Orders & Quotations</h1>
        <p className="text-slate-500 mt-1">Review incoming requests and track fulfillment status.</p>
      </div>

      {ordersList.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center flex flex-col items-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
            <PackageOpen className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-1">No orders yet</h3>
          <p className="text-slate-500">Incoming quotations will appear here.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {ordersList.map(({ order, user, items }) => (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              {/* Order Header */}
              <div className="p-6 bg-slate-50/50 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-mono text-sm font-medium text-slate-500">#{order.id.slice(0, 8)}</span>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 font-medium">Placed by {user.name} ({user.email})</p>
                  <p className="text-xs text-slate-400 mt-1">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-500 font-medium mb-1">Total Amount</p>
                  <p className="text-2xl font-bold text-slate-900">₹{Number(order.totalPrice).toFixed(2)}</p>
                </div>
              </div>

              {/* Order Items */}
              <div className="p-6">
                <h4 className="text-sm font-semibold text-slate-900 mb-4 uppercase tracking-wider">Order Items</h4>
                <div className="space-y-4">
                  {items.map((i: any) => (
                    <div key={i.item.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50 gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{i.product.name}</p>
                        <p className="text-sm text-slate-500 font-mono mt-0.5">SKU: {i.product.sku || 'N/A'}</p>
                        
                        <div className="flex items-center gap-4 mt-3 text-sm">
                          <div className="bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
                            <span className="text-slate-500 text-xs block mb-0.5">Requested</span>
                            <span className="font-medium text-slate-900">{Number(i.item.orderedQuantity)} {i.item.orderedUnit}</span>
                          </div>
                          <div className="bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100 shadow-sm">
                            <span className="text-indigo-500 text-xs block mb-0.5">Base (Internal)</span>
                            <span className="font-medium text-indigo-900">{Number(i.item.baseQuantity)} {i.product.dimension === 'WEIGHT' ? 'g' : i.product.dimension === 'VOLUME' ? 'mL' : 'units'}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-left sm:text-right shrink-0">
                        <p className="text-xs text-slate-500 mb-1">Rate: ₹{Number(i.item.unitPriceAtTime).toFixed(2)} / base unit</p>
                        <p className="font-semibold text-slate-900">₹{Number(i.item.totalPrice).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                {order.status === 'QUOTATION' && (
                  <div className="mt-6 pt-6 border-t border-slate-100 flex justify-end gap-3">
                    <button className="px-5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
                      Reject
                    </button>
                    <button className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-500/20 transition-all">
                      Confirm Order
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
