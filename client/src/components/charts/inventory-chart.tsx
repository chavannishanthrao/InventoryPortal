import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Package } from "lucide-react";

export function InventoryChart() {
  const [selectedPeriod, setSelectedPeriod] = useState("7D");

  const { data: products } = useQuery({
    queryKey: ["/api/products"],
  });

  const periods = [
    { label: "7D", value: "7D" },
    { label: "30D", value: "30D" },
    { label: "90D", value: "90D" },
  ];

  // Group products by category and calculate metrics
  const categoryData = products?.reduce((acc: any, product: any) => {
    const category = product.category || "Uncategorized";
    if (!acc[category]) {
      acc[category] = { count: 0, totalStock: 0 };
    }
    acc[category].count += 1;
    acc[category].totalStock += product.quantity || 0;
    return acc;
  }, {}) || {};

  const categories = Object.entries(categoryData).map(([name, data]: [string, any]) => ({
    name,
    count: data.count,
    totalStock: data.totalStock,
    percentage: Math.round((data.totalStock / (products?.reduce((sum: number, p: any) => sum + (p.quantity || 0), 0) || 1)) * 100),
  }));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Inventory Levels
          </CardTitle>
          <div className="flex gap-2">
            {periods.map((period) => (
              <Button
                key={period.value}
                variant={selectedPeriod === period.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedPeriod(period.value)}
                data-testid={`button-period-${period.value}`}
              >
                {period.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Chart visualization area */}
        <div className="relative h-64 rounded-lg overflow-hidden mb-4 bg-gradient-to-br from-chart-1/10 to-chart-2/10 border border-border">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 text-chart-1 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground">Stock Movement Trends</p>
              <p className="text-2xl font-bold text-chart-1">
                {products?.length || 0} Products
              </p>
              <p className="text-sm text-muted-foreground">Active Inventory Items</p>
            </div>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="space-y-4">
          <h4 className="font-medium text-foreground">Category Breakdown</h4>
          {categories.length > 0 ? (
            <div className="space-y-3">
              {categories.slice(0, 3).map((category, index) => (
                <div key={category.name} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">{category.name}</span>
                    <span className="text-sm font-medium">{category.totalStock} units</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        index === 0 ? 'bg-chart-1' : 
                        index === 1 ? 'bg-chart-2' : 'bg-chart-3'
                      }`}
                      style={{ width: `${Math.max(category.percentage, 5)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No inventory data available</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
