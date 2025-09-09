import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Package, 
  AlertTriangle, 
  Truck, 
  Clock, 
  TrendingUp, 
  BarChart3,
  Plus,
  FileDown,
  Camera,
  Edit,
  ArrowUpDown
} from "lucide-react";
import { InventoryChart } from "@/components/charts/inventory-chart";
import { VendorPerformance } from "@/components/charts/vendor-performance";

interface DashboardMetrics {
  totalProducts: number;
  lowStockCount: number;
  activeVendors: number;
  pendingTransfers: number;
}

export default function Dashboard() {
  const { data: metrics, isLoading: metricsLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics"],
  });

  const { data: recentProducts, isLoading: productsLoading } = useQuery<any[]>({
    queryKey: ["/api/products?limit=5"],
  });

  if (metricsLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your inventory operations</p>
        </div>
        <div className="flex gap-2">
          <Button data-testid="button-add-product">
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
          <Button variant="outline" data-testid="button-export">
            <FileDown className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
        <Card className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-background border-primary/20 hover-lift transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Products</p>
                <p className="text-3xl font-bold text-foreground">{metrics?.totalProducts || 0}</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  Active inventory
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg">
                <Package className="h-6 w-6 text-primary-foreground" />
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          </CardContent>
        </Card>
        
        <Card className="relative overflow-hidden bg-gradient-to-br from-destructive/10 via-background to-background border-destructive/20 hover-lift transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Low Stock Items</p>
                <p className="text-3xl font-bold text-foreground">{metrics?.lowStockCount || 0}</p>
                <p className="text-sm text-red-600 flex items-center mt-1">
                  <AlertTriangle className="h-4 w-4 mr-1" />
                  Needs attention
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-destructive to-destructive/80 rounded-xl flex items-center justify-center shadow-lg">
                <AlertTriangle className="h-6 w-6 text-destructive-foreground" />
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-destructive/5 to-transparent pointer-events-none" />
          </CardContent>
        </Card>
        
        <Card className="relative overflow-hidden bg-gradient-to-br from-chart-2/10 via-background to-background border-chart-2/20 hover-lift transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Vendors</p>
                <p className="text-3xl font-bold text-foreground">{metrics?.activeVendors || 0}</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <Truck className="h-4 w-4 mr-1" />
                  All verified
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-chart-2 to-chart-2/80 rounded-xl flex items-center justify-center shadow-lg">
                <Truck className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-chart-2/5 to-transparent pointer-events-none" />
          </CardContent>
        </Card>
        
        <Card className="relative overflow-hidden bg-gradient-to-br from-chart-4/10 via-background to-background border-chart-4/20 hover-lift transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Transfers</p>
                <p className="text-3xl font-bold text-foreground">{metrics?.pendingTransfers || 0}</p>
                <p className="text-sm text-blue-600 flex items-center mt-1">
                  <Clock className="h-4 w-4 mr-1" />
                  Awaiting confirmation
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-chart-4 to-chart-4/80 rounded-xl flex items-center justify-center shadow-lg">
                <ArrowUpDown className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-chart-4/5 to-transparent pointer-events-none" />
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up">
        <InventoryChart />
        <VendorPerformance />
      </div>

      {/* Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Inventory */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Inventory</CardTitle>
                <Button variant="outline" size="sm" data-testid="button-view-all">
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {productsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-16 bg-muted rounded-lg"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {(recentProducts || []).slice(0, 5).map((product: any) => (
                    <div key={product.id} className="flex items-center justify-between p-4 bg-muted rounded-lg hover-elevate transition-all duration-200 hover:scale-[1.02]">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-card rounded-lg flex items-center justify-center">
                          <Package className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{product.name}</p>
                          <p className="text-sm text-muted-foreground">{product.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="font-medium">{product.quantity} units</p>
                          <Badge 
                            variant={product.quantity < 20 ? "destructive" : "default"}
                            className="status-badge"
                          >
                            {product.quantity < 20 ? 'Low Stock' : 'In Stock'}
                          </Badge>
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" data-testid={`button-edit-${product.id}`}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" data-testid={`button-transfer-${product.id}`}>
                            <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {(!recentProducts || recentProducts.length === 0) && (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No products found</p>
                      <p className="text-sm text-muted-foreground">Add your first product to get started</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full" data-testid="button-quick-add-product">
                <Plus className="h-4 w-4 mr-2" />
                Add New Product
              </Button>
              <Button variant="secondary" className="w-full" data-testid="button-quick-create-transfer">
                <ArrowUpDown className="h-4 w-4 mr-2" />
                Create Transfer
              </Button>
              <Button variant="outline" className="w-full" data-testid="button-quick-generate-report">
                <BarChart3 className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Barcode Scanner</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center mx-auto">
                  <Camera className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Scan product barcodes to quickly add items to inventory
                </p>
                <Button className="w-full" data-testid="button-start-scanner">
                  <Camera className="h-4 w-4 mr-2" />
                  Start Scanner
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">System Health</span>
                <Badge variant="default" className="status-badge status-active">Online</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Database</span>
                <Badge variant="default" className="status-badge status-active">Connected</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Last Sync</span>
                <span className="text-sm text-muted-foreground">2 min ago</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
