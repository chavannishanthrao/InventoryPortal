import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertVendorSchema, 
  insertDockStoreSchema, 
  insertProductSchema, 
  insertStockTransferSchema,
  insertReturnSchema 
} from "@shared/schema";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard metrics
  app.get('/api/dashboard/metrics', isAuthenticated, async (req, res) => {
    try {
      const metrics = await storage.getDashboardMetrics();
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching dashboard metrics:", error);
      res.status(500).json({ message: "Failed to fetch dashboard metrics" });
    }
  });

  // Vendor routes
  app.get('/api/vendors', isAuthenticated, async (req, res) => {
    try {
      const vendors = await storage.getVendors();
      res.json(vendors);
    } catch (error) {
      console.error("Error fetching vendors:", error);
      res.status(500).json({ message: "Failed to fetch vendors" });
    }
  });

  app.get('/api/vendors/:id', isAuthenticated, async (req, res) => {
    try {
      const vendor = await storage.getVendor(req.params.id);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }
      res.json(vendor);
    } catch (error) {
      console.error("Error fetching vendor:", error);
      res.status(500).json({ message: "Failed to fetch vendor" });
    }
  });

  app.post('/api/vendors', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertVendorSchema.parse(req.body);
      const vendor = await storage.createVendor(validatedData);
      res.status(201).json(vendor);
    } catch (error) {
      console.error("Error creating vendor:", error);
      res.status(400).json({ message: "Failed to create vendor" });
    }
  });

  app.put('/api/vendors/:id', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertVendorSchema.partial().parse(req.body);
      const vendor = await storage.updateVendor(req.params.id, validatedData);
      res.json(vendor);
    } catch (error) {
      console.error("Error updating vendor:", error);
      res.status(400).json({ message: "Failed to update vendor" });
    }
  });

  app.delete('/api/vendors/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deleteVendor(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting vendor:", error);
      res.status(500).json({ message: "Failed to delete vendor" });
    }
  });

  // Dock Store routes
  app.get('/api/dock-stores', isAuthenticated, async (req, res) => {
    try {
      const dockStores = await storage.getDockStores();
      res.json(dockStores);
    } catch (error) {
      console.error("Error fetching dock stores:", error);
      res.status(500).json({ message: "Failed to fetch dock stores" });
    }
  });

  app.post('/api/dock-stores', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertDockStoreSchema.parse(req.body);
      const dockStore = await storage.createDockStore(validatedData);
      res.status(201).json(dockStore);
    } catch (error) {
      console.error("Error creating dock store:", error);
      res.status(400).json({ message: "Failed to create dock store" });
    }
  });

  app.put('/api/dock-stores/:id', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertDockStoreSchema.partial().parse(req.body);
      const dockStore = await storage.updateDockStore(req.params.id, validatedData);
      res.json(dockStore);
    } catch (error) {
      console.error("Error updating dock store:", error);
      res.status(400).json({ message: "Failed to update dock store" });
    }
  });

  // Product routes
  app.get('/api/products', isAuthenticated, async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const products = await storage.getProducts(limit);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/products/low-stock', isAuthenticated, async (req, res) => {
    try {
      const products = await storage.getLowStockProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching low stock products:", error);
      res.status(500).json({ message: "Failed to fetch low stock products" });
    }
  });

  app.get('/api/products/expiring', isAuthenticated, async (req, res) => {
    try {
      const products = await storage.getExpiringProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching expiring products:", error);
      res.status(500).json({ message: "Failed to fetch expiring products" });
    }
  });

  app.get('/api/products/barcode/:barcode', isAuthenticated, async (req, res) => {
    try {
      const product = await storage.getProductByBarcode(req.params.barcode);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product by barcode:", error);
      res.status(500).json({ message: "Failed to fetch product by barcode" });
    }
  });

  app.post('/api/products', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      // Generate barcode if not provided
      if (!validatedData.barcode) {
        validatedData.barcode = `BAR-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      }
      const product = await storage.createProduct(validatedData);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(400).json({ message: "Failed to create product" });
    }
  });

  app.put('/api/products/:id', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, validatedData);
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(400).json({ message: "Failed to update product" });
    }
  });

  // Stock Transfer routes
  app.get('/api/transfers', isAuthenticated, async (req, res) => {
    try {
      const transfers = await storage.getStockTransfers();
      res.json(transfers);
    } catch (error) {
      console.error("Error fetching transfers:", error);
      res.status(500).json({ message: "Failed to fetch transfers" });
    }
  });

  app.post('/api/transfers', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertStockTransferSchema.parse(req.body);
      // Generate transfer ID if not provided
      if (!validatedData.transferId) {
        validatedData.transferId = `TRF-${Date.now()}-${randomUUID().substring(0, 8).toUpperCase()}`;
      }
      validatedData.transferredBy = req.user.claims.sub;
      const transfer = await storage.createStockTransfer(validatedData);
      res.status(201).json(transfer);
    } catch (error) {
      console.error("Error creating transfer:", error);
      res.status(400).json({ message: "Failed to create transfer" });
    }
  });

  app.put('/api/transfers/:id', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertStockTransferSchema.partial().parse(req.body);
      const transfer = await storage.updateStockTransfer(req.params.id, validatedData);
      res.json(transfer);
    } catch (error) {
      console.error("Error updating transfer:", error);
      res.status(400).json({ message: "Failed to update transfer" });
    }
  });

  // Notification routes
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.query.userId || req.user.claims.sub;
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.get('/api/notifications/unread-count', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const count = await storage.getUnreadNotificationCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread notification count:", error);
      res.status(500).json({ message: "Failed to fetch unread notification count" });
    }
  });

  app.put('/api/notifications/:id/read', isAuthenticated, async (req, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Return routes
  app.get('/api/returns', isAuthenticated, async (req, res) => {
    try {
      const returns = await storage.getReturns();
      res.json(returns);
    } catch (error) {
      console.error("Error fetching returns:", error);
      res.status(500).json({ message: "Failed to fetch returns" });
    }
  });

  app.post('/api/returns', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertReturnSchema.parse(req.body);
      // Generate return ID if not provided
      if (!validatedData.returnId) {
        validatedData.returnId = `RET-${Date.now()}-${randomUUID().substring(0, 8).toUpperCase()}`;
      }
      validatedData.returnedBy = req.user.claims.sub;
      const returnData = await storage.createReturn(validatedData);
      res.status(201).json(returnData);
    } catch (error) {
      console.error("Error creating return:", error);
      res.status(400).json({ message: "Failed to create return" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
