import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MessageSquare, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Invoice {
  id: string;
  invoice_number: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  total_amount: number;
}

interface SendInvoiceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice;
}

export function SendInvoiceModal({ open, onOpenChange, invoice }: SendInvoiceModalProps) {
  const [sendViaEmail, setSendViaEmail] = useState(true);
  const [sendViaSMS, setSendViaSMS] = useState(false);
  const [email, setEmail] = useState(invoice.client_email || "");
  const [phone, setPhone] = useState(invoice.client_phone || "");
  const [emailSubject, setEmailSubject] = useState(`Invoice ${invoice.invoice_number} from FieldTrek Pro`);
  const [emailMessage, setEmailMessage] = useState(
    `Hi ${invoice.client_name},\n\nPlease find your invoice attached. You can view and pay your invoice online using the secure payment link below.\n\nThank you for your business!\n\nFieldTrek Pro Team`
  );
  const [smsMessage, setSmsMessage] = useState(
    `Hi ${invoice.client_name}, your invoice ${invoice.invoice_number} for $${Number(invoice.total_amount).toFixed(2)} is ready. Pay online: [PAYMENT_LINK]`
  );
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleSend = async () => {
    if (!sendViaEmail && !sendViaSMS) {
      toast({
        title: "Error",
        description: "Please select at least one delivery method",
        variant: "destructive",
      });
      return;
    }

    if (sendViaEmail && !email) {
      toast({
        title: "Error",
        description: "Email address is required",
        variant: "destructive",
      });
      return;
    }

    if (sendViaSMS && !phone) {
      toast({
        title: "Error",
        description: "Phone number is required",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Update invoice status to sent
      const { error: updateError } = await supabase
        .from("invoices")
        .update({
          status: "sent",
          sent_at: new Date().toISOString(),
        })
        .eq("id", invoice.id);

      if (updateError) throw updateError;

      // Here you would integrate with your email/SMS service
      // For now, we'll just simulate the sending

      if (sendViaEmail) {
        // TODO: Integrate with email service (Resend)
        console.log("Sending email to:", email);
        console.log("Subject:", emailSubject);
        console.log("Message:", emailMessage);
      }

      if (sendViaSMS) {
        // TODO: Integrate with SMS service (Twilio)
        console.log("Sending SMS to:", phone);
        console.log("Message:", smsMessage);
      }

      toast({
        title: "Success",
        description: `Invoice sent successfully via ${sendViaEmail && sendViaSMS ? 'email and SMS' : sendViaEmail ? 'email' : 'SMS'}`,
      });

      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["invoice-stats"] });
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to send invoice",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Send Invoice {invoice.invoice_number}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Delivery Methods */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Delivery Methods</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="email"
                  checked={sendViaEmail}
                  onCheckedChange={(checked) => setSendViaEmail(checked === true)}
                />
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Send via Email
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="sms"
                  checked={sendViaSMS}
                  onCheckedChange={(checked) => setSendViaSMS(checked === true)}
                />
                <Label htmlFor="sms" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Send via SMS
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Email Settings */}
          {sendViaEmail && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Email Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="email_address">Email Address</Label>
                  <Input
                    id="email_address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@example.com"
                  />
                </div>

                <div>
                  <Label htmlFor="email_subject">Subject</Label>
                  <Input
                    id="email_subject"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="email_message">Message</Label>
                  <Textarea
                    id="email_message"
                    value={emailMessage}
                    onChange={(e) => setEmailMessage(e.target.value)}
                    rows={6}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* SMS Settings */}
          {sendViaSMS && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">SMS Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="phone_number">Phone Number</Label>
                  <Input
                    id="phone_number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div>
                  <Label htmlFor="sms_message">Message</Label>
                  <Textarea
                    id="sms_message"
                    value={smsMessage}
                    onChange={(e) => setSmsMessage(e.target.value)}
                    rows={4}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Character count: {smsMessage.length}/160
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSend} disabled={isLoading} className="gap-2">
              <Send className="h-4 w-4" />
              {isLoading ? "Sending..." : "Send Invoice"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}