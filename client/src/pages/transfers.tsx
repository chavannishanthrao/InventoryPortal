import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  ArrowLeftRight, 
  Plus, 
  Search, 
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  Calendar
} from "lucide-react";
import { TransferForm } from "@/components/transfer-form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function Transfers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);
  const [editingTransfer, setEditingTransfer] = useState<any>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: transfers, isLoading } = useQuery({
    queryKey: ["/api/transfers"],
  });

  const { data: products } = useQuery({
    queryKey: ["/api/products"],
  });

  const { data: dockStores } = useQuery({
    queryKey: ["/api/dock-stores"],
  });

  const updateTransferMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest("PUT", `/api/transfers/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transfers"] });
      toast({
        title: "Success",
        description: "Transfer updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update transfer",
        variant: "destructive",
      });
    },
  });

  const filteredTransfers = transfers?.filter((transfer: any) =>
    transfer.transferId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transfer.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditTransfer = (transfer: any) => {
    setEditingTransfer(transfer);
    setIsTransferDialogOpen(true);
  };

  const handleTransferFormSuccess = () => {
    setIsTransferDialogOpen(false);
    setEditingTransfer(null);
    queryClient.invalidateQueries({ queryKey: ["/api/transfers"] });
  };

  const handleStatusUpdate = (transferId: string, newStatus: string) => {
    updateTransferMutation.mutate({
      id: transferId,
      data: { 
        status: newStatus,
        ...(newStatus === 'received' ? { receivedDate: new Date() } : {})
      }
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="status-badge status-warning">Pending</Badge>;
      case 'in_transit':
        return <Badge variant="default" className="status-badge">In Transit</Badge>;
      case 'received':
        return <Badge variant="default" className="status-badge status-active">Received</Badge>;
      case 'damaged':
        return <Badge variant="destructive" className="status-badge status-danger">Damaged</Badge>;
      case 'returned':
        return <Badge variant="outline" className="status-badge">Returned</Badge>;
      default:
        return <Badge variant="secondary" className="status-badge">{status}</Badge>;
    }
  };

  const getProductName = (productId: string) => {
    const product = products?.find((p: any) => p.id === productId);
    return product?.name || 'Unknown Product';
  };

  const getDockStoreName = (dockStoreId: string) => {
    const dockStore = dockStores?.find((ds: any) => ds.id === dockStoreId);
    return dockStore?.name || 'Unknown Dock Store';
  };

  const pendingTransfers = transfers?.filter((t: any) => t.status === 'pending').length || 0;
  const inTransitTransfers = transfers?.filter((t: any) => t.status === 'in_transit').length || 0;
  const receivedTransfers = transfers?.filter((t: any) => t.status === 'received').length || 0;
  const totalTransfers = transfers?.length || 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Stock Transfers</h1>
          <p className="text-muted-foreground">Manage inventory transfers between Mother Hub and Dock Stores</p>
        </div>
        <Dialog open={isTransferDialogOpen} onOpenChange={setIsTransferDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-transfer">
              <Plus className="h-4 w-4 mr-2" />
              Create Transfer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingTransfer ? 'Edit Transfer' : 'Create New Transfer'}
              </DialogTitle>
            </DialogHeader>
            <TransferForm 
              transfer={editingTransfer}
              onSuccess={handleTransferFormSuccess}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Transfers</p>
                <p className="text-3xl font-bold text-foreground">{totalTransfers}</p>
              </div>
              <ArrowLeftRight className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-3xl font-bold text-yellow-600">{pendingTransfers}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">In Transit</p>
                <p className="text-3xl font-bold text-chart-1">{inTransitTransfers}</p>
              </div>
              <Truck className="h-8 w-8 text-chart-1" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-3xl font-bold text-chart-2">{receivedTransfers}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-chart-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transfer List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Transfers</CardTitle>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search transfers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-search"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-20 bg-muted rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transfer Details</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransfers?.map((transfer: any) => (
                  <TableRow key={transfer.id} className="hover-elevate">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                          <ArrowLeftRight className="h-5 w-5 text-primary-foreground" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{transfer.transferId}</p>
                          <p className="text-sm text-muted-foreground">
                            {transfer.fromLocation} → {transfer.toLocation}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{getProductName(transfer.productId)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {transfer.dockStoreId ? getDockStoreName(transfer.dockStoreId) : transfer.toLocation}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">{transfer.quantity} units</span>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(transfer.status)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {format(new Date(transfer.transferDate), 'MMM dd, yyyy')}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {transfer.status === 'pending' && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleStatusUpdate(transfer.id, 'in_transit')}
                            data-testid={`button-ship-${transfer.id}`}
                          >
                            <Truck className="h-4 w-4" />
                          </Button>
                        )}
                        {transfer.status === 'in_transit' && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleStatusUpdate(transfer.id, 'received')}
                            data-testid={`button-receive-${transfer.id}`}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        {(transfer.status === 'pending' || transfer.status === 'in_transit') && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleStatusUpdate(transfer.id, 'damaged')}
                            data-testid={`button-damage-${transfer.id}`}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {(!filteredTransfers || filteredTransfers.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <ArrowLeftRight className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No transfers found</p>
                      <p className="text-sm text-muted-foreground">
                        {searchTerm ? 'Try adjusting your search terms' : 'Create your first transfer to get started'}
                      </p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
