import { pgTable, text, timestamp, decimal, pgEnum, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const roleEnum = pgEnum('role', ['ADMIN', 'SELLER', 'BUYER']);
export const dimensionEnum = pgEnum('dimension', ['WEIGHT', 'VOLUME', 'COUNT']);
export const orderStatusEnum = pgEnum('order_status', ['QUOTATION', 'CONFIRMED', 'FULFILLED', 'CANCELLED']);

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: roleEnum('role').default('BUYER').notNull(),
});

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  sellerId: text('seller_id').notNull().references(() => users.id),
  name: text('name').notNull(),
  description: text('description'),
  sku: text('sku').unique(),
  dimension: dimensionEnum('dimension').notNull(),
  basePrice: decimal('base_price', { precision: 15, scale: 4 }).notNull(),
  stock: decimal('stock', { precision: 15, scale: 4 }).notNull().default('0'),
});

export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  status: orderStatusEnum('status').default('QUOTATION').notNull(),
  totalPrice: decimal('total_price', { precision: 15, scale: 4 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orderItems = pgTable('order_items', {
  id: text('id').primaryKey(),
  orderId: text('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productId: text('product_id').notNull().references(() => products.id),
  
  orderedUnit: text('ordered_unit').notNull(),
  orderedQuantity: decimal('ordered_quantity', { precision: 15, scale: 4 }).notNull(),
  
  baseQuantity: decimal('base_quantity', { precision: 15, scale: 4 }).notNull(),
  unitPriceAtTime: decimal('unit_price_at_time', { precision: 15, scale: 4 }).notNull(),
  totalPrice: decimal('total_price', { precision: 15, scale: 4 }).notNull(),
});

export const notifications = pgTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  title: text('title').notNull(),
  message: text('message').notNull(),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  notifications: many(notifications),
}));

export const productsRelations = relations(products, ({ many }) => ({
  orderItems: many(orderItems),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));
