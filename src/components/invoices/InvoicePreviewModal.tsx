import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Download, Send } from "lucide-react";
import { format } from "date-fns";

interface Invoice {
  id: string;
  invoice_number: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  service_address: string;
  job_name: string;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  notes: string;
  terms: string;
  due_date: string;
  created_at: string;
}

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

interface InvoicePreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice;
}

export function InvoicePreviewModal({ open, onOpenChange, invoice }: InvoicePreviewModalProps) {
  const { data: items } = useQuery({
    queryKey: ["invoice-items", invoice.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invoice_items")
        .select("*")
        .eq("invoice_id", invoice.id);
      
      if (error) throw error;
      return data as InvoiceItem[];
    },
    enabled: !!invoice.id,
  });

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .single();
      
      if (error) throw error;
      return data;
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>Invoice Preview</DialogTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
            <Button size="sm">
              <Send className="h-4 w-4 mr-2" />
              Send Invoice
            </Button>
          </div>
        </DialogHeader>

        <Card className="bg-white text-black">
          <CardContent className="p-8">
            {/* Header */}
            <div className="flex justify-between items-start mb-8">
              <div>
                <h1 className="text-2xl font-bold text-primary">FieldTrek Pro</h1>
                {profile && (
                  <div className="mt-2 text-sm text-muted-foreground">
                    {profile.business_name && <div>{profile.business_name}</div>}
                    {profile.business_address && <div>{profile.business_address}</div>}
                    {profile.business_phone && <div>{profile.business_phone}</div>}
                    {profile.business_email && <div>{profile.business_email}</div>}
                  </div>
                )}
              </div>
              <div className="text-right">
                <h2 className="text-2xl font-bold mb-2">INVOICE</h2>
                <div className="text-sm">
                  <div><strong>Invoice #:</strong> {invoice.invoice_number}</div>
                  <div><strong>Date:</strong> {format(new Date(invoice.created_at), "MMM d, yyyy")}</div>
                  {invoice.due_date && (
                    <div><strong>Due:</strong> {format(new Date(invoice.due_date), "MMM d, yyyy")}</div>
                  )}
                </div>
              </div>
            </div>

            {/* Bill To */}
            <div className="mb-8">
              <h3 className="font-semibold mb-2">Bill To:</h3>
              <div className="text-sm">
                <div className="font-medium">{invoice.client_name}</div>
                {invoice.service_address && <div>{invoice.service_address}</div>}
                {invoice.client_email && <div>{invoice.client_email}</div>}
                {invoice.client_phone && <div>{invoice.client_phone}</div>}
              </div>
            </div>

            {/* Job Information */}
            {invoice.job_name && (
              <div className="mb-8">
                <h3 className="font-semibold mb-2">Service Details:</h3>
                <div className="text-sm">
                  <div><strong>Job:</strong> {invoice.job_name}</div>
                  {invoice.service_address && (
                    <div><strong>Location:</strong> {invoice.service_address}</div>
                  )}
                </div>
              </div>
            )}

            {/* Line Items */}
            <div className="mb-8">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Description</th>
                    <th className="text-center py-2">Qty</th>
                    <th className="text-right py-2">Rate</th>
                    <th className="text-right py-2">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {items?.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="py-2">{item.description}</td>
                      <td className="text-center py-2">{item.quantity}</td>
                      <td className="text-right py-2">${Number(item.rate).toFixed(2)}</td>
                      <td className="text-right py-2">${Number(item.amount).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="flex justify-end mb-8">
              <div className="w-64 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${Number(invoice.subtotal).toFixed(2)}</span>
                </div>
                {Number(invoice.tax_rate) > 0 && (
                  <div className="flex justify-between">
                    <span>Tax ({Number(invoice.tax_rate)}%):</span>
                    <span>${Number(invoice.tax_amount).toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>${Number(invoice.total_amount).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Notes */}
            {invoice.notes && (
              <div className="mb-6">
                <h3 className="font-semibold mb-2">Notes:</h3>
                <p className="text-sm">{invoice.notes}</p>
              </div>
            )}

            {/* Terms */}
            {invoice.terms && (
              <div className="mb-6">
                <h3 className="font-semibold mb-2">Terms & Conditions:</h3>
                <p className="text-sm">{invoice.terms}</p>
              </div>
            )}

            {/* Payment Information */}
            <div className="border-t pt-4">
              <p className="text-sm text-muted-foreground">
                Payment can be made online using the secure payment link that will be provided when this invoice is sent.
              </p>
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}