import React, { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import api from "@/lib/axios";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";

const AccountDeletionSection = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showError, setShowError] = useState(false);

  // const handleAccountDeletion = async () => {
  //   if (!user) return;

  //   setSubmitting(true);
  //   try {
  //     // Schedule deletion 30 days from now (grace period)
  //     const scheduledDate = new Date();
  //     scheduledDate.setDate(scheduledDate.getDate() + 30);

  //     const { error } = await supabase
  //       .from('account_deletion_requests')
  //       .insert({
  //         user_id: user.id,
  //         reason: reason || null,
  //         status: 'pending',
  //         scheduled_deletion_date: scheduledDate.toISOString()
  //       });

  //     if (error) throw error;

  //     toast({
  //       title: "Account deletion scheduled",
  //       description: "Your account will be deleted in 30 days. You can cancel this request anytime before then.",
  //     });

  //     // Sign out the user
  //     await signOut();
  //   } catch (error) {
  //     console.error('Error scheduling account deletion:', error);
  //     toast({
  //       title: "Error",
  //       description: "Failed to schedule account deletion. Please try again.",
  //       variant: "destructive",
  //     });
  //   } finally {
  //     setSubmitting(false);
  //   }
  // };

  return (
    <Card className="bg-transparent shadow-none border-2 border-red-300">
      <CardHeader>
        <CardTitle className="flex items-center gap-[8px] text-[#000000] font-semibold">
          <div className="w-[22.86px] h-[22.86px] border-[0.95px] border-[#F09A9A] rounded-[3.81px]">
            <img
              src="/assets/images/Danger-Triangle.svg"
              alt="Delete"
              className="object-contain pl-[2px]"
            />
          </div>
          Delete Account
        </CardTitle>
        <CardDescription className="text-[#000000] text-[14px] font-regular ml-8">
          Permanently delete your account & all associated data. This action
          cannot be undone.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="h-px bg-[#DA2323] w-[1060px] mx-auto opacity-40 "></div>{" "}
        <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <AlertDialogTrigger asChild>
            <Button
              variant="destructive"
              className="w-[184px] h-[41px] rounded-[8px] mx-auto flex items-center justify-center"
              onClick={() => setIsDialogOpen(true)}>
              <img
                src="/assets/images/Delete-3.svg"
                alt="Delete"
                className="mr-2"
              />
              Delete My Account
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="w-[1182px] h-[487px] rounded-[12px] max-w-none">
            <AlertDialogHeader>
              <div className="flex mx-[28px] items-center mb-4">
                <AlertDialogTitle className="text-[30px] font-bold text-[#000000]">
                  Are you sure you want to delete your account?
                </AlertDialogTitle>
              </div>
              <div className="w-[1085px] h-[275px] mx-auto rounded-[7.82px] border-[0.95px] border-[#FE0004] bg-[#FFEAEA] pt-[18px] pr-[26px] pb-[18px] pl-[12px]">
                <AlertDialogDescription className="text-gray-600 text-base space-y-4">
                  <div className="flex items-center gap-3 mb-4">
                    <img
                      src="/assets/images/Danger-Triangle.svg"
                      alt="Warning"
                      className="w-6 h-6"
                    />
                    <p className="text-[24px] font-semibold text-[#000000] m-0">
                      Warning: Permanent Account Deletion
                    </p>
                  </div>
                  <div className="mt-6 ml-7 ">
                    <ul className="list-decimal pl-6">
                      <li className="text-[#000000] text-[14px] font-regular">
                        All your data will be permanently erased – including
                        jobs, client records, invoices, messages, and files.
                      </li>
                      <li className="text-[#000000] text-[14px] font-regular">
                        You will lose access to your account immediately after
                        deletion.
                      </li>
                      <li className="text-[#000000] text-[14px] font-regular">
                        Team members and contractors linked to your account may
                        lose access to shared jobs or data.
                      </li>
                      <li className="text-[#000000] text-[14px] font-regular">
                        This action cannot be undone. Once deleted, your data
                        cannot be recovered.
                      </li>
                      <li className="text-[#000000] text-[14px] font-regular">
                        Any pending payments or invoices will be canceled and
                        cannot be processed after deletion.
                      </li>
                      <li className="text-[#000000] text-[14px] font-regular">
                        Subscription or billing data will also be terminated.
                        You may still be liable for unpaid charges.
                      </li>
                    </ul>
                  </div>
                  <div className="w-[1060px] h-0 opacity-40 outline outline-1 outline-offset-[-0.50px] outline-red-600" />
                  <div className="pt-[18px] flex items-center gap-2.5">
                    <Checkbox
                      id="terms"
                      className={`rounded-[4px] ${
                        showError && !termsAccepted
                          ? "border-red-500"
                          : "border-2"
                      }`}
                      checked={termsAccepted}
                      onCheckedChange={(checked) => {
                        setTermsAccepted(checked === true);
                        if (checked) setShowError(false);
                      }}
                      required
                    />
                    <label
                      htmlFor="terms"
                      className="text-[#000000] text-[14px] font-medium">
                      <span
                        className={
                          showError && !termsAccepted ? "text-red-500" : ""
                        }>
                        I accept the terms of account deletion mentioned above
                        {showError && !termsAccepted && (
                          <span className="ml-1">*</span>
                        )}
                      </span>
                    </label>
                  </div>
                </AlertDialogDescription>
              </div>
            </AlertDialogHeader>
            <AlertDialogFooter className="w-full">
              <div className="w-full flex flex-col sm:flex-row justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="w-[139px] h-[41px] rounded-[8px] bg-white border-gray-300 text-black text-[14px] font-bold hover:bg-gray-50"
                  onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="w-[154px] gap-[7px] justify-start h-[41px] pl-[15px] pr-[14px] rounded-[8px] text-[14px] font-bold bg-[#FE0004] hover:bg-red-700 text-white"
                  onClick={async (e) => {
                    if (!termsAccepted) {
                      setShowError(true);
                      return;
                    }
                    e.preventDefault();
                    try {
                      setSubmitting(true);
                      await api.delete("/profile", { data: { reason } });
                      toast({
                        title: "Account deleted",
                        description:
                          "Your account has been successfully deleted.",
                      });
                      localStorage.removeItem("user");
                      localStorage.removeItem("token");
                      window.location.href = "/auth";
                    } catch (err) {
                      console.error("Delete error:", err);
                      toast({
                        title: "Delete failed",
                        description:
                          "Could not delete account. Please try again.",
                        variant: "destructive",
                      });
                      setSubmitting(false);
                      setIsDialogOpen(false);
                    }
                  }}
                  disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <span className="flex items-center">
                      <img
                        src="/assets/images/Delete-3.svg"
                        alt="Delete"
                        className="mr-[7px]"
                      />
                      Delete Account
                    </span>
                  )}
                </Button>
              </div>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
};

export default AccountDeletionSection;
