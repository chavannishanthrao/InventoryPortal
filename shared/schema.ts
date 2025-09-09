import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").notNull().default("mother_hub"), // mother_hub, dock_store
  dockStoreId: uuid("dock_store_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Vendors table
export const vendors = pgTable("vendors", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  contactPerson: varchar("contact_person", { length: 255 }),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Dock Stores table
export const dockStores = pgTable("dock_stores", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  address: text("address"),
  managerId: varchar("manager_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Products table
export const products = pgTable("products", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }),
  vendorId: uuid("vendor_id").notNull(),
  barcode: varchar("barcode", { length: 100 }).unique(),
  quantity: integer("quantity").default(0),
  purchasePrice: decimal("purchase_price", { precision: 10, scale: 2 }),
  sellingPrice: decimal("selling_price", { precision: 10, scale: 2 }),
  offerPrice: decimal("offer_price", { precision: 10, scale: 2 }),
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }),
  description: text("description"),
  expiryDate: timestamp("expiry_date"),
  status: varchar("status").default("active"), // active, low_stock, expired, discontinued
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Stock Transfers table
export const stockTransfers = pgTable("stock_transfers", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  transferId: varchar("transfer_id", { length: 100 }).notNull().unique(),
  fromLocation: varchar("from_location").default("mother_hub"),
  toLocation: varchar("to_location").notNull(),
  dockStoreId: uuid("dock_store_id"),
  productId: uuid("product_id").notNull(),
  quantity: integer("quantity").notNull(),
  status: varchar("status").default("pending"), // pending, in_transit, received, damaged, returned
  transferredBy: varchar("transferred_by"),
  receivedBy: varchar("received_by"),
  notes: text("notes"),
  transferDate: timestamp("transfer_date").defaultNow(),
  receivedDate: timestamp("received_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Notifications table
export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  type: varchar("type").notNull(), // expiry_alert, low_stock, transfer_complete, return_received
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Returns table
export const returns = pgTable("returns", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  returnId: varchar("return_id", { length: 100 }).notNull().unique(),
  productId: uuid("product_id").notNull(),
  fromDockStoreId: uuid("from_dock_store_id"),
  quantity: integer("quantity").notNull(),
  reason: varchar("reason").notNull(), // damaged, expired, non_movement, other
  description: text("description"),
  status: varchar("status").default("pending"), // pending, received, processed
  returnedBy: varchar("returned_by"),
  processedBy: varchar("processed_by"),
  returnDate: timestamp("return_date").defaultNow(),
  processedDate: timestamp("processed_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one }) => ({
  dockStore: one(dockStores, {
    fields: [users.dockStoreId],
    references: [dockStores.id],
  }),
}));

export const vendorsRelations = relations(vendors, ({ many }) => ({
  products: many(products),
}));

export const dockStoresRelations = relations(dockStores, ({ many, one }) => ({
  users: many(users),
  stockTransfers: many(stockTransfers),
  returns: many(returns),
  manager: one(users, {
    fields: [dockStores.managerId],
    references: [users.id],
  }),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  vendor: one(vendors, {
    fields: [products.vendorId],
    references: [vendors.id],
  }),
  stockTransfers: many(stockTransfers),
  returns: many(returns),
}));

export const stockTransfersRelations = relations(stockTransfers, ({ one }) => ({
  product: one(products, {
    fields: [stockTransfers.productId],
    references: [products.id],
  }),
  dockStore: one(dockStores, {
    fields: [stockTransfers.dockStoreId],
    references: [dockStores.id],
  }),
}));

export const returnsRelations = relations(returns, ({ one }) => ({
  product: one(products, {
    fields: [returns.productId],
    references: [products.id],
  }),
  fromDockStore: one(dockStores, {
    fields: [returns.fromDockStoreId],
    references: [dockStores.id],
  }),
}));

// Insert schemas
export const insertVendorSchema = createInsertSchema(vendors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDockStoreSchema = createInsertSchema(dockStores).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStockTransferSchema = createInsertSchema(stockTransfers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertReturnSchema = createInsertSchema(returns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type Vendor = typeof vendors.$inferSelect;
export type InsertDockStore = z.infer<typeof insertDockStoreSchema>;
export type DockStore = typeof dockStores.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;
export type InsertStockTransfer = z.infer<typeof insertStockTransferSchema>;
export type StockTransfer = typeof stockTransfers.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertReturn = z.infer<typeof insertReturnSchema>;
export type Return = typeof returns.$inferSelect;
