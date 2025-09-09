import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertStockTransferSchema } from "@shared/schema";
import { z } from "zod";

const transferFormSchema = insertStockTransferSchema.extend({
  productId: z.string().min(1, "Product is required"),
  toLocation: z.string().min(1, "Destination is required"),
  dockStoreId: z.string().optional(),
  quantity: z.number().min(1, "Quantity must be at least 1"),
});

type TransferFormData = z.infer<typeof transferFormSchema>;

interface TransferFormProps {
  transfer?: any;
  onSuccess: () => void;
}

export function TransferForm({ transfer, onSuccess }: TransferFormProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: products } = useQuery({
    queryKey: ["/api/products"],
  });

  const { data: dockStores } = useQuery({
    queryKey: ["/api/dock-stores"],
  });

  const form = useForm<TransferFormData>({
    resolver: zodResolver(transferFormSchema),
    defaultValues: {
      transferId: transfer?.transferId || "",
      fromLocation: transfer?.fromLocation || "mother_hub",
      toLocation: transfer?.toLocation || "",
      dockStoreId: transfer?.dockStoreId || "",
      productId: transfer?.productId || "",
      quantity: transfer?.quantity || 1,
      notes: transfer?.notes || "",
      status: transfer?.status || "pending",
    },
  });

  const createTransferMutation = useMutation({
    mutationFn: async (data: TransferFormData) => {
      const payload = {
        ...data,
        quantity: Number(data.quantity),
        dockStoreId: data.toLocation !== "mother_hub" ? data.dockStoreId : null,
      };
      
      if (transfer) {
        const response = await apiRequest("PUT", `/api/transfers/${transfer.id}`, payload);
        return response.json();
      } else {
        const response = await apiRequest("POST", "/api/transfers", payload);
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transfers"] });
      toast({
        title: "Success",
        description: transfer ? "Transfer updated successfully" : "Transfer created successfully",
      });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save transfer",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TransferFormData) => {
    createTransferMutation.mutate(data);
  };

  const selectedProduct = products?.find((p: any) => p.id === form.watch("productId"));
  const toLocation = form.watch("toLocation");

  const locations = [
    { value: "dock_store", label: "Dock Store" },
    { value: "mother_hub", label: "Mother Hub" },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {transfer && (
          <FormField
            control={form.control}
            name="transferId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Transfer ID</FormLabel>
                <FormControl>
                  <Input {...field} disabled data-testid="input-transfer-id" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="productId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-product">
                    <SelectValue placeholder="Select product to transfer" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {products?.map((product: any) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name} (Stock: {product.quantity})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="fromLocation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>From Location</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-from-location">
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {locations.map((location) => (
                      <SelectItem key={location.value} value={location.value}>
                        {location.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="toLocation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>To Location *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-to-location">
                      <SelectValue placeholder="Select destination" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {locations.map((location) => (
                      <SelectItem key={location.value} value={location.value}>
                        {location.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {toLocation === "dock_store" && (
          <FormField
            control={form.control}
            name="dockStoreId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Dock Store *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-dock-store">
                      <SelectValue placeholder="Select dock store" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {dockStores?.filter((ds: any) => ds.isActive).map((dockStore: any) => (
                      <SelectItem key={dockStore.id} value={dockStore.id}>
                        {dockStore.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="quantity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Quantity *</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  min="1"
                  max={selectedProduct?.quantity || undefined}
                  placeholder="Enter quantity to transfer" 
                  {...field}
                  onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                  data-testid="input-quantity"
                />
              </FormControl>
              {selectedProduct && (
                <div className="text-sm text-muted-foreground">
                  Available stock: {selectedProduct.quantity} units
                </div>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Additional notes about this transfer..." 
                  {...field}
                  data-testid="textarea-notes"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex gap-4 pt-4">
          <Button 
            type="submit" 
            disabled={createTransferMutation.isPending}
            className="flex-1"
            data-testid="button-save-transfer"
          >
            {createTransferMutation.isPending ? "Saving..." : (transfer ? "Update Transfer" : "Create Transfer")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
