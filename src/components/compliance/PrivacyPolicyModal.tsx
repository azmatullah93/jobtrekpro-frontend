import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/axios";
import { useAuth } from "@/contexts/AuthContext";
import { Shield, FileText, UserCheck } from "lucide-react";

interface PrivacyPolicyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConsentGranted?: () => void;
}

const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({
  open,
  onOpenChange,
  onConsentGranted,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedDataProcessing, setAcceptedDataProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (
      !user ||
      !acceptedPrivacy ||
      !acceptedTerms ||
      !acceptedDataProcessing
    ) {
      toast({
        title: "Please accept all terms",
        description: "You must accept all policies to continue",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const consents = [
        {
          consent_type: "privacy_policy",
          version: "1.0",
          granted: acceptedPrivacy,
        },
        {
          consent_type: "terms_of_service",
          version: "1.0",
          granted: acceptedTerms,
        },
        {
          consent_type: "data_processing",
          version: "1.0",
          granted: acceptedDataProcessing,
        },
      ];

      for (const consent of consents) {
        const { error } = await supabase.from("user_consents").upsert({
          user_id: user.id,
          ...consent,
          updated_at: new Date().toISOString(),
        });

        if (error) throw error;
      }

      toast({
        title: "Consent recorded",
        description: "Your privacy preferences have been saved",
      });

      onConsentGranted?.();
      onOpenChange(false);
    } catch (error) {
      console.error("Error saving consent:", error);
      toast({
        title: "Error",
        description: "Failed to save consent. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Shield className="h-4 w-4 text-blue-600" />
            </div>
            Privacy Policy & Terms of Service
          </DialogTitle>
          <DialogDescription>
            Please review and accept our policies to continue using our service
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4 min-h-0">
          <div className="space-y-6">
            {/* Privacy Policy */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <h3 className="text-lg font-semibold">Privacy Policy</h3>
              </div>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>
                  We collect and process your personal information to provide
                  our service management platform. This includes:
                </p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Account information (name, email, phone number)</li>
                  <li>Business information (company details, logo, address)</li>
                  <li>Service and job data</li>
                  <li>Usage analytics and system logs</li>
                </ul>
                <p>
                  We use this information to provide, maintain, and improve our
                  services. We do not sell your personal information to third
                  parties.
                </p>
              </div>
            </div>

            {/* Terms of Service */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-green-600" />
                <h3 className="text-lg font-semibold">Terms of Service</h3>
              </div>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>By using our platform, you agree to:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>
                    Use the service lawfully and in compliance with applicable
                    regulations
                  </li>
                  <li>Maintain the security of your account credentials</li>
                  <li>Provide accurate and up-to-date information</li>
                  <li>
                    Not attempt to compromise the security or functionality of
                    our platform
                  </li>
                </ul>
                <p>
                  We reserve the right to suspend or terminate accounts that
                  violate these terms.
                </p>
              </div>
            </div>

            {/* Data Processing */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-purple-600" />
                <h3 className="text-lg font-semibold">
                  Data Processing Agreement
                </h3>
              </div>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>We process your data as necessary to:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Fulfill our contractual obligations</li>
                  <li>Comply with legal requirements</li>
                  <li>Pursue legitimate business interests</li>
                  <li>Obtain and process your consent where required</li>
                </ul>
                <p>
                  You have rights including access, rectification, erasure, and
                  data portability under applicable data protection laws.
                </p>
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="privacy"
              checked={acceptedPrivacy}
              onCheckedChange={(checked) =>
                setAcceptedPrivacy(checked === true)
              }
            />
            <label
              htmlFor="privacy"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              I accept the Privacy Policy
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="terms"
              checked={acceptedTerms}
              onCheckedChange={(checked) => setAcceptedTerms(checked === true)}
            />
            <label
              htmlFor="terms"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              I accept the Terms of Service
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="data-processing"
              checked={acceptedDataProcessing}
              onCheckedChange={(checked) =>
                setAcceptedDataProcessing(checked === true)
              }
            />
            <label
              htmlFor="data-processing"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              I consent to data processing as described
            </label>
          </div>
        </div>

        <DialogFooter>
          <Button
            onClick={handleSubmit}
            disabled={
              !acceptedPrivacy ||
              !acceptedTerms ||
              !acceptedDataProcessing ||
              submitting
            }
            className="bg-primary text-primary-foreground hover:bg-primary/90">
            {submitting ? "Saving..." : "Accept & Continue"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PrivacyPolicyModal;
