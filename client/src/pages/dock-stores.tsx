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
  Warehouse, 
  Plus, 
  Search, 
  Edit, 
  MapPin,
  User,
  Building,
  Activity
} from "lucide-react";
import { DockStoreForm } from "@/components/dock-store-form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function DockStores() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDockStoreDialogOpen, setIsDockStoreDialogOpen] = useState(false);
  const [editingDockStore, setEditingDockStore] = useState<any>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: dockStores, isLoading } = useQuery({
    queryKey: ["/api/dock-stores"],
  });

  const deleteDockStoreMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/dock-stores/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dock-stores"] });
      toast({
        title: "Success",
        description: "Dock store deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete dock store",
        variant: "destructive",
      });
    },
  });

  const filteredDockStores = dockStores?.filter((dockStore: any) =>
    dockStore.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dockStore.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditDockStore = (dockStore: any) => {
    setEditingDockStore(dockStore);
    setIsDockStoreDialogOpen(true);
  };

  const handleDockStoreFormSuccess = () => {
    setIsDockStoreDialogOpen(false);
    setEditingDockStore(null);
    queryClient.invalidateQueries({ queryKey: ["/api/dock-stores"] });
  };

  const activeDockStores = dockStores?.filter((ds: any) => ds.isActive).length || 0;
  const totalDockStores = dockStores?.length || 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dock Store Management</h1>
          <p className="text-muted-foreground">Manage your dock store locations and operations</p>
        </div>
        <Dialog open={isDockStoreDialogOpen} onOpenChange={setIsDockStoreDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-dock-store">
              <Plus className="h-4 w-4 mr-2" />
              Add Dock Store
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingDockStore ? 'Edit Dock Store' : 'Add New Dock Store'}
              </DialogTitle>
            </DialogHeader>
            <DockStoreForm 
              dockStore={editingDockStore}
              onSuccess={handleDockStoreFormSuccess}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Dock Stores</p>
                <p className="text-3xl font-bold text-foreground">{totalDockStores}</p>
              </div>
              <Warehouse className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Stores</p>
                <p className="text-3xl font-bold text-chart-2">{activeDockStores}</p>
              </div>
              <Activity className="h-8 w-8 text-chart-2" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Operational Rate</p>
                <p className="text-3xl font-bold text-chart-1">
                  {totalDockStores > 0 ? Math.round((activeDockStores / totalDockStores) * 100) : 0}%
                </p>
              </div>
              <Building className="h-8 w-8 text-chart-1" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dock Store List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Dock Stores</CardTitle>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search dock stores..."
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
                  <TableHead>Store Details</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Manager</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDockStores?.map((dockStore: any) => (
                  <TableRow key={dockStore.id} className="hover-elevate">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                          <Warehouse className="h-6 w-6 text-primary-foreground" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{dockStore.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Store ID: {dockStore.id.substring(0, 8)}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {dockStore.address ? (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="max-w-48 truncate">{dockStore.address}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">No address</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {dockStore.managerId ? (
                        <div className="flex items-center gap-2 text-sm">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span>Manager Assigned</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">No manager</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={dockStore.isActive ? "default" : "secondary"}
                        className="status-badge"
                      >
                        {dockStore.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleEditDockStore(dockStore)}
                          data-testid={`button-edit-${dockStore.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {(!filteredDockStores || filteredDockStores.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      <Warehouse className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No dock stores found</p>
                      <p className="text-sm text-muted-foreground">
                        {searchTerm ? 'Try adjusting your search terms' : 'Add your first dock store to get started'}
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
