import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Minus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface InvoiceFormData {
  client_id?: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  service_address: string;
  job_name: string;
  job_id?: string;
  tax_rate: number;
  notes: string;
  terms: string;
  due_date: string;
  items: Array<{
    description: string;
    quantity: number;
    rate: number;
    amount: number;
  }>;
}

interface CreateInvoiceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateInvoiceModal({ open, onOpenChange }: CreateInvoiceModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, control, watch, setValue, reset } = useForm<InvoiceFormData>({
    defaultValues: {
      client_name: "",
      client_email: "",
      client_phone: "",
      service_address: "",
      job_name: "",
      tax_rate: 0,
      notes: "",
      terms: "Payment due within 30 days.",
      due_date: "",
      items: [{ description: "", quantity: 1, rate: 0, amount: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  // Fetch clients for dropdown
  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients")
        .select("id, name, email, phone, address")
        .order("name");
      
      if (error) throw error;
      return data;
    },
  });

  // Fetch jobs for dropdown
  const { data: jobs } = useQuery({
    queryKey: ["jobs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("jobs")
        .select("id, title, location_address, client_id, clients(name)")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const watchedItems = watch("items");
  const watchedTaxRate = watch("tax_rate");

  // Calculate totals
  const subtotal = watchedItems.reduce((sum, item) => sum + (item.amount || 0), 0);
  const taxAmount = subtotal * (watchedTaxRate / 100);
  const total = subtotal + taxAmount;

  // Update item amount when quantity or rate changes
  useEffect(() => {
    watchedItems.forEach((item, index) => {
      const amount = item.quantity * item.rate;
      if (amount !== item.amount) {
        setValue(`items.${index}.amount`, amount);
      }
    });
  }, [watchedItems, setValue]);

  const onSubmit = async (data: InvoiceFormData) => {
    setIsLoading(true);
    try {
      // Get current user
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        throw new Error("User not authenticated");
      }

      // Get invoice number
      const { data: invoiceNumberData, error: numberError } = await supabase
        .rpc("generate_invoice_number");
      
      if (numberError) throw numberError;

      // Calculate due date (30 days from now if not specified)
      const dueDate = data.due_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      // Create invoice
      const { data: invoice, error: invoiceError } = await supabase
        .from("invoices")
        .insert({
          invoice_number: invoiceNumberData,
          client_id: data.client_id,
          job_id: data.job_id,
          client_name: data.client_name,
          client_email: data.client_email,
          client_phone: data.client_phone,
          service_address: data.service_address,
          job_name: data.job_name,
          tax_rate: data.tax_rate,
          subtotal: subtotal,
          tax_amount: taxAmount,
          total_amount: total,
          notes: data.notes,
          terms: data.terms,
          due_date: dueDate,
          user_id: userData.user.id,
        })
        .select()
        .single();

      if (invoiceError) throw invoiceError;

      // Create invoice items
      if (data.items.length > 0) {
        const { error: itemsError } = await supabase
          .from("invoice_items")
          .insert(
            data.items.map(item => ({
              invoice_id: invoice.id,
              description: item.description,
              quantity: item.quantity,
              rate: item.rate,
              amount: item.amount,
            }))
          );

        if (itemsError) throw itemsError;
      }

      toast({
        title: "Success",
        description: "Invoice created successfully",
      });

      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["invoice-stats"] });
      reset();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create invoice",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClientSelect = (clientId: string) => {
    const client = clients?.find(c => c.id === clientId);
    if (client) {
      setValue("client_id", client.id);
      setValue("client_name", client.name);
      setValue("client_email", client.email || "");
      setValue("client_phone", client.phone || "");
      setValue("service_address", client.address || "");
    }
  };

  const handleJobSelect = (jobId: string) => {
    const job = jobs?.find(j => j.id === jobId);
    if (job) {
      setValue("job_id", job.id);
      setValue("job_name", job.title);
      setValue("service_address", job.location_address || "");
      if (job.clients) {
        setValue("client_name", job.clients.name);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Invoice</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Client Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Client Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Select Existing Client (Optional)</Label>
                  <Select onValueChange={handleClientSelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a client..." />
                    </SelectTrigger>
                    <SelectContent>
                      {clients?.map(client => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="client_name">Client Name *</Label>
                  <Input {...register("client_name", { required: true })} />
                </div>

                <div>
                  <Label htmlFor="client_email">Email</Label>
                  <Input type="email" {...register("client_email")} />
                </div>

                <div>
                  <Label htmlFor="client_phone">Phone</Label>
                  <Input {...register("client_phone")} />
                </div>
              </CardContent>
            </Card>

            {/* Job Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Job Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Select Existing Job (Optional)</Label>
                  <Select onValueChange={handleJobSelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a job..." />
                    </SelectTrigger>
                    <SelectContent>
                      {jobs?.map(job => (
                        <SelectItem key={job.id} value={job.id}>
                          {job.title} - {job.clients?.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="job_name">Job/Service Name</Label>
                  <Input {...register("job_name")} placeholder="e.g., HVAC Maintenance" />
                </div>

                <div>
                  <Label htmlFor="service_address">Service Address</Label>
                  <Input {...register("service_address")} />
                </div>

                <div>
                  <Label htmlFor="due_date">Due Date</Label>
                  <Input type="date" {...register("due_date")} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Line Items */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Line Items</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ description: "", quantity: 1, rate: 0, amount: 0 })}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-5">
                      <Label>Description</Label>
                      <Input {...register(`items.${index}.description`)} />
                    </div>
                    <div className="col-span-2">
                      <Label>Qty</Label>
                      <Input 
                        type="number" 
                        step="0.01"
                        {...register(`items.${index}.quantity`, { valueAsNumber: true })} 
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Rate</Label>
                      <Input 
                        type="number" 
                        step="0.01"
                        {...register(`items.${index}.rate`, { valueAsNumber: true })} 
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Amount</Label>
                      <Input 
                        type="number" 
                        step="0.01"
                        {...register(`items.${index}.amount`, { valueAsNumber: true })} 
                        readOnly
                      />
                    </div>
                    <div className="col-span-1">
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => remove(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="mt-6 border-t pt-4">
                <div className="grid grid-cols-2 gap-4 max-w-md ml-auto">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="tax_rate">Tax Rate (%):</Label>
                    <Input 
                      type="number" 
                      step="0.01"
                      className="w-20"
                      {...register("tax_rate", { valueAsNumber: true })} 
                    />
                  </div>
                  <div className="flex justify-between">
                    <span>Tax:</span>
                    <span>${taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total:</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notes and Terms */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea {...register("notes")} rows={4} />
            </div>
            <div>
              <Label htmlFor="terms">Terms & Conditions</Label>
              <Textarea {...register("terms")} rows={4} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Invoice"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}