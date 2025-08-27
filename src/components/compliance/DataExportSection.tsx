import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/axios";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  Download,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react";

interface ExportRequest {
  id: string;
  status: string;
  export_url: string | null;
  expires_at: string | null;
  created_at: string;
}

const DataExportSection = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [exportRequests, setExportRequests] = useState<ExportRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [requesting, setRequesting] = useState(false);

  // useEffect(() => {
  //   fetchExportRequests();
  // }, []);

  // const fetchExportRequests = async () => {
  //   if (!user) return;

  //   setLoading(true);
  //   try {
  //     const { data, error } = await supabase
  //       .from("data_export_requests")
  //       .select("*")
  //       .eq("user_id", user.id)
  //       .order("created_at", { ascending: false });

  //     if (error) throw error;
  //     setExportRequests(data || []);
  //   } catch (error) {
  //     console.error("Error fetching export requests:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const requestDataExport = async () => {
  //   if (!user) return;

  //   setRequesting(true);
  //   try {
  //     const { error } = await supabase.from("data_export_requests").insert({
  //       user_id: user.id,
  //       status: "pending",
  //     });

  //     if (error) throw error;

  //     toast({
  //       title: "Export requested",
  //       description:
  //         "Your data export has been requested. You'll receive an email when it's ready.",
  //     });

  //     fetchExportRequests();
  //   } catch (error) {
  //     console.error("Error requesting export:", error);
  //     toast({
  //       title: "Error",
  //       description: "Failed to request data export. Please try again.",
  //       variant: "destructive",
  //     });
  //   } finally {
  //     setRequesting(false);
  //   }
  // };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case "processing":
        return <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />;
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "pending":
        return "secondary";
      case "processing":
        return "default";
      case "completed":
        return "default";
      case "failed":
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <Card className="bg-transparent border-0 shadow-none">
      <CardHeader>
        <CardTitle className="flex items-center font-semibold text-[24px] text-[#000000] gap-2">
          <div className="flex items-center w-[22.86px] h-[22.86px] rounded-[4px] justify-center border-2 border-[#D1D5DB]">
            <img
              src="/assets/images/business-info.svg"
              className="h-[18px] w-[18px] text-blue-600 pr-[2.38px] pl-[2.48px] pt-[2.26px] pb-[2.6px]"
            />
          </div>
          Data Export
        </CardTitle>
        <p className="ml-8 text-[#6B7280] font-regular text-[14px]">
          Request a copy of all your personal data. This includes your profile,
          business information, jobs, and clients.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-center">
          <div className="inline-flex flex-col justify-center items-center ">
            <img
              src="/assets/images/Illustration.svg"
              className="h-[107px] w-[108.18px] mb-[17px]"
            />
            <p className="font-bold text-center mb-[16px] justify-center text-[22px] text-[#000000] leading-snug">
              Export requests are processed within 24-48 hours
            </p>
            <p className="text-[#6B7280] text-center justify-center font-regular text-[16px]">
              You’ll receive an email with a secure download link
            </p>
          </div>
          <Button
            // onClick={requestDataExport}
            disabled={requesting}
            className="bg-gradient-primary text-white">
            {requesting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Requesting...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Request Export
              </>
            )}
          </Button>
        </div>

        {/* Export History */}
        {exportRequests.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Export History</h4>
            <div className="space-y-2">
              {exportRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-background/50">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(request.status)}
                    <div>
                      <p className="text-sm font-medium">Data Export</p>
                      <p className="text-xs text-muted-foreground">
                        Requested{" "}
                        {new Date(request.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusVariant(request.status)}>
                      {request.status}
                    </Badge>
                    {request.status === "completed" && request.export_url && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          window.open(request.export_url!, "_blank")
                        }>
                        <FileText className="h-3 w-3 mr-1" />
                        Download
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DataExportSection;
