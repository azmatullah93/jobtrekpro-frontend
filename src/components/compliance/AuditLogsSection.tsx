import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import api from "@/lib/axios";
import { useAuth } from "@/contexts/AuthContext";
import { FileText, Clock, Eye, Edit, Trash2, Plus } from "lucide-react";

interface AuditLog {
  id: string;
  table_name: string;
  action: string;
  old_values: any;
  new_values: any;
  created_at: string;
}

const AuditLogsSection = () => {
  const { user } = useAuth();
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  // useEffect(() => {
  //   fetchAuditLogs();
  // }, []);

  // const fetchAuditLogs = async () => {
  //   if (!user) return;

  //   setLoading(true);
  //   try {
  //     const { data, error } = await supabase
  //       .from('audit_logs')
  //       .select('*')
  //       .eq('user_id', user.id)
  //       .order('created_at', { ascending: false })
  //       .limit(50);

  //     if (error) throw error;
  //     setAuditLogs(data || []);
  //   } catch (error) {
  //     console.error('Error fetching audit logs:', error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const getActionIcon = (action: string) => {
    switch (action) {
      case "INSERT":
        return <Plus className="h-4 w-4 text-green-600" />;
      case "UPDATE":
        return <Edit className="h-4 w-4 text-blue-600" />;
      case "DELETE":
        return <Trash2 className="h-4 w-4 text-red-600" />;
      default:
        return <Eye className="h-4 w-4 text-gray-600" />;
    }
  };

  const getActionVariant = (action: string) => {
    switch (action) {
      case "INSERT":
        return "default";
      case "UPDATE":
        return "secondary";
      case "DELETE":
        return "destructive";
      default:
        return "outline";
    }
  };

  const formatTableName = (tableName: string) => {
    return tableName
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const getChangedFields = (oldValues: any, newValues: any) => {
    if (!oldValues || !newValues) return [];

    const changes = [];
    const sensitiveFields = ["tax_id", "license_number"];

    for (const key in newValues) {
      if (oldValues[key] !== newValues[key]) {
        const isSensitive = sensitiveFields.includes(key);
        changes.push({
          field: key,
          oldValue: isSensitive ? "***" : oldValues[key],
          newValue: isSensitive ? "***" : newValues[key],
          isSensitive,
        });
      }
    }

    return changes;
  };

  return (
    <Card className="border border-[#D1D5DB] bg-[#F6F7F9] rounded-[7.62px]">
      <CardHeader>
        <CardTitle className="flex items-center font-semibold text-[24px] text-[#000000] gap-2">
          <div className="flex items-center w-[22.86px] h-[22.86px] rounded-[4px] justify-center border-2 border-[#D1D5DB]">
            <img
              src="/assets/images/business-info.svg"
              className="h-[18px] w-[18px] text-blue-600 pr-[2.38px] pl-[2.48px] pt-[2.26px] pb-[2.6px]"
            />
          </div>
          Activity Log
        </CardTitle>
        <p className="ml-8 text-[#6B7280] font-regular text-[14px]">
          View your recent account activity and data changes for security &
          compliance purposes.
        </p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-px bg-[#D1D5DB] w-[1060px] mx-auto"></div>{" "}
        {/* Top separator */}
        <ScrollArea className="max-h-96">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading activity logs...</p>
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No activity logs yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-background/30">
                  <div className="mt-1">{getActionIcon(log.action)}</div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={getActionVariant(log.action)}>
                        {log.action}
                      </Badge>
                      <span className="text-sm font-medium">
                        {formatTableName(log.table_name)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </div>

                    {log.action === "UPDATE" &&
                      log.old_values &&
                      log.new_values && (
                        <div className="space-y-1">
                          {getChangedFields(log.old_values, log.new_values).map(
                            (change, index) => (
                              <div
                                key={index}
                                className="text-xs text-muted-foreground">
                                <span className="font-medium">
                                  {change.field}:
                                </span>
                                {change.isSensitive ? (
                                  <span className="ml-1">
                                    Changed (sensitive data)
                                  </span>
                                ) : (
                                  <span className="ml-1">
                                    "{change.oldValue}" → "{change.newValue}"
                                  </span>
                                )}
                              </div>
                            ),
                          )}
                        </div>
                      )}

                    {log.action === "INSERT" && (
                      <div className="text-xs text-muted-foreground">
                        New record created
                      </div>
                    )}

                    {log.action === "DELETE" && (
                      <div className="text-xs text-muted-foreground">
                        Record deleted
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <div className="h-px bg-[#D1D5DB] w-[1060px] mx-auto"></div>{" "}
        {/* Bottom separator */}
        <div className="p-4 ml-3 text-[14px] font-regular text-[#6B7280]">
          New record created
        </div>
      </CardContent>
    </Card>
  );
};

export default AuditLogsSection;
