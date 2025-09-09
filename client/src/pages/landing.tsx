import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Boxes, BarChart3, Package, Truck, Shield } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center">
              <Boxes className="h-10 w-10 text-primary-foreground" />
            </div>
            <h1 className="text-5xl font-bold text-foreground">InventoryPortal</h1>
          </div>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Modern inventory management system for Mother Hub and Dock Store operations. 
            Streamline your inventory, manage vendors, and track transfers with ease.
          </p>
          <Button 
            size="lg" 
            onClick={() => window.location.href = '/api/login'}
            className="px-8 py-3 text-lg"
            data-testid="button-login"
          >
            Sign In to Continue
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="hover-elevate">
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-chart-1 rounded-lg flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-lg">Real-time Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center">
                Monitor inventory levels, track performance metrics, and make data-driven decisions.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-chart-2 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Package className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-lg">Inventory Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center">
                Complete product lifecycle management with barcode scanning and automated tracking.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-chart-3 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Truck className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-lg">Vendor Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center">
                Manage vendor relationships, track performance, and automate purchase orders.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-chart-4 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-lg">Role-based Access</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center">
                Secure access control with Mother Hub and Dock Store specific permissions.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Key Features */}
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Key Features</CardTitle>
            <CardDescription className="text-center">
              Everything you need to manage your inventory operations efficiently
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground">Inventory Operations</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Barcode scanning and product identification</li>
                  <li>• Real-time stock level monitoring</li>
                  <li>• Automated expiry date tracking</li>
                  <li>• Low stock alerts and notifications</li>
                </ul>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground">Dock Management</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Stock transfers between locations</li>
                  <li>• Return processing and tracking</li>
                  <li>• Dock store performance monitoring</li>
                  <li>• Automated invoice generation</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-16 pt-8 border-t border-border">
          <p className="text-muted-foreground">
            Secure, scalable inventory management for modern businesses
          </p>
        </div>
      </div>
    </div>
  );
}
