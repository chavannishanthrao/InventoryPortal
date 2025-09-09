import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Type, Scan } from "lucide-react";

interface BarcodeScannerProps {
  onBarcodeScanned: (barcode: string) => void;
}

export function BarcodeScanner({ onBarcodeScanned }: BarcodeScannerProps) {
  const [manualBarcode, setManualBarcode] = useState("");
  const [isScanning, setIsScanning] = useState(false);

  const handleManualSubmit = () => {
    if (manualBarcode.trim()) {
      onBarcodeScanned(manualBarcode.trim());
      setManualBarcode("");
    }
  };

  const simulateBarcodeScan = () => {
    setIsScanning(true);
    // Simulate scanning delay
    setTimeout(() => {
      const simulatedBarcode = `BAR-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      onBarcodeScanned(simulatedBarcode);
      setIsScanning(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Camera Scanner */}
      <Card>
        <CardContent className="p-6 text-center">
          <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center mx-auto mb-4">
            <Camera className="h-12 w-12 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">Camera Scanner</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Use your device camera to scan product barcodes
          </p>
          <Button 
            onClick={simulateBarcodeScan}
            disabled={isScanning}
            className="w-full"
            data-testid="button-camera-scan"
          >
            {isScanning ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Scanning...
              </>
            ) : (
              <>
                <Scan className="h-4 w-4 mr-2" />
                Start Camera Scan
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Manual Entry */}
      <Card>
        <CardContent className="p-6">
          <div className="text-center mb-4">
            <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center mx-auto mb-3">
              <Type className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground">Manual Entry</h3>
            <p className="text-sm text-muted-foreground">
              Enter barcode manually if camera scanning is not available
            </p>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="manual-barcode">Barcode</Label>
              <Input
                id="manual-barcode"
                placeholder="Enter barcode here..."
                value={manualBarcode}
                onChange={(e) => setManualBarcode(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleManualSubmit()}
                data-testid="input-manual-barcode"
              />
            </div>
            <Button 
              onClick={handleManualSubmit}
              disabled={!manualBarcode.trim()}
              className="w-full"
              data-testid="button-manual-submit"
            >
              Submit Barcode
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="text-center text-sm text-muted-foreground">
        <p>Supported formats: Code 128, EAN-13, UPC-A, QR Code</p>
      </div>
    </div>
  );
}
