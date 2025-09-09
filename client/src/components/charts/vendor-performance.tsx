import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Star, TrendingUp, Award } from "lucide-react";

export function VendorPerformance() {
  const { data: vendors } = useQuery({
    queryKey: ["/api/vendors"],
  });

  const { data: products } = useQuery({
    queryKey: ["/api/products"],
  });

  // Calculate vendor performance metrics
  const vendorPerformance = vendors?.map((vendor: any) => {
    const vendorProducts = products?.filter((p: any) => p.vendorId === vendor.id) || [];
    const totalProducts = vendorProducts.length;
    const totalStock = vendorProducts.reduce((sum: number, p: any) => sum + (p.quantity || 0), 0);
    const averageStock = totalProducts > 0 ? Math.round(totalStock / totalProducts) : 0;
    
    // Mock performance rating (in real app, this would come from actual order/delivery data)
    const performanceRating = vendor.isActive ? Math.min(95 + Math.random() * 5, 100) : 0;
    
    return {
      ...vendor,
      totalProducts,
      totalStock,
      averageStock,
      performanceRating: Math.round(performanceRating * 10) / 10,
    };
  }).sort((a: any, b: any) => b.performanceRating - a.performanceRating) || [];

  const topVendor = vendorPerformance[0];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="h-5 w-5" />
          Vendor Performance
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Top vendor highlight */}
        {topVendor && (
          <div className="relative h-48 rounded-lg overflow-hidden mb-6 bg-gradient-to-r from-chart-1/80 to-chart-2/80 border border-border">
            <div className="absolute inset-0 flex items-center justify-center text-white">
              <div className="text-center">
                <Award className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm font-medium">Top Vendor This Month</p>
                <p className="text-2xl font-bold">{topVendor.name}</p>
                <p className="text-sm">{topVendor.performanceRating}% Performance Score</p>
              </div>
            </div>
          </div>
        )}

        {/* Vendor performance list */}
        <div className="space-y-4">
          {vendorPerformance.length > 0 ? (
            vendorPerformance.slice(0, 3).map((vendor: any, index: number) => (
              <div key={vendor.id} className="flex items-center justify-between p-3 bg-muted rounded-lg hover-elevate">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    index === 0 ? 'bg-primary' :
                    index === 1 ? 'bg-chart-2' : 'bg-chart-3'
                  }`}>
                    <Star className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{vendor.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {vendor.totalProducts} products • {vendor.totalStock} total stock
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-chart-2">{vendor.performanceRating}%</p>
                  <p className="text-xs text-muted-foreground">Performance</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <Star className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No vendor data available</p>
            </div>
          )}
        </div>

        {/* Performance summary */}
        {vendorPerformance.length > 0 && (
          <div className="mt-6 pt-4 border-t border-border">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Average Performance</span>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-chart-2" />
                <span className="font-medium text-chart-2">
                  {Math.round(vendorPerformance.reduce((sum: number, v: any) => sum + v.performanceRating, 0) / vendorPerformance.length)}%
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
