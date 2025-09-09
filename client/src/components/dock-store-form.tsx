import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
import { insertDockStoreSchema } from "@shared/schema";
import { z } from "zod";

const dockStoreFormSchema = insertDockStoreSchema.extend({
  name: z.string().min(1, "Dock store name is required"),
  address: z.string().optional(),
  managerId: z.string().optional(),
  isActive: z.boolean().default(true),
});

type DockStoreFormData = z.infer<typeof dockStoreFormSchema>;

interface DockStoreFormProps {
  dockStore?: any;
  onSuccess: () => void;
}

export function DockStoreForm({ dockStore, onSuccess }: DockStoreFormProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: users } = useQuery({
    queryKey: ["/api/users"],
  });

  const form = useForm<DockStoreFormData>({
    resolver: zodResolver(dockStoreFormSchema),
    defaultValues: {
      name: dockStore?.name || "",
      address: dockStore?.address || "",
      managerId: dockStore?.managerId || "",
      isActive: dockStore?.isActive ?? true,
    },
  });

  const createDockStoreMutation = useMutation({
    mutationFn: async (data: DockStoreFormData) => {
      const payload = {
        ...data,
        address: data.address || null,
        managerId: data.managerId || null,
      };
      
      if (dockStore) {
        const response = await apiRequest("PUT", `/api/dock-stores/${dockStore.id}`, payload);
        return response.json();
      } else {
        const response = await apiRequest("POST", "/api/dock-stores", payload);
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dock-stores"] });
      toast({
        title: "Success",
        description: dockStore ? "Dock store updated successfully" : "Dock store created successfully",
      });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save dock store",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: DockStoreFormData) => {
    createDockStoreMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dock Store Name *</FormLabel>
              <FormControl>
                <Input placeholder="Enter dock store name" {...field} data-testid="input-dock-store-name" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Enter dock store address..." 
                  {...field}
                  data-testid="textarea-address"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="managerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Manager</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-manager">
                    <SelectValue placeholder="Select manager (optional)" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="">No manager assigned</SelectItem>
                  {users?.filter((user: any) => user.role === 'dock_store').map((user: any) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.firstName} {user.lastName} ({user.email})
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
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Active Status</FormLabel>
                <div className="text-sm text-muted-foreground">
                  Enable to allow operations at this dock store
                </div>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  data-testid="switch-is-active"
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex gap-4 pt-4">
          <Button 
            type="submit" 
            disabled={createDockStoreMutation.isPending}
            className="flex-1"
            data-testid="button-save-dock-store"
          >
            {createDockStoreMutation.isPending ? "Saving..." : (dockStore ? "Update Dock Store" : "Create Dock Store")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
