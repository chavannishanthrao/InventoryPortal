import {
  users,
  vendors,
  dockStores,
  products,
  stockTransfers,
  notifications,
  returns,
  type User,
  type UpsertUser,
  type Vendor,
  type InsertVendor,
  type DockStore,
  type InsertDockStore,
  type Product,
  type InsertProduct,
  type StockTransfer,
  type InsertStockTransfer,
  type Notification,
  type InsertNotification,
  type Return,
  type InsertReturn,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, sql, count, lt, gte } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Vendor operations
  getVendors(): Promise<Vendor[]>;
  getVendor(id: string): Promise<Vendor | undefined>;
  createVendor(vendor: InsertVendor): Promise<Vendor>;
  updateVendor(id: string, vendor: Partial<InsertVendor>): Promise<Vendor>;
  deleteVendor(id: string): Promise<void>;
  
  // Dock Store operations
  getDockStores(): Promise<DockStore[]>;
  getDockStore(id: string): Promise<DockStore | undefined>;
  createDockStore(dockStore: InsertDockStore): Promise<DockStore>;
  updateDockStore(id: string, dockStore: Partial<InsertDockStore>): Promise<DockStore>;
  deleteDockStore(id: string): Promise<void>;
  
  // Product operations
  getProducts(limit?: number): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductByBarcode(barcode: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  getLowStockProducts(): Promise<Product[]>;
  getExpiringProducts(): Promise<Product[]>;
  
  // Stock Transfer operations
  getStockTransfers(): Promise<StockTransfer[]>;
  getStockTransfer(id: string): Promise<StockTransfer | undefined>;
  createStockTransfer(transfer: InsertStockTransfer): Promise<StockTransfer>;
  updateStockTransfer(id: string, transfer: Partial<InsertStockTransfer>): Promise<StockTransfer>;
  getTransfersByDockStore(dockStoreId: string): Promise<StockTransfer[]>;
  
  // Notification operations
  getNotifications(userId?: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;
  getUnreadNotificationCount(userId?: string): Promise<number>;
  
  // Return operations
  getReturns(): Promise<Return[]>;
  getReturn(id: string): Promise<Return | undefined>;
  createReturn(returnData: InsertReturn): Promise<Return>;
  updateReturn(id: string, returnData: Partial<InsertReturn>): Promise<Return>;
  
  // Dashboard metrics
  getDashboardMetrics(): Promise<{
    totalProducts: number;
    lowStockCount: number;
    activeVendors: number;
    pendingTransfers: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getVendors(): Promise<Vendor[]> {
    return await db.select().from(vendors).orderBy(desc(vendors.createdAt));
  }

  async getVendor(id: string): Promise<Vendor | undefined> {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.id, id));
    return vendor;
  }

  async createVendor(vendor: InsertVendor): Promise<Vendor> {
    const [newVendor] = await db.insert(vendors).values(vendor).returning();
    return newVendor;
  }

  async updateVendor(id: string, vendor: Partial<InsertVendor>): Promise<Vendor> {
    const [updatedVendor] = await db
      .update(vendors)
      .set({ ...vendor, updatedAt: new Date() })
      .where(eq(vendors.id, id))
      .returning();
    return updatedVendor;
  }

  async deleteVendor(id: string): Promise<void> {
    await db.delete(vendors).where(eq(vendors.id, id));
  }

  async getDockStores(): Promise<DockStore[]> {
    return await db.select().from(dockStores).orderBy(desc(dockStores.createdAt));
  }

  async getDockStore(id: string): Promise<DockStore | undefined> {
    const [dockStore] = await db.select().from(dockStores).where(eq(dockStores.id, id));
    return dockStore;
  }

  async createDockStore(dockStore: InsertDockStore): Promise<DockStore> {
    const [newDockStore] = await db.insert(dockStores).values(dockStore).returning();
    return newDockStore;
  }

  async updateDockStore(id: string, dockStore: Partial<InsertDockStore>): Promise<DockStore> {
    const [updatedDockStore] = await db
      .update(dockStores)
      .set({ ...dockStore, updatedAt: new Date() })
      .where(eq(dockStores.id, id))
      .returning();
    return updatedDockStore;
  }

  async deleteDockStore(id: string): Promise<void> {
    await db.delete(dockStores).where(eq(dockStores.id, id));
  }

  async getProducts(limit?: number): Promise<Product[]> {
    const query = db.select().from(products).orderBy(desc(products.createdAt));
    if (limit) {
      return await query.limit(limit);
    }
    return await query;
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getProductByBarcode(barcode: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.barcode, barcode));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product> {
    const [updatedProduct] = await db
      .update(products)
      .set({ ...product, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async getLowStockProducts(): Promise<Product[]> {
    return await db.select().from(products).where(lt(products.quantity, 20));
  }

  async getExpiringProducts(): Promise<Product[]> {
    const sixMonthsFromNow = new Date();
    sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);
    
    return await db.select().from(products).where(
      and(
        lt(products.expiryDate, sixMonthsFromNow),
        gte(products.expiryDate, new Date())
      )
    );
  }

  async getStockTransfers(): Promise<StockTransfer[]> {
    return await db.select().from(stockTransfers).orderBy(desc(stockTransfers.createdAt));
  }

  async getStockTransfer(id: string): Promise<StockTransfer | undefined> {
    const [transfer] = await db.select().from(stockTransfers).where(eq(stockTransfers.id, id));
    return transfer;
  }

  async createStockTransfer(transfer: InsertStockTransfer): Promise<StockTransfer> {
    const [newTransfer] = await db.insert(stockTransfers).values(transfer).returning();
    return newTransfer;
  }

  async updateStockTransfer(id: string, transfer: Partial<InsertStockTransfer>): Promise<StockTransfer> {
    const [updatedTransfer] = await db
      .update(stockTransfers)
      .set({ ...transfer, updatedAt: new Date() })
      .where(eq(stockTransfers.id, id))
      .returning();
    return updatedTransfer;
  }

  async getTransfersByDockStore(dockStoreId: string): Promise<StockTransfer[]> {
    return await db.select().from(stockTransfers)
      .where(eq(stockTransfers.dockStoreId, dockStoreId))
      .orderBy(desc(stockTransfers.createdAt));
  }

  async getNotifications(userId?: string): Promise<Notification[]> {
    const query = db.select().from(notifications);
    if (userId) {
      return await query.where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
    }
    return await query.orderBy(desc(notifications.createdAt));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
  }

  async getUnreadNotificationCount(userId?: string): Promise<number> {
    if (userId) {
      const [result] = await db.select({ count: count() }).from(notifications)
        .where(and(eq(notifications.isRead, false), eq(notifications.userId, userId)));
      return result.count;
    }
    const [result] = await db.select({ count: count() }).from(notifications)
      .where(eq(notifications.isRead, false));
    return result.count;
  }

  async getReturns(): Promise<Return[]> {
    return await db.select().from(returns).orderBy(desc(returns.createdAt));
  }

  async getReturn(id: string): Promise<Return | undefined> {
    const [returnData] = await db.select().from(returns).where(eq(returns.id, id));
    return returnData;
  }

  async createReturn(returnData: InsertReturn): Promise<Return> {
    const [newReturn] = await db.insert(returns).values(returnData).returning();
    return newReturn;
  }

  async updateReturn(id: string, returnData: Partial<InsertReturn>): Promise<Return> {
    const [updatedReturn] = await db
      .update(returns)
      .set({ ...returnData, updatedAt: new Date() })
      .where(eq(returns.id, id))
      .returning();
    return updatedReturn;
  }

  async getDashboardMetrics(): Promise<{
    totalProducts: number;
    lowStockCount: number;
    activeVendors: number;
    pendingTransfers: number;
  }> {
    const [totalProductsResult] = await db.select({ count: count() }).from(products);
    const [lowStockResult] = await db.select({ count: count() }).from(products).where(lt(products.quantity, 20));
    const [activeVendorsResult] = await db.select({ count: count() }).from(vendors).where(eq(vendors.isActive, true));
    const [pendingTransfersResult] = await db.select({ count: count() }).from(stockTransfers).where(eq(stockTransfers.status, 'pending'));

    return {
      totalProducts: totalProductsResult.count,
      lowStockCount: lowStockResult.count,
      activeVendors: activeVendorsResult.count,
      pendingTransfers: pendingTransfersResult.count,
    };
  }
}

export const storage = new DatabaseStorage();
